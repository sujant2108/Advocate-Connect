# Advocate-Connect

Finding a lawyer usually means asking around and hoping for the best, so I built Advocate-Connect to make it easier. You can search advocates, check their experience and reviews, and request an appointment.

## Features

**Clients can**
- Sign up with email (with verification) or Google
- Search by name and filter by specialization, location, experience and verification
- View profiles and add, edit or delete reviews
- Book appointments (you can cancel within 10 minutes)
- Save favorite advocates
- Describe a legal problem and get AI suggestions for advocates

**Advocates can**
- Create a profile with their Bar Council ID
- Accept or reject appointment requests

**Admin can**
- Verify, suspend or remove advocates

New advocate profiles start as pending, and Firestore rules stop advocates from verifying themselves.

## Built with

- Next.js 15, React 18 and TypeScript
- Tailwind CSS and Radix UI
- Firebase Authentication and Firestore
- Genkit with Gemini 2.5 Flash
- React Hook Form and Zod

## How to run

You need Node.js 20, a Gemini API key, and a Firebase project with Firestore, Email/Password and Google sign-in turned on.

```bash
git clone https://github.com/sujant2108/Advocate-Connect.git
cd Advocate-Connect
npm install
```

Create a `.env.local` file in the main folder:

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
FIREBASE_SERVICE_ACCOUNT=
GEMINI_API_KEY=
```

Deploy the rules in `firestore.rules`, then run:

```bash
npm run dev
```

Open http://localhost:3000.

**Admin setup:** the admin account is hardcoded for now. Put your email in `src/app/admin/page.tsx` and your user ID in `firestore.rules`.

## Folders

```
src/
├── app/          # pages and routes
├── components/   # reusable UI
├── ai/           # AI recommendation flow
├── firebase/     # Firebase setup and hooks
└── lib/          # types, utilities, sample data
```

## Author

Sujan Tandale
