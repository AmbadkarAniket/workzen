$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
$root = (Get-Location).Path
$runtime = Join-Path $root '.cache/joblaunch-local'
# Prefer an installed runtime over the old cached binary blocked by Application Control.
$mongo = $env:JOBLAUNCH_MONGOD
if (!$mongo -and (Test-Path -LiteralPath (Join-Path $root '.cache/mongodb/bin/mongod.exe') -PathType Leaf)) {
    $mongo = Join-Path $root '.cache/mongodb/bin/mongod.exe'
}
if (!$mongo) {
    $installed = Get-ChildItem -LiteralPath (Join-Path $env:ProgramFiles 'MongoDB/Server') -Directory -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -match '^\d+\.\d+$' } | Sort-Object { [version]$_.Name } -Descending |
        ForEach-Object { Join-Path $_.FullName 'bin/mongod.exe' } | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } |
        Select-Object -First 1
    $mongo = if ($installed) { $installed } else { Join-Path $root '.cache/mongod.exe' }
}
$venv = Join-Path $root '.cache/ai-venv'
$python = Join-Path $venv 'Scripts/python.exe'
$managedPython = Join-Path $root '.cache/python/cpython-3.12-windows-x86_64-none/python.exe'
$vite = Join-Path $root 'node_modules/vite/bin/vite.js'
if (Test-Path -LiteralPath $managedPython -PathType Leaf) {
    # Use the managed interpreter directly on Windows and load the installed venv packages.
    $python = $managedPython
    $env:PYTHONPATH = Join-Path $venv 'Lib/site-packages'
}
foreach ($file in @($mongo, $python, $vite)) {
    if (!(Test-Path -LiteralPath $file)) { throw "Missing local dependency: $file. See docs/SETUP_GUIDE.md for standard setup." }
}
function Test-LocalStack($requireWorker = $false) {
    try {
        $status = Invoke-RestMethod 'http://127.0.0.1:5173/api/v1/ready' -TimeoutSec 2
        $aiStatus = Invoke-RestMethod 'http://127.0.0.1:8000/health' -TimeoutSec 2
        if ($status.status -ne 'ready' -or $aiStatus.status -ne 'ok') { return $false }
        if ($requireWorker) {
            # Check process identity as well as PID so a reused PID cannot mask a stopped worker.
            $services = Get-Content -LiteralPath (Join-Path $runtime 'services.json') -Raw | ConvertFrom-Json
            if (@($services).Count -ne 5) { return $false }
            foreach ($service in $services) {
                $running = Get-Process -Id $service.id -ErrorAction Stop
                if ($running.StartTime.ToUniversalTime().Ticks.ToString() -ne $service.started) { return $false }
            }
        }
        return $true
    } catch {
        return $false
    }
}

if (Test-LocalStack $true) {
    Write-Output 'JobLaunch is ready at http://127.0.0.1:5173/'
    exit 0
}

# Never open the existing MongoDB 8 data files with a different major runtime.
try { $mongoVersion = (& $mongo --version | Select-Object -First 1) }
catch { throw "Could not run MongoDB ($mongo). $($_.Exception.Message) Check that installation finished successfully." }
if ($LASTEXITCODE -ne 0 -or $mongoVersion -notmatch '^db version v(\d+)\.') {
    throw "Could not identify MongoDB version for $mongo."
}
$mongoMajor = [int]$Matches[1]
$database = Join-Path $runtime $(if ($mongoMajor -eq 8) { 'mongo' } else { "mongo-v$mongoMajor" })
[IO.Directory]::CreateDirectory($database) | Out-Null

$node = (Get-Command node).Source
$env:MONGODB_URI = 'mongodb://127.0.0.1:27190/joblaunch_local'
$env:API_PORT = '3000'
$env:AI_SERVICE_URL = 'http://127.0.0.1:8000'
$env:RESUME_DIRECTORY = Join-Path $runtime 'resumes'
function New-LocalSecret {
    # Use APIs available in Windows PowerShell 5.1, which is called by the batch launcher.
    $random = [Security.Cryptography.RandomNumberGenerator]::Create()
    try {
        $bytes = New-Object byte[] 32
        $random.GetBytes($bytes)
        return [BitConverter]::ToString($bytes).Replace('-', '')
    } finally { $random.Dispose() }
}
$env:JWT_SECRET = New-LocalSecret
$env:AI_SERVICE_TOKEN = New-LocalSecret

function Start-LocalService($name, $program, $arguments, $directory) {
    try {
        Start-Process -FilePath $program -ArgumentList $arguments -WorkingDirectory $directory `
            -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $runtime "$name.out.log") `
            -RedirectStandardError (Join-Path $runtime "$name.err.log")
    } catch {
        throw "Could not start '$name' ($program). $($_.Exception.Message) See docs/SETUP_GUIDE.md."
    }
}

$owned = @()
try {
    Write-Output "Using $mongoVersion with local data folder $database"
    $owned += Start-LocalService 'mongo' $mongo @('--bind_ip','127.0.0.1','--port','27190','--dbpath',('"' + $database + '"')) $root
    $aiDirectory = Join-Path $root 'ai-engine'
    $aiArguments = @('-m','uvicorn','app.main:app','--host','127.0.0.1','--port','8000')
    if (Test-Path -LiteralPath (Join-Path $aiDirectory '.env') -PathType Leaf) {
        $aiArguments += @('--env-file','.env')
    }
    $owned += Start-LocalService 'ai' $python $aiArguments $aiDirectory
    $owned += Start-LocalService 'api' $node @('--env-file-if-exists=.env','src/server.js') (Join-Path $root 'backend')
    $owned += Start-LocalService 'web' $node @('../node_modules/vite/bin/vite.js') (Join-Path $root 'frontend')
    for ($attempt = 0; $attempt -lt 60; $attempt++) {
        if (Test-LocalStack) { break }
        if ($owned.Where({ $_.HasExited }).Count) { throw "A service stopped. See $runtime for logs." }
        Start-Sleep -Milliseconds 300
    }
    if (!(Test-LocalStack)) { throw "JobLaunch startup timed out. See $runtime for logs." }
    $worker = Start-LocalService 'worker' $node @('--env-file-if-exists=.env','src/worker.js') (Join-Path $root 'backend')
    $owned += $worker
    $workerReady = $false
    for ($attempt = 0; $attempt -lt 60; $attempt++) {
        if ($worker.HasExited) { throw "The worker stopped. See $runtime for logs." }
        if (Select-String -LiteralPath (Join-Path $runtime 'worker.out.log') -Pattern '^Agent worker ready$' -Quiet) {
            $workerReady = $true
            break
        }
        Start-Sleep -Milliseconds 300
    }
    if (!$workerReady) { throw "Worker startup timed out. See $runtime for logs." }
    $owned | ForEach-Object { @{ id = $_.Id; started = $_.StartTime.ToUniversalTime().Ticks.ToString() } } |
        ConvertTo-Json | Set-Content -LiteralPath (Join-Path $runtime 'services.json')
    if (!(Test-LocalStack $true)) { throw "A service stopped during startup. See $runtime for logs." }
    Write-Output 'JobLaunch is ready at http://127.0.0.1:5173/'
} catch {
    $owned | Where-Object { -not $_.HasExited } | Stop-Process
    throw
}
