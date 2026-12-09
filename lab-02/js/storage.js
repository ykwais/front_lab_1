import { getWidgetType } from './widget-types.js';

const KEY = 'frontend-lab-dashboard';
export const emptyState = () => ({ version: 1, theme: 'dark', widgets: [] });
function validWidget(w) {
  if (
    !w ||
    typeof w.id !== 'string' ||
    !w.id ||
    typeof w.type !== 'string' ||
    !getWidgetType(w.type) ||
    typeof w.title !== 'string' ||
    !w.title.trim() ||
    typeof w.collapsed !== 'boolean' ||
    !w.data ||
    typeof w.data !== 'object'
  )
    return false;
  return getWidgetType(w.type).validateData(w.data);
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
    if (!localStorage.getItem('frontend-lab-neon-theme')) {
      data.theme = 'dark';
      try {
        localStorage.setItem(KEY, JSON.stringify(data));
        localStorage.setItem('frontend-lab-neon-theme', '1');
      } catch {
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
