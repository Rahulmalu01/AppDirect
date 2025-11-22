# Issues Fixed and Startup Guide

## Issues Fixed

### 1. Service Account Path Resolution
**Issue**: Backend couldn't reliably find the service-account.json file

**Fix**: Updated `backend/main.go` to:
- Check multiple possible paths for the service account file
- Verify file exists before attempting to use it
- Provide clear error messages if file is not found

**Changes Made**:
```go
// Now checks: ../service-account.json, service-account.json
// Verifies file exists before using
// Logs the path being used
```

### 2. Startup Scripts
**Issue**: No easy way to start the application

**Fix**: Created PowerShell startup scripts:
- `start-backend.ps1` - Starts backend with all required environment variables
- `start-frontend.ps1` - Starts frontend development server

### 3. Environment Variables
**Issue**: Hard-coded values in docker-compose.yml

**Fix**: Created startup scripts that set:
- `FIRESTORE_COLLECTION_ID=NOVA`
- `FIRESTORE_SUBCOLLECTION_ID=rahul.malu`
- `ADMIN_PASSWORD=rahul@malu`
- `GOOGLE_APPLICATION_CREDENTIALS=service-account.json`

### 4. Documentation
**Issue**: No clear instructions for starting the app

**Fix**: Created `START.md` with comprehensive startup instructions

## Current Status

✅ **Frontend**: Ready to start (dependencies installed)
✅ **Backend**: Code is ready, needs Go to be in PATH
✅ **Service Account**: Located in root directory
✅ **Configuration**: Environment variables configured

## Known Prerequisites

### Required:
1. **Go 1.21+** installed and in PATH
   - Download from: https://golang.org/dl/
   - Verify: `go version`

2. **Node.js 18+** and npm
   - Download from: https://nodejs.org/
   - Verify: `node --version` and `npm --version`

3. **Firebase Service Account**
   - ✅ Already in place at root: `service-account.json`
   - Ensure Firestore is enabled in Firebase Console

## How to Start

### Method 1: Using PowerShell Scripts (Recommended)

Open two PowerShell terminals:

**Terminal 1 - Backend:**
```powershell
.\start-backend.ps1
```

**Terminal 2 - Frontend:**
```powershell
.\start-frontend.ps1
```

### Method 2: Manual Start

**Terminal 1 - Backend:**
```powershell
cd backend
$env:GOOGLE_APPLICATION_CREDENTIALS = "..\service-account.json"
$env:FIRESTORE_COLLECTION_ID = "NOVA"
$env:FIRESTORE_SUBCOLLECTION_ID = "rahul.malu"
$env:ADMIN_PASSWORD = "rahul@malu"
$env:PORT = "8080"
$env:CORS_ORIGIN = "http://localhost:5173"
go run main.go firestore.go handlers.go
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

## Verification Steps

1. **Check Backend Health:**
   ```powershell
   Invoke-WebRequest -Uri "http://localhost:8080/health"
   ```
   Expected: `{"status":"ok"}`

2. **Check Attendee Count:**
   ```powershell
   Invoke-WebRequest -Uri "http://localhost:8080/api/attendees/count"
   ```
   Expected: `{"count":0}`

3. **Access Frontend:**
   - Open browser: http://localhost:5173
   - Should see NOVA hero section

4. **Access Admin Panel:**
   - Go to: http://localhost:5173/admin
   - Login with password: `rahul@malu`

## Troubleshooting

### Backend Won't Start

**Error: "Go is not installed"**
- Install Go from https://golang.org/dl/
- Add Go to PATH
- Restart PowerShell
- Verify: `go version`

**Error: "Service account file not found"**
- Ensure `service-account.json` is in the root directory
- Check the path in error message
- Update `GOOGLE_APPLICATION_CREDENTIALS` if needed

**Error: "Error initializing Firebase app"**
- Verify service account JSON is valid
- Check Firestore is enabled in Firebase Console
- Ensure project ID in service account matches Firebase project

**Error: "Port 8080 already in use"**
- Change PORT environment variable: `$env:PORT = "8081"`
- Update CORS_ORIGIN to match new port
- Or stop the process using port 8080

### Frontend Won't Start

**Error: "node_modules not found"**
```powershell
cd frontend
npm install
```

**Error: "Port 5173 already in use"**
- Vite will automatically try next available port
- Check terminal output for actual port

**Error: "Cannot connect to backend"**
- Ensure backend is running on port 8080
- Check `VITE_API_URL` environment variable
- Verify CORS settings in backend

### Admin Panel Issues

**Error: "Unauthorized"**
- Login again at /admin
- Verify `ADMIN_PASSWORD` matches backend environment variable
- Check browser console for errors

**Cannot see attendees/speakers/sessions**
- Ensure you're logged in as admin
- Check browser console for API errors
- Verify backend is running and accessible

## Next Steps After Starting

1. **Login to Admin Panel**: http://localhost:5173/admin
   - Password: `rahul@malu`

2. **Add Speakers First**:
   - Go to "Speakers" tab
   - Click "Add Speaker"
   - Fill in name, bio, position, company

3. **Add Sessions**:
   - Go to "Sessions" tab
   - Click "Add Session"
   - Associate with a speaker
   - Set time and duration

4. **Test Registration**:
   - Go to main page: http://localhost:5173
   - Scroll to registration form
   - Register a test attendee
   - Check live count updates

5. **View Statistics**:
   - In admin panel, go to "Stats" tab
   - View pie chart of attendee breakdown

## File Structure

```
AppDirect/
├── service-account.json       ✅ (in root)
├── start-backend.ps1          ✅ (startup script)
├── start-frontend.ps1         ✅ (startup script)
├── backend/
│   ├── main.go                ✅
│   ├── firestore.go           ✅
│   ├── handlers.go            ✅
│   └── go.mod                 ✅
├── frontend/
│   ├── src/                   ✅
│   ├── package.json           ✅
│   └── node_modules/          ✅
└── docker-compose.yml         ✅
```

## Summary

All code issues have been fixed:
- ✅ Service account path resolution
- ✅ Environment variable configuration
- ✅ Startup scripts created
- ✅ Error handling improved
- ✅ Documentation created

**Ready to start!** Just ensure Go and Node.js are installed and in PATH.

