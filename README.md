# SidGPT

An AI that thinks like Sid. SidGPT's behavior is driven entirely by the markdown
"brain" files in this repo — edit them and the assistant changes, no code required.

Built with **Next.js (App Router)** + the **Anthropic API**. One-click deployable
to **Vercel**.

## Features
- 💬 **Chat** — general-purpose Sid, with the full playbook loaded.
- 📊 **Campaign Review** — audits ad metrics & creatives against the growth playbook (accepts image uploads of dashboards/creatives).
- 🌍 **Travel Advisor** — opinionated trip planning grounded in the travel philosophy.
- ✍️ **Copywriting** — ad copy in Sid's voice, modeled on the example library.
- 🖼️ **Image upload** — attach screenshots/creatives to any message (Claude vision).
- ⚡ **Streaming** responses.

## The "brain" files
Behavior comes from these files in the repo root:

| File | Used by |
|------|---------|
| `personality.md` | every mode (voice & judgment) |
| `growth_playbook.md` | Chat, Campaign Review, Copywriting |
| `travel_philosophy.md` | Travel Advisor |
| `ad_copy_examples.md` | Copywriting, Campaign Review |
| `whatsapp_summaries.md` | Chat, Campaign Review |

Each mode loads only the relevant files (see `lib/modes.ts`) and assembles a
system prompt (see `lib/brain.ts`). They ship with editable starter content —
replace it with the real thing.

## Run locally
```bash
npm install
cp .env.example .env.local      # then add your key
npm run dev                     # http://localhost:3000
```
Set `ANTHROPIC_API_KEY` in `.env.local`. Optionally set `ANTHROPIC_MODEL`
(defaults to `claude-opus-4-8`).

## Deploy to Vercel
1. Push this repo to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new).
3. Add an Environment Variable: `ANTHROPIC_API_KEY` (and optionally `ANTHROPIC_MODEL`).
4. Deploy.

The `.md` brain files are bundled into the API function (`next.config.js` →
`outputFileTracingIncludes`), so they're readable at runtime in production.

## Switching to OpenAI
The model call lives entirely in `app/api/chat/route.ts`. Swap the Anthropic SDK
for the OpenAI SDK there (and update the image content format to OpenAI's
`image_url`); nothing else needs to change.
