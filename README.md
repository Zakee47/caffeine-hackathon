<h1 align="center">AI Marketing Co-Pilot</h1>

<p align="center"><b>Research the business once. Use that context to brainstorm the next campaign.</b><br><sub>A Caffeine hackathon export for company research and marketing ideation.</sub></p>

![Workflow illustration: profile, research, and campaign ideation](docs/readme/overview.jpg)

## ▍The workflow

```mermaid
flowchart LR
    A["Company name and website"] --> B["Company research"]
    B --> C["Saved company profile"]
    C --> D["Campaign ideation chat"]
    D --> E["Dashboard of saved sessions"]
```

The React source includes profile setup, campaign ideation, a session dashboard, and an admin integrations view. The Motoko backend defines profile and session storage. The [original spec](ai-marketing-co-pilot/spec.md) describes the intended integrations and workflows.

| Path | What is checked in |
| --- | --- |
| [`frontend/src/`](ai-marketing-co-pilot/frontend/src) | React views and service adapters |
| [`backend/main.mo`](ai-marketing-co-pilot/backend/main.mo) | Motoko actor |
| [`backend/authorization/`](ai-marketing-co-pilot/backend/authorization) | Access-control source |

This export is not a standalone runnable checkout: it is missing the frontend package manifest, generated backend bindings, and shared identity/UI modules. There is no verified run command or product recording for this snapshot.
