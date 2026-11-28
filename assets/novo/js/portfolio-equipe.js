const names = { alexandre: 'Alexandre', vitor: 'Vitor', yuri: 'Yuri', vitoria: 'Vitória' };
let projects;
let failed = false;
function render() {
  const person = location.hash.slice(1);
  const selected = Object.hasOwn(names, person);
  document.querySelector('#staff-title').textContent = selected ? names[person] : 'Escolha um profissional';
  document.querySelectorAll('nav a').forEach(link => {
    if (link.hash === location.hash) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const list = document.querySelector('#staff-projects');
  list.replaceChildren();
  if (!selected) return;
  if (!projects) {
    list.textContent = failed ? 'Não foi possível carregar os projetos. Atualize a página para tentar novamente.' : 'Carregando projetos…';
    return;
  }
  for (const item of projects.filter(project => project.person === person)) {
    const link = document.createElement('a');
    link.href = /^https?:\/\//i.test(item.siteUrl || '') ? item.siteUrl : '/projeto/' + encodeURIComponent(item.id) + '/';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = item.title + ' ↗';
    list.append(link);
  }
  if (!list.childElementCount) list.textContent = 'Ainda não há projetos publicados neste portfólio.';
}
window.addEventListener('hashchange', render);
render();
if (location.protocol === 'file:') {
  failed = true;
  render();
} else {
  fetch('/api/featured').then(response => {
    if (!response.ok) throw new Error();
    return response.json();
  }).then(data => { projects = data.items; }).catch(() => { failed = true; }).finally(render);
}
