<h1 align="center">AI Marketing Co-Pilot</h1>

<p align="center">
  <b>Profile your business. Brainstorm campaigns. Pick up where you left off.</b><br/>
  <sub>A marketing ideation workspace for small and medium businesses.</sub>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/frontend-React-087ea4?style=flat-square&amp;logo=react&amp;logoColor=white"/>
  <img alt="TypeScript" src="https://img.shields.io/badge/language-TypeScript-3178c6?style=flat-square&amp;logo=typescript&amp;logoColor=white"/>
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/styling-Tailwind%20CSS-0f766e?style=flat-square&amp;logo=tailwindcss&amp;logoColor=white"/>
  <img alt="Motoko" src="https://img.shields.io/badge/backend-Motoko-6344b3?style=flat-square"/>
</p>

<p align="center">
  <img src="docs/assets/hero.svg" width="100%" alt="Animated workflow illustration: business profile, campaign ideation, and saved sessions."/><br/>
  <sub>Illustrated workflow · not a recording of the app.</sub>
</p>

<p align="center">
  <a href="#the-problem">Overview</a> ·
  <a href="#pipeline-at-a-glance">Pipeline</a> ·
  <a href="#demo">Demo</a> ·
  <a href="#quick-start">Quick start</a>
</p>

---

## The problem

Campaign brainstorming starts with the same questions: who is the audience, what should the brand sound like, and what should customers do next? AI Marketing Co-Pilot keeps company context and campaign conversations together: onboarding collects a business profile and requests company research, the chat uses available profile insights to draft ideas from templates, and the dashboard lets users revisit their saved sessions.

## Pipeline at a glance

```mermaid
flowchart LR
    A["Business profile"] --> B["Company research request"]
    B --> C["Saved profile"]
    C -->|"Available insights"| E["Template-based ideation"]
    D["Campaign prompt"] --> E
    E --> F["Saved session"]
    F --> G["Dashboard"]

    classDef input fill:#e0f2fe,stroke:#0369a1,color:#082f49
    classDef stage fill:#f5f3ff,stroke:#6d28d9,color:#2e1065
    classDef output fill:#dcfce7,stroke:#15803d,color:#052e16
    class A,D input
    class B,C,E stage
    class F,G output
```

| Stage | Source | What it does |
| --- | --- | --- |
| **Onboard** | [Profile setup](ai-marketing-co-pilot/frontend/src/components/ProfileSetup.tsx) · [Motoko canister](ai-marketing-co-pilot/backend/main.mo) | Collects a name, company name, and business URL. The canister attempts a Perplexity research outcall; onboarding attaches structured insights to the profile when it can parse the response. |
| **Ideate** | [Chat page](ai-marketing-co-pilot/frontend/src/pages/Ideation.tsx) · [Response generator](ai-marketing-co-pilot/frontend/src/lib/aiService.ts) | Uses the prompt, conversation history, and available research to generate ad copy, campaign hooks, and social content ideas from templates. The chat does not call a language model. |
| **Revisit** | [Dashboard](ai-marketing-co-pilot/frontend/src/pages/Dashboard.tsx) | Shows available company insights and lets users reopen or delete saved ideation sessions. |
| **Manage integrations** | [API keys page](ai-marketing-co-pilot/frontend/src/pages/ApiKeys.tsx) · [Access control](ai-marketing-co-pilot/backend/authorization/access-control.mo) | Provides an admin-only screen for managing service key entries, separate from the ideation flow. |

## Demo

The animated hero illustrates the path through the source: **set up a business profile → ask for campaign ideas → reopen the conversation from the dashboard**. It is an offline illustration, not a screenshot or live demo.

## Quick start

Clone the source and open the [project spec](ai-marketing-co-pilot/spec.md):

```sh
git clone https://github.com/Zakee47/caffeine-hackathon.git
cd caffeine-hackathon
```

This checkout is a **source export, not a standalone app**. It has no frontend `package.json`, canister deployment config, or test runner. The [frontend entry point](ai-marketing-co-pilot/frontend/src/main.tsx) also imports an Internet Identity hook that isn't checked in, and the query hooks reference missing actor bindings. To run the app, you'll need the complete project scaffold and its dependencies. There are no verified install, run, or test commands for this checkout alone.
