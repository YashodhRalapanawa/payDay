# PayDay

Money saving app. React Native + Expo + TypeScript.

- `npm install`, then `npx expo start` to run it (press `w` for the browser).
- `npm run build:web` makes the web app in `dist/`. Put that folder online.
- Data stays on the phone. `src/store.tsx` is the only file that reads and writes it.
- `src/money.ts` has all the sums and dates. `src/screens/` has one file per screen.
