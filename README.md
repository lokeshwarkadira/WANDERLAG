# WanderLog

A React travel bucket list app built with Vite, React Router, Tailwind CSS, and live REST Countries + Reqres auth.

## Features
- Authenticated login and signup using Reqres mock auth
- Protected routes for the dashboard
- Country explorer with search, region filters, and sorting
- Country detail panel with rich country metadata
- Bucket list and visited state persisted in `localStorage`
- Dark mode with persistence
- Responsive desktop-first layout

## Run locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open the local Vite URL shown in the terminal.

## Test credentials
- Email: `eve.holt@reqres.in`
- Password: any password

## Notes
This app uses the public REST Countries API for real country data and Reqres.in for mock authentication. With more time, I would add a dedicated bucket list page, drag-and-drop reordering, and local offline caching for faster repeat visits.
