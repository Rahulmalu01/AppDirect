package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	firebase "firebase.google.com/go/v4"
	"firebase.google.com/go/v4/auth"
	"github.com/gorilla/mux"
	"github.com/rs/cors"
	"google.golang.org/api/option"
)

var (
	firestoreClient *FirestoreClient
	authClient      *auth.Client
	adminPassword   string
	collectionID    string
	subCollectionID string
)

func main() {
	// Load environment variables
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	adminPassword = os.Getenv("ADMIN_PASSWORD")
	if adminPassword == "" {
		adminPassword = "admin123" // Default password for development
		log.Println("Warning: Using default admin password. Set ADMIN_PASSWORD env variable for production.")
	}

	collectionID = os.Getenv("FIRESTORE_COLLECTION_ID")
	if collectionID == "" {
		collectionID = "events"
	}

	subCollectionID = os.Getenv("FIRESTORE_SUBCOLLECTION_ID")
	if subCollectionID == "" {
		subCollectionID = "attendees"
	}

	// Initialize Firebase
	serviceAccountPath := os.Getenv("GOOGLE_APPLICATION_CREDENTIALS")
	if serviceAccountPath == "" {
		serviceAccountPath = os.Getenv("FIREBASE_SERVICE_ACCOUNT_PATH")
		if serviceAccountPath == "" {
			// Try multiple possible paths
			if _, err := os.Stat("../service-account.json"); err == nil {
				serviceAccountPath = "../service-account.json"
			} else if _, err := os.Stat("service-account.json"); err == nil {
				serviceAccountPath = "service-account.json"
			} else {
				serviceAccountPath = "../service-account.json" // Default fallback
			}
		}
	}

	// Verify file exists
	if _, err := os.Stat(serviceAccountPath); os.IsNotExist(err) {
		log.Fatalf("Service account file not found at: %s", serviceAccountPath)
	}

	log.Printf("Using service account file: %s", serviceAccountPath)

	ctx := context.Background()
	opt := option.WithCredentialsFile(serviceAccountPath)
	app, err := firebase.NewApp(ctx, nil, opt)
	if err != nil {
		log.Fatalf("Error initializing Firebase app: %v", err)
	}

	// Initialize Firestore client
	firestoreClient, err = NewFirestoreClient(ctx, app)
	if err != nil {
		log.Fatalf("Error initializing Firestore client: %v", err)
	}

	// Initialize Auth client
	authClient, err = app.Auth(ctx)
	if err != nil {
		log.Fatalf("Error initializing Auth client: %v", err)
	}

	log.Println("Firebase initialized successfully")

	// Setup router
	router := mux.NewRouter()

	// API routes
	api := router.PathPrefix("/api").Subrouter()

	// Attendees endpoints
	api.HandleFunc("/attendees", getAttendees).Methods("GET")
	api.HandleFunc("/attendees", createAttendee).Methods("POST")
	api.HandleFunc("/attendees/count", getAttendeeCount).Methods("GET")
	api.HandleFunc("/attendees/designation-breakdown", getDesignationBreakdown).Methods("GET")

	// Speakers endpoints
	api.HandleFunc("/speakers", getSpeakers).Methods("GET")
	api.HandleFunc("/speakers/{id}", getSpeaker).Methods("GET")
	api.HandleFunc("/speakers", createSpeaker).Methods("POST")
	api.HandleFunc("/speakers/{id}", updateSpeaker).Methods("PUT")
	api.HandleFunc("/speakers/{id}", deleteSpeaker).Methods("DELETE")

	// Sessions endpoints
	api.HandleFunc("/sessions", getSessions).Methods("GET")
	api.HandleFunc("/sessions/{id}", getSession).Methods("GET")
	api.HandleFunc("/sessions", createSession).Methods("POST")
	api.HandleFunc("/sessions/{id}", updateSession).Methods("PUT")
	api.HandleFunc("/sessions/{id}", deleteSession).Methods("DELETE")

	// Admin endpoints
	api.HandleFunc("/admin/login", adminLogin).Methods("POST")

	// Health check
	router.HandleFunc("/health", healthCheck).Methods("GET")

	// CORS configuration
	corsHandler := cors.New(cors.Options{
		AllowedOrigins: []string{
			os.Getenv("CORS_ORIGIN"),
			"http://localhost:5173",
			"http://localhost:3000",
		},
		AllowedMethods: []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders: []string{"Content-Type", "Authorization"},
		AllowCredentials: true,
	})

	handler := corsHandler.Handler(router)

	// Start server
	server := &http.Server{
		Addr:         ":" + port,
		Handler:      handler,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	log.Printf("Server starting on port %s", port)
	if err := server.ListenAndServe(); err != nil {
		log.Fatalf("Server failed to start: %v", err)
	}
}

func healthCheck(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	fmt.Fprint(w, `{"status":"ok"}`)
}

