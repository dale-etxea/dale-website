// Loading screen: shown while a page loads and as soon as a link to another page is clicked.
(() => {
  const root = document.documentElement;
  const MIN = 620; // ms: long enough for the four motifs to appear once
  let done = false;
  const hide = () => {
    if (done) return;
    done = true;
    setTimeout(() => root.classList.remove('is-loading'), Math.max(0, MIN - performance.now()));
  };
  if (document.readyState === 'complete') hide();
  else {
    addEventListener('load', hide);
    setTimeout(hide, 4000); // never hold the page back for long
  }
  // Coming back with the browser's back button shows the page straight away.
  addEventListener('pageshow', ev => { if (ev.persisted) root.classList.remove('is-loading', 'is-leaving'); });
  document.addEventListener('click', ev => {
    const link = ev.target.closest('a[href]');
    if (!link || ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    if ((link.target && link.target !== '_self') || link.hasAttribute('download')) return;
    const url = new URL(link.href, location.href);
    if (!/^(https?|file):$/.test(url.protocol) || url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    root.classList.add('is-leaving');
    setTimeout(() => root.classList.remove('is-leaving'), 8000); // in case the visit is cancelled
  });
})();
