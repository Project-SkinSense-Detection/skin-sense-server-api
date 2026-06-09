# SkinSense - Backend API Server

This repository contains the backend service for **SkinSense**, an end-to-end web application that provides skin disease classification, AI-powered explanations, and an interactive community forum.

The server is built with **Node.js** and **Express.js**, utilizing a modular architecture. It handles user authentication, connects with the deployed Deep Learning model for image classification, integrates with Google's Generative AI (Gemini) for treatment recommendations, and manages forum interactions.

---

## Tech Stack & Services

* **Runtime:** Node.js
* **Framework:** Express.js 5
* **Database:** Firebase Firestore (via Firebase Admin SDK)
* **Auth:** Firebase Admin SDK (token verification)
* **Image Storage:** Cloudinary
* **AI Integration:** Google Gemini API (`@google/generative-ai`)
* **Validation:** Joi
* **Architecture:** Repository Pattern with Service Layer
* **Module System:** ES Modules (`"type": "module"`)

---

## 🔐 Environment Variables

Before running the server, copy the `.env.example` file, rename it to `.env`, and fill in the required values.

> ⚠️ The backend uses **Firebase Admin SDK** (server-side), so it requires a **service account credential** — not the client-side Firebase config keys used in the frontend.

| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | The port your server will run on | `3000` |
| `FRONTEND_URL` | Frontend origin allowed by CORS | `http://localhost:3000` |
| `FIREBASE_PROJECT_ID` | Firebase project ID | `skinsense-app` |
| `FIREBASE_PRIVATE_KEY_ID` | Service account private key ID | `abc123...` |
| `FIREBASE_PRIVATE_KEY` | Service account private key (PEM format) | `-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n` |
| `FIREBASE_CLIENT_EMAIL` | Service account client email | `firebase-adminsdk-xxx@project.iam.gserviceaccount.com` |
| `FIREBASE_CLIENT_ID` | Service account client ID | `1234567890` |
| `FIREBASE_CLIENT_X509` | Service account x509 cert URL | `https://www.googleapis.com/robot/...` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `dyxxxxx` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `123456789012345` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `abc123def456...` |
| `GEMINI_API_KEY` | Google Gemini API key for AI generation | `AIzaSyC...` |
| `AI_MODEL_API_URL` | Endpoint of the deployed AI classification model | `https://...` |

---

## 🚀 Installation & Setup

Follow these steps to set up the backend environment locally:

**1. Clone the repository**
```bash
git clone https://github.com/your-org/skin-detection-server.git
cd skin-detection-server
```

**2. Install dependencies**
```bash
npm install
```

**3. Configure environment variables**
```bash
cp .env.example .env
# Open .env and fill in your specific keys based on the table above
```

**4. Start the server**

For development:
```bash
npm run server-dev
```

For production:
```bash
npm run server-prod
```

*The server runs on `http://localhost:3000` by default, or on your configured `PORT`.*

> In production mode (`NODE_ENV=production`), the server binds to `0.0.0.0` (all interfaces) instead of `localhost`.

---

## 📡 API Documentation

The API is structured around three main modules: **Auth**, **Detection**, and **Forum**.

### Authentication

The server uses two middleware guards:

| Middleware | Behavior |
| :--- | :--- |
| `requireAuth` | Requires a valid Firebase ID token in `Authorization: Bearer <token>`. Rejects anonymous tokens. |
| `optionalAuth` | Requires a valid Firebase ID token (including anonymous tokens). Populates `req.user.isAnonymous`. |

### Response Envelope

All responses follow a consistent JSON structure:

```json
{
  "code": 200,
  "status": "success",
  "message": "Human-readable message",
  "data": { }
}
```

---

### 1. Authentication (`/auth`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/google` | `requireAuth` | Verifies the Firebase ID token and registers the user if they are new. Automatically updates the user's display name and profile photo if they have changed since last login. |

---

### 2. Detection & AI (`/detection`)

