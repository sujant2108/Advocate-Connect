# Advocate-Connect

I built Advocate-Connect to make finding a lawyer a bit easier. Most people just ask around and hope for the best. Here you can search advocates, check their experience and reviews, and request an appointment.

## What you can do

**For clients**
- Sign up with email and password (with a verification email) or with Google
- Search advocates by name and filter by specialization, location, experience and verification status
- View profiles and write, edit or delete reviews
- Request appointments, and cancel within 10 minutes of booking
- Save advocates to favorites
- Describe a legal problem and get AI-generated advocate suggestions (Google Gemini via Genkit)

**For advocates**
- Create a professional profile with Bar Council ID
- Accept or reject appointment requests

**For the admin**
- Verify, suspend or remove advocate profiles

## What I used

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15, React 18, TypeScript |
| Styling | Tailwind CSS, Radix UI components |
| Auth and database | Firebase Authentication, Cloud Firestore |
| AI | Genkit with Gemini 2.5 Flash |
| Forms | React Hook Form, Zod |

I used Firestore security rules to control who can change what. For example, a new advocate profile starts as pending, and advocates can't verify themselves.

## Run it on your machine

You'll need Node.js 20, a Firebase project (with Email/Password and Google sign-in enabled, and Firestore) and a Gemini API key.

```bash
git clone https://github.com/sujant2108/Advocate-Connect.git
cd Advocate-Connect
npm install
```

Create `.env.local` in the project root:

```env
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

**Admin setup:** the admin account is currently hardcoded. Change the email in `src/app/admin/page.tsx` and the user ID in `firestore.rules` to your own.

## Project Structure

```
src/
├── app/          # Pages and routes
├── components/   # Reusable UI
├── ai/           # Genkit setup and recommendation flow
├── firebase/     # Firebase config, providers and hooks
└── lib/          # Types, utilities and sample data
```

## What still needs work

- AI recommendations currently use the built-in sample advocates, not profiles registered in Firestore
- Favorites for newly registered advocates do not yet appear on the profile page
- Admin access relies on a single hardcoded account

## Author

Sujan Tandale
