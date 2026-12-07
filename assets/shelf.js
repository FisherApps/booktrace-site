// The homepage bookshelf: drag a book (or an ornament) to a new spot, like in the app.
(() => {
  const cabinet = document.querySelector('[data-shelf]');
  if (!cabinet) return;
  const shelves = [...cabinet.querySelectorAll('.shelf')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let drag = null;
  let moved = false;

  const items = () => cabinet.querySelectorAll('.book, .thing');

  // Slide the other books into their new places instead of jumping.
  function reorder(change) {
    const before = new Map([...items()].map((el) => [el, el.getBoundingClientRect()]));
    change();
    if (calm) return;
    for (const [el, r] of before) {
      if (el === drag?.el) continue;
      const now = el.getBoundingClientRect();
      const dx = r.left - now.left, dy = r.top - now.top;
      if (dx || dy) el.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: 170, easing: 'ease-out' });
    }
  }

  function place(x, y) {
    const shelf = shelves.find((s) => { const r = s.getBoundingClientRect(); return y >= r.top - 30 && y <= r.bottom + 30; });
    if (!shelf) return;
    const others = [...shelf.children].filter((c) => c !== drag.el);
    const next = others.find((c) => { const r = c.getBoundingClientRect(); return x < r.left + r.width / 2; }) || null;
    if (drag.el.parentNode === shelf && drag.el.nextElementSibling === next) return;
    if (next && next.previousElementSibling === drag.el) return;
    reorder(() => shelf.insertBefore(drag.el, next));
  }

  cabinet.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.book, .thing');
    if (!el || e.button > 0) return;
    const r = el.getBoundingClientRect();
    drag = { el, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height, ghost: null };
  });

  cabinet.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.ghost) {
      // Touch: only a sideways move picks the book up, so the page still scrolls.
      const ax = Math.abs(e.clientX - drag.x0), ay = Math.abs(e.clientY - drag.y0);
      if (ax < 6 && ay < 6) return;
      if (e.pointerType === 'touch' && ay > ax) { drag = null; return; }
      cabinet.setPointerCapture(e.pointerId);
      const g = document.createElement('div');
      g.className = 'ghost';
      g.style.width = drag.w + 'px';
      g.style.height = drag.h + 'px';
      g.append(drag.el.querySelector('img').cloneNode());
      document.body.append(g);
      drag.ghost = g;
      drag.el.classList.remove('lean');
      drag.el.classList.add('lifted');
      cabinet.style.cursor = 'grabbing';
    }
    e.preventDefault();
    drag.ghost.style.left = e.clientX - drag.dx + 'px';
    drag.ghost.style.top = e.clientY - drag.dy + 'px';
    place(e.clientX, e.clientY);
  });

  function drop() {
    if (!drag) return;
    if (drag.ghost) {
      drag.ghost.remove();
      drag.el.classList.remove('lifted');
      cabinet.style.cursor = '';
      if (!moved) { moved = true; document.dispatchEvent(new CustomEvent('booktrace:track', { detail: { name: 'shelf_drag' } })); }
    }
    drag = null;
  }
  cabinet.addEventListener('pointerup', drop);
  cabinet.addEventListener('pointercancel', drop);
  cabinet.addEventListener('dragstart', (e) => e.preventDefault());
})();
