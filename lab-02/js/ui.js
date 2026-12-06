const overlay = document.querySelector('#overlay');
const content = document.querySelector('#modal-content');
let previousFocus;
export function closeModal() {
  overlay.hidden = true;
  document.body.classList.remove('modal-open');
  previousFocus?.focus();
}
export function openModal(build) {
  previousFocus = document.activeElement;
  content.replaceChildren();
  build(content);
  overlay.hidden = false;
  document.body.classList.add('modal-open');
  content.querySelector('input,select,button,textarea')?.focus();
}
overlay.addEventListener('click', (e) => {
  if (e.target === overlay || e.target.closest('[data-close]')) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (overlay.hidden) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeModal();
  }
  if (e.key === 'Tab') {
    const items = [
      ...overlay.querySelectorAll(
        'button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])',
      ),
    ];
    if (!items.length) {
      e.preventDefault();
      return;
    }
    const first = items[0],
      last = items.at(-1);
    if (
      e.shiftKey &&
      (document.activeElement === first || !overlay.contains(document.activeElement))
    ) {
      e.preventDefault();
      last.focus();
    } else if (
      !e.shiftKey &&
      (document.activeElement === last || !overlay.contains(document.activeElement))
    ) {
      e.preventDefault();
      first.focus();
    }
  }
});
let toastTimer;
export function toast(message) {
  const el = document.querySelector('#toast');
  el.textContent = message;
  el.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('visible'), 3000);
}
