# How to Start the NOVA Event Management App

## Quick Start Instructions

### Option 1: Using PowerShell Scripts (Easiest)

**Terminal 1 - Start Backend:**
```powershell
.\start-backend.ps1
```

**Terminal 2 - Start Frontend:**
```powershell
.\start-frontend.ps1
```

### Option 2: Manual Start

#### Step 1: Start Backend

Open a PowerShell terminal in the project root and run:

```powershell
cd backend

# Set environment variables
$env:GOOGLE_APPLICATION_CREDENTIALS = "..\service-account.json"
$env:FIRESTORE_COLLECTION_ID = "NOVA"
$env:FIRESTORE_SUBCOLLECTION_ID = "rahul.malu"
$env:ADMIN_PASSWORD = "rahul@malu"
$env:PORT = "8080"
$env:CORS_ORIGIN = "http://localhost:5173"

# Run the backend
go run main.go firestore.go handlers.go
```

You should see:
```
Using service account file: ../service-account.json
Firebase initialized successfully
Server starting on port 8080
```

#### Step 2: Start Frontend

Open a **new** PowerShell terminal in the project root and run:

```powershell
cd frontend
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### Step 3: Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8080/api
- **Health Check**: http://localhost:8080/health
- **Admin Panel**: http://localhost:5173/admin

### Step 4: First Time Setup

1. Go to http://localhost:5173/admin
2. Login with password: `rahul@malu` (from your docker-compose.yml)
3. Add some speakers first
4. Then add sessions (associate with speakers)
5. View attendees and statistics

## Troubleshooting

### Backend Won't Start

**Issue: Cannot find service-account.json**
- Make sure `service-account.json` is in the root directory (not in AppDirect/)
- Check the path in the error message
- Update `GOOGLE_APPLICATION_CREDENTIALS` environment variable

**Issue: Firebase initialization error**
- Verify your service account JSON file is valid
- Check that Firestore is enabled in Firebase Console
- Ensure the project ID matches

**Issue: Port 8080 already in use**
- Change the PORT environment variable to a different port (e.g., 8081)
- Update CORS_ORIGIN in backend to match
- Update VITE_API_URL in frontend to match

### Frontend Won't Start

**Issue: npm install errors**
```powershell
cd frontend
rm -r node_modules
rm package-lock.json
npm install
```

**Issue: Port 5173 already in use**
- Vite will automatically try the next available port
- Or change the port in `vite.config.ts`

**Issue: Cannot connect to backend**
- Make sure backend is running
- Check `VITE_API_URL` environment variable
- Verify CORS settings in backend

### Common Errors

1. **"Service account file not found"**
   - Solution: Ensure service-account.json is in the root directory
   - Or set `GOOGLE_APPLICATION_CREDENTIALS` to the correct path

2. **"Error initializing Firebase app"**
   - Solution: Check your Firebase service account JSON is valid
   - Verify Firestore API is enabled in Google Cloud Console

3. **"Unauthorized" errors in admin panel**
   - Solution: Login again at /admin
   - Check ADMIN_PASSWORD matches the backend environment variable

4. **CORS errors**
   - Solution: Ensure CORS_ORIGIN environment variable in backend matches frontend URL
   - Default: http://localhost:5173

## Environment Variables Reference

### Backend (.env or environment variables)

```env
GOOGLE_APPLICATION_CREDENTIALS=../service-account.json
FIRESTORE_COLLECTION_ID=NOVA
FIRESTORE_SUBCOLLECTION_ID=rahul.malu
FIRESTORE_EVENT_DOC_ID=current-event
ADMIN_PASSWORD=rahul@malu
PORT=8080
CORS_ORIGIN=http://localhost:5173
```

### Frontend (.env.local)

```env
VITE_API_URL=http://localhost:8080/api
```

## Verification

1. **Check Backend Health:**
   ```powershell
   Invoke-WebRequest -Uri "http://localhost:8080/health"
   ```
   Should return: `{"status":"ok"}`

2. **Check Backend API:**
   ```powershell
   Invoke-WebRequest -Uri "http://localhost:8080/api/attendees/count"
   ```
   Should return: `{"count":0}` (if no attendees yet)

3. **Check Frontend:**
   - Open http://localhost:5173
   - Should see the NOVA hero section

