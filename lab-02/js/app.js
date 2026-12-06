import { load, save } from './storage.js';
import { openModal, closeModal, toast } from './ui.js';
import { setupDrag } from './drag.js';

let state = load();
const grid = document.querySelector('#grid'),
  count = document.querySelector('#count');
const types = { note: 'Заметка', counter: 'Счётчик', tasks: 'Список задач', chart: 'График' };
const loads = new Map();
const id = () =>
  globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const el = (tag, className, text) => {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text !== undefined) n.textContent = text;
  return n;
};
function button(text, label, action, cls = 'icon-button') {
  const b = el('button', cls, text);
  b.type = 'button';
  b.setAttribute('aria-label', label);
  b.title = label;
  b.addEventListener('click', action);
  return b;
}
function persist() {
  if (!save(state)) toast('Не удалось сохранить изменения в браузере');
}
function update() {
  persist();
  render();
}
function change(w, fn) {
  fn();
  update();
}
function modalHead(box, title) {
  const head = el('div', 'modal-head');
  const h = el('h2', '', title);
  h.id = 'modal-title';
  head.append(h, button('✕', 'Закрыть окно', closeModal));
  box.append(head);
}
function addModal() {
  openModal((box) => {
    modalHead(box, 'Добавить виджет');
    box.append(el('p', '', 'Выберите тип и придумайте название.'));
    const form = el('form');
    const typeLabel = el('label', '', 'Тип виджета');
    typeLabel.htmlFor = 'new-type';
    const select = el('select');
    select.id = 'new-type';
    for (const [value, name] of Object.entries(types)) {
      const o = el('option', '', name);
      o.value = value;
      select.append(o);
    }
    const titleLabel = el('label', '', 'Название');
    titleLabel.htmlFor = 'new-title';
    const input = el('input');
    input.id = 'new-title';
    input.placeholder = 'Например, Мои планы';
    input.required = true;
    input.maxLength = 100;
    const error = el('p', 'error');
    error.setAttribute('aria-live', 'polite');
    const actions = el('div', 'modal-actions');
    const cancel = button('Отмена', 'Отмена', closeModal, 'secondary');
    const submit = el('button', 'primary', 'Добавить');
    submit.type = 'submit';
    actions.append(cancel, submit);
    form.append(typeLabel, select, titleLabel, input, error, actions);
    box.append(form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = input.value.trim();
      if (!title) {
        error.textContent = 'Введите название виджета';
        input.focus();
        return;
      }
      const type = select.value;
      const data = {
        note: { text: '' },
        counter: { value: 0, step: 1 },
        tasks: { items: [] },
        chart: { values: [3, 6, 4, 8, 5] },
      }[type];
      const w = { id: id(), type, title, collapsed: false, data };
      state.widgets.push(w);
      closeModal();
      if (type === 'chart') loadChart(w.id);
      update();
      toast('Виджет добавлен');
    });
  });
}
function resetModal() {
  openModal((box) => {
    modalHead(box, 'Сбросить дашборд?');
    box.append(el('p', '', 'Все виджеты и их данные будут удалены. Это действие нельзя отменить.'));
    const actions = el('div', 'modal-actions');
    actions.append(
      button('Отмена', 'Отмена', closeModal, 'secondary'),
      button(
        'Сбросить',
        'Подтвердить сброс',
        () => {
          state.widgets = [];
          loads.clear();
          closeModal();
          update();
          toast('Сброс выполнен');
        },
        'danger',
      ),
    );
    box.append(actions);
  });
}
function editTitle(w) {
  openModal((box) => {
    modalHead(box, 'Название виджета');
    const form = el('form');
    const label = el('label', '', 'Название');
    label.htmlFor = 'edit-title';
    const input = el('input');
    input.id = 'edit-title';
    input.value = w.title;
    input.required = true;
    input.maxLength = 100;
    const error = el('p', 'error');
    error.setAttribute('aria-live', 'polite');
    const actions = el('div', 'modal-actions');
    const submit = el('button', 'primary', 'Сохранить');
    submit.type = 'submit';
    actions.append(button('Отмена', 'Отмена', closeModal, 'secondary'), submit);
    form.append(label, input, error, actions);
    box.append(form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input.value.trim()) {
        error.textContent = 'Введите название';
        return;
      }
      w.title = input.value.trim();
      closeModal();
      update();
    });
  });
}
function loadChart(widgetId) {
  const token = { status: 'loading' };
  loads.set(widgetId, token);
  render();
  new Promise((resolve, reject) =>
    setTimeout(() => (Math.random() < 0.2 ? reject(new Error('Ошибка загрузки')) : resolve()), 700),
  )
    .then(() => {
      if (loads.get(widgetId) !== token) return;
      loads.delete(widgetId);
      render();
    })
    .catch(() => {
      if (loads.get(widgetId) !== token) return;
      token.status = 'error';
      render();
    });
}
function noteBody(w, body) {
  const text = el('p', '', w.data.text || 'Дважды нажмите, чтобы добавить текст заметки.');
  if (!w.data.text) text.className = 'muted';
  const edit = () => {
    const area = el('textarea');
    area.value = w.data.text;
    area.setAttribute('aria-label', 'Текст заметки');
    const saveBtn = button(
      'Сохранить',
      'Сохранить заметку',
      () => change(w, () => (w.data.text = area.value)),
      'secondary',
    );
    body.replaceChildren(area, saveBtn);
    area.focus();
  };
  text.addEventListener('dblclick', edit);
  body.append(text, button('Редактировать', 'Редактировать заметку', edit, 'secondary'));
}
function counterBody(w, body) {
  body.append(el('div', 'counter-value', String(w.data.value)));
  const row = el('div', 'row counter-buttons');
  row.append(
    button(
      '−',
      'Уменьшить',
      () =>
        change(w, () => {
          const n = w.data.value - w.data.step;
          if (Number.isFinite(n)) w.data.value = n;
        }),
      'secondary',
    ),
    button(
      '+',
      'Увеличить',
      () =>
        change(w, () => {
          const n = w.data.value + w.data.step;
          if (Number.isFinite(n)) w.data.value = n;
        }),
      'secondary',
    ),
  );
  const label = el('label', 'field-label', 'Шаг счётчика');
  const input = el('input');
  input.type = 'number';
  input.min = '0.000001';
  input.step = 'any';
  input.value = w.data.step;
  label.append(input);
  input.addEventListener('change', () => {
    const n = Number(input.value);
    if (Number.isFinite(n) && n > 0) change(w, () => (w.data.step = n));
    else {
      input.value = w.data.step;
      toast('Шаг должен быть больше нуля');
    }
  });
  body.append(row, label);
}
function tasksBody(w, body) {
  const form = el('form', 'row');
  const input = el('input');
  input.placeholder = 'Новая задача';
  input.setAttribute('aria-label', 'Новая задача');
  input.maxLength = 200;
  const submit = el('button', 'secondary', 'Добавить');
  submit.type = 'submit';
  form.append(input, submit);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) {
      toast('Введите текст задачи');
      return;
    }
    change(w, () => w.data.items.push({ id: id(), text, done: false }));
  });
  body.append(form);
  const list = el('ul', 'tasks');
  for (const task of w.data.items) {
    const li = el('li');
    const check = el('input');
    check.type = 'checkbox';
    check.checked = task.done;
    check.setAttribute('aria-label', `Выполнено: ${task.text}`);
    check.addEventListener('change', () => change(w, () => (task.done = check.checked)));
    const label = el('label', task.done ? 'done' : '', task.text);
    li.append(
      check,
      label,
      button('✕', `Удалить задачу ${task.text}`, () =>
        change(w, () => (w.data.items = w.data.items.filter((t) => t.id !== task.id))),
      ),
    );
    list.append(li);
  }
  body.append(list);
}
function chartBody(w, body) {
  const loading = loads.get(w.id);
  if (loading?.status === 'loading') {
    const row = el('div', 'row');
    const spin = el('div', 'spinner');
    spin.setAttribute('aria-hidden', 'true');
    row.append(spin, el('span', 'muted', 'Загружаем данные…'));
    body.append(row);
    return;
  }
  if (loading?.status === 'error') {
    body.append(
      el('p', 'error', 'Не удалось загрузить данные.'),
      button('Повторить', 'Повторить загрузку', () => loadChart(w.id), 'secondary'),
    );
    return;
  }
  const chart = el('div', 'chart');
  chart.setAttribute('role', 'img');
  chart.setAttribute('aria-label', `Значения графика: ${w.data.values.join(', ')}`);
  const max = Math.max(...w.data.values, 1);
  for (const n of w.data.values) {
    const wrap = el('div', 'bar-wrap');
    wrap.append(el('span', 'bar-value', String(n)));
    const bar = el('div', 'bar');
    bar.style.height = `${(n / max) * 100}%`;
    wrap.append(bar);
    chart.append(wrap);
  }
  body.append(chart);
  const form = el('form');
  const label = el('label', 'field-label', 'Числа через запятую (от 0, до 20 значений)');
  const input = el('input');
  input.value = w.data.values.join(', ');
  label.append(input);
  const submit = el('button', 'secondary', 'Обновить');
  submit.type = 'submit';
  form.append(label, submit);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const parts = input.value.split(',').map((s) => s.trim());
    const values = parts.map(Number);
    if (
      parts.length > 20 ||
      parts.some((s) => !s) ||
      values.some((n) => !Number.isFinite(n) || n < 0)
    ) {
      toast('Введите до 20 неотрицательных чисел через запятую');
      return;
    }
    change(w, () => (w.data.values = values));
  });
  body.append(form);
}
function move(source, target, after) {
  const from = state.widgets.findIndex((w) => w.id === source);
  if (from < 0 || source === target) return;
  const [item] = state.widgets.splice(from, 1);
  const to = state.widgets.findIndex((w) => w.id === target);
  if (to < 0) {
    state.widgets.splice(from, 0, item);
    return;
  }
  state.widgets.splice(to + (after ? 1 : 0), 0, item);
  update();
}
setupDrag(grid, move);
function render() {
  document.body.classList.toggle('dark', state.theme === 'dark');
  const theme = document.querySelector('#theme');
  theme.textContent = state.theme === 'dark' ? '☀' : '☾';
  theme.setAttribute(
    'aria-label',
    state.theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему',
  );
  count.textContent = `Всего: ${state.widgets.length}`;
  document.querySelector('#empty').hidden = state.widgets.length > 0;
  grid.replaceChildren();
  state.widgets.forEach((w, index) => {
    const card = el('article', 'card');
    card.dataset.id = w.id;
    const type = el('p', 'card-type', types[w.type].toUpperCase());
    const head = el('div', 'card-head');
    const handle = el('span', 'icon-button handle', '⠿');
    handle.draggable = true;
    handle.title = 'Перетащить виджет';
    handle.setAttribute('aria-hidden', 'true');
    const title = el('span', 'card-title', w.title);
    title.addEventListener('dblclick', () => editTitle(w));
    const edit = button('✎', 'Изменить название', () => editTitle(w));
    const up = button('↑', 'Переместить раньше', () =>
      move(w.id, state.widgets[index - 1].id, false),
    );
    up.disabled = index === 0;
    const down = button('↓', 'Переместить позже', () =>
      move(w.id, state.widgets[index + 1].id, true),
    );
    down.disabled = index === state.widgets.length - 1;
    const collapse = button(
      w.collapsed ? '▾' : '▴',
      w.collapsed ? 'Развернуть виджет' : 'Свернуть виджет',
      () => change(w, () => (w.collapsed = !w.collapsed)),
    );
    collapse.setAttribute('aria-expanded', String(!w.collapsed));
    const remove = button('✕', 'Удалить виджет', () => {
      loads.delete(w.id);
      state.widgets = state.widgets.filter((x) => x.id !== w.id);
      update();
      toast('Виджет удалён');
    });
    head.append(handle, title, edit, up, down, collapse, remove);
    card.append(type, head);
    if (!w.collapsed) {
      const body = el('div', 'card-body');
      ({ note: noteBody, counter: counterBody, tasks: tasksBody, chart: chartBody })[w.type](
        w,
        body,
      );
      card.append(body);
    }
    grid.append(card);
  });
}
document.querySelector('#add').addEventListener('click', addModal);
document.querySelector('#empty-add').addEventListener('click', addModal);
document.querySelector('#reset').addEventListener('click', resetModal);
document.querySelector('#theme').addEventListener('click', () => {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  update();
});
render();
