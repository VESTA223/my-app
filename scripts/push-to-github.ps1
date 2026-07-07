# После установки Git запустите в PowerShell:
#   cd C:\Users\Ученик\Projects\my-app
#   .\scripts\push-to-github.ps1

param(
    [string]$GitHubUsername = "ВАШ_ЛОГИН_GITHUB",
    [string]$RepoName = "my-app"
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

git init
git add .
git commit -m "Initial deploy: MY app with Supabase"
git branch -M main

$remote = "https://github.com/$GitHubUsername/$RepoName.git"
git remote remove origin 2>$null
git remote add origin $remote
git push -u origin main

Write-Host ""
Write-Host "Готово! Репозиторий: $remote"
Write-Host "Дальше: vercel.com -> Import -> $RepoName"
