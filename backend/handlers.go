package main

import (
	"encoding/json"
	"net/http"
	"time"

	"github.com/golang-jwt/jwt/v4"
	"github.com/gorilla/mux"
	"google.golang.org/api/iterator"
)

// Types
type Attendee struct {
	ID          string    `json:"id,omitempty" firestore:"id,omitempty"`
	Name        string    `json:"name" firestore:"name"`
	Email       string    `json:"email" firestore:"email"`
	Designation string    `json:"designation" firestore:"designation"`
	CreatedAt   time.Time `json:"createdAt,omitempty" firestore:"createdAt,omitempty"`
}

type Speaker struct {
	ID       string `json:"id,omitempty" firestore:"id,omitempty"`
	Name     string `json:"name" firestore:"name"`
	Bio      string `json:"bio" firestore:"bio"`
	Image    string `json:"image,omitempty" firestore:"image,omitempty"`
	Company  string `json:"company,omitempty" firestore:"company,omitempty"`
	Position string `json:"position,omitempty" firestore:"position,omitempty"`
}

type Session struct {
	ID          string `json:"id,omitempty" firestore:"id,omitempty"`
	Title       string `json:"title" firestore:"title"`
	Description string `json:"description" firestore:"description"`
	Time        string `json:"time" firestore:"time"`
	Duration    string `json:"duration" firestore:"duration"`
	SpeakerID   string `json:"speakerId" firestore:"speakerId"`
	Speaker     *Speaker `json:"speaker,omitempty" firestore:"-"`
}

type DesignationBreakdown struct {
	Designation string `json:"designation"`
	Count       int    `json:"count"`
}

type LoginRequest struct {
	Password string `json:"password"`
}

type LoginResponse struct {
	Token string `json:"token"`
}

type ErrorResponse struct {
	Error string `json:"error"`
}

func respondWithError(w http.ResponseWriter, code int, message string) {
	respondWithJSON(w, code, ErrorResponse{Error: message})
}

func respondWithJSON(w http.ResponseWriter, code int, payload interface{}) {
	response, _ := json.Marshal(payload)
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	w.Write(response)
}

// Middleware for admin authentication
func adminMiddleware(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		token := r.Header.Get("Authorization")
		if token == "" {
			respondWithError(w, http.StatusUnauthorized, "Missing authorization token")
			return
		}

		// Remove "Bearer " prefix if present
		if len(token) > 7 && token[:7] == "Bearer " {
			token = token[7:]
		}

		parsedToken, err := jwt.Parse(token, func(token *jwt.Token) (interface{}, error) {
			return []byte("nova-secret-key"), nil // In production, use env variable
		})

		if err != nil || !parsedToken.Valid {
			respondWithError(w, http.StatusUnauthorized, "Invalid token")
			return
		}

		next(w, r)
	}
}

// Helper function to validate JWT token
func validateToken(r *http.Request) bool {
	token := r.Header.Get("Authorization")
	if token == "" || len(token) <= 7 || token[:7] != "Bearer " {
		return false
	}
	
	token = token[7:]
	parsedToken, err := jwt.Parse(token, func(token *jwt.Token) (interface{}, error) {
		return []byte("nova-secret-key"), nil // In production, use env variable
	})
	
	return err == nil && parsedToken.Valid
}

