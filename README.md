# Rising Stars Football League (RSFL) Platform

A full-stack sports management platform built with React, Vite, Tailwind CSS, and Firebase.

## Features

- **Public Site**: Home, Tournaments, Teams, Players, Fixtures, Match Details, Live Stream, Gallery, and About.
- **Admin Dashboard**: Complete content management system protected by Firebase Auth.
- **User Role Management**: Super Admin, Administrator, Media Manager, Tournament Manager, and Viewer roles with strict access control.
- **Audit Logs**: Track user actions in the dashboard.

## Installation

1. **Clone the repository**:
   \`\`\`bash
   git clone <your-repo-url>
   cd <your-repo-name>
   \`\`\`

2. **Install dependencies**:
   \`\`\`bash
   npm install
   \`\`\`

## Firebase Setup

1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Create a new project.
3. Enable **Authentication** (Email/Password provider).
4. Enable **Firestore Database** and start in test mode (update security rules for production).
5. Enable **Firebase Storage**.
6. Register a Web App in your Firebase project to get the config credentials.

## Environment Variables

Create a `.env.local` file in the root of your project based on the `.env.local.example` file provided:

\`\`\`env
# .env.local
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
VITE_FIREBASE_DATABASE_ID=(default)
\`\`\`

> **Note**: For Vercel deployment, prefix variables with `VITE_` or `NEXT_PUBLIC_` depending on your build framework settings (we use Vite, so `VITE_` is correct).

## Running Locally

1. Start the development server:
   \`\`\`bash
   npm run dev
   \`\`\`
2. Open your browser and navigate to \`http://localhost:3000\`.
3. To test the build:
   \`\`\`bash
   npm run build
   npm run preview
   \`\`\`

## Initial Admin Setup (First Time)

Since the app relies on Firebase Auth and Firestore for roles:
1. Sign up a new user via Firebase Console or create a temporary signup script.
2. Go to Firestore Database.
3. Create a collection named `users`.
4. Create a document with the Document ID matching the Auth User UID.
5. Add fields:
   - `name`: (string) Your Name
   - `email`: (string) Your Email
   - `role`: (string) "Super Admin"
   - `status`: (string) "Active"

## Deploying to Vercel

The project is configured to be deployed easily on Vercel without changing any code.

1. Push your code to GitHub.
2. Log in to [Vercel](https://vercel.com/) and click **Add New Project**.
3. Import your GitHub repository.
4. **Framework Preset**: Vercel should auto-detect **Vite**.
5. **Environment Variables**: Add all your Firebase credentials in the Vercel dashboard:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - etc.
6. Click **Deploy**. Vercel will run `npm run build` and publish your app.

## Updating the Website

When you make changes to the code:
1. Commit and push your changes to the main branch on GitHub.
2. Vercel will automatically trigger a new build and deploy the updates.

## Updating Firebase

If you need to change your database structure or security rules:
- **Firestore Rules**: Can be updated directly in the Firebase Console (Firestore -> Rules).
- **Storage Rules**: Can be updated in the Firebase Console (Storage -> Rules).

**Sample secure Firestore rules:**
\`\`\`text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      // Only Super Admins can write to users collection, everyone can read for now (or restrict)
      allow read: if request.auth != null;
      allow write: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'Super Admin';
    }
    match /{document=**} {
      // Adjust based on collection needs
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
\`\`\`
