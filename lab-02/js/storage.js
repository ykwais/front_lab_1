const KEY = 'frontend-lab-dashboard';
export const emptyState = () => ({ version: 1, theme: 'dark', widgets: [] });
const types = ['note', 'counter', 'tasks', 'chart'];
function validWidget(w) {
  if (
    !w ||
    typeof w.id !== 'string' ||
    !w.id ||
    !types.includes(w.type) ||
    typeof w.title !== 'string' ||
    !w.title.trim() ||
    typeof w.collapsed !== 'boolean' ||
    !w.data ||
    typeof w.data !== 'object'
  )
    return false;
  if (w.type === 'note') return typeof w.data.text === 'string';
  if (w.type === 'counter')
    return Number.isFinite(w.data.value) && Number.isFinite(w.data.step) && w.data.step > 0;
  if (w.type === 'tasks')
    return (
      Array.isArray(w.data.items) &&
      w.data.items.every(
        (t) =>
          t &&
          typeof t.id === 'string' &&
          typeof t.text === 'string' &&
          typeof t.done === 'boolean',
      )
    );
  return (
    Array.isArray(w.data.values) &&
    w.data.values.length > 0 &&
    w.data.values.length <= 20 &&
    w.data.values.every((n) => Number.isFinite(n) && n >= 0)
  );
}
export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      try {
        localStorage.setItem('frontend-lab-neon-theme', '1');
      } catch {
        /* Хранилище может быть недоступно. */
      }
      return emptyState();
    }
    const data = JSON.parse(raw);
    if (
      !data ||
      data.version !== 1 ||
      !['light', 'dark'].includes(data.theme) ||
      !Array.isArray(data.widgets) ||
      !data.widgets.every(validWidget) ||
      new Set(data.widgets.map((w) => w.id)).size !== data.widgets.length
    )
      return emptyState();
    // После обновления оформления один раз включаем новую тёмную тему.
    // Дальше выбор пользователя сохраняется обычным образом.
    if (!localStorage.getItem('frontend-lab-neon-theme')) {
      data.theme = 'dark';
      try {
        localStorage.setItem(KEY, JSON.stringify(data));
        localStorage.setItem('frontend-lab-neon-theme', '1');
      } catch {
        /* Состояние остаётся доступным до перезагрузки страницы. */
      }
    }
    return data;
  } catch {
    return emptyState();
  }
}
export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
