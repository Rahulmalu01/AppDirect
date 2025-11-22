# Prerequisites Check Script
Write-Host "Checking prerequisites for NOVA Event Management App..." -ForegroundColor Cyan
Write-Host ""

$allGood = $true

# Check Go
Write-Host "1. Checking Go installation..." -ForegroundColor Yellow
try {
    $goVersion = go version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✓ Go is installed: $goVersion" -ForegroundColor Green
    } else {
        Write-Host "   ✗ Go is not installed or not in PATH" -ForegroundColor Red
        Write-Host "     Install from: https://golang.org/dl/" -ForegroundColor Yellow
        $allGood = $false
    }
} catch {
    Write-Host "   ✗ Go is not installed or not in PATH" -ForegroundColor Red
    Write-Host "     Install from: https://golang.org/dl/" -ForegroundColor Yellow
    $allGood = $false
}

# Check Node.js
Write-Host "2. Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✓ Node.js is installed: $nodeVersion" -ForegroundColor Green
    } else {
        Write-Host "   ✗ Node.js is not installed or not in PATH" -ForegroundColor Red
        Write-Host "     Install from: https://nodejs.org/" -ForegroundColor Yellow
        $allGood = $false
    }
} catch {
    Write-Host "   ✗ Node.js is not installed or not in PATH" -ForegroundColor Red
    Write-Host "     Install from: https://nodejs.org/" -ForegroundColor Yellow
    $allGood = $false
}

# Check npm
Write-Host "3. Checking npm installation..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✓ npm is installed: $npmVersion" -ForegroundColor Green
    } else {
        Write-Host "   ✗ npm is not installed or not in PATH" -ForegroundColor Red
        $allGood = $false
    }
} catch {
    Write-Host "   ✗ npm is not installed or not in PATH" -ForegroundColor Red
    $allGood = $false
}

# Check Docker (optional)
Write-Host "4. Checking Docker installation (optional)..." -ForegroundColor Yellow
try {
    $dockerVersion = docker --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✓ Docker is installed: $dockerVersion" -ForegroundColor Green
        $dockerAvailable = $true
    } else {
        Write-Host "   ✗ Docker is not installed" -ForegroundColor Yellow
        Write-Host "     (Optional - you can use Docker Compose instead)" -ForegroundColor Gray
        $dockerAvailable = $false
    }
} catch {
    Write-Host "   ✗ Docker is not installed" -ForegroundColor Yellow
    Write-Host "     (Optional - you can use Docker Compose instead)" -ForegroundColor Gray
    $dockerAvailable = $false
}

# Check required files
Write-Host "5. Checking required files..." -ForegroundColor Yellow
if (Test-Path "service-account.json") {
    Write-Host "   ✓ service-account.json found" -ForegroundColor Green
} else {
    Write-Host "   ✗ service-account.json not found in root directory" -ForegroundColor Red
    $allGood = $false
}

if (Test-Path "backend\main.go") {
    Write-Host "   ✓ Backend code found" -ForegroundColor Green
} else {
    Write-Host "   ✗ Backend code not found" -ForegroundColor Red
    $allGood = $false
}

if (Test-Path "frontend\package.json") {
    Write-Host "   ✓ Frontend code found" -ForegroundColor Green
} else {
    Write-Host "   ✗ Frontend code not found" -ForegroundColor Red
    $allGood = $false
}

# Check frontend dependencies
Write-Host "6. Checking frontend dependencies..." -ForegroundColor Yellow
if (Test-Path "frontend\node_modules") {
    Write-Host "   ✓ Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "   ⚠ Frontend dependencies not installed" -ForegroundColor Yellow
    Write-Host "     Run: cd frontend && npm install" -ForegroundColor Gray
}

Write-Host ""
Write-Host "=" * 60 -ForegroundColor Cyan

if ($allGood) {
    Write-Host "✓ All required prerequisites are met!" -ForegroundColor Green
    Write-Host ""
    Write-Host "You can start the app using:" -ForegroundColor Cyan
    Write-Host "  Method 1: PowerShell Scripts" -ForegroundColor Yellow
    Write-Host "    Terminal 1: .\start-backend.ps1" -ForegroundColor White
    Write-Host "    Terminal 2: .\start-frontend.ps1" -ForegroundColor White
    Write-Host ""
    if ($dockerAvailable) {
        Write-Host "  Method 2: Docker Compose" -ForegroundColor Yellow
        Write-Host "    docker-compose up --build" -ForegroundColor White
    }
} else {
    Write-Host "✗ Some prerequisites are missing!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install the missing prerequisites and run this check again." -ForegroundColor Yellow
}

Write-Host ""

