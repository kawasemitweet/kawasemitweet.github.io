document.addEventListener('DOMContentLoaded', () => {
  const button = document.querySelector('.kw-menu-toggle');
  const nav = document.querySelector('#kw-main-nav');
  if (!button || !nav) return;
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('is-open', !open);
  });
});
