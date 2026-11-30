Deployed Website: https://wdd430-portfolio-nine-gamma.vercel.app 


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

## Managing projects

Visit `/login` to sign in as the portfolio owner. The dashboard provides create, edit, and delete controls for projects, credentials, and milestones; select a section heading to collapse or expand its list. Signed-in owners can also edit or delete from public cards and sign out from the navigation. Visitors see read-only pages. Server actions and API write endpoints independently verify the owner session.

Configure `AUTH_SECRET`, `OWNER_EMAIL`, and `OWNER_PASSWORD_HASH` in `.env.local` and in Vercel's environment settings. `AUTH_SECRET` must be a long random secret; generate one with `npx auth secret` if needed. The password hash must be a bcrypt hash of a strong password (at most 72 UTF-8 bytes). Generate it locally with the following command and enter the password at the prompt, not as a command argument:

```bash
node -e "const r=require('readline').createInterface({input:process.stdin,output:process.stdout}); r.question('Password (visible): ', p => { console.log(require('bcryptjs').hashSync(p, 12)); r.close(); });"
```

The prompt is visible; use a private terminal. Store the hash, not the password. In `.env.local`, escape each `$` in the bcrypt hash as `\$` so Next.js does not expand it as an environment variable; in Vercel's environment UI enter the original hash unchanged. For `next start` locally, set `AUTH_TRUST_HOST=true`; Vercel is detected automatically. Only enable host trust elsewhere when a trusted proxy controls the host headers. Never commit secrets. Changing `OWNER_EMAIL` also invalidates existing owner sessions for authorization. Rate limiting and multi-factor authentication are not provided; use hosting-level protections for a public deployment.

Project pages read through the `/api/projects` routes; server actions write through the models after checking the session. Server-side API reads use `VERCEL_URL` on Vercel and `localhost:3000` (or `PORT`) locally. Set `PROJECT_API_ORIGIN` to the application's reachable origin when using a different host or port.

`GET /api/projects` returns all projects (optionally filtered by `type`); adding `page` returns `{ projects, totalPages, currentPage }` and supports `query`, `type`, `sort`, and `order`. `GET /api/projects/{id}` returns one project. Use JSON with `POST /api/projects` or `PUT /api/projects/{id}`, and `DELETE /api/projects/{id}` to remove one. Writes require an owner session cookie.

Project code is grouped in [src/lib/projects](./src/lib/projects). The API routes delegate request handling to the [controller](./src/lib/projects/controllers/projects-controller.ts); the [model](./src/lib/projects/models/projects-models.ts) contains database queries, and the [schema](./src/lib/projects/projects-schemas.ts) defines validation rules.

## Credentials and milestones

The `/api/credentials` and `/api/milestones` routes support public GET and owner-only POST; their `/{id}` routes support public GET and owner-only PUT and DELETE. POST and PUT accept JSON shaped like the corresponding GET response without `id`. Nullable fields must be supplied as `null` when empty. Credential dates use `MM/DD/YYYY` for `completedDate` and `MM/YYYY` for `expectedDate`; milestone `completionDate` uses `MM-DD-YYYY`. Milestone `keyWords` is an array of strings. Milestone collection GET accepts a `type` filter (`course`, `certification`, or `degree`).

[sql/about.sql](./sql/about.sql) contains PostgreSQL table definitions and a snapshot of the current credential and milestone rows. It is intended for a **new empty database**; the configured database already has these tables and data. Review the snapshot before using it, since later edits will not automatically update it.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
