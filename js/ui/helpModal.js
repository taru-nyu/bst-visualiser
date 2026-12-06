/**
 * Help Modal and Accessible Legend Controller.
 */

export function initHelpModal(btnOpen, backdropElement) {
  if (!btnOpen || !backdropElement) return;

  const btnClose = backdropElement.querySelector('.modal-close');

  function open() {
    backdropElement.classList.add('is-open');
    backdropElement.setAttribute('aria-hidden', 'false');
    if (btnClose) btnClose.focus();
  }

  function close() {
    backdropElement.classList.remove('is-open');
    backdropElement.setAttribute('aria-hidden', 'true');
    btnOpen.focus();
  }

  btnOpen.addEventListener('click', open);
  if (btnClose) btnClose.addEventListener('click', close);

  backdropElement.addEventListener('click', (e) => {
    if (e.target === backdropElement) close();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdropElement.classList.contains('is-open')) {
      close();
    }
  });
}
