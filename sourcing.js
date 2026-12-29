// Furniture sourcing form: arriving from a sold piece in the archive, that piece is already filled in.
(() => {
  const form = document.querySelector('.sourcing-form');
  if (!form) return;
  const what = form.elements[form.dataset.what];
  const base = form.elements._subject.value;
  const sold = JSON.parse(form.dataset.sold || '{}')[new URLSearchParams(location.search).get('piece')];
  if (sold) {
    what.value = sold[0];
    document.querySelector('.close-box').href = sold[1];
  }
  const subject = () => { form.elements._subject.value = what.value.trim() ? `${base}: ${what.value.trim()}` : base; };
  what.addEventListener('input', subject);
  subject();
})();