// Attendees handlers
func getAttendees(w http.ResponseWriter, r *http.Request) {
	// Check admin auth
	if !validateToken(r) {
		respondWithError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	eventDocID := getEventDocID()
	iter := firestoreClient.getSubCollectionRef(eventDocID).Documents(firestoreClient.ctx)
	defer iter.Stop()

	var attendees []Attendee
	for {
		doc, err := iter.Next()
		if err == iterator.Done {
			break
		}
		if err != nil {
			respondWithError(w, http.StatusInternalServerError, "Error fetching attendees")
			return
		}

		var attendee Attendee
		if err := doc.DataTo(&attendee); err != nil {
			continue
		}
		attendee.ID = doc.Ref.ID
		attendees = append(attendees, attendee)
	}

	respondWithJSON(w, http.StatusOK, attendees)
}

func createAttendee(w http.ResponseWriter, r *http.Request) {
	var attendee Attendee
	if err := json.NewDecoder(r.Body).Decode(&attendee); err != nil {
		respondWithError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	if attendee.Name == "" || attendee.Email == "" || attendee.Designation == "" {
		respondWithError(w, http.StatusBadRequest, "Missing required fields")
		return
	}

	attendee.CreatedAt = time.Now()
	eventDocID := getEventDocID()
	docRef, _, err := firestoreClient.getSubCollectionRef(eventDocID).Add(firestoreClient.ctx, attendee)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Error creating attendee")
		return
	}

	attendee.ID = docRef.ID
	respondWithJSON(w, http.StatusCreated, attendee)
}

func getAttendeeCount(w http.ResponseWriter, r *http.Request) {
	eventDocID := getEventDocID()
	iter := firestoreClient.getSubCollectionRef(eventDocID).Documents(firestoreClient.ctx)
	defer iter.Stop()

	count := 0
	for {
		_, err := iter.Next()
		if err == iterator.Done {
			break
		}
		if err != nil {
			respondWithError(w, http.StatusInternalServerError, "Error counting attendees")
			return
		}
		count++
	}

	respondWithJSON(w, http.StatusOK, map[string]int{"count": count})
}

func getDesignationBreakdown(w http.ResponseWriter, r *http.Request) {
	// Check admin auth
	if !validateToken(r) {
		respondWithError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	eventDocID := getEventDocID()
	iter := firestoreClient.getSubCollectionRef(eventDocID).Documents(firestoreClient.ctx)
	defer iter.Stop()

	designationMap := make(map[string]int)
	for {
		doc, err := iter.Next()
		if err == iterator.Done {
			break
		}
		if err != nil {
			respondWithError(w, http.StatusInternalServerError, "Error fetching attendees")
			return
		}

		var attendee Attendee
		if err := doc.DataTo(&attendee); err != nil {
			continue
		}
		designationMap[attendee.Designation]++
	}

	var breakdown []DesignationBreakdown
	for designation, count := range designationMap {
		breakdown = append(breakdown, DesignationBreakdown{
			Designation: designation,
			Count:       count,
		})
	}

	respondWithJSON(w, http.StatusOK, breakdown)
}

// Speakers handlers
func getSpeakers(w http.ResponseWriter, r *http.Request) {
	iter := firestoreClient.getSpeakersCollectionRef().Documents(firestoreClient.ctx)
	defer iter.Stop()

	var speakers []Speaker
	for {
		doc, err := iter.Next()
		if err == iterator.Done {
			break
		}
		if err != nil {
			respondWithError(w, http.StatusInternalServerError, "Error fetching speakers")
			return
		}

		var speaker Speaker
		if err := doc.DataTo(&speaker); err != nil {
			continue
		}
		speaker.ID = doc.Ref.ID
		speakers = append(speakers, speaker)
	}

	respondWithJSON(w, http.StatusOK, speakers)
}

func getSpeaker(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	id := vars["id"]

	doc, err := firestoreClient.getSpeakersCollectionRef().Doc(id).Get(firestoreClient.ctx)
	if err != nil {
		respondWithError(w, http.StatusNotFound, "Speaker not found")
		return
	}

	var speaker Speaker
	if err := doc.DataTo(&speaker); err != nil {
		respondWithError(w, http.StatusInternalServerError, "Error parsing speaker")
		return
	}
	speaker.ID = doc.Ref.ID

	respondWithJSON(w, http.StatusOK, speaker)
}

func createSpeaker(w http.ResponseWriter, r *http.Request) {
	// Check admin auth
	if !validateToken(r) {
		respondWithError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	var speaker Speaker
	if err := json.NewDecoder(r.Body).Decode(&speaker); err != nil {
		respondWithError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	if speaker.Name == "" || speaker.Bio == "" {
		respondWithError(w, http.StatusBadRequest, "Missing required fields")
		return
	}

	docRef, _, err := firestoreClient.getSpeakersCollectionRef().Add(firestoreClient.ctx, speaker)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Error creating speaker")
		return
	}

	speaker.ID = docRef.ID
	respondWithJSON(w, http.StatusCreated, speaker)
}

func updateSpeaker(w http.ResponseWriter, r *http.Request) {
	// Check admin auth
	if !validateToken(r) {
		respondWithError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	vars := mux.Vars(r)
	id := vars["id"]

	var speaker Speaker
	if err := json.NewDecoder(r.Body).Decode(&speaker); err != nil {
		respondWithError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	_, err := firestoreClient.getSpeakersCollectionRef().Doc(id).Set(firestoreClient.ctx, speaker)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Error updating speaker")
		return
	}

	speaker.ID = id
	respondWithJSON(w, http.StatusOK, speaker)
}

func deleteSpeaker(w http.ResponseWriter, r *http.Request) {
	// Check admin auth
	if !validateToken(r) {
		respondWithError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	vars := mux.Vars(r)
	id := vars["id"]

	_, err := firestoreClient.getSpeakersCollectionRef().Doc(id).Delete(firestoreClient.ctx)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Error deleting speaker")
		return
	}

	respondWithJSON(w, http.StatusOK, map[string]string{"message": "Speaker deleted"})
}

// Sessions handlers
func getSessions(w http.ResponseWriter, r *http.Request) {
	iter := firestoreClient.getSessionsCollectionRef().Documents(firestoreClient.ctx)
	defer iter.Stop()

	var sessions []Session
	for {
		doc, err := iter.Next()
		if err == iterator.Done {
			break
		}
		if err != nil {
			respondWithError(w, http.StatusInternalServerError, "Error fetching sessions")
			return
		}

		var session Session
		if err := doc.DataTo(&session); err != nil {
			continue
		}
		session.ID = doc.Ref.ID
		sessions = append(sessions, session)
	}

	respondWithJSON(w, http.StatusOK, sessions)
}

func getSession(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	id := vars["id"]

	doc, err := firestoreClient.getSessionsCollectionRef().Doc(id).Get(firestoreClient.ctx)
	if err != nil {
		respondWithError(w, http.StatusNotFound, "Session not found")
		return
	}

	var session Session
	if err := doc.DataTo(&session); err != nil {
		respondWithError(w, http.StatusInternalServerError, "Error parsing session")
		return
	}
	session.ID = doc.Ref.ID

	respondWithJSON(w, http.StatusOK, session)
}

func createSession(w http.ResponseWriter, r *http.Request) {
	// Check admin auth
	if !validateToken(r) {
		respondWithError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	var session Session
	if err := json.NewDecoder(r.Body).Decode(&session); err != nil {
		respondWithError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	if session.Title == "" || session.Description == "" || session.SpeakerID == "" {
		respondWithError(w, http.StatusBadRequest, "Missing required fields")
		return
	}

	docRef, _, err := firestoreClient.getSessionsCollectionRef().Add(firestoreClient.ctx, session)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Error creating session")
		return
	}

	session.ID = docRef.ID
	respondWithJSON(w, http.StatusCreated, session)
}

func updateSession(w http.ResponseWriter, r *http.Request) {
	// Check admin auth
	if !validateToken(r) {
		respondWithError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	vars := mux.Vars(r)
	id := vars["id"]

	var session Session
	if err := json.NewDecoder(r.Body).Decode(&session); err != nil {
		respondWithError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	_, err := firestoreClient.getSessionsCollectionRef().Doc(id).Set(firestoreClient.ctx, session)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Error updating session")
		return
	}

	session.ID = id
	respondWithJSON(w, http.StatusOK, session)
}

func deleteSession(w http.ResponseWriter, r *http.Request) {
	// Check admin auth
	if !validateToken(r) {
		respondWithError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	vars := mux.Vars(r)
	id := vars["id"]

	_, err := firestoreClient.getSessionsCollectionRef().Doc(id).Delete(firestoreClient.ctx)
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Error deleting session")
		return
	}

	respondWithJSON(w, http.StatusOK, map[string]string{"message": "Session deleted"})
}

// Admin handlers
func adminLogin(w http.ResponseWriter, r *http.Request) {
	var req LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		respondWithError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	if req.Password != adminPassword {
		respondWithError(w, http.StatusUnauthorized, "Invalid password")
		return
	}

	// Generate JWT token
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"admin": true,
		"exp":   time.Now().Add(time.Hour * 24).Unix(),
	})

	tokenString, err := token.SignedString([]byte("nova-secret-key")) // In production, use env variable
	if err != nil {
		respondWithError(w, http.StatusInternalServerError, "Error generating token")
		return
	}

	respondWithJSON(w, http.StatusOK, LoginResponse{Token: tokenString})
}

