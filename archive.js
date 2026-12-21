// Archive and shop: photos rise into place as you scroll, the Chicago backgrounds drift slowly
// behind them, and each archived piece has a strip of photos that opens the zoom viewer.
(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // ---- reveal on scroll ----
  const reveal = [...document.querySelectorAll('.tile, .row-title, .reveal, .poster, .label, .strip-wrap, .page-shop .item')];
  if (!still.matches && 'IntersectionObserver' in window) {
    root.classList.add('can-reveal');
    const seen = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        seen.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    // Neighbours in the same row arrive one after the other.
    for (const el of reveal) {
      const row = el.parentElement;
      const k = [...row.children].filter(c => reveal.includes(c)).indexOf(el);
      // shop cards: stagger within each row of four only
      const n = el.classList.contains('item') ? Math.max(0, k) % 4 : Math.max(0, k);
      el.style.setProperty('--delay', `${n * 110}ms`);
      seen.observe(el);
    }
  }

  // ---- slow drift of the background photos (computers only) ----
  const scenes = [...document.querySelectorAll('.scene-bg')];
  const wide = matchMedia('(min-width: 1000px)');
  let ticking = false;
  function drift() {
    ticking = false;
    const vh = innerHeight;
    for (const bg of scenes) {
      const r = bg.getBoundingClientRect();
      const img = bg.firstElementChild;
      if (r.bottom < -200 || r.top > vh + 200) continue;
      // -1 when the scene enters at the bottom, 1 when it leaves at the top
      const p = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
      img.style.transform = `translate3d(0, ${(-p * 6).toFixed(2)}%, 0) scale(1.14)`;
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }
  function setDrift() {
    const on = wide.matches && !still.matches;
    root.classList.toggle('can-drift', on);
    removeEventListener('scroll', onScroll);
    removeEventListener('resize', onScroll);
    if (on) { addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); drift(); }
    else scenes.forEach(bg => { bg.firstElementChild.style.transform = ''; });
  }
  wide.addEventListener?.('change', setDrift);
  still.addEventListener?.('change', setDrift);
  setDrift();

  // ---- a row that slides sideways: the photo strip and "More available pieces" both use this ----
  // Touchpads and fingers scroll it natively, a mouse can drag it, and the triangles and arrow
  // keys move it by one. `wheel`: the up/down wheel also steps through it.
  function slider(row, cells, { prev, next, wheel = false, changed = () => {} }) {
    const max = () => row.scrollWidth - row.clientWidth;
    const overflows = () => max() > 4;
    // where the row rests for each cell; the last few can share the far end
    const stop = k => Math.min(cells[k].offsetLeft - cells[0].offsetLeft, Math.max(0, max()));
    const nearest = (x = row.scrollLeft) => {
      if (x >= max() - 4) return cells.length - 1;   // at the very end the last one counts as current
      let best = 0;
      cells.forEach((c, k) => { if (Math.abs(stop(k) - x) < Math.abs(stop(best) - x)) best = k; });
      return best;
    };
    let target = null, settle;                       // target: where a move under way is heading
    const tell = x => changed(nearest(x), x <= 4, x >= max() - 4);
    const glide = x => {
      target = x;
      row.scrollTo({ left: x, behavior: still.matches ? 'auto' : 'smooth' });
      tell(x);
      rest(700);
    };
    const rest = ms => {
      clearTimeout(settle);
      settle = setTimeout(() => { target = null; if (!drag) row.classList.remove('is-free'); tell(row.scrollLeft); }, ms);
    };
    const go = k => glide(stop(Math.max(0, Math.min(cells.length - 1, k))));
    const step = dir => {
      const from = target ?? row.scrollLeft;
      const stops = cells.map((_, k) => stop(k));
      const to = dir > 0 ? stops.find(x => x > from + 4) : stops.reverse().find(x => x < from - 4);
      if (to !== undefined) glide(to);
    };
    row.addEventListener('scroll', () => rest(100), { passive: true });
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));

    let wheelLock = 0;
    row.addEventListener('wheel', ev => {
      if (Math.abs(ev.deltaX) >= Math.abs(ev.deltaY)) { target = null; return; }   // sideways swipes scroll natively
      if (!wheel || !overflows() || ev.ctrlKey) return;
      const dir = ev.deltaY > 0 ? 1 : -1;
      if (dir < 0 ? row.scrollLeft <= 2 : row.scrollLeft >= max() - 2) return;      // let the page carry on at either end
      ev.preventDefault();
      const now = performance.now();
      if (now < wheelLock) return;
      wheelLock = now + 450;
      step(dir);
    }, { passive: false });

    // Dragging with a mouse. A press without a drag is still a click.
    let drag = null, dragged = false;
    row.addEventListener('pointerdown', ev => {
      dragged = false;
      target = null;
      if (ev.pointerType !== 'mouse' || ev.button !== 0 || !overflows()) return;
      drag = { x: ev.clientX, left: row.scrollLeft };
    });
    addEventListener('pointermove', ev => {
      if (!drag) return;
      const dx = ev.clientX - drag.x;
      if (!dragged && Math.abs(dx) > 6) { dragged = true; row.classList.add('is-dragging', 'is-free'); }
      if (dragged) row.scrollLeft = drag.left - dx;
    });
    const drop = () => {
      if (!drag) return;
      drag = null;
      if (!dragged) return;
      row.classList.remove('is-dragging');
      go(nearest());
    };
    addEventListener('pointerup', drop);
    addEventListener('pointercancel', drop);
    row.addEventListener('click', ev => {            // swallow the click that ends a drag
      if (dragged) { ev.stopPropagation(); ev.preventDefault(); dragged = false; }
    }, true);
    row.addEventListener('dragstart', ev => ev.preventDefault());
    row.addEventListener('keydown', ev => {
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); step(-1); }
      if (ev.key === 'ArrowRight') { ev.preventDefault(); step(1); }
    });
    addEventListener('resize', () => tell(row.scrollLeft));
    tell(row.scrollLeft);
    return { go };
  }

  // ---- product page: more available pieces ----
  const more = document.querySelector('.more-browse');
  if (more) {
    const row = more.querySelector('.grid');
    const prev = more.querySelector('.more-prev'), next = more.querySelector('.more-next');
    more.querySelector('.more-tools').hidden = false;
    slider(row, [...row.children], { prev, next, changed: (k, start, end) => {
      prev.classList.toggle('is-end', start);
      next.classList.toggle('is-end', end);
    } });
  }

  // ---- product and archived piece: photo strip and zoom viewer ----
  const wrap = document.querySelector('.strip-wrap');
  const dialog = document.querySelector('.zoom');
  if (!wrap || !dialog) return;
  const photos = JSON.parse(wrap.dataset.photos);
  const strip = wrap.querySelector('.strip');
  const items = [...strip.querySelectorAll('.strip-photo')];
  const count = wrap.querySelector('.strip-count');
  const figure = dialog.querySelector('.zoom-figure');
  const big = figure.querySelector('img');
  const zoomCount = dialog.querySelector('.zoom-count');
  const many = photos.length > 1;
  const preload = src => { const img = new Image(); img.src = src; };
  const { go } = slider(strip, items.map(b => b.parentElement), {
    prev: wrap.querySelector('.tool-prev'), next: wrap.querySelector('.tool-next'), wheel: true,
    changed: k => { count.textContent = `${k + 1} / ${photos.length}`; },
  });

  let zat = 0, opener = null;
  function fill() {
    figure.classList.remove('is-zoomed');
    const p = photos[zat];
    big.src = p.z; big.width = p.w; big.height = p.h;
    zoomCount.textContent = many ? `${zat + 1} / ${photos.length}` : '';
    if (many) preload(photos[(zat + 1) % photos.length].z);
  }
  const show = n => { zat = (n + photos.length) % photos.length; fill(); };
  items.forEach((b, k) => b.addEventListener('click', () => {
    opener = b; zat = k; fill();
    dialog.showModal();
    root.style.overflow = 'hidden';
  }));
  dialog.addEventListener('close', () => {
    root.style.overflow = '';
    go(zat);
    (items[zat] || opener)?.focus({ preventScroll: true });
  });
  dialog.querySelector('.zoom-close').addEventListener('click', () => dialog.close());
  for (const [sel, step] of [['.zoom-prev', -1], ['.zoom-next', 1]]) {
    const b = dialog.querySelector(sel);
    b.hidden = !many;
    b.addEventListener('click', () => show(zat + step));
  }
  dialog.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowLeft' && many) { ev.preventDefault(); show(zat - 1); }
    if (ev.key === 'ArrowRight' && many) { ev.preventDefault(); show(zat + 1); }
  });
  dialog.addEventListener('click', ev => { if (ev.target === dialog || ev.target.classList.contains('zoom-stage')) dialog.close(); });

  // Click or tap the photo to look closer; move to look around. Swipe to change photo.
  let down = null;
  const aim = ev => {
    const r = big.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, (ev.clientX - r.left) / r.width * 100));
    const y = Math.min(100, Math.max(0, (ev.clientY - r.top) / r.height * 100));
    big.style.transformOrigin = `${x}% ${y}%`;
  };
  figure.addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY }; });
  figure.addEventListener('pointermove', ev => { if (figure.classList.contains('is-zoomed')) aim(ev); });
  figure.addEventListener('pointerup', ev => {
    if (!down) return;
    const dx = ev.clientX - down.x, dy = ev.clientY - down.y;
    down = null;
    if (!figure.classList.contains('is-zoomed') && many && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      show(zat + (dx < 0 ? 1 : -1));
      return;
    }
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
      aim(ev);
      figure.classList.toggle('is-zoomed');
    }
  });
})();
