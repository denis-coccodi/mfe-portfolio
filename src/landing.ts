import { navigateToUrl } from 'single-spa';
import { PROJECTS } from './projects';

// Framework-agnostic landing page, implemented as a single-spa application so
// single-spa swaps between it and the project micro frontends by route.

const CONTAINER_ID = 'single-spa-application:@portfolio/landing';
let container: HTMLElement | null = null;

function cardHtml(): string {
  return PROJECTS.map((project) => {
    const tech = project.tech.map((t) => `<li>${t}</li>`).join('');
    const action =
      project.status === 'live'
        ? `<a class="open" href="${project.route}" data-spa-link>Open project →</a>`
        : `<span class="badge">Coming soon</span>`;
    return `
      <article class="project-card${project.status !== 'live' ? ' is-coming-soon' : ''}">
        <h2>${project.title}</h2>
        <p class="description">${project.description}</p>
        <ul class="tech">${tech}</ul>
        ${action}
      </article>`;
  }).join('');
}

function render(): string {
  return `
    <section class="hero">
      <h1>Selected Projects</h1>
      <p class="tagline">A showcase of interactive front-end apps, composed as micro frontends with single-spa.</p>
    </section>
    <section class="projects">${cardHtml()}</section>`;
}

function onLinkClick(event: Event): void {
  event.preventDefault();
  const href = (event.currentTarget as HTMLAnchorElement).getAttribute('href');
  if (href) {
    navigateToUrl(href);
  }
}

export async function bootstrap(): Promise<void> {}

export async function mount(): Promise<void> {
  container = document.getElementById(CONTAINER_ID);
  if (!container) {
    return;
  }
  container.innerHTML = render();
  container
    .querySelectorAll<HTMLAnchorElement>('a[data-spa-link]')
    .forEach((link) => link.addEventListener('click', onLinkClick));
}

export async function unmount(): Promise<void> {
  if (container) {
    container.innerHTML = '';
    container = null;
  }
}
