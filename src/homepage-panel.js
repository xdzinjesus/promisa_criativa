import { homepageFields, optionalHomepageFields, portfolioLayouts } from '../lib/homepage-fields.js';

const titles = { projects: 'Projetos reais', path: 'Caminho 01 · O site' };

function el(tag, text, props) {
  const node = Object.assign(document.createElement(tag), props);
  if (text) node.textContent = text;
  return node;
}

async function request(action, data) {
  const options = { credentials: 'same-origin', cache: 'no-store' };
  if (data) Object.assign(options, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const response = await fetch('/api/cloud?action=' + action, options);
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'Não foi possível concluir. Tente de novo.');
  return result;
}

function editor(section, content) {
  const card = el('section', null, { className: 'card' });
  const title = el('h2', titles[section], { id: 'homepage-' + section });
  card.setAttribute('aria-labelledby', title.id);
  const form = el('form', null, { className: 'demo-links-form' });
  const fields = Object.entries(homepageFields[section]);
  for (const [name, [label, initialValue, maxLength, kind]] of fields) {
    const wrap = el('label', label);
    const input = el(kind === 'portfolio-layout' ? 'select' : maxLength > 250 ? 'textarea' : 'input', null, {
      name, maxLength, required: !optionalHomepageFields.has(name), value: content?.[name] ?? initialValue
    });
    if (kind === 'portfolio-layout') {
      for (const [value, label] of Object.entries(portfolioLayouts)) input.append(el('option', label, { value }));
      input.value = content?.[name] ?? initialValue;
    }
    if (input.tagName === 'TEXTAREA') input.rows = 3;
    wrap.append(input);
    form.append(wrap);
  }
  const button = el('button', 'Salvar e publicar', { type: 'submit' });
  const status = el('p', null, { className: 'sub', role: 'status' });
  const actions = el('div');
  actions.append(button);
  form.append(actions, status);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    button.disabled = true;
    status.textContent = 'Publicando…';
    try {
      await request('homepage-save', { section, values });
      status.textContent = 'Publicado. A página inicial pode levar alguns minutos para atualizar.';
    } catch (error) {
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
  card.append(title, form);
  return card;
}

async function mount(root) {
  const loading = el('p', 'Carregando textos e botões…', { className: 'sub', role: 'status' });
  root.replaceChildren(loading);
  try {
    const content = await request('homepage-read');
    if (root.isConnected) root.replaceChildren(...Object.keys(homepageFields).map(section => editor(section, content[section])));
  } catch (error) {
    loading.textContent = error.message;
    const retry = el('button', 'Tentar de novo', { type: 'button', className: 'sec' });
    retry.addEventListener('click', () => mount(root));
    root.append(retry);
  }
}

window.promisaHomepage = { mount };
