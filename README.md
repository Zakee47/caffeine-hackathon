# AI Marketing Co-Pilot (Caffeine hackathon)

An AI marketing assistant for small and medium businesses, built as an [Internet Computer](https://internetcomputer.org/) app: a Motoko canister backend plus a React frontend, generated with [Caffeine.ai](https://caffeine.ai).

A user signs in with Internet Identity, gives their company name and website once, and the app researches the business and keeps that research as context for every later ideation chat. Sessions (chat transcripts, names, tags) live in the canister, so the work persists per identity rather than in the browser.

## What it does

- **Onboarding** — name, company name, and business URL are required, then the app fetches a structured research profile: market overview, customer base, psychographics, brand voice, USP, and CTA strategy. Stored on the user profile.
- **Ideation chat** — a chat interface for campaign goals, audience, and industry; replies suggest campaign concepts, ad copy, hooks, and social themes, tailored using the stored research.
- **Dashboard** — past sessions with timestamps, tags, and previews; rename, delete, or reopen a session; a "Company Insights" panel summarising the stored research.
- **API keys (admin only)** — the first principal to call `initializeAccessControl` becomes admin; admins can add/update keys per service (Perplexity, OpenAI, …) and see when each was last updated. Regular users have no access to the key endpoints.

## Repository layout

```
ai-marketing-co-pilot/
  spec.md                        product spec the app was generated from
  backend/
    main.mo                      the actor: profiles, sessions, API keys, HTTP outcall
    authorization/access-control.mo   role model (#admin / #user / #guest)
    migration.mo                 upgrade migration hook (currently a no-op)
  frontend/
    index.html, tailwind.config.js
    src/
      App.tsx                    TanStack Router routes + theme/toaster providers
      main.tsx                   React Query + Internet Identity providers
      pages/                     Landing, Dashboard, Ideation, ApiKeys
      components/                Header, Footer, ProfileSetup
      hooks/useQueries.ts        React Query wrappers over every canister method
      lib/aiService.ts           builds the assistant's replies
      lib/perplexityService.ts   direct Perplexity Sonar call from the browser (unused)
```

Routes: `/` (landing), `/dashboard`, `/ideation` and `/ideation/$sessionId`, `/api-keys`.

## Backend interface

Access control is checked on every method; unauthorised calls trap.

| Method | Who | Purpose |
| --- | --- | --- |
| `initializeAccessControl` | anyone | first non-anonymous caller becomes admin, everyone after becomes a user |
| `getCallerUserRole`, `isCallerAdmin`, `assignCallerUserRole` | user / admin | role inspection and assignment |
| `getCallerUserProfile`, `getUserProfile`, `saveCallerUserProfile` | user (own profile) or admin | profile with company name, URL, and optional research |
| `fetchCompanyResearch` | user | HTTP outcall to Perplexity for company research |
| `createSession`, `addMessage`, `getSession`, `getUserSessions`, `updateSessionMetadata`, `deleteSession` | owner or admin | ideation session CRUD |
| `getAllSessions` | admin | every session across users |
| `addOrUpdateApiKey`, `getAllApiKeys` | admin | service API keys with `lastUpdated` |
| `transform` | IC system | required response transform for the HTTP outcall |

`getApiKey` is a private Motoko function with no external entry point, so stored keys can only be used from inside the actor.

## Running it

This repository holds the app **source only** — it is an export of the Caffeine.ai project without its build scaffolding. Notably absent: `package.json`, `dfx.json`, the `http-outcalls/outcall` Motoko module `main.mo` imports, the generated canister declarations imported as `../backend`, the `useActor` / `useInternetIdentity` hooks, and the shadcn `components/ui/*` primitives. So the tree does not build as-is; to run it, drop these files into a Caffeine.ai / ICP starter project that provides that scaffolding, or add it yourself:

- backend: `dfx start`, then `dfx deploy` with a canister pointing at `ai-marketing-co-pilot/backend/main.mo`
- frontend: Vite + React + TypeScript with Tailwind (`tailwind.config.js` expects `@tailwindcss/typography`, `@tailwindcss/container-queries`, and `tailwindcss-animate`), plus `@tanstack/react-router`, `@tanstack/react-query`, `next-themes`, and `sonner`
- the only environment variable referenced anywhere is `VITE_PERPLEXITY_API_KEY`, read by the (currently unused) `lib/perplexityService.ts`

## Notes and known gaps

Useful to know before extending this — the generated code takes some shortcuts the spec does not:

- **Replies are generated client-side from templates.** `lib/aiService.ts` keyword-matches the conversation for industry, audience, platform, and goal, then assembles suggestions from canned structures. No LLM is called for ideation.
- **Research goes through the canister, but unauthenticated.** `ProfileSetup` calls `fetchCompanyResearch`, which does a `GET https://api.perplexity.ai/sonar?company=…` with no headers and returns the raw body as `Text`; the frontend then `JSON.parse`s it and silently stores empty research if that fails. The admin-managed key is never read, so this outcall has no credentials attached.
- **A second, unused research path exists.** `lib/perplexityService.ts` POSTs a proper `sonar-pro` chat completion using `VITE_PERPLEXITY_API_KEY`, but nothing imports it — and any `VITE_`-prefixed value ends up in the client bundle anyway. Wiring the canister outcall to `getApiKey('perplexity')` is the fix the spec intends.
- **Messages are prepended, not appended.** `addMessage` pushes onto a list built from the existing array, so `messages` comes back newest-first; consumers must order by `timestamp`.
