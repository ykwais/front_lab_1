// Описание данных каждого типа не зависит от DOM и может использоваться
// как при создании виджета, так и при проверке сохранённого состояния.
export const widgetTypes = {
  note: {
    label: 'Заметка',
    createData: () => ({ text: '' }),
    validateData: (data) => typeof data.text === 'string',
  },
  counter: {
    label: 'Счётчик',
    createData: () => ({ value: 0, step: 1 }),
    validateData: (data) =>
      Number.isFinite(data.value) && Number.isFinite(data.step) && data.step > 0,
  },
  tasks: {
    label: 'Список задач',
    createData: () => ({ items: [] }),
    validateData: (data) =>
      Array.isArray(data.items) &&
      data.items.every(
        (task) =>
          task &&
          typeof task.id === 'string' &&
          typeof task.text === 'string' &&
          typeof task.done === 'boolean',
      ),
  },
  chart: {
    label: 'График',
    createData: () => ({ values: [3, 6, 4, 8, 5] }),
    validateData: (data) =>
      Array.isArray(data.values) &&
      data.values.length > 0 &&
      data.values.length <= 20 &&
      data.values.every((value) => Number.isFinite(value) && value >= 0),
  },
};

export function getWidgetType(type) {
  return Object.prototype.hasOwnProperty.call(widgetTypes, type) ? widgetTypes[type] : undefined;
}
