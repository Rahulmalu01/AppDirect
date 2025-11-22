package main

import (
	"context"
	"fmt"
	"os"

	firebase "firebase.google.com/go/v4"
	"cloud.google.com/go/firestore"
)

type FirestoreClient struct {
	client     *firestore.Client
	ctx        context.Context
	collection string
	subCollection string
}

func NewFirestoreClient(ctx context.Context, app *firebase.App) (*FirestoreClient, error) {
	client, err := app.Firestore(ctx)
	if err != nil {
		return nil, fmt.Errorf("error getting Firestore client: %w", err)
	}

	return &FirestoreClient{
		client:        client,
		ctx:           ctx,
		collection:    os.Getenv("FIRESTORE_COLLECTION_ID"),
		subCollection: os.Getenv("FIRESTORE_SUBCOLLECTION_ID"),
	}, nil
}

func (fc *FirestoreClient) getCollectionRef() *firestore.CollectionRef {
	if fc.collection == "" {
		fc.collection = "events"
	}
	return fc.client.Collection(fc.collection)
}

func (fc *FirestoreClient) getSubCollectionRef(docID string) *firestore.CollectionRef {
	if fc.subCollection == "" {
		fc.subCollection = "attendees"
	}
	return fc.getCollectionRef().Doc(docID).Collection(fc.subCollection)
}

func (fc *FirestoreClient) getSpeakersCollectionRef() *firestore.CollectionRef {
	col := fc.getCollectionRef()
	return col.Doc("data").Collection("speakers")
}

func (fc *FirestoreClient) getSessionsCollectionRef() *firestore.CollectionRef {
	col := fc.getCollectionRef()
	return col.Doc("data").Collection("sessions")
}

func (fc *FirestoreClient) Close() error {
	return fc.client.Close()
}

// Helper to get document ID from environment or use default
func getEventDocID() string {
	docID := os.Getenv("FIRESTORE_EVENT_DOC_ID")
	if docID == "" {
		docID = "current-event"
	}
	return docID
}

