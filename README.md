# DoctorFinder website

React, Vite, TypeScript and Tailwind. English and Kurdish (Sorani).

## Run

1. Start the backend (`~/Desktop/DoctorFinder-Backend`) on http://localhost:8080.
2. First time only: `npm install`
3. `npm run dev`, then open http://localhost:5173

Use port 5173: it is the address the backend allows.

## Where things are

- `src/pages` – pages (`auth`, `patient`, `doctor`, `admin`)
- `src/components` – shared parts
- `src/api` – calls to the backend, login tokens
- `src/locales/en.json`, `src/locales/ckb.json` – all texts. Keep the same keys in both files.

## Check before sharing

`npm run build` checks the types and builds the site.
