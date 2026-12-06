/**
 * Shared Header Navigation Bar Controller.
 */

export function setupNavigation(activePageId = 'visualizer') {
  const links = document.querySelectorAll('.nav-link');
  links.forEach(link => {
    if (link.getAttribute('data-page') === activePageId) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}
