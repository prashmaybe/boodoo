# Boodoo Component Registry

The **Boodoo Component Registry** is an open, zero-bloat component and template index for the [Boodoo Framework](https://boodooframework.com/).  
Each component lives in its own **public GitHub repository** following a predefined template and `registry.json` manifest, indexed in MongoDB, and installed directly into user projects via `create-boodoo`.

---

## 1. Atomic Design Layers

Every registry item declares its `layer` in `registry.json`:

| Layer | Description | Examples |
| :--- | :--- | :--- |
| `atom` | Smallest indivisible UI primitives | Custom badge, avatar, status dot |
| `molecule` | Simple groups of UI elements | Search bar, input group, stat pill |
| `organism` | Complex multi-part UI sections | Auth login card, responsive navbar, pricing table |
| `page-template` | Single-page layout | SaaS landing page, 404 page, changelog |
| `multi-page-template` | Full multi-page web starter | Docs site, SaaS marketing site, admin portal |
| `email-template` | Single-page responsive HTML email | Welcome email, password reset, receipt |
| `other` | Utilities, hooks, or custom blocks | Theme switcher, toast manager |

---

## 2. Backend Setup (Node.js + TypeScript + MongoDB)

```bash
cd registry
cp .env.example .env
npm install
npm run dev
```

### Environment Variables (`.env`)
- `PORT`: API port (default `4100`)
- `MONGODB_URI`: MongoDB connection string (e.g. `mongodb://localhost:27017/boodoo-registry`)
- `JWT_SECRET`: Secret key for signing CLI auth tokens
- `JWT_EXPIRES_IN`: Token lifetime (default `30d`)

### API Endpoints
- `GET /health` — Service & MongoDB health check
- `POST /api/auth/register` — Create a publisher account
- `POST /api/auth/login` — Authenticate and receive a CLI Bearer token
- `GET /api/auth/whoami` — Verify current authenticated publisher
- `GET /api/registry` — Search/filter components (`?q=`, `?platform=`, `?category=`, `?sort=newest|versions|installs|rating`)
- `GET /api/registry/:slug` — Fetch component `registry.json` metadata & versions (used by `create-boodoo add <name>`)
- `GET /api/registry/:slug/install` — Return installable files, variants, `dependencies`, and increment install analytics
- `GET /api/registry/:slug/reviews` — List ratings & comments for a component
- `POST /api/registry/:slug/reviews` — Create/update caller's rating & review (auth required)
- `DELETE /api/registry/:slug/reviews/me` — Delete caller's review (auth required)
- `POST /api/registry/:slug/reports` — Submit a moderation report (auth required)
- `GET /api/registry/moderation/reports` — List moderation reports (admin only)
- `PATCH /api/registry/moderation/reports/:id` — Update report status (admin only)
- `GET /api/creators/:handle` — Public developer profile, published components, and aggregate install stats
- `POST /api/registry` — Publish a new component (requires `Authorization: Bearer <token>`)
- `DELETE /api/registry/:slug` — Unpublish a component (owner only)

---

## 3. Component Repository Template

Every published component **must** be hosted in a **public GitHub repository** with a root `registry.json` file.  
See `registry/template/` for the starter structure:

```text
boodoo-auth-login-card/
├── registry.json
├── README.md
├── html/
│   └── auth-login-card.html
├── react/
│   └── AuthLoginCard.tsx
└── react-native/
    └── AuthLoginCard.tsx
```

---

## 4. Do's and Don'ts for Registry Components

### Do's
- **Use Boodoo semantic classes & tokens**: Style with Boodoo utilities and `var(--boodoo-*)` CSS custom properties so dark mode (`[data-boodoo-theme="dark"]` / `prefers-color-scheme: dark`) works automatically.
- **Use `haticons`**: Always use `<i class="hi-..." aria-hidden="true"></i>` for icons.
- **Keep markup accessible**: Include `id` and/or `name` on every `<input>`, `<select>`, and `<textarea>`, and wrap text in `<p>`, `<span>`, `<label>`, or `<h1>`–`<h6>`.
- **Use Boodoo's spacing & font-size scales**: Use `0.5` (8px), `1` (20px), `2` (36px), etc., and `.fs-xs`–`.fs-5xl` or `.fs-fluid-*`.
- **Keep dependencies minimal**: Aim for zero external runtime dependencies.

### Don'ts
- **No inline `style="..."` attributes** (Web) and **no inline `style={{ ... }}` objects** (React Native — use `StyleSheet.create()`).
- **No Tailwind or Bootstrap class soup**: Never use `data-bs-*`, `--bs-*`, `bg-soft-*`, or `.fs-1`–`.fs-6`.
- **No inline `<svg>` icons**: Use `haticons` instead.
- **No `h-100` forced equal-height** on cards/grid items unless explicitly required.
- **No private repositories**: The GitHub repo URL in `registry.json` must be publicly accessible so `create-boodoo` can fetch raw files.

---

## 5. Publishing Requirements & User Setup (`npm login` Style)

### First-Time Publisher Setup
1. Create a public GitHub repository from `registry/template/`.
2. Fill out `registry.json` with valid `name` (kebab-case), `version` (semver), `layer`, `stacks`, `repository`, and `files`.
3. Register or log in via the CLI:
   ```bash
   npx create-boodoo register
   # or
   npx create-boodoo login
   ```
   The CLI stores your JWT token locally (e.g. `~/.boodoorc`).
4. Verify your session:
   ```bash
   npx create-boodoo whoami
   ```
5. Publish from your component repository root:
   ```bash
   npx create-boodoo publish
   ```
   The CLI reads `registry.json` and sends it to `POST /api/registry` with your Bearer token.

### Installing & Updating Components (Consumer Flow)
```bash
npx create-boodoo add auth-login-card
npx create-boodoo add auth-login-card@1.0.0
npx create-boodoo outdated
npx create-boodoo update auth-login-card
```
`create-boodoo` queries `GET /api/registry/auth-login-card`, resolves the `repository` and `files` array, and fetches the raw files for the user's selected stack directly from GitHub. `outdated` and `update` track installed versions via `.boodoo-registry.json`.