All detection endpoints require a valid token (including anonymous). Passed via `optionalAuth`.

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/` | `optionalAuth` | Accepts `image_URL` and `cloudinary_public_id` in the request body. Fetches the image, sends it to the AI model server, and saves the detection record. Anonymous users' results are saved with `is_anonymous: true` and are not included in history. |
| `GET` | `/` | `optionalAuth` | Returns all past detection records for the authenticated user (identified by `uid`). |
| `POST` | `/recommendation` | `optionalAuth` | Accepts a `detections` array (each with `label` and `confidence`) and returns an AI-generated recommendation from Gemini in four fields: `deskripsi`, `penanganan`, `obat_bebas`, `peringatan`. |

**Request body for `POST /`:**
```json
{
  "image_URL": "https://res.cloudinary.com/...",
  "cloudinary_public_id": "skinsense/abc123"
}
```

**Request body for `POST /recommendation`:**
```json
{
  "detections": [
    { "label": "Melanoma", "confidence": 87.5 },
    { "label": "Nevus", "confidence": 8.2 }
  ]
}
```

---

### 3. Forum (`/forum`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/posts` | `requireAuth` | Create a new discussion thread. |
| `GET` | `/posts` | `optionalAuth` | Retrieve all discussion threads. |
| `GET` | `/posts/search` | `optionalAuth` | Search threads by `title` and/or `tags` (comma-separated) via query parameters. |
| `GET` | `/posts/me` | `requireAuth` | Retrieve all threads created by the authenticated user. |
| `GET` | `/posts/:id` | `optionalAuth` | Retrieve a single thread with author info and an `is_author` flag. |
| `PUT` | `/posts/:id` | `requireAuth` | Update a thread. Only the original author is permitted. |
| `DELETE` | `/posts/:id` | `requireAuth` | Delete a thread and its associated Cloudinary image (if any). Only the original author is permitted. |
| `POST` | `/posts/:postId/comments` | `requireAuth` | Add a comment to a thread. |
| `GET` | `/posts/:postId/comments` | `requireAuth` | Retrieve all comments for a thread, enriched with author info and an `is_author` flag per comment. |
| `PUT` | `/posts/:postId/comments/:commentId` | `requireAuth` | Update a comment. Only the comment author is permitted. |
| `DELETE` | `/posts/:postId/comments/:commentId` | `requireAuth` | Delete a comment. Only the comment author is permitted. |
| `POST` | `/posts/:postId/vote` | `requireAuth` | Toggle an upvote or downvote on a post. Voting the same type twice removes the vote. |

**Request body for `POST /posts`** and **`PUT /posts/:id`:**
```json
{
  "title": "string (5–100 chars, required)",
  "content": "string (min 10 chars, required)",
  "tags": ["string", "..."] ,
  "image_URL": "https://... (optional)",
  "cloudinary_public_id": "string (optional)"
}
```

**Query parameters for `GET /posts/search`:**
```
?title=acne&tags=obat,kulit
```

**Request body for `POST /posts/:postId/vote`:**
```json
{
  "type": "upvote"
}
```
> Valid values for `type`: `"upvote"` or `"downvote"`. Sending the same type as an existing vote removes it (toggle behavior).

---

## 📁 Directory Structure

```text
skin-detection-server/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── src/
    ├── server.js               # Application entry point — starts the HTTP server
    ├── config/                 # Third-party service configurations
    │   ├── cloudinary.js       # Cloudinary SDK setup
    │   ├── firebase.js         # Firebase Admin SDK setup & Firestore connection
    │   └── gemini.js           # Google Gemini API setup
    ├── exceptions/             # Custom error classes
    │   ├── client_error.js     # Base class for 4xx errors
    │   ├── invariant_error.js  # 400 validation errors
    │   ├── not_found.js        # 404 errors
    │   └── index.js            # Re-exports all exception classes
    ├── middlewares/            # Express middlewares
    │   ├── auth.js             # requireAuth & optionalAuth token guards
    │   ├── error.js            # Global error handler
    │   └── validate.js         # Joi schema validation middleware
    ├── repositories/           # Data access layer — all Firestore operations
    │   ├── comment_repository.js
    │   ├── detection_repository.js
    │   ├── post_repository.js
    │   ├── user_repository.js
    │   └── vote_repository.js
    ├── server/
    │   └── index.js            # Express app setup — middleware, routes, error handler
    ├── services/               # Business logic and routing, organized by domain
    │   ├── auth/
    │   │   ├── controllers/
    │   │   │   └── auth_controller.js
    │   │   └── routes/
    │   │       └── index.js
    │   ├── detection/
    │   │   ├── controllers/
    │   │   │   ├── ai_controller.js        # Handles Gemini recommendation
    │   │   │   └── detection_controller.js # Handles image upload & AI model call
    │   │   ├── routes/
    │   │   │   └── index.js
    │   │   └── validator/
    │   │       └── schema.js
    │   └── forum/
    │       ├── controllers/
    │       │   ├── comment_controller.js   # CRUD for comments
    │       │   ├── forum_controller.js     # CRUD + search for posts
    │       │   └── vote_controller.js      # Toggle vote on posts
    │       ├── routes/
    │       │   └── index.js
    │       └── validator/
    │           └── schema.js
    └── utils/                  # Shared helper utilities
        ├── ai_api.js           # Fetches image from URL and forwards it to the AI model server
        ├── cloudinary_helper.js
        └── response.js         # Standardized API response formatter
```

---

## 📝 Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| Development | `npm run start` | Start the server with Node.js |
| Production | `npm run dev` | Start with `NODE_ENV=production` (binds to `0.0.0.0`) |