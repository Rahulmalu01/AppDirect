# Frontend Startup Script
# Get the script directory
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptPath

Write-Host "Starting frontend development server..."
Write-Host "Current Directory: $(Get-Location)"
Write-Host ""

if (-not (Test-Path "frontend")) {
    Write-Host "ERROR: frontend directory not found!" -ForegroundColor Red
    exit 1
}

cd frontend

if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
}

Write-Host "Running frontend..." -ForegroundColor Green
npm run dev

