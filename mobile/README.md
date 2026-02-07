# Taskfolio Mobile (React Native)

## What this is
- Expo-based React Native companion for the Taskfolio web app.
- Mirrors the portfolio dashboard and reads tasks from the web API.

## Setup
1. Install dependencies
   - `cd mobile`
   - `npm install`
2. Configure API base URL
   - `export EXPO_PUBLIC_API_BASE_URL="http://localhost:3000"`
   - For device testing, replace with your LAN IP (e.g., `http://192.168.1.10:3000`).
3. Configure OAuth client IDs
   - `export EXPO_PUBLIC_GOOGLE_CLIENT_ID="your-google-client-id"`
   - `export EXPO_PUBLIC_GITHUB_CLIENT_ID="your-github-client-id"`
3. Run
   - `npm run start`

## Notes on Social Auth
The web app uses NextAuth (Google/GitHub). Mobile should either:
- Open the web sign-in flow in a secure web view and reuse the API session cookie, or
- Implement native OAuth and call a server endpoint to exchange provider tokens for a session.

This starter implements native OAuth for mobile and exchanges tokens with the server to receive a mobile JWT.
Make sure the server `.env.local` includes `GOOGLE_MOBILE_CLIENT_ID` if your mobile client ID differs from the web client ID.
