# Backend (MongoDB) - Sample

This backend implements the nominations API using MongoDB (Mongoose).
Endpoints included:
- POST /login
- GET /nominations
- GET /nominations/:Id
- POST /addnew
- PUT /update/:Id
- PUT /deleteStatus/:Id  (protected - requires Authorization header)
- GET /deletedNominations
- POST /upload
- GET /audits

Quick start (local with Docker MongoDB):
1. Ensure Docker is installed.
2. From this folder run: `docker compose up -d`
3. Install dependencies: `npm install`
4. Copy `.env.example` to `.env` and adjust if needed.
5. Start server: `npm start`
6. Start Angular frontend and point to http://localhost:3000 for API calls.

Quick start (no Docker - requires local MongoDB):
1. Ensure MongoDB is running locally on default port.
2. Install dependencies and start as above.
