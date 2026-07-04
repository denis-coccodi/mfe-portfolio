# mfe-portfolio

A [single-spa](https://single-spa.js.org/) **root-config** that composes several
independently-built front-end projects into one portfolio site — a CV showcase.

Each project lives in **its own repository** and is built as an ESM bundle that
exports single-spa lifecycles. This repo contains **no project source** — only a
landing page and an **import map** that references each project's bundle URL. So
projects can use different frameworks (Angular, React, Vue, …) and be deployed
independently; only the active project's framework runs at any moment.

## Projects

| Project | Route | Specifier | Repo |
| --- | --- | --- | --- |
| Country Explorer | `/country-explorer` | `@portfolio/country-explorer` | [angular-countries](https://github.com/denis-coccodi/angular-countries) |
| Conduit (social) | `/social` | `@portfolio/social` | [nx-angular-social-example](https://github.com/denis-coccodi/nx-angular-social-example) |

The bundle URLs are declared in the import map in [`index.html`](./index.html).
To point at deployed bundles instead of local dev servers, just edit those URLs —
no rebuild of this hub is needed.

## Running locally

The hub loads each project's bundle from its own dev server, so run them from
their repos alongside the hub:

```bash
# In ../angular-countries
npx nx serve-single-spa country-explorer     # http://localhost:4201/main.js

# In ../nx-angular-social
npx nx serve-single-spa conduit               # http://localhost:4202/main.js

# In this repo
npm install                               # http://localhost:4200
npm run start:all                                 # http://localhost:4200
```

Open http://localhost:4200 and click into a project.

### API key (Country Explorer)

Country Explorer calls the REST Countries v5 API via this hub's dev proxy
(it runs in the hub's origin). Provide a key one of two ways:

- set `REST_COUNTRIES_API_KEY`, or
- copy `proxy.secrets.example.json` to `proxy.secrets.json` and add your key.

Conduit talks to its own RealWorld backend (`http://localhost:8080/api`); it
mounts and renders without it, but live data needs that backend running.

## How it works

- [`index.html`](./index.html) — the import map (project specifier → bundle URL)
  and the per-project mount containers.
- [`src/root-config.ts`](./src/root-config.ts) — registers the landing page and
  each project with single-spa; projects are loaded via `import(specifier)`
  resolved by the import map at runtime.
- [`src/projects.ts`](./src/projects.ts) — the project registry (landing cards +
  which projects to register).
- [`src/landing.ts`](./src/landing.ts) — the framework-agnostic landing page.
