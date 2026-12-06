export function setupDrag(grid, move) {
  let dragged = null,
    target = null,
    after = false,
    touchId = null;
  function clear() {
    grid
      .querySelectorAll('.dragging,.drop-before')
      .forEach((el) => el.classList.remove('dragging', 'drop-before'));
    dragged = target = null;
  }
  function mark(card, x, y) {
    if (!card || card === dragged) return;
    grid.querySelectorAll('.drop-before').forEach((el) => el.classList.remove('drop-before'));
    target = card;
    const rect = card.getBoundingClientRect();
    after =
      y > rect.top + rect.height / 2 ||
      (Math.abs(y - (rect.top + rect.height / 2)) < rect.height / 3 &&
        x > rect.left + rect.width / 2);
    card.classList.add('drop-before');
  }
  grid.addEventListener('dragstart', (e) => {
    const card = e.target.closest('.card');
    if (!card || !e.target.closest('.handle')) {
      e.preventDefault();
      return;
    }
    dragged = card;
    card.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', card.dataset.id);
  });
  grid.addEventListener('dragover', (e) => {
    if (!dragged) return;
    e.preventDefault();
    mark(e.target.closest('.card'), e.clientX, e.clientY);
  });
  grid.addEventListener('drop', (e) => {
    e.preventDefault();
    if (dragged && target) move(dragged.dataset.id, target.dataset.id, after);
    clear();
  });
  grid.addEventListener('dragend', clear);
  grid.addEventListener(
    'touchstart',
    (e) => {
      const handle = e.target.closest('.handle');
      if (!handle) return;
      dragged = handle.closest('.card');
      touchId = e.changedTouches[0].identifier;
      dragged.classList.add('dragging');
    },
    { passive: true },
  );
  grid.addEventListener(
    'touchmove',
    (e) => {
      if (!dragged || touchId === null) return;
      const t = [...e.changedTouches].find((t) => t.identifier === touchId);
      if (!t) return;
      e.preventDefault();
      mark(document.elementFromPoint(t.clientX, t.clientY)?.closest('.card'), t.clientX, t.clientY);
    },
    { passive: false },
  );
  grid.addEventListener('touchend', (e) => {
    if (touchId === null || ![...e.changedTouches].some((t) => t.identifier === touchId)) return;
    if (dragged && target) move(dragged.dataset.id, target.dataset.id, after);
    touchId = null;
    clear();
  });
  grid.addEventListener('touchcancel', () => {
    touchId = null;
    clear();
  });
}
