/**
 * Single source of truth for the portfolio. The landing page renders a card per
 * project, and the root-config registers each `live` project as a single-spa
 * application. The actual bundle URLs live in the import map in index.html —
 * `id` is the module specifier that resolves through it.
 *
 * To add a project (Angular, React, Vue, …): build it as an ESM bundle that
 * exports single-spa lifecycles, add its specifier+URL to the import map, and
 * add an entry here. The project's source stays in its own repo.
 */
export interface PortfolioProject {
  /** Module specifier (must match an import-map key) + single-spa app name. */
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly tech: readonly string[];
  /** URL prefix the app is mounted on (single-spa `activeWhen`). */
  readonly route: string;
  readonly status: 'live' | 'coming-soon';
}

export const PROJECTS: readonly PortfolioProject[] = [
  {
    id: '@portfolio/country-explorer',
    title: 'Country Explorer',
    description:
      'Browse, search, filter and compare countries worldwide using the REST Countries v5 API.',
    tech: ['Angular', 'Signals', 'Zoneless', 'Nx'],
    route: '/country-explorer',
    status: 'live',
  },
  {
    id: '@portfolio/social',
    title: 'Conduit',
    description:
      'A Medium-style social blogging app (the RealWorld example) built with Angular and NgRx Signal Store.',
    tech: ['Angular', 'NgRx Signals', 'Zoneless', 'Nx'],
    route: '/social',
    status: 'live',
  },
];
