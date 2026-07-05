import { LifeCycles, navigateToUrl, registerApplication, start } from 'single-spa';
import { PROJECTS } from './projects';
import './styles.scss';

// Framework-agnostic single-spa root-config. It owns no UI framework, so the
// only framework running at any moment is the active micro frontend — letting us
// mix Angular, React, Vue, … across projects without conflicts.

// `project.id` is a bare module specifier resolved by the import map in
// index.html. Loading it through a variable keeps the import dynamic so the
// bundler doesn't try to resolve/bundle it; `@vite-ignore` stops the dev server
// from transforming it. The browser resolves it via the import map at runtime.
const PRESERVED_URL_STORAGE_PREFIX = 'mfe-preserved-url:';

function loadProject(specifier: string): Promise<LifeCycles> {
  return import(/* @vite-ignore */ specifier) as Promise<LifeCycles>;
}

function getCurrentUrl(): string {
  return `${window.location.pathname}${window.location.search}${window.location.hash}`;
}

function readPreservedUrl(appName: string): string | null {
  try {
    return window.sessionStorage.getItem(`${PRESERVED_URL_STORAGE_PREFIX}${appName}`);
  } catch {
    return null;
  }
}

function writePreservedUrl(appName: string): void {
  try {
    window.sessionStorage.setItem(`${PRESERVED_URL_STORAGE_PREFIX}${appName}`, getCurrentUrl());
  } catch {
    // Ignore storage failures so the shell continues to function.
  }
}

function restorePreservedUrl(appName: string): void {
  const preservedUrl = readPreservedUrl(appName);
  if (!preservedUrl || preservedUrl === getCurrentUrl()) {
    return;
  }

  try {
    window.history.replaceState(window.history.state, '', preservedUrl);
  } catch {
    // Ignore history failures so the shell continues to function.
  }
}

function withUrlPreservation(appName: string, lifecycles: LifeCycles): LifeCycles {
  return {
    ...lifecycles,
    mount: async (props) => {
      restorePreservedUrl(appName);
      if (lifecycles.mount) {
        return lifecycles.mount(props);
      }
    },
    unmount: async (props) => {
      writePreservedUrl(appName);
      if (lifecycles.unmount) {
        return lifecycles.unmount(props);
      }
    },
  };
}

function isProjectRouteActive(projectRoute: string, location: Location): boolean {
  return location.pathname === projectRoute || location.pathname.startsWith(`${projectRoute}/`);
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
    app: () => loadProject(project.id).then((lifecycles) => withUrlPreservation(project.id, lifecycles)),
    activeWhen: (location) => isProjectRouteActive(project.route, location),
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
