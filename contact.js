// Contact pages (request info, sourcing, rent): emails that open already written, and the button that copies the address.
(() => {
  const box = document.querySelector('.request-box');
  const link = document.querySelector('.contact-email');
  if (!box || !link) return;
  const address = 'dale@dale.eus';
  const write = (subject, body) => { link.href = `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`; };
  let { subject, body } = link.dataset;

  // Arriving from a piece (?piece=<id>): the email names it, and the cross goes back to it.
  const piece = JSON.parse(box.dataset.pieces || '{}')[new URLSearchParams(location.search).get('piece')];
  if (piece) {
    subject += ': ' + piece.name;
    body = body.replace(box.dataset.fill, box.dataset.fill + ' ' + piece.name);
    document.querySelector('.close-box').href = piece.page;
    const item = box.querySelector('.request-item');
    item.textContent = piece.name;
    item.hidden = false;
    const photo = document.querySelector('.request-photo');
    if (photo && piece.photo) { photo.src = piece.photo; photo.alt = piece.name; }
  }
  write(subject, body);

  const copy = box.querySelector('.contact-copy');
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address);
      copy.textContent = 'COPIED';
    } catch {                                        // no permission: select the address instead
      getSelection().selectAllChildren(box.querySelector('.contact-address'));
      copy.textContent = 'SELECTED';
    }
    setTimeout(() => { copy.textContent = 'COPY'; }, 2500);
  });

  // On computers the box scrolls inside: hide the fade once the end is reached.
  const edge = () => box.classList.toggle('is-end', box.scrollTop + box.clientHeight >= box.scrollHeight - 4);
  box.addEventListener('scroll', edge, { passive: true });
  new ResizeObserver(edge).observe(box);
  for (const child of box.children) new ResizeObserver(edge).observe(child);
  edge();
})();
