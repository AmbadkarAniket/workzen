@echo off
setlocal
title JobLaunch AI

pushd "%~dp0"
if errorlevel 1 goto location_failed

echo Starting JobLaunch AI...
echo MongoDB, API, AI service, worker and frontend
echo.

rem Apply RemoteSigned only to this process; do not change the saved system policy.
powershell.exe -NoLogo -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0scripts\start-local.ps1"
if errorlevel 1 goto startup_failed

echo.
echo JobLaunch AI is ready at http://127.0.0.1:5173/
echo Services run in the background. Closing this window does not stop them.
if /i not "%~1"=="--no-browser" start "" "http://127.0.0.1:5173/"
popd
endlocal
exit /b 0

:startup_failed
echo.
echo Startup failed. Review the error above.
echo Logs: "%~dp0.cache\joblaunch-local"
echo Setup guide: "%~dp0docs\SETUP_GUIDE.md"
popd
if /i not "%~1"=="--no-browser" pause
endlocal
exit /b 1

:location_failed
echo Could not open the JobLaunch project folder.
if /i not "%~1"=="--no-browser" pause
endlocal
exit /b 1
