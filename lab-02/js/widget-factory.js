import { getWidgetType } from './widget-types.js';

export function createId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function createWidget(type, title) {
  const definition = getWidgetType(type);
  if (!definition) throw new Error(`Неизвестный тип виджета: ${type}`);
  if (typeof title !== 'string' || !title.trim()) throw new Error('Название виджета не может быть пустым');

  return {
    id: createId(),
    type,
    title: title.trim(),
    collapsed: false,
    data: definition.createData(),
  };
}
