# Merry Christmas

Write a Christmas letter, seal it with a passcode, and share the link. Only someone with the passcode can read it.

## Run it

```bash
npm install
npm run db:migrate
npm run dev
```

Create `.env.local` first:

| Variable | What it is |
| --- | --- |
| `DATABASE_URL` | Neon pooled connection string |
| `DATABASE_URL_UNPOOLED` | Neon direct connection string, used for migrations |
| `ARCJET_KEY` | Arcjet site key. Optional in development, required in production |
| `LETTER_SECRET` | A random key: `openssl rand -base64 32` |
| `NEXT_PUBLIC_SITE_URL` | Your public address. Optional on Vercel |

**Never change or lose `LETTER_SECRET`.** Letters already sent can't be opened without it.

## How letters stay private

1. The browser stretches the passcode (PBKDF2, 600,000 rounds) and derives two separate keys from it.
2. One key encrypts the message and both names (AES-256-GCM). It never leaves the device.
3. The other is sent as proof of the passcode. The server stores only a keyed hash of it.
4. The server encrypts the letter again with `LETTER_SECRET`, so a leaked database can't be used to guess passcodes.
5. Five wrong tries lock a letter for 15 minutes. Arcjet limits requests and blocks bots.

A forgotten passcode can't be recovered.

## Tests

```bash
npm test           # encryption, lockout, songs, countdown
npm run test:e2e   # full flow in Chrome, on an in-memory database
```

## Artwork

`node scripts/draw-art.mjs` draws every illustration, the cursors and the logo into `public/art` and `app/icon.svg`. Edit the script, not the SVGs. `app/favicon.ico` is rendered from `app/icon.svg`.

## Database changes

Edit `lib/server/schema.ts`, run `npm run db:generate`, and commit the new file in `drizzle/`. GitHub Actions applies it when it reaches `main`, using the `DATABASE_URL_UNPOOLED` secret in the `production` environment.

## Credits

The carols are traditional and in the public domain; the music box is synthesised in the browser. Elsie and Whisper are used under the SIL Open Font License (`assets/*-OFL.txt`).
