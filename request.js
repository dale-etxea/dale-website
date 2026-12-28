// Request form: sends through FormSubmit once the shop manager has an address for it.
(() => {
  const form = document.querySelector('.request-form');
  if (!form) return;
  const note = form.querySelector('.form-note');
  const send = form.querySelector('.send');
  const online = /^https?:$/.test(location.protocol);
  if (online) {
    form.elements._next.value = new URL(form.dataset.next || '../sent.html', location.href).href;
    form.elements.Page.value = location.href.replace(/-request\.html.*$/, '.html');
  }
  const say = html => { note.innerHTML = html; note.hidden = false; note.scrollIntoView({ block: 'nearest' }); };
  // On computers the form scrolls inside its box: hide the fade once the end is reached.
  const box = document.querySelector('.request-box');
  const edge = () => box.classList.toggle('is-end', box.scrollTop + box.clientHeight >= box.scrollHeight - 4);
  box.addEventListener('scroll', edge, { passive: true });
  addEventListener('resize', edge);
  edge();
  form.addEventListener('submit', ev => {
    if (form.elements._honey.value) { ev.preventDefault(); return; }
    if (form.dataset.connected !== '1') {
      ev.preventDefault();
      const ig = document.querySelector('.request-intro a');
      say('This form isn’t connected yet, so nothing was sent. Please message us on Instagram' +
          (ig ? ` at <a href="${ig.href}">@dale_etxea</a>` : '') + '.');
      return;
    }
    send.disabled = true;
    send.textContent = 'SENDING';
  });
  form.addEventListener('invalid', () => say('Fill in the fields marked with *.'), true);
  // Coming back with the browser's back button re-enables the button.
  addEventListener('pageshow', () => { send.disabled = false; send.textContent = 'SEND'; });
})();
