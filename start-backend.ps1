# Backend Startup Script
# Get the script directory
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptPath

$env:GOOGLE_APPLICATION_CREDENTIALS = (Join-Path $scriptPath "service-account.json")
$env:FIRESTORE_COLLECTION_ID = "NOVA"
$env:FIRESTORE_SUBCOLLECTION_ID = "rahul.malu"
$env:ADMIN_PASSWORD = "rahul@malu"
$env:PORT = "8080"
$env:CORS_ORIGIN = "http://localhost:5173"
$env:FIRESTORE_EVENT_DOC_ID = "current-event"

Write-Host "Starting backend server..." -ForegroundColor Cyan
Write-Host "Current Directory: $(Get-Location)"
Write-Host "Service Account: $env:GOOGLE_APPLICATION_CREDENTIALS"
Write-Host "Service Account Exists: $(Test-Path (Join-Path $scriptPath 'service-account.json'))"
Write-Host "Collection ID: $env:FIRESTORE_COLLECTION_ID"
Write-Host "SubCollection ID: $env:FIRESTORE_SUBCOLLECTION_ID"
Write-Host "Port: $env:PORT"
Write-Host ""

if (-not (Test-Path "service-account.json")) {
    Write-Host "ERROR: service-account.json not found in root directory!" -ForegroundColor Red
    Write-Host "Please ensure service-account.json is in: $(Get-Location)" -ForegroundColor Yellow
    exit 1
}

if (-not (Test-Path "backend")) {
    Write-Host "ERROR: backend directory not found!" -ForegroundColor Red
    exit 1
}

cd backend

if (-not (Test-Path "main.go")) {
    Write-Host "ERROR: main.go not found in backend directory!" -ForegroundColor Red
    exit 1
}

# Check if Go is installed
try {
    $goVersion = go version 2>&1
    Write-Host "Go found: $goVersion" -ForegroundColor Green
} catch {
    Write-Host "ERROR: Go is not installed or not in PATH!" -ForegroundColor Red
    Write-Host "Please install Go from https://golang.org/dl/" -ForegroundColor Yellow
    exit 1
}

Write-Host "Running backend..." -ForegroundColor Green
Write-Host ""
go run main.go firestore.go handlers.go
