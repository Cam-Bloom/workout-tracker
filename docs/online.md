# Putting it online

The app works without any of this, on one phone. This is for signing in and keeping your training in an account.

Keys go in Vercel, and nowhere else. Never in the repo, an issue or a chat.

## 1. Supabase, for the database

1. Make two projects in the same region: one live, and one for pull requests. The free plan gives you two. It pauses one that isn't used for about a week.
2. In each, turn off the Data API. We don't use it.
3. In each, press Connect and copy two addresses:
   - **Transaction pooler**, port 6543. This is `DATABASE_URL`.
   - **Session pooler**, port 5432. This is `DATABASE_MIGRATION_URL`, for the next step. It doesn't go in Vercel.

Then make the tables. Do it once for each project, and again after merging a pull request that adds a file to `apps/api/drizzle`:

```bash
read -rs DATABASE_MIGRATION_URL && export DATABASE_MIGRATION_URL
pnpm --filter api db:migrate
```

The first line waits for you to paste the address and press enter. It doesn't show on screen, or stay in your terminal's history.

## 2. Resend, for the sign-in codes

1. Add a domain you own, like `mail.yourdomain.com`, and the DNS records it gives you. Without one it only sends to your own address.
2. Make an API key that can only send.

The free plan sends 100 emails a day. After 10 codes, an internet address has to wait an hour from the last one, so it's hard for one person to use them all up. Someone with lots of addresses still could. If that happens, Vercel's Firewall can block them.

## 3. Google, for "Continue with Google"

You can leave this until later. The email code works without it.

1. In Google Cloud, make a project, then fill in the consent screen. Choose External.
2. Make an OAuth client. The type is Web application.
3. Under "Authorised redirect URIs" add `https://<your live address>/api/auth/callback/google`.
4. Copy the client ID and secret for the next step.

While the consent screen says "Testing", only people you've listed can use it. Publish it before anyone else signs up.

## 4. Vercel

1. Import the repo and leave the settings as they are.
2. In Settings, Environment Variables, add these. Use different values for Production and Preview.

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | The transaction pooler address. The live project for Production, the other one for Preview |
| `BETTER_AUTH_SECRET` | Run `openssl rand -base64 32` and paste what it prints |
| `RESEND_API_KEY` | From Resend |
| `EMAIL_FROM` | Like `Workout tracker <codes@mail.yourdomain.com>` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | From Google. Production only, because Google won't send people back to a preview |
| `APP_HOSTS` | Only if signing in says the address isn't allowed. Add that address, with no `https://` |

3. Tick "Automatically expose System Environment Variables". The API uses them to know its own address.
4. In Settings, Functions, pick the region nearest your Supabase projects. The API asks the database a few things each time, so distance adds up.
5. Deploy again, because new settings only count from the next deploy.

## Is it working?

Open `/api/training` on the live address. `{"error":"signed out"}` means the API is running. If it's an error page, Vercel's log says which setting is missing.
