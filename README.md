This is a [Next.js](https://nextjs.org) Todo List app with localStorage persistence, priorities, due dates, projects, and subtasks.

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

Key features

- Add, edit, delete, and toggle tasks
- LocalStorage sync (offline-friendly)
- Priorities (Low/Medium/High)
- Due dates with overdue highlighting
- Projects/lists with filtering
- Subtasks while editing

You can edit the UI and logic in `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

Quick deploy from this folder (Windows cmd):

1) Install Vercel CLI (one time):

```cmd
npm i -g vercel
```

2) Authenticate (one time):

```cmd
vercel login
```

3) From the project root, deploy preview:

```cmd
vercel
```

4) Promote to production:

```cmd
vercel --prod
```

The included `vercel.json` uses Next.js defaults (build and dev commands). You can also connect this repo to Vercel and enable automatic deployments on push.
