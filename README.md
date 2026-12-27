# RIZQEN STUDIO

**A product of RIZQEN INTERNATIONAL.**  
*From imagination to working software.*

RIZQEN STUDIO is a browser-based workspace for generating, editing, previewing and exporting website projects.

## Current capabilities

- Prompt-based AI project generation through configured Gemini, Groq and OpenRouter providers.
- Website, product dashboard and full-stack web-app generation modes.
- AI updates to the current project that change only the files needed.
- Live HTML preview with desktop, tablet and mobile viewport sizes.
- Source editor for HTML, CSS and JavaScript.
- Multiple HTML pages within a project.
- Component insertion, section visibility controls and theme accent editing.
- Image and asset uploads included in project ZIP exports.
- Undo and redo for source edits.
- ZIP export containing generated source files.
- Browser-local project persistence.

## Run locally

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm start
```

## AI provider configuration

Set at least one provider key in the server environment. Never put provider keys in frontend code or commit them to Git.

- `GEMINI_API_KEY` (optional `GEMINI_MODEL`, defaults to `gemini-3.8-flash`, falling back to `gemini-3.5-flash-lite`)
- `GROQ_API_KEY` (optional `GROQ_MODEL`, defaults to `openai/gpt-oss-120b`)
- `OPENROUTER_API_KEY` (optional `OPENROUTER_MODEL`, defaults to `openrouter/free`)

`AI_PROVIDER_TIMEOUT_MS` controls the timeout per provider (default 150,000 ms). Free provider quotas and availability are controlled by those providers and are not unlimited.

## Accounts and cloud saving (optional)

1. Create a Supabase project.
2. Run `supabase/schema.sql` in its SQL editor.
3. Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` (the public anon or publishable key, never the secret key) on the server.
4. In Supabase Authentication settings, set the Site URL to your studio's address.

## Important publishing and backend notes

- Export creates a ZIP of the generated source project. The Publish action currently prepares that ZIP and opens Netlify Drop, where the owner must upload it and complete publishing. It is not yet a one-click managed hosting service.
- Full-stack mode generates backend, API, database and setup source files for download. RIZQEN STUDIO does not execute arbitrary generated backend code, provision its database, or host that backend yet.
- The editor stores projects in the current browser's local storage. With Supabase configured, users can sign in and save projects to the cloud. It does not yet provide automatic sync, collaboration or shareable project workspaces.
- Generated websites are AI-produced source code. Review and test forms, payments, authentication, external integrations, accessibility and security before using them in production. A generated demo form does not automatically deliver messages to an inbox.

## Security

- AI provider credentials remain on the server.
- Generated previews run in a sandboxed iframe.
- Do not upload confidential customer data or production credentials into prompts or project assets.

## Brand

RIZQEN STUDIO — From imagination to working software.
