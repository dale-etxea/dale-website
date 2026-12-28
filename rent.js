// Rentals: the "how it works" panel that slides down, and the request-to-rent form.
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

  const form = document.querySelector('.rent-form');
  if (!form) return;
  const boxes = [...form.querySelectorAll('.choice-piece input')];
  const photo = document.querySelector('.request-photo');
  const close = document.querySelector('.close-box');
  const from = form.elements['Pick-up date'], to = form.elements['Return date'];

  // Arriving from a piece's page: that piece is already ticked, and the cross goes back to it.
  const wanted = new URLSearchParams(location.search).get('piece');
  const first = boxes.find(b => b.dataset.id === wanted);
  if (first) {
    first.checked = true;
    close.href = `rent/${first.dataset.id}.html`;
  }
  const refresh = last => {
    const on = boxes.filter(b => b.checked);
    const names = on.map(b => b.value);
    boxes[0].setCustomValidity(on.length ? '' : 'Choose at least one piece.');
    form.elements.Pieces.value = names.join(', ');
    form.elements._subject.value = 'Rental request: ' + names.join(', ');
    const show = last && last.checked ? last : on[0];
    if (show && photo) { photo.src = show.dataset.photo; photo.alt = show.value; }
  };
  boxes.forEach(b => b.addEventListener('change', () => refresh(b)));
  refresh(first);

  const now = new Date();
  from.min = to.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  from.addEventListener('change', () => { to.min = from.value || from.min; });
})();
