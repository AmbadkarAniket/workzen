# Upload WorkZen to GitHub

This guide uploads source and documentation. Local databases, resumes, credentials, dependencies, generated reports, and runtime caches stay on your computer. Uploading code does not deploy the website.

## 1. Create an empty repository

At [GitHub's new repository page](https://github.com/new), create a repository named **workzen** and choose Public or Private. Leave **Add a README**, **Add .gitignore**, and **Choose a license** unselected for this first upload; this project already supplies its own files. A project license has not been chosen yet.

Copy the HTTPS URL, such as `https://github.com/YOUR-USERNAME/workzen.git`.

## 2. Open PowerShell

```powershell
Set-Location 'D:\ai job research'
git --version
```

If Git is unavailable, install [Git for Windows](https://git-scm.com/download/win), reopen PowerShell, and repeat the command.

Set your commit identity if needed. Replace these examples; you can use the no-reply address from your GitHub email settings.

```powershell
git config --global user.name 'YOUR NAME'
git config --global user.email 'YOUR GITHUB COMMIT EMAIL'
```

## 3. Initialize and review

This folder currently has no Git metadata. Initialize it and stage the source:

```powershell
git init -b main
git add .
git status --short
git diff --cached --stat
git diff --cached --name-only
```

The `.gitignore` excludes `.env`, dependencies, runtime caches, private resumes, temporary files, reports, logs, builds, and key files. The safe `.env.example` templates should be included. Review the staged list before committing, especially files outside the normal source folders.

If an unintended file was staged, remove it from the index while preserving the local file:

```powershell
# Replace with the exact unintended path
git rm --cached -- 'path/to/unintended-file'
```

Add its ignore rule and stage `.gitignore` again. Ignore rules do not remove already tracked files. If a real secret was published, revoke/rotate it and remove it from repository history; deleting the current file alone is insufficient.

## 4. Commit and push

Replace `YOUR-USERNAME` with your GitHub username:

```powershell
git commit -m 'Initial WorkZen source and documentation'
git remote add origin https://github.com/YOUR-USERNAME/workzen.git
git remote -v
git push -u origin main
```

Complete browser sign-in if Git Credential Manager prompts you. GitHub account passwords do not work for HTTPS Git authentication; use Git Credential Manager, an appropriate personal access token, or SSH. Never embed a token in the remote URL or README.

Open the repository on GitHub. The README, SVG banner, and Mermaid diagrams should display automatically. A fresh clone needs dependencies, environment files, MongoDB, and provider configuration as documented in the README.

## 5. Upload future changes

```powershell
Set-Location 'D:\ai job research'
git status --short
git add .
git diff --cached --stat
git commit -m 'Describe the change'
git push
```

If another computer or collaborator changed the remote, fetch and reconcile those changes before pushing. Do not force-push to resolve an unfamiliar conflict.

## Troubleshooting

| Message | What to check |
| --- | --- |
| `git` is not recognized | Install Git for Windows and reopen PowerShell. |
| `Author identity unknown` | Configure Git name and commit email. |
| `remote origin already exists` | Inspect `git remote -v`; correct with `git remote set-url origin https://github.com/YOUR-USERNAME/workzen.git` if needed. |
| `Repository not found` | Check URL and account permissions. |
| Push rejected because the remote has commits | Check for an initial GitHub README/license; reconcile it or use an empty repository. |
| Database/AI fails on another computer | GitHub stores source; install dependencies and configure local services and credentials there. |

Official references: [Adding locally hosted code to GitHub](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github?platform=windows) and [GitHub authentication](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github).
