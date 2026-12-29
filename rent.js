// Rentals: the "how it works" panel that slides down.
(() => {
  for (const how of document.querySelectorAll('.how')) {
    const button = how.querySelector('.how-toggle'), panel = how.querySelector('.how-panel');
    const set = open => {
      button.setAttribute('aria-expanded', open);
      panel.classList.toggle('is-closed', !open);
      panel.inert = !open;
    };
    set(location.hash === '#how');
    button.addEventListener('click', () => set(button.getAttribute('aria-expanded') !== 'true'));
  }
})();
