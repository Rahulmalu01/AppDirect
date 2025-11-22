# NOVA Event Management Platform - Setup Guide

## Quick Start

### Prerequisites
- Node.js 18+ and npm/yarn
- Go 1.21+
- Firebase project with Firestore enabled
- Service account JSON file from Firebase

### 1. Clone and Setup Environment

```bash
# Copy environment template
cp .env.local.example .env.local  # Create this file with your values

# Place your Firebase service account JSON file
# Copy service-account.json to the root directory
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Firebase Configuration
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_SERVICE_ACCOUNT_PATH=./service-account.json
FIRESTORE_COLLECTION_ID=events
FIRESTORE_SUBCOLLECTION_ID=attendees
FIRESTORE_EVENT_DOC_ID=current-event

# Server Configuration
PORT=8080
CORS_ORIGIN=http://localhost:5173

# Admin Password (should be hashed in production)
ADMIN_PASSWORD=your-secure-password

# Frontend
VITE_API_URL=http://localhost:8080/api
```

### 3. Install Dependencies

#### Frontend
```bash
cd frontend
npm install
```

#### Backend
```bash
cd backend
go mod download
```

### 4. Run the Application

#### Option 1: Run Separately

**Terminal 1 - Backend:**
```bash
cd backend
# Set environment variables or export them
export GOOGLE_APPLICATION_CREDENTIALS="../service-account.json"
export ADMIN_PASSWORD="your-password"
export PORT=8080

go run main.go firestore.go handlers.go
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

#### Option 2: Using Docker Compose

```bash
# Make sure service-account.json is in the root directory
docker-compose up --build
```

### 5. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8080/api
- **Admin Panel**: http://localhost:5173/admin

### 6. Initial Setup in Admin Panel

1. Navigate to `/admin`
2. Login with the password set in `ADMIN_PASSWORD`
3. Go to "Speakers" tab and add speakers
4. Go to "Sessions" tab and add sessions (associate with speakers)
5. View attendees and statistics in respective tabs

## Firestore Database Structure

The application uses the following Firestore structure:

```
events (collection)
  └── current-event (document) [or FIRESTORE_EVENT_DOC_ID]
      └── attendees (subcollection)
          ├── {attendee-id}
          └── ...
  └── data (document)
      ├── speakers (subcollection)
      │   ├── {speaker-id}
      │   └── ...
      └── sessions (subcollection)
          ├── {session-id}
          └── ...
```

## API Endpoints

### Public Endpoints
- `GET /api/attendees/count` - Get attendee count
- `POST /api/attendees` - Register new attendee
- `GET /api/speakers` - Get all speakers
- `GET /api/sessions` - Get all sessions

### Admin Endpoints (Require JWT Token)
- `POST /api/admin/login` - Admin login
- `GET /api/attendees` - Get all attendees
- `GET /api/attendees/designation-breakdown` - Get statistics
- `POST /api/speakers` - Create speaker
- `PUT /api/speakers/{id}` - Update speaker
- `DELETE /api/speakers/{id}` - Delete speaker
- `POST /api/sessions` - Create session
- `PUT /api/sessions/{id}` - Update session
- `DELETE /api/sessions/{id}` - Delete session

## Security Notes

⚠️ **Important Security Considerations:**

1. **Never commit sensitive files:**
   - `service-account.json`
   - `.env` files
   - Any files containing secrets

2. **Production Recommendations:**
   - Use environment variables for all secrets
   - Hash admin passwords (currently plain text for simplicity)
   - Use a proper JWT secret (currently hardcoded)
   - Enable CORS properly for production domains
   - Use HTTPS in production
   - Implement rate limiting
   - Add input validation and sanitization

3. **Firebase Security Rules:**
   - Set up proper Firestore security rules
   - Restrict access to collections based on authentication

## Troubleshooting

### Backend won't start
- Check if `service-account.json` path is correct
- Verify Firebase project ID matches your service account
- Ensure Firestore is enabled in Firebase Console

### Frontend can't connect to backend
- Check if backend is running on port 8080
- Verify `VITE_API_URL` in environment variables
- Check CORS settings in backend

### Admin login fails
- Verify `ADMIN_PASSWORD` is set correctly
- Check browser console for errors
- Ensure JWT token is being stored in localStorage

## Development Tips

- Frontend hot-reloads automatically on file changes
- Backend requires restart after code changes
- Use browser DevTools to inspect API requests
- Check Firestore Console to view database changes in real-time

