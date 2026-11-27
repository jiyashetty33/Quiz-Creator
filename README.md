This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

The quiz builder is implemented in `app/page.js` and saves questions under the Firebase Realtime Database `questions` node.

## Firebase setup

1. Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/) and add a Web app.
2. Create a Realtime Database and copy its database URL. Open the Web app settings to find the remaining config values.
3. Fill in the matching values in `.env.local`. The `NEXT_PUBLIC_` prefix is required because the Firebase web SDK runs in the browser; these values identify the Firebase project and are not server secrets.
4. Configure Realtime Database rules to allow only the reads and writes appropriate for your app. This starter has no user authentication, so do not deploy it with public write access. For a local-only smoke test, temporarily allow read and write access under `/questions`, then lock the rules before publishing.
5. Restart the dev server after changing environment variables with `npm run dev`.
6. Open [http://localhost:3000](http://localhost:3000), create a question, and refresh to confirm it reloads from Firebase.

The app loads saved questions with `get(ref(database, "questions"))`. New records receive a generated key from `push(ref(database, "questions"))` and are saved with `set()`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
