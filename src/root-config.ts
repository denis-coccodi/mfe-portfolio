import './styles.scss';
import { LifeCycles, navigateToUrl, registerApplication, start } from 'single-spa';
import { PROJECTS } from './projects';

// Framework-agnostic single-spa root-config. It owns no UI framework, so the
// only framework running at any moment is the active micro frontend — letting us
// mix Angular, React, Vue, … across projects without conflicts.

// `project.id` is a bare module specifier resolved by the import map in
// index.html. Loading it through a variable keeps the import dynamic so the
// bundler doesn't try to resolve/bundle it; `@vite-ignore` stops the dev server
// from transforming it. The browser resolves it via the import map at runtime.
function loadProject(specifier: string): Promise<LifeCycles> {
  return import(/* @vite-ignore */ specifier) as Promise<LifeCycles>;
}

// The portfolio landing page (active only on the exact root path).
registerApplication({
  name: '@portfolio/landing',
  app: () => import('./landing') as Promise<LifeCycles>,
  activeWhen: (location) => location.pathname === '/',
});

// One application per live project, mounted on its route prefix.
for (const project of PROJECTS) {
  if (project.status !== 'live') {
    continue;
  }
  registerApplication({
    name: project.id,
    app: () => loadProject(project.id),
    activeWhen: [project.route],
  });
}

// Wire static header links (brand / Home) to single-spa navigation.
document.querySelectorAll<HTMLAnchorElement>('a[data-spa-link]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const href = link.getAttribute('href');
    if (href) {
      navigateToUrl(href);
    }
  });
});

start({ urlRerouteOnly: true });
