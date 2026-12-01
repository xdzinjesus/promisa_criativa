/* =========================================================
   PROMISA CRIATIVA — interações e animação
   GSAP 3.12 + ScrollTrigger + Lenis (rolagem suave)
   ========================================================= */
(() => {
  'use strict';

  const WHATSAPP = '5549933811600';
  const FALLBACK_PROJECTS = [{ id: 'ipkSBlXufA85XWuGVOAW2Q', title: 'Teph Kaetano' }];

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const animate = hasGsap && !reduce;
  const rand = (a, b) => a + Math.random() * (b - a);
  const waLink = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* =========================================================
     ROLAGEM SUAVE (Lenis)
     ========================================================= */
  let lenis = null;
  if (animate && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const lockScroll = (on) => {
    if (lenis) { on ? lenis.stop() : lenis.start(); }
    document.documentElement.style.overflow = on ? 'hidden' : '';
  };
  const scrollToEl = (target, opts = {}) => {
    if (lenis) lenis.scrollTo(target, { offset: -90, duration: 1.4, ...opts });
    else if (target === 0) scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const target = id === '#inicio' ? 0 : (id.length > 1 && document.querySelector(id));
    if (target === false || target === null) return;
    e.preventDefault();
    if (menuIsOpen()) setMenu(false, () => scrollToEl(target));
    else scrollToEl(target);
  });

  /* ---------- Links de WhatsApp com mensagem pronta ---------- */
  $$('[data-wa]').forEach((a) => { a.href = waLink(a.dataset.wa); });

  /* ---------- Menu do celular: cortina de teatro ---------- */
  const burger = $('.burger');
  const menu = $('#menu');
  const menuStage = $('.menu__stage', menu);
  menuStage.setAttribute('data-lenis-prevent', '');
  const menuIsOpen = () => burger.getAttribute('aria-expanded') === 'true';
  const menuRays = animate ? gsap.to('.menu__rays', { rotation: 360, duration: 40, ease: 'none', repeat: -1, paused: true }) : null;
  const menuTitle = $('.menu__title', menu);
  if (animate) menuTitle.innerHTML = [...menuTitle.textContent].map((c) => (c === ' ' ? ' ' : `<span class="ch">${c}</span>`)).join('');
  const walker = $('.menu__walker', menu);
  let menuTl = null;
  let menuLoops = [];
  // tudo que se mexe no palco enquanto o menu está aberto
  function startMenuLoops() {
    stopMenuLoops();
    const links = $$('.menu__nav a', menu);
    const far = Math.max(0, menu.clientWidth - walker.offsetWidth - 12);
    const speed = 90; // px por segundo
    const walk = gsap.timeline({ repeat: -1 })
      .to(walker, { x: far, duration: Math.max(1, (far - 8) / speed), ease: 'none' })
      .to(walker, { scaleX: -1, duration: .25, ease: 'back.out(3)' })
      .to(walker, { x: 8, duration: Math.max(1, (far - 8) / speed), ease: 'none' })
      .to(walker, { scaleX: 1, duration: .25, ease: 'back.out(3)' });
    const bob = gsap.fromTo(walker, { y: 0, rotation: -5 }, { y: -9, rotation: 5, duration: .17, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    const spotL = gsap.fromTo('.menu__spot--l', { rotation: -14 }, { rotation: 18, duration: 1.9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    const spotR = gsap.fromTo('.menu__spot--r', { rotation: 14 }, { rotation: -18, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    const twinkle = gsap.to('.menu__twinkle', { scale: .35, rotation: 120, duration: .55, ease: 'sine.inOut', stagger: { each: .3, repeat: -1, yoyo: true } });
    const wave = gsap.to($$('.ch', menuTitle), { y: -7, duration: .32, ease: 'sine.inOut', stagger: { each: .06, repeat: -1, yoyo: true } });
    const breathe = gsap.to(links, { y: -4, duration: .6, ease: 'sine.inOut', stagger: { each: .1, repeat: -1, yoyo: true } });
    menuLoops = [walk, bob, spotL, spotR, twinkle, wave, breathe];
  }
  function stopMenuLoops() { menuLoops.forEach((t) => t.kill()); menuLoops = []; }
  function setMenu(open, done) {
    if (menuIsOpen() === open) { if (done) done(); return; }
    burger.setAttribute('aria-expanded', String(open));
    burger.querySelector('.sr-only').textContent = open ? 'Fechar menu' : 'Abrir menu';
    document.documentElement.classList.toggle('menu-open', open);
    if (menuTl) menuTl.kill();
    if (open) {
      menu.hidden = false;
      menuStage.scrollTop = 0;
      lockScroll(true);
      if (!animate) { $('.menu__nav a', menu).focus(); return; }
      stopMenuLoops();
      menuRays.play();
      const links = $$('.menu__nav a', menu);
      menuTl = gsap.timeline()
        .set('.menu__curtain', { xPercent: 0 })
        .set(links, { y: 90, scale: .6, opacity: 0, rotation: () => rand(-14, 14) })
        .set(['.menu__title', '.menu__foot'], { opacity: 0, y: 30 })
        .set(walker, { x: 8, y: -700, scaleX: 1, scaleY: 1, rotation: 0 })
        .fromTo('.menu__curtain', { scaleY: .985 }, { scaleY: 1, duration: .12 })
        .to('.menu__curtain--l', { xPercent: -102, duration: .75, ease: 'power3.inOut' })
        .to('.menu__curtain--r', { xPercent: 102, duration: .75, ease: 'power3.inOut' }, '<')
        .to(links, { y: 0, scale: 1, opacity: 1, rotation: 0, stagger: .06, duration: .9, ease: 'elastic.out(1,.55)', clearProps: 'transform' }, '-=.45')
        .to(['.menu__title', '.menu__foot'], { opacity: 1, y: 0, duration: .5, ease: 'back.out(2.5)' }, '-=.7')
        .to(walker, { y: 0, duration: .5, ease: 'power3.in' }, '-=.75')
        .to(walker, { scaleY: .66, scaleX: 1.28, duration: .08 })
        .to(walker, { scaleY: 1, scaleX: 1, duration: .7, ease: 'elastic.out(1.3,.3)' })
        .call(startMenuLoops)
        .call(() => links[0].focus({ preventScroll: true }), null, .5);
    } else {
      const finish = () => { menu.hidden = true; stopMenuLoops(); lockScroll(false); if (menuRays) menuRays.pause(); burger.focus({ preventScroll: true }); if (done) done(); };
      if (!animate) { finish(); return; }
      menuTl = gsap.timeline({ onComplete: finish })
        .to('.menu__curtain--l', { xPercent: 0, duration: .42, ease: 'power3.in' })
        .to('.menu__curtain--r', { xPercent: 0, duration: .42, ease: 'power3.in' }, '<')
        .to('.menu__curtain', { scaleY: .985, duration: .06, yoyo: true, repeat: 1 });
    }
  }
  burger.addEventListener('click', () => setMenu(!menuIsOpen()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* =========================================================
     PLANOS (gerados a partir da tabela de itens)
     ========================================================= */
  const PLANS = [
    { key: 'Essencial', n: '01', unit: '/página', kicker: 'Site de 1 página', desc: 'Ideal para aparecer no Google e passar confiança logo.' },
    { key: 'Profissional', n: '05', unit: '/páginas', kicker: 'Site completo', desc: 'Ideal para receber pedidos e orçamentos pelo site.', hot: true },
    { key: 'Premium', n: '10', unit: '/páginas', kicker: 'Presença digital completa', desc: 'Ideal para quem quer ser a referência do segmento na região.' },
  ];
  // [texto, essencial, profissional, premium]: 1/0 ou valor
  const FEATURES = [
    ['Página moderna, rápida e responsiva', 1, 1, 1],
    ['Botão do WhatsApp e link do Instagram', 1, 1, 1],
    ['Localização no Google Maps', 1, 1, 1],
    ['Domínio próprio por 1 ano', 1, 1, 1],
    ['Rodadas de ajuste', '2', '3', '5'],
    ['Páginas', '1', 'até 5', 'até 10'],
    ['Catálogo de produtos ou serviços', 0, 1, 'Catálogo com carrinho e pedido no WhatsApp'],
    ['Formulário de orçamento no WhatsApp', 0, 1, 1],
    ['Textos pensados para vender', 0, 1, 1],
    ['Configuração no Google para buscas', 0, 1, 1],
    ['Criação ou modernização do logo', 0, 0, 1],
    ['Paleta, fontes e mini manual da marca', 0, 0, 1],
    ['Cartão de visita digital + QR Code', 0, 0, 1],
    ['Animações premium', 0, 0, 1],
    ['Área administrativa', 0, 0, 1],
    ['Depoimentos, promoções e e-mail profissional', 0, 0, 1],
    ['Perfil da Empresa no Google otimizado', 0, 0, 1],
    ['15 artes para Instagram + capa e destaques', 0, 0, 1],
    ['Mensagens automáticas no WhatsApp Business', 0, 0, 1],
    ['3 meses de manutenção + relatório mensal', 0, 0, 1],
  ];
  $('#plans-grid').innerHTML = PLANS.map((p, pi) => {
    const items = FEATURES.map(([label, ...vals], fi) => {
      const v = vals[pi];
      const more = fi >= 8 ? ' is-more' : '';
      if (typeof v === 'string' && v.length > 6) return `<li class="is-in${more}">${esc(v)}</li>`;
      if (typeof v === 'string') return `<li class="is-in${more}">${esc(label)} <em>${esc(v)}</em></li>`;
      return `<li class="${v ? 'is-in' : 'is-out'}${more}">${esc(label)}</li>`;
    }).join('');
    return `<article class="plan${p.hot ? ' plan--hot' : ''}">
      ${p.hot ? '<span class="plan__ribbon">Mais escolhido</span>' : ''}
      <p class="plan__name">${p.key}</p>
      <p class="plan__big"><b data-count="${parseInt(p.n, 10)}" data-pad="2">${p.n}</b><small>${p.unit}</small></p>
      <p class="plan__kicker">${p.kicker}</p>
      <p class="plan__desc">${p.desc}</p>
      <ul class="plan__list">${items}</ul>
      <button class="plan__more" type="button" aria-expanded="false">Ver todos os 20 itens</button>
      <a class="btn ${p.hot ? 'btn--red' : 'btn--black'} btn--block" href="${waLink(`Olá! Vi o site da Promisa e tenho interesse no plano ${p.key}.`)}" target="_blank" rel="noopener">Quero o ${p.key}</a>
    </article>`;
  }).join('');
  $$('.plan__more').forEach((b) => b.addEventListener('click', () => {
    const plan = b.closest('.plan');
    const open = plan.classList.toggle('is-open');
    b.setAttribute('aria-expanded', String(open));
    b.textContent = open ? 'Mostrar menos' : 'Ver todos os 20 itens';
    if (open && animate) gsap.from($$('.is-more', plan), { x: -30, opacity: 0, stagger: .025, ease: 'back.out(3)', duration: .45 });
    if (hasGsap) ScrollTrigger.refresh();
  }));

  /* =========================================================
     MONTE SEU PROJETO
     ========================================================= */
  const REC = {
    google: { plan: 'Essencial', need: 'Aparecer no Google e passar confiança logo', why: 'Você quer aparecer no Google e passar confiança logo. O Essencial é um site de 1 página, rápido, com WhatsApp, Instagram e localização no Maps.', pages: '1', rounds: 'até 2', arts: '—' },
    pedidos: { plan: 'Profissional', need: 'Receber pedidos e orçamentos pelo site', why: 'Você quer receber pedidos pelo site. O Profissional traz até 5 páginas, catálogo e formulário de orçamento direto no WhatsApp.', pages: 'até 5', rounds: 'até 3', arts: '—' },
    referencia: { plan: 'Premium', need: 'Virar referência do segmento na região', why: 'Você quer virar referência na região. O Premium é a presença completa: até 10 páginas, logo e manual da marca, 15 artes para o Instagram e 3 meses de manutenção.', pages: 'até 10', rounds: 'até 5', arts: '15' },
  };
  const form = $('#build-form');
  const ticket = $('.ticket');
  const ticketPe = $('.ticket__pe');
  let lastPlan = '';
  let currentMsg = '';
  function updateTicket() {
    const d = new FormData(form);
    const r = REC[d.get('precisa')] || REC.pedidos;
    const logo = d.get('logo');
    const nome = (d.get('nome') || '').trim();
    $('.ticket__plan', ticket).textContent = r.plan;
    $('.ticket__why', ticket).textContent = r.why;
    $('[data-k="pages"]', ticket).textContent = r.pages;
    $('[data-k="rounds"]', ticket).textContent = r.rounds;
    $('[data-k="arts"]', ticket).textContent = r.arts;
    const note = $('.ticket__note', ticket);
    const needsLogo = logo !== 'Sim, e gosto dele' && r.plan !== 'Premium';
    note.hidden = !needsLogo;
    note.textContent = needsLogo ? 'Sobre o logo: criação ou modernização vem inclusa no Premium, ou a gente orça à parte no seu plano.' : '';
    currentMsg = [
      'Olá! Montei meu projeto no site da Promisa.',
      nome && `Nome: ${nome}`,
      `Negócio: ${d.get('negocio')}`,
      `Preciso: ${r.need}`,
      `Logo: ${logo}`,
      `Plano sugerido: ${r.plan}`,
    ].filter(Boolean).join('\n');
    $('.ticket__send', ticket).href = waLink(currentMsg);
    if (animate && lastPlan && lastPlan !== r.plan) {
      gsap.fromTo(ticket, { rotation: -5, scale: .94 }, { rotation: 0, scale: 1, ease: 'elastic.out(1.1,.4)', duration: .9, overwrite: true });
      gsap.fromTo($('.ticket__plan', ticket), { scale: 0, rotation: -20 }, { scale: 1, rotation: 0, ease: 'back.out(4)', duration: .6, overwrite: true });
      gsap.fromTo(ticketPe, { y: 70, scale: .5, rotation: -25 }, { y: 0, scale: 1, rotation: 0, ease: 'elastic.out(1,.4)', duration: 1, overwrite: true });
    }
    lastPlan = r.plan;
  }
  form.addEventListener('change', updateTicket);
  form.addEventListener('input', updateTicket);
  form.addEventListener('submit', (e) => e.preventDefault());
  $('.ticket__copy').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const done = (txt) => { btn.textContent = txt; setTimeout(() => { btn.textContent = 'Copiar mensagem'; }, 2000); };
    try {
      navigator.clipboard.writeText(currentMsg).then(() => done('Copiado! ✓'), () => done('Não deu pra copiar'));
    } catch { done('Não deu pra copiar'); }
  });
  updateTicket();

  /* =========================================================
     PROJETOS (API do site)
     ========================================================= */
  const theater = $('.theater');
  const view = $('.theater__view', theater);
  const reel = $('.theater__reel', theater);
  const tTitle = $('.theater__title', theater);
  const openBtn = $('.theater__open');
  let projects = [];
  let projectsShown = false;
  // projetos do painel abrem em /projeto/<id>/ (mesmo site); sites de fora só por link
  const isExternal = (p) => /^https:\/\//i.test(p.siteUrl || '');
  const projectUrl = (p) => (isExternal(p) ? p.siteUrl : `/projeto/${encodeURIComponent(p.id)}/`);

  function renderProject(p, i) {
    tTitle.textContent = p.title;
    openBtn.href = projectUrl(p);
    if (isExternal(p)) {
      // site de outro endereço: a regra de segurança não deixa embutir, então mostra um cartaz
      view.innerHTML = `<div class="theater__poster"><small>Projeto ${String(i + 1).padStart(2, '0')}</small><strong>${esc(p.title)}</strong><a class="btn btn--yellow" href="${projectUrl(p)}" target="_blank" rel="noopener">Abrir projeto ↗</a></div>`;
      return;
    }
    view.innerHTML = '';
    const frame = document.createElement('iframe');
    frame.title = `Projeto: ${p.title}`;
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('data-lenis-prevent', '');
    frame.src = projectUrl(p);
    view.appendChild(frame);
  }
  function showProject(i, anim = true) {
    const p = projects[i];
    if (!p) return;
    $$('button', reel).forEach((b, bi) => b.setAttribute('aria-selected', String(bi === i)));
    if (!animate || !anim) {
      renderProject(p, i);
      if (hasGsap) gsap.set('.theater__curtain', { xPercent: (k) => (k ? 100 : -100) });
      else $$('.theater__curtain').forEach((c) => { c.hidden = true; });
      return;
    }
    gsap.timeline()
      .to('.theater__curtain--l', { xPercent: 0, duration: .35, ease: 'power2.in' }, 0)
      .to('.theater__curtain--r', { xPercent: 0, duration: .35, ease: 'power2.in' }, 0)
      .add(() => renderProject(p, i))
      .to('.theater__curtain--l', { xPercent: -100, duration: 1.2, ease: 'elastic.out(1,.55)' }, '+=.2')
      .to('.theater__curtain--r', { xPercent: 100, duration: 1.2, ease: 'elastic.out(1,.55)' }, '<');
  }
  /* Textos editados no painel (promisa.online/admin → Página inicial) */
  function setText(el, value) {
    if (!el || typeof value !== 'string' || !value.trim() || el.textContent === value) return;
    el.textContent = value;
    el.removeAttribute('aria-label');
  }
  function setLink(el, value) {
    if (el && typeof value === 'string' && /^(#[\w-]+|\/(?![\/\\])\S*|https:\/\/\S+)$/i.test(value)) el.setAttribute('href', value);
  }
  function setLabel(el, value) {
    if (el && typeof value === 'string' && value.trim() && el.firstChild) el.firstChild.textContent = value + ' ';
  }
  function applyHomepage(home) {
    if (!home || typeof home !== 'object') return;
    const pr = home.projects;
    if (pr && typeof pr === 'object') {
      const sec = $('#projetos');
      setText($('.head .tag', sec), pr.eyebrow);
      setText($('.head .title', sec), pr.title);
      setText($('.head .head__sub', sec), pr.hint);
      const insta = $('.row .btn--purple', sec);
      setLabel(insta, pr.instagram);
      setLink(insta, pr.instagramLink);
    }
    const pa = home.path;
    const card = $('#caminho-01');
    if (!pa || typeof pa !== 'object' || !card) return;
    setText($('.comic__top span', card), pa.eyebrow);
    setText($('h3', card), pa.title);
    setText($('.comic__lead', card), pa.lead);
    const text = $('.comic__text', card);
    if (text && [pa.textStart, pa.highlight].every((v) => typeof v === 'string' && v.trim())) {
      const b = document.createElement('b');
      b.textContent = pa.highlight;
      text.replaceChildren(document.createTextNode(pa.textStart + ' '), b, document.createTextNode(typeof pa.textEnd === 'string' ? pa.textEnd : ''));
    }
    $$('.comic__feats li', card).forEach((li, i) => {
      const title = pa[`note${i + 1}Title`];
      const desc = pa[`note${i + 1}Description`];
      if (typeof title !== 'string' || !title.trim() || typeof desc !== 'string' || !desc.trim()) return;
      const b = document.createElement('b');
      b.textContent = title;
      li.replaceChildren(b, document.createTextNode(' ' + desc));
    });
    const btn = $('a.btn', card);
    setLabel(btn, pa.button);
    setLink(btn, pa.buttonLink);
  }
  async function loadProjects() {
    {
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 8000);
        const res = await fetch('/api/featured', { headers: { Accept: 'application/json' }, signal: ctrl.signal });
        clearTimeout(t);
        const data = await res.json();
        applyHomepage(data && data.homepage);
        projects = (data && Array.isArray(data.items) ? data.items : [])
          .filter((i) => i && typeof i.id === 'string' && typeof i.title === 'string' && i.title.trim() && i.tv !== false)
          .slice(0, 6);
      } catch { projects = []; }
    }
    if (!projects.length) projects = FALLBACK_PROJECTS;
    reel.innerHTML = projects.map((p, i) => `<button type="button" role="tab" aria-selected="false">${String(i + 1).padStart(2, '0')} · ${esc(p.title)}</button>`).join('');
    $$('button', reel).forEach((b, i) => b.addEventListener('click', () => showProject(i)));
    tTitle.textContent = projects[0].title;
  }
  const projectsReady = loadProjects();


  /* =========================================================
     ROLETA DA PRESENÇA (caça-níquel)
     ========================================================= */
  const NICHES = ['Tatuagem', 'Pesca', 'Aquarismo', 'Salão de beleza', 'Barbearia', 'Restaurante', 'Confeitaria', 'Clínica', 'Academia', 'Pet shop', 'Loja de roupas', 'Oficina', 'Imobiliária', 'Advocacia', 'Arquitetura', 'Camping'];
  const MAKES = ['Site sob medida', 'Identidade visual', 'Posts para redes', 'Banners e folders', 'Materiais personalizados', 'Animações de cinema'];
  const SYMBOLS = ['<img src="assets/home/img/pe/jump.webp" alt="" width="642" height="540">', '<svg viewBox="0 0 100 100"><use href="#star"/></svg>', '<b>0%</b>', '<svg viewBox="0 0 100 100"><use href="#star"/></svg>', '<b>Zap!</b>'];
  const PE = 0; // o terceiro rolo sempre para no Pê: jackpot
  const slot = $('.slot');
  const COPIES = 9; // cópias da lista em cada rolo, para dar voltas sem "fim"
  const reels = $$('.reel', slot).map((el, i) => {
    const items = [NICHES, MAKES, SYMBOLS][i];
    const strip = $('.reel__strip', el);
    strip.innerHTML = Array.from({ length: COPIES }, () => items.map((t) => `<div class="reel__item">${i < 2 ? esc(t) : t}</div>`).join('')).join('');
    return { el, strip, items, idx: Math.floor(Math.random() * items.length) };
  });
  reels[2].idx = 2;
  const rowH = () => $('.reel__item', slot).offsetHeight;
  // posição de repouso: o item idx da 3ª cópia fica na linha do meio
  const restY = (r, idx = r.idx) => -((r.items.length * 2 + idx) - 1) * rowH();
  const placeReels = () => reels.forEach((r) => {
    if (hasGsap) gsap.set(r.strip, { y: restY(r) });
    else r.strip.style.transform = `translateY(${restY(r)}px)`;
  });
  placeReels();
  addEventListener('resize', () => { if (!slot.classList.contains('is-spinning')) placeReels(); });

  const lever = $('.slot__lever', slot);
  const spinBtn = $('.slot__spin', slot);
  const result = $('.slot__result', slot);
  const cta = $('.slot__cta', slot);
  let spinning = false;
  const pick = (r) => { let n; do { n = Math.floor(Math.random() * r.items.length); } while (n === r.idx); return n; };

  function showResult(niche, make) {
    result.innerHTML = `Jackpot! <b>${esc(niche)}</b> + <b>${esc(make)}</b> = presença que é só sua.`;
    cta.href = waLink(`Olá! Girei a Roleta da Presença no site da Promisa e saiu: ${niche} + ${make}. Bora conversar?`);
    cta.hidden = false;
  }

  function pullLever() {
    if (spinning) return;
    spinning = true;
    spinBtn.disabled = true;
    const targets = [pick(reels[0]), pick(reels[1]), PE];
    const niche = NICHES[targets[0]];
    const make = MAKES[targets[1]];
    if (!animate) {
      reels.forEach((r, i) => { r.idx = targets[i]; });
      placeReels();
      showResult(niche, make);
      spinning = false;
      spinBtn.disabled = false;
      return;
    }
    slot.classList.remove('is-win');
    slot.classList.add('is-spinning');
    const row = rowH();
    const ball = $('.slot__ball', lever);
    const rod = $('.slot__rod', lever);
    const travel = lever.offsetHeight - 30;
    // alavanca: desce e volta como mola
    gsap.timeline()
      .to(rod, { scaleY: -1, duration: .22, ease: 'power2.in' })
      .to(ball, { y: travel, duration: .22, ease: 'power2.in' }, '<')
      .to(rod, { scaleY: 1, duration: .9, ease: 'elastic.out(1,.4)' }, '+=.05')
      .to(ball, { y: 0, duration: .9, ease: 'elastic.out(1,.4)' }, '<');
    const tl = gsap.timeline({ delay: .25, onComplete: jackpot });
    reels.forEach((r, i) => {
      const len = r.items.length;
      const end = len * (COPIES - 2) + targets[i]; // muitas voltas, termina perto do fim da fita
      const t0 = i * .08;
      const dur = 1.3 + i * .55;
      tl.set(r.strip, { y: restY(r) }, 0)
        .call(() => r.el.classList.add('is-spinning'), null, 0)
        .to(r.strip, { y: `+=${row * .3}`, duration: .14, ease: 'power1.out' }, t0)
        .to(r.strip, { y: -(end - 1) * row, duration: dur, ease: 'back.out(.7)' }, t0 + .14)
        .call(() => r.el.classList.remove('is-spinning'), null, t0 + .14 + dur * .72)
        .call(() => { r.idx = targets[i]; gsap.set(r.strip, { y: restY(r) }); }, null, t0 + .14 + dur);
    });
    function jackpot() {
      spinning = false;
      slot.classList.remove('is-spinning');
      spinBtn.disabled = false;
      spinBtn.textContent = 'Girar de novo';
      showResult(niche, make);
      slot.classList.add('is-win');
      gsap.delayedCall(2.4, () => slot.classList.remove('is-win'));
      gsap.fromTo(slot, { x: 0 }, { x: () => rand(-6, 6), duration: .05, repeat: 9, yoyo: true, ease: 'none', repeatRefresh: true, onComplete: () => gsap.set(slot, { x: 0 }) });
      gsap.fromTo('.slot__pe', { autoAlpha: 1, y: 90, scale: .4, rotation: -30 }, { autoAlpha: 1, y: 0, scale: 1, rotation: 0, duration: 1.1, ease: 'elastic.out(1,.4)', overwrite: true });
      gsap.fromTo(result, { scale: .6 }, { scale: 1, duration: .8, ease: 'elastic.out(1.2,.4)' });
      gsap.fromTo(cta, { scale: 0, rotation: -12 }, { scale: 1, rotation: 0, duration: .9, ease: 'elastic.out(1,.45)' });
      starBurst($('.slot__glass', slot), 12);
    }
  }
  lever.addEventListener('click', pullLever);
  spinBtn.addEventListener('click', pullLever);

  /* =========================================================
     SEM ANIMAÇÃO (movimento reduzido ou GSAP indisponível)
     ========================================================= */
  const cardFlip = (c, flipped) => {
    const inner = $('.card__inner', c);
    if (animate) gsap.to(inner, { rotationY: flipped ? 180 : 0, duration: 1, ease: 'elastic.out(1,.55)' });
    else inner.style.transform = flipped ? 'rotateY(180deg)' : '';
  };
  $$('.card').forEach((c) => {
    let flipped = false;
    c.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      flipped = !flipped;
      cardFlip(c, flipped);
      if (animate) gsap.fromTo(c, { scale: .92 }, { scale: 1, duration: .8, ease: 'elastic.out(1.2,.35)' });
    });
  });
  $$('.card__back').forEach((b) => b.setAttribute('data-lenis-prevent', ''));

  if (!animate) {
    projectsReady.then(() => showProject(0, false));
    $$('[data-count]').forEach((el) => { el.textContent = String(el.dataset.count).padStart(+el.dataset.pad || 1, '0'); });
    $('.ray__fire').addEventListener('click', () => {
      const alive = $('.ray__alive');
      const on = alive.style.visibility !== 'visible';
      alive.style.visibility = on ? 'visible' : 'hidden';
      $('.ray__generic').style.visibility = on ? 'hidden' : 'visible';
      $('.ray__fire').textContent = on ? '↺ Voltar ao template' : '⚡ Disparar o raio';
    });
    $('.intro').remove();
    $$('.plans__curtain').forEach((c) => c.remove());
    $('.guide').remove();
    return;
  }

  /* =========================================================
     A PARTIR DAQUI: ANIMAÇÃO
     ========================================================= */
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const BEAT = .42; // compasso do "balanço" geral, em segundos
  const mm = gsap.matchMedia();

  // Loops só rodam com a seção na tela (economiza CPU/bateria e mantém tudo fluido)
  function whileVisible(trigger, ...anims) {
    anims.forEach((a) => a.pause());
    ScrollTrigger.create({
      trigger, start: 'top bottom', end: 'bottom top',
      onToggle: (self) => anims.forEach((a) => (self.isActive ? a.play() : a.pause())),
    });
    return anims;
  }
  const loop = (trigger, target, vars) => whileVisible(trigger, gsap.to(target, { repeat: -1, ...vars }))[0];
  // "tremido de desenho à mão": troca de quadro a 12 fps, só com transform
  const boil = (trigger, target, amt = .7) => loop(trigger, target, {
    rotation: () => rand(-amt, amt), x: () => rand(-amt, amt), y: () => rand(-amt, amt),
    duration: 1 / 12, ease: 'steps(1)', repeatRefresh: true,
  });

  /* ---------- Divide títulos em letras ---------- */
  function split(el) {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            [...part].forEach((c) => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.appendChild(s); });
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    walk(el);
    $$('.w', el).forEach((w) => w.setAttribute('aria-hidden', 'true'));
  }
  $$('[data-split]').forEach(split);

  /* ---------- Película: tremido de luz e arranhões ---------- */
  gsap.to('.film__flicker', { opacity: () => rand(0, .06), duration: .09, ease: 'none', repeat: -1, repeatRefresh: true });
  const scratches = $('.film__scratches');
  for (let i = 0; i < 3; i++) scratches.appendChild(document.createElement('i'));
  (function scratch() {
    const s = $$('i', scratches)[Math.floor(rand(0, 3))];
    gsap.fromTo(s, { left: `${rand(5, 95)}%`, opacity: rand(.3, .7) }, { opacity: 0, duration: rand(.08, .25), ease: 'steps(2)' });
    gsap.delayedCall(rand(.4, 1.8), scratch);
  })();

  /* ---------- Cursor de luva ---------- */
  if (finePointer) {
    document.documentElement.classList.add('has-cursor');
    const cur = $('.cursor');
    const cx = gsap.quickTo(cur, 'x', { duration: .16, ease: 'power3' });
    const cy = gsap.quickTo(cur, 'y', { duration: .16, ease: 'power3' });
    let shown = false;
    addEventListener('mousemove', (e) => {
      if (!shown) { gsap.set(cur, { x: e.clientX, y: e.clientY }); cur.classList.add('is-on'); shown = true; }
      cx(e.clientX); cy(e.clientY);
    }, { passive: true });
    document.addEventListener('mouseleave', () => { cur.classList.remove('is-on'); shown = false; });
    addEventListener('mousedown', () => gsap.to(cur, { scaleX: 1.3, scaleY: .7, duration: .1, overwrite: 'auto' }));
    addEventListener('mouseup', () => gsap.to(cur, { scaleX: 1, scaleY: 1, duration: .6, ease: 'elastic.out(1.2,.3)', overwrite: 'auto' }));
    let hotNow = false;
    document.addEventListener('mouseover', (e) => {
      const hot = !!e.target.closest('a, button, label, input, select');
      if (hot === hotNow) return;
      hotNow = hot;
      gsap.to(cur, { rotation: hot ? -28 : 0, scale: hot ? 1.2 : 1, duration: .35, ease: 'back.out(3)', overwrite: 'auto' });
    });

    /* ---------- Botões borrachudos ---------- */
    document.addEventListener('mouseover', (e) => {
      const b = e.target.closest('.btn, .chips span');
      if (!b || b.contains(e.relatedTarget)) return;
      gsap.fromTo(b, { scaleX: 1.12, scaleY: .88 }, { scaleX: 1, scaleY: 1, duration: .7, ease: 'elastic.out(1.3,.3)', overwrite: true });
    });
  }
  document.addEventListener('click', (e) => {
    const c = e.target.closest('.chips label');
    if (c) gsap.fromTo($('span', c), { scale: .82, rotation: -6 }, { scale: 1, rotation: 0, duration: .6, ease: 'elastic.out(1.4,.3)', overwrite: true });
  });

  /* ---------- Topo: pílula que segue a seção e barra que se esconde ---------- */
  const blob = $('.top__blob');
  let activeLink = null;
  function setActive(link) {
    if (link === activeLink) return;
    if (activeLink) activeLink.classList.remove('is-active');
    activeLink = link;
    if (!link) { gsap.to(blob, { opacity: 0, duration: .25, overwrite: true }); return; }
    link.classList.add('is-active');
    gsap.to(blob, { opacity: 1, x: link.offsetLeft, width: link.offsetWidth, duration: .75, ease: 'elastic.out(1,.7)', overwrite: true });
  }
  $$('[data-spy]').forEach((link) => {
    const sec = $(link.dataset.spy);
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec, start: 'top 45%', end: 'bottom 45%',
      onToggle: (self) => { if (self.isActive) setActive(link); else if (activeLink === link) setActive(null); },
    });
  });
  let topHidden = false;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const hide = self.direction === 1 && self.scroll() > 320 && !menuIsOpen();
      if (hide === topHidden) return;
      topHidden = hide;
      gsap.to('.top', { yPercent: hide ? -180 : 0, duration: hide ? .35 : .7, ease: hide ? 'power2.in' : 'elastic.out(1,.75)', overwrite: 'auto' });
    },
  });

  /* ---------- Tudo dança no mesmo compasso ---------- */
  $$('[data-bob]').forEach((el) => {
    const off = el.dataset.bob === 'b';
    loop(el.closest('section') || el, el, { y: -10, scaleY: 1.05, scaleX: .96, rotation: off ? 7 : -7, transformOrigin: '50% 100%', duration: BEAT, ease: 'sine.inOut', yoyo: true, delay: off ? BEAT : 0 });
  });
  loop('.hero', '.hero .hero__rays', { rotation: 360, duration: 70, ease: 'none' });
  loop('.final', '.final .hero__rays', { rotation: -360, duration: 70, ease: 'none' });
  loop('.hero', '.seal svg', { rotation: -360, duration: 18, ease: 'none' });
  loop('.marquee', '.marquee__track', { xPercent: -50, duration: 28, ease: 'none' });
  loop('.marquee', '.marquee__track svg', { rotation: 360, duration: 3, ease: 'none' });
  loop('.fit', '.fit__thumb', { rotation: 12, duration: BEAT, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 50%' });
  loop('.diff', '.badge', { '--r': (i) => (i % 2 ? '4deg' : '-4deg'), duration: BEAT * 2, yoyo: true, ease: 'sine.inOut' });
  loop('#planos', '.plan__ribbon', { scale: 1.08, duration: BEAT, yoyo: true, ease: 'sine.inOut' });

  /* =========================================================
     O PÊ — mascote do topo
     ========================================================= */
  const mascot = $('.mascot');
  const mBtn = $('.mascot__btn');
  const mFlip = $('.mascot__flip');
  const mBody = $('.mascot__body');
  const mShadow = $('.mascot__shadow');
  const mSay = $('.mascot__say');
  const mSayTxt = $('span', mSay);
  const setPose = (root, pose) => $$('img[data-pose]', root).forEach((img) => img.classList.toggle('is-on', img.dataset.pose === pose));
  const LINES = ['Oi! Eu sou o Pê.', 'Rola a página que eu te acompanho.', 'Aqui não entra template.', 'Clica em mim!'];
  let lineI = 0;
  function say(text) {
    if (mSayTxt.textContent === text) return;
    mSayTxt.textContent = text;
    gsap.fromTo(mSay, { scale: .5, rotation: -10 }, { scale: 1, rotation: 0, duration: .55, ease: 'back.out(3)', overwrite: true });
  }

  // andando no lugar: sobe, desce, amassa no chão, inclina para o outro lado
  const idle = gsap.timeline({ repeat: -1, paused: true, defaults: { transformOrigin: '50% 100%' } });
  [-3, 3].forEach((tilt) => {
    idle.to(mBody, { y: -18, scaleY: 1.04, scaleX: .97, rotation: tilt, duration: BEAT * .46, ease: 'power2.out' })
      .to(mShadow, { scaleX: .72, opacity: .55, duration: BEAT * .46, ease: 'power2.out' }, '<')
      .to(mBody, { y: 0, scaleY: 1, scaleX: 1, duration: BEAT * .38, ease: 'power2.in' })
      .to(mShadow, { scaleX: 1, opacity: 1, duration: BEAT * .38, ease: 'power2.in' }, '<')
      .to(mBody, { scaleY: .93, scaleX: 1.06, duration: BEAT * .08, ease: 'power1.out' })
      .to(mBody, { scaleY: 1, scaleX: 1, duration: BEAT * .08, ease: 'power1.in' });
  });
  let busy = false;
  let approving = false;
  let clicks = 0;
  let facing = 1;
  // o andar só começa depois da entrada do topo, e pausa fora da tela
  let heroReady = false;
  let heroOnScreen = true;
  const syncIdle = () => { if (heroReady && heroOnScreen && !busy) idle.play(); else idle.pause(); };
  ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top', onToggle: (self) => { heroOnScreen = self.isActive; syncIdle(); } });
  boil('.hero', '.mascot__boil');

  // vira para o lado do cursor
  if (finePointer) {
    addEventListener('mousemove', (e) => {
      if (busy) return;
      const r = mascot.getBoundingClientRect();
      if (r.bottom < 0) return;
      const side = e.clientX < r.left + r.width / 2 ? -1 : 1;
      if (side === facing) return;
      facing = side;
      gsap.to(mFlip, { scaleX: side, duration: .4, ease: 'back.out(2.2)', overwrite: true });
    }, { passive: true });
  }
  // aprova o botão de WhatsApp
  $$('[data-approve]').forEach((b) => {
    const on = () => {
      if (busy) return;
      approving = true;
      setPose(mascot, 'thumbs');
      say('Isso! Chama no zap.');
      gsap.fromTo(mBtn, { scaleX: 1.14, scaleY: .86 }, { scaleX: 1, scaleY: 1, duration: .7, ease: 'elastic.out(1.3,.35)', transformOrigin: '50% 100%' });
    };
    const off = () => {
      approving = false;
      if (busy) return;
      setPose(mascot, 'stride');
      say(LINES[lineI]);
    };
    b.addEventListener('mouseenter', on);
    b.addEventListener('focus', on);
    b.addEventListener('mouseleave', off);
    b.addEventListener('blur', off);
  });
  // falas alternando enquanto o topo está na tela
  const talk = gsap.timeline({ repeat: -1, paused: true }).call(() => {
    if (busy || approving || !heroReady) return;
    lineI = (lineI + 1) % LINES.length;
    say(LINES[lineI]);
  }, null, 4.5).to({}, { duration: .01 });
  whileVisible('.hero', talk);

  function starBurst(host, n = 8) {
    const r = host.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', '0 0 100 100');
      s.setAttribute('aria-hidden', 'true');
      s.innerHTML = '<use href="#star"/>';
      Object.assign(s.style, { position: 'fixed', left: `${r.left + r.width / 2}px`, top: `${r.top + r.height * .45}px`, width: '42px', height: '42px', zIndex: 80, pointerEvents: 'none', margin: '-21px 0 0 -21px' });
      document.body.appendChild(s);
      const a = (i / n) * Math.PI * 2 + rand(-.2, .2);
      const d = rand(120, 220);
      gsap.timeline({ onComplete: () => s.remove() })
        .fromTo(s, { scale: 0 }, { scale: rand(.7, 1.2), x: Math.cos(a) * d, y: Math.sin(a) * d, rotation: rand(-300, 300), duration: .75, ease: 'power3.out' })
        .to(s, { opacity: 0, scale: 0, duration: .3 }, '-=.2');
    }
  }
  mBtn.addEventListener('click', () => {
    if (busy) return;
    busy = true;
    clicks++;
    idle.pause();
    say(clicks >= 4 ? 'Ei, assim eu fico tonto!' : 'Iuhuuu!');
    gsap.timeline({ onComplete: () => { busy = false; setPose(mascot, approving ? 'thumbs' : 'stride'); syncIdle(); } })
      .to(mBody, { y: 0, rotation: 0, scaleY: .66, scaleX: 1.28, transformOrigin: '50% 100%', duration: .13, ease: 'power2.out' })
      .call(() => { setPose(mascot, 'jump'); starBurst(mBtn); })
      .to(mBody, { scaleY: 1.18, scaleX: .86, duration: .16, ease: 'power2.out' })
      .to(mBtn, { y: -230, rotation: 360 * facing, duration: .5, ease: 'power2.out' }, '<')
      .to(mShadow, { scaleX: .35, opacity: .3, duration: .5, ease: 'power2.out' }, '<')
      .to(mBody, { scaleY: 1, scaleX: 1, duration: .3 }, '<.15')
      .to(mBtn, { y: 0, duration: .42, ease: 'power2.in' })
      .to(mShadow, { scaleX: 1, opacity: 1, duration: .42, ease: 'power2.in' }, '<')
      .set(mBtn, { rotation: 0 })
      .call(() => setPose(mascot, 'stride'))
      .to(mBody, { scaleY: .7, scaleX: 1.26, duration: .08, ease: 'power1.out' })
      .to(mBody, { scaleY: 1, scaleX: 1, duration: .9, ease: 'elastic.out(1.3,.28)' });
  });

  /* =========================================================
     ENTRADA DO TOPO
     ========================================================= */
  function heroIn() {
    gsap.timeline({ onComplete: () => { heroReady = true; syncIdle(); ScrollTrigger.refresh(); } })
      .from('.top', { y: -130, duration: .9, ease: 'elastic.out(1,.55)' })
      .from('.hero__title .ch', { y: () => rand(-180, 180), x: () => rand(-70, 70), rotation: () => rand(-80, 80), scale: 0, opacity: 0, stagger: .016, duration: .85, ease: 'back.out(2.2)' }, '<.1')
      .from('.hero__tag, .hero__lede, .hero__ctas', { scale: 0, rotation: () => rand(-12, 12), stagger: .1, duration: .9, ease: 'elastic.out(1,.5)' }, '-=.6')
      .from(mBtn, { y: -900, duration: .55, ease: 'power3.in' }, .25)
      .from(mBody, { scaleY: 1.5, scaleX: .7, transformOrigin: '50% 100%', duration: .55, ease: 'power3.in' }, .25)
      .from(mShadow, { scaleX: 0, opacity: 0, duration: .55, ease: 'power3.in' }, .25)
      .to(mBody, { scaleY: .62, scaleX: 1.32, duration: .09 }, .8)
      .to(mBody, { scaleY: 1, scaleX: 1, duration: 1, ease: 'elastic.out(1.35,.26)' }, .89)
      .from(mSay, { scale: 0, rotation: -20, duration: .6, ease: 'back.out(3)' }, 1.1)
      .from('.seal', { scale: 0, rotation: -360, duration: 1, ease: 'back.out(2)' }, .7)
      .from('.hero .deco', { autoAlpha: 0, stagger: .08, duration: .5 }, .9);
  }

  /* =========================================================
     INTRO: rolo de filme 3-2-1
     ========================================================= */
  const intro = $('.intro');
  let seen = false;
  try { seen = sessionStorage.getItem('promisa-intro') === '1'; } catch { /* sem storage */ }
  if (seen) { intro.remove(); heroIn(); }
  else {
    try { sessionStorage.setItem('promisa-intro', '1'); } catch { /* sem storage */ }
    intro.classList.add('is-on');
    lockScroll(true);
    const num = $('.intro__num');
    const tl = gsap.timeline({ onComplete: () => { intro.remove(); lockScroll(false); } });
    [3, 2, 1].forEach((n) => {
      tl.call(() => { num.textContent = n; })
        .fromTo(num, { scale: 1.35 }, { scale: 1, duration: .22, ease: 'back.out(3)' })
        .fromTo('.intro__sweep', { '--sweep': 0 }, { '--sweep': 1, duration: .6, ease: 'none' }, '<')
        .to('.intro__leader', { x: () => rand(-5, 5), y: () => rand(-5, 5), duration: .05, repeat: 5, yoyo: true, ease: 'none', repeatRefresh: true }, '<');
    });
    tl.set('.intro__leader', { display: 'none' })
      .to('.intro__card', { opacity: 1, duration: .1 })
      .from('.intro__frame', { scale: .3, rotation: -10, duration: .9, ease: 'elastic.out(1,.45)' }, '<')
      .from('.intro__frame > *', { y: 40, opacity: 0, stagger: .07, duration: .5, ease: 'back.out(3)' }, '<.1')
      .from('.intro__pe', { y: -500, duration: .5, ease: 'power3.in' }, '<.15')
      .to('.intro__pe', { scaleY: .7, scaleX: 1.25, transformOrigin: '50% 100%', duration: .08 })
      .to('.intro__pe', { scaleY: 1, scaleX: 1, duration: .8, ease: 'elastic.out(1.3,.3)' })
      .to('.intro__pe', { y: -40, duration: .25, ease: 'power2.out', yoyo: true, repeat: 1 }, '-=.35')
      .fromTo(intro, { clipPath: 'circle(150% at 50% 50%)' }, { clipPath: 'circle(0% at 50% 50%)', duration: .75, ease: 'power3.in' })
      .add(heroIn, '-=.35');
    $('.intro__skip').addEventListener('click', () => tl.progress(1));
  }

  /* =========================================================
     ANIMAÇÕES DE ROLAGEM
     ========================================================= */
  // títulos letra a letra
  $$('[data-split]').filter((el) => !el.closest('.hero')).forEach((el) => {
    gsap.from($$('.ch', el), {
      y: () => rand(60, 130), rotation: () => rand(-40, 40), scale: 0, opacity: 0,
      stagger: .018, duration: .8, ease: 'back.out(2.4)',
      scrollTrigger: { trigger: el, start: 'top 88%' },
    });
  });
  // pulos elásticos
  $$('[data-pop]').filter((el) => !el.closest('.hero')).forEach((el) => {
    gsap.from(el, { scale: 0, rotation: () => rand(-18, 18), duration: 1.1, ease: 'elastic.out(1,.5)', scrollTrigger: { trigger: el, start: 'top 92%' } });
  });
  // contadores
  $$('[data-count]').forEach((el) => {
    const pad = +el.dataset.pad || 1;
    const o = { v: 0 };
    el.textContent = '0'.padStart(pad, '0');
    gsap.to(o, {
      v: +el.dataset.count, duration: 1.4, ease: 'power2.out',
      onUpdate: () => { el.textContent = String(Math.round(o.v)).padStart(pad, '0'); },
      onComplete: () => gsap.fromTo(el, { scale: 1.35 }, { scale: 1, duration: .8, ease: 'elastic.out(1.2,.3)' }),
      // gatilho num elemento que não é deslocado pela animação de entrada
      scrollTrigger: { trigger: el.closest('.plans__grid, .stats, .counter') || el, start: 'top 85%' },
    });
  });

  // promessas caindo + carimbo
  gsap.timeline({ scrollTrigger: { trigger: '.broken__grid', start: 'top 82%' } })
    .from('.promise', { y: -420, rotation: () => rand(-40, 40), opacity: 0, stagger: .1, duration: 1, ease: 'bounce.out' })
    .fromTo('.promise__stamp', { scale: 3.5, opacity: 0 }, { scale: 1, opacity: 1, stagger: .16, duration: .28, ease: 'power4.in' }, '-=.25')
    .to('.promise', { x: () => rand(-5, 5), duration: .05, repeat: 7, yoyo: true, stagger: .16, ease: 'none' }, '<.22')
    .set('.promise', { x: 0 });
  // contador: a entrada gira o círculo; o balanço roda num elemento filho para não brigar
  gsap.from('.counter', { scale: 0, rotation: -540, duration: 1.4, ease: 'elastic.out(1,.55)', scrollTrigger: { trigger: '.counter', start: 'top 88%' } });
  loop('.broken', '.counter b', { rotation: 8, duration: BEAT, yoyo: true, ease: 'sine.inOut' });

  // capas de gibi balançando presas no topo
  $$('[data-swing]').forEach((el, i) => {
    gsap.from(el, { y: -260, rotation: i ? 22 : -22, opacity: 0, duration: 1.6, ease: 'elastic.out(1,.4)', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  gsap.from('.comic .extrude', { scale: 0, rotation: -10, stagger: .2, duration: 1, ease: 'elastic.out(1.2,.45)', scrollTrigger: { trigger: '.paths__grid', start: 'top 72%' } });

  // equipe
  gsap.from('.versus__side--no', { x: -260, rotation: -18, opacity: 0, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: '.versus', start: 'top 82%' } });
  gsap.from('.versus__side--yes', { x: 260, rotation: 18, opacity: 0, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: '.versus', start: 'top 82%' } });
  gsap.from('.card', { y: 160, rotation: () => rand(-18, 18), opacity: 0, stagger: .12, duration: 1.1, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.cards', start: 'top 85%' } });
  if (finePointer) {
    $$('.card').forEach((c) => {
      const rx = gsap.quickTo(c, 'rotationX', { duration: .4, ease: 'power2' });
      const ry = gsap.quickTo(c, 'rotationY', { duration: .4, ease: 'power2' });
      c.addEventListener('mousemove', (e) => {
        const r = c.getBoundingClientRect();
        rx(((e.clientY - r.top) / r.height - .5) * -16);
        ry(((e.clientX - r.left) / r.width - .5) * 16);
      });
      c.addEventListener('mouseleave', () => gsap.to(c, { rotationX: 0, rotationY: 0, duration: 1, ease: 'elastic.out(1,.3)' }));
    });
  }

  // trio dançando
  const trio = $('.trio');
  const trioImg = $('img', trio);
  const trioShadow = $('.trio__shadow', trio);
  const trioDance = gsap.timeline({ repeat: -1, paused: true, defaults: { transformOrigin: '50% 100%' } });
  [-2.5, 2.5].forEach((tilt) => {
    trioDance.to(trioImg, { y: -14, rotation: tilt, scaleY: 1.03, scaleX: .98, duration: BEAT * .5, ease: 'power2.out' })
      .to(trioShadow, { scaleX: .85, opacity: .6, duration: BEAT * .5, ease: 'power2.out' }, '<')
      .to(trioImg, { y: 0, scaleY: .95, scaleX: 1.03, duration: BEAT * .5, ease: 'power2.in' })
      .to(trioShadow, { scaleX: 1, opacity: 1, duration: BEAT * .5, ease: 'power2.in' }, '<');
  });
  whileVisible(trio, trioDance);
  gsap.from(trio, { y: 120, scale: .6, opacity: 0, duration: 1.2, ease: 'elastic.out(1,.5)', scrollTrigger: { trigger: trio, start: 'top 90%' } });
  let trioBusy = false;
  trio.addEventListener('click', () => {
    if (trioBusy) return;
    trioBusy = true;
    trioDance.pause();
    starBurst(trio, 10);
    gsap.timeline({ onComplete: () => { trioBusy = false; trioDance.play(); } })
      .to(trioImg, { y: 0, rotation: 0, scaleY: .75, scaleX: 1.15, duration: .12 })
      .to(trioImg, { y: -110, scaleY: 1.1, scaleX: .94, duration: .38, ease: 'power2.out' })
      .to(trioShadow, { scaleX: .45, opacity: .35, duration: .38, ease: 'power2.out' }, '<')
      .to(trioImg, { y: 0, scaleY: 1, scaleX: 1, duration: .34, ease: 'power2.in' })
      .to(trioShadow, { scaleX: 1, opacity: 1, duration: .34, ease: 'power2.in' }, '<')
      .to(trioImg, { scaleY: .8, scaleX: 1.12, duration: .07 })
      .to(trioImg, { scaleY: 1, scaleX: 1, duration: .8, ease: 'elastic.out(1.3,.3)' });
  });

  // monte seu projeto
  gsap.from('.build fieldset', { x: -100, opacity: 0, stagger: .1, duration: .9, ease: 'back.out(2)', scrollTrigger: { trigger: '.build__form', start: 'top 82%' } });
  gsap.from(ticket, { y: 160, rotation: 12, opacity: 0, duration: 1.3, ease: 'elastic.out(1,.5)', scrollTrigger: { trigger: ticket, start: 'top 92%' } });
  gsap.from(ticketPe, { y: 90, scale: .4, rotation: -30, duration: 1.1, ease: 'elastic.out(1,.45)', delay: .35, scrollTrigger: { trigger: ticket, start: 'top 92%' } });
  boil('.build', ticketPe, .9);

  // planos: cortina abre (só no desktop) e cartazes entram
  mm.add('(min-width: 901px)', () => {
    gsap.timeline({ scrollTrigger: { trigger: '.plans', start: 'top 80%', end: 'top 30%', scrub: .6 } })
      .to('.plans__curtain--l', { xPercent: -100, ease: 'power2.in' }, 0)
      .to('.plans__curtain--r', { xPercent: 100, ease: 'power2.in' }, 0);
  });
  mm.add('(max-width: 900px)', () => { gsap.set('.plans__curtain', { display: 'none' }); });
  gsap.from('.plan', { y: 220, rotation: (i) => [-12, 0, 12][i], scale: .7, opacity: 0, stagger: .14, duration: 1.3, ease: 'elastic.out(1,.55)', scrollTrigger: { trigger: '.plans__grid', start: 'top 85%' } });

  // projetos: abre a cortina quando a tela entra
  gsap.set('.theater__curtain', { xPercent: 0 });
  ScrollTrigger.create({
    trigger: '.theater', start: 'top 75%', once: true,
    onEnter: () => projectsReady.then(() => { if (!projectsShown) { projectsShown = true; showProject(0); } }),
  });
  gsap.from('.theater__marquee', { y: -100, scaleY: 0, transformOrigin: '50% 0%', duration: 1, ease: 'elastic.out(1,.5)', scrollTrigger: { trigger: '.theater', start: 'top 88%' } });
  gsap.from(slot, { y: 140, rotation: -6, opacity: 0, duration: 1.2, ease: 'elastic.out(1,.55)', scrollTrigger: { trigger: slot, start: 'top 88%' } });
  gsap.set('.slot__pe', { autoAlpha: 0 });

  // para quem é
  gsap.from('.fit__col--no', { x: -320, rotation: -24, opacity: 0, duration: 1.2, ease: 'elastic.out(1,.55)', scrollTrigger: { trigger: '.fit__grid', start: 'top 82%' } });
  gsap.from('.fit__col--yes', { x: 320, rotation: 24, opacity: 0, duration: 1.2, ease: 'elastic.out(1,.55)', scrollTrigger: { trigger: '.fit__grid', start: 'top 82%' } });

  // CTA final: íris (só desktop) e o Pê pulando
  mm.add('(min-width: 901px)', () => {
    gsap.fromTo('.final', { clipPath: 'circle(10% at 50% 50%)' }, {
      clipPath: 'circle(80% at 50% 50%)', ease: 'none',
      scrollTrigger: { trigger: '.final', start: 'top 95%', end: 'top 25%', scrub: .5 },
    });
  });
  gsap.from('.final__box', { scale: .4, rotation: -10, duration: 1.4, ease: 'elastic.out(1,.45)', scrollTrigger: { trigger: '.final', start: 'top 65%' } });
  const finalImg = $('.final__pe img');
  const finalShadow = $('.final__shadow');
  const finalJump = gsap.timeline({ repeat: -1, paused: true, defaults: { transformOrigin: '50% 100%' } })
    .to(finalImg, { scaleY: .78, scaleX: 1.16, duration: .1, ease: 'power1.out' })
    .to(finalImg, { y: -70, scaleY: 1.08, scaleX: .95, rotation: -6, duration: .36, ease: 'power2.out' })
    .to(finalShadow, { scaleX: .5, opacity: .4, duration: .36, ease: 'power2.out' }, '<')
    .to(finalImg, { y: 0, scaleY: 1, scaleX: 1, rotation: 0, duration: .32, ease: 'power2.in' })
    .to(finalShadow, { scaleX: 1, opacity: 1, duration: .32, ease: 'power2.in' }, '<')
    .to(finalImg, { scaleY: .82, scaleX: 1.12, duration: .07 })
    .to(finalImg, { scaleY: 1, scaleX: 1, duration: .25, ease: 'back.out(3)' });
  whileVisible('.final', finalJump);
  gsap.from('.final__pe', { x: 200, rotation: 40, opacity: 0, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: '.final', start: 'top 55%' } });

  gsap.timeline({ scrollTrigger: { trigger: '.end', start: 'top 85%' } })
    .from('.end__fim', { scale: 0, rotation: -30, duration: 1.4, ease: 'elastic.out(1,.4)' })
    .from('.end__sub', { y: 30, opacity: 0, duration: .5 }, '-=.9');

  // processo: rolo de filme na horizontal (desktop)
  mm.add('(min-width: 901px)', () => {
    const track = $('.strip__track');
    const frames = $$('.frame');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const skew = gsap.quickTo(frames, 'skewX', { duration: .4, ease: 'power3' });
    const tween = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '.process', pin: true, scrub: .8, start: 'top top',
        end: () => `+=${dist()}`, invalidateOnRefresh: true,
        onUpdate: (self) => skew(gsap.utils.clamp(-10, 10, self.getVelocity() / -150)),
        onLeave: () => skew(0), onLeaveBack: () => skew(0),
      },
    });
    $$('.frame__big').forEach((b) => {
      gsap.from(b, { yPercent: 110, rotation: -35, ease: 'back.out(2)', duration: .8, scrollTrigger: { trigger: b.closest('.frame'), containerAnimation: tween, start: 'left 88%' } });
    });
  });
  mm.add('(max-width: 900px)', () => {
    $$('.frame').forEach((f, i) => gsap.from(f, { x: i % 2 ? 160 : -160, rotation: i % 2 ? 10 : -10, opacity: 0, duration: 1, ease: 'back.out(1.8)', scrollTrigger: { trigger: f, start: 'top 92%' } }));
  });

  /* =========================================================
     RAIO ANTI-TEMPLATE
     ========================================================= */
  const NS = 'http://www.w3.org/2000/svg';
  const lab = $('.ray__lab');
  const gunWrap = $('.ray__gunwrap');
  const gunBody = $('.ray__gunbody');
  const screen = $('.ray__screen');
  const fx = $('.ray__fx');
  const bolt = $('.ray__bolt');
  const boltPaths = $$('path', bolt);
  const cloud = $('.ray__cloud');
  const cloudRot = $('.ray__cloudrot');
  gsap.set(cloud, { xPercent: -50, yPercent: -50 }); // centraliza pelo GSAP (o tremido usa x/y)
  const fire = $('.ray__fire');
  const steps = $$('.ray__steps li');
  const step = (n) => () => steps.forEach((li, i) => li.classList.toggle('is-on', i < n));

  // nuvem: bolhas com contorno único (uma camada preta maior por baixo, uma creme por cima)
  const PUFFS = [[200, 160, 92], [122, 150, 60], [280, 146, 64], [160, 96, 56], [246, 92, 54], [130, 214, 54], [206, 232, 58], [286, 210, 56], [88, 186, 40], [322, 174, 42], [200, 70, 40]];
  const puffs = PUFFS.map(([cx, cy, r]) => {
    const mk = (parent, rr) => {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', rr);
      parent.appendChild(c);
      return c;
    };
    return { o: mk($('.ray__puffs-o'), r + 7), f: mk($('.ray__puffs-f'), r), r, k: 1 };
  });
  const setPuff = (p) => { p.o.setAttribute('r', (p.r + 7) * p.k); p.f.setAttribute('r', p.r * p.k); };

  // raio elétrico: zigue-zague redesenhado a cada quadro
  const centerIn = (el, fx2 = .5, fy2 = .5) => {
    const L = lab.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return [r.left + r.width * fx2 - L.left, r.top + r.height * fy2 - L.top];
  };
  function drawBolt() {
    const L = lab.getBoundingClientRect();
    bolt.setAttribute('width', L.width);
    bolt.setAttribute('height', L.height);
    bolt.setAttribute('viewBox', `0 0 ${L.width} ${L.height}`);
    const [x0, y0] = centerIn($('.ray__tip'));
    const [x1, y1] = centerIn(screen, .5, .48);
    const dx = x1 - x0; const dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len; const ny = dx / len;
    const n = Math.max(6, Math.round(len / 45));
    let d = `M${x0.toFixed(1)} ${y0.toFixed(1)}`;
    for (let i = 1; i < n; i++) {
      const t = i / n; const off = rand(-18, 18);
      d += ` L${(x0 + dx * t + nx * off).toFixed(1)} ${(y0 + dy * t + ny * off).toFixed(1)}`;
    }
    d += ` L${x1.toFixed(1)} ${y1.toFixed(1)}`;
    boltPaths.forEach((p) => p.setAttribute('d', d));
  }
  let boltTimer = null;
  const startBolt = () => { drawBolt(); bolt.style.visibility = 'visible'; boltTimer = setInterval(drawBolt, 45); };
  const stopBolt = () => { clearInterval(boltTimer); bolt.style.visibility = 'hidden'; };

  // balões de onomatopeia e detritos voando
  function popWord(text) {
    const w = document.createElement('div');
    w.className = 'ray__word';
    w.innerHTML = `<svg viewBox="0 0 200 200"><use href="#burst"/></svg><b>${text}</b>`;
    w.style.left = `${rand(12, 88)}%`;
    w.style.top = `${rand(10, 85)}%`;
    fx.appendChild(w);
    gsap.timeline({ onComplete: () => w.remove() })
      .fromTo(w, { scale: 0, rotation: rand(-60, 60) }, { scale: 1, rotation: rand(-15, 15), duration: .3, ease: 'back.out(4)' })
      .to(w, { scale: 0, rotation: '+=40', duration: .22, ease: 'back.in(2)' }, '+=.38');
  }
  function debris() {
    const d = document.createElement('span');
    const star = Math.random() < .45;
    d.className = `ray__debris${star ? ' is-star' : ''}`;
    if (star) d.innerHTML = '<svg viewBox="0 0 100 100"><use href="#star"/></svg>';
    fx.appendChild(d);
    const dir = Math.random() < .5 ? -1 : 1;
    gsap.timeline({ onComplete: () => d.remove() })
      .to(d, { x: dir * rand(90, 280), rotation: rand(-540, 540), duration: .9, ease: 'none' })
      .to(d, { keyframes: { y: [0, -rand(70, 170), rand(60, 200)], easeEach: 'sine.inOut' }, duration: .9, ease: 'none' }, 0)
      .to(d, { opacity: 0, duration: .2 }, .7);
  }

  // a briga em si: bolhas fervendo, nuvem tremendo, socos e símbolos
  let fight = [];
  let debrisTimer = null;
  function startFight() {
    gsap.set(cloud, { visibility: 'visible', opacity: 1 });
    gsap.set(cloudRot, { rotation: -7, svgOrigin: '200 160' });
    fight = [
      ...puffs.map((p) => gsap.to(p, { k: () => rand(.84, 1.15), duration: () => rand(.09, .17), ease: 'sine.inOut', repeat: -1, yoyo: true, repeatRefresh: true, onUpdate: () => setPuff(p) })),
      gsap.to(cloudRot, { rotation: 7, svgOrigin: '200 160', duration: .1, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.to(cloud, { x: () => rand(-7, 7), y: () => rand(-6, 6), duration: .06, ease: 'none', repeat: -1, repeatRefresh: true }),
      gsap.to('.ray__swirls path', { rotation: 360, transformOrigin: '50% 50%', duration: .5, ease: 'none', repeat: -1 }),
      gsap.to('.ray__glyphs text', { scale: 1.35, rotation: (i) => (i % 2 ? 25 : -25), transformOrigin: '50% 50%', duration: .12, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: .04 }),
      gsap.to('.ray__cstar', { rotation: 360, transformOrigin: '50% 50%', duration: .7, ease: 'none', repeat: -1 }),
      ...$$('.ray__fist').map((g, i) => {
        const a = [200, -40, 50][i] * Math.PI / 180;
        return gsap.to(g, { x: Math.cos(a) * 38, y: Math.sin(a) * 38, rotation: rand(-35, 35), transformOrigin: '50% 50%', duration: rand(.09, .14), ease: 'power2.inOut', yoyo: true, repeat: -1 });
      }),
    ];
    debrisTimer = setInterval(debris, 70);
  }
  function stopFight() {
    fight.forEach((t) => t.kill());
    fight = [];
    clearInterval(debrisTimer);
    puffs.forEach((p) => { p.k = 1; setPuff(p); });
  }

  let rayTl = null;
  let rayOn = false;
  function fireRay() {
    rayOn = true;
    fire.textContent = '↺ Voltar ao template';
    if (rayTl) rayTl.kill();
    rayTl = gsap.timeline()
      .call(step(1))
      // carrega: ponteiro sobe, bobinas acendem, pistola treme
      .to('.ray__needle', { rotation: 125, svgOrigin: '86 74', duration: .9, ease: 'power2.in' })
      .to('.ray__coil', { fill: '#7fe0ff', stagger: .25, duration: .08 }, '<')
      .to(gunBody, { x: () => rand(-3, 3), y: () => rand(-2, 2), duration: .04, repeat: 19, yoyo: true, repeatRefresh: true, ease: 'none' }, '<.15')
      .to('.ray__bulb', { fill: '#fff6a8', duration: .06, repeat: 9, yoyo: true }, '<')
      .to('.ray__tip', { attr: { r: 19 }, duration: .25, ease: 'back.out(3)' }, '-=.25')
      // dispara: clarão na boca, coice, raio elétrico, tela tomando choque
      .call(step(2))
      .set(gunBody, { x: 0, y: 0 })
      .set('.ray__flash', { visibility: 'visible' })
      .fromTo('.ray__flash', { scale: .2, rotation: -20 }, { scale: 1.25, rotation: 10, svgOrigin: '248 74', duration: .12, ease: 'power2.out' })
      .to(gunWrap, { x: -34, rotation: -9, duration: .08, ease: 'power2.out' }, '<')
      .call(startBolt, null, '<')
      .to(screen, { x: () => rand(-11, 11), y: () => rand(-8, 8), rotation: () => rand(-2, 2), duration: .05, repeat: 15, yoyo: true, repeatRefresh: true, ease: 'none' }, '<')
      .to('.ray__generic', { filter: 'invert(1) hue-rotate(180deg)', duration: .05, repeat: 9, yoyo: true, ease: 'none' }, '<')
      .to('.ray__flash', { scale: .4, opacity: 0, duration: .25 }, '<.25')
      .to(gunWrap, { x: 0, rotation: 0, duration: .8, ease: 'elastic.out(1,.4)' }, '<')
      .to('.ray__needle', { rotation: 0, duration: .9, ease: 'elastic.out(1,.35)' }, '<')
      .to('.ray__coil', { fill: '#6d2ee6', stagger: { each: .08, from: 'end' }, duration: .1 }, '<')
      .to('.ray__tip', { attr: { r: 14 }, duration: .3 }, '<')
      .set('.ray__flash', { visibility: 'hidden', opacity: 1 })
      .call(stopBolt)
      .set(screen, { x: 0, y: 0, rotation: 0 })
      .set('.ray__generic', { filter: 'none' })
      // a briga
      .call(startFight)
      .fromTo(cloud, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: .45, ease: 'back.out(2.6)' }, '<')
      .set('.ray__generic', { visibility: 'hidden' }, '<.2')
      .call(() => popWord('POW!'), null, '+=.1')
      .call(() => popWord('BAM!'), null, '+=.38')
      .call(() => popWord('ZAP!'), null, '+=.38')
      .call(() => popWord('SOC!'), null, '+=.38')
      .to({}, { duration: .45 })
      // puf! a nuvem se desfaz e a marca aparece viva
      .call(step(3))
      .call(stopFight)
      .call(() => { for (let i = 0; i < 10; i++) debris(); })
      .to(cloud, { scale: 1.4, opacity: 0, duration: .35, ease: 'power2.out' })
      .set(cloud, { visibility: 'hidden', scale: 1, opacity: 1, x: 0, y: 0 })
      .set('.ray__alive', { visibility: 'visible' }, '<.1')
      .call(() => { aliveIn(); }, null, '<')
      .call(() => starBurst(screen, 14), null, '<');
  }
  // o site "vivo": cada parte entra com a sua animação e depois fica se mexendo
  const alive = $('.ray__alive');
  const aliveParts = $$('.alive__bar, .alive__nav > *, .alive__tag, .ray__a1, .alive__sub, .alive__cta, .alive__pe, .alive__cards > *, .alive__ticker, .alive__track, .ray__astar', alive);
  let aliveLoops = [];
  function stopAlive() {
    aliveLoops.forEach((t) => t.kill());
    aliveLoops = [];
    gsap.killTweensOf([alive, ...aliveParts]);
    gsap.set([alive, ...aliveParts], { clearProps: 'transform,opacity' });
  }
  function startAliveLoops() {
    aliveLoops = [
      gsap.to('.alive__pe', { y: -10, scaleY: 1.04, scaleX: .97, transformOrigin: '50% 100%', duration: BEAT, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.to('.alive__cta', { scale: 1.07, duration: BEAT, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.to('.alive__cards > *', { y: -5, duration: .5, ease: 'sine.inOut', stagger: { each: .16, repeat: -1, yoyo: true } }),
      gsap.to('.alive__tag', { rotation: 5, duration: BEAT, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.to('.alive__track', { xPercent: -50, duration: 9, ease: 'none', repeat: -1 }),
      gsap.to('.ray__alive .ray__astar', { y: -8, rotation: 20, duration: BEAT, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
    ];
  }
  function aliveIn() {
    stopAlive();
    return gsap.timeline({ onComplete: startAliveLoops })
      .fromTo(alive, { scale: .2, rotation: -8 }, { scale: 1, rotation: 0, duration: .9, ease: 'elastic.out(1,.5)' })
      .from('.alive__bar', { yPercent: -120, duration: .4, ease: 'back.out(2)' }, .12)
      .from('.alive__nav > *', { y: -26, opacity: 0, stagger: .06, duration: .5, ease: 'back.out(3)' }, .2)
      .from('.alive__tag', { scale: 0, rotation: -25, duration: .5, ease: 'back.out(3)' }, .3)
      .fromTo('.ray__a1', { scale: 0, rotation: -25 }, { scale: 1, rotation: -3, duration: .9, ease: 'elastic.out(1.2,.4)' }, .36)
      .from('.alive__sub', { y: 18, opacity: 0, duration: .4, ease: 'power2.out' }, .55)
      .from('.alive__cta', { scale: 0, rotation: 10, duration: .8, ease: 'elastic.out(1.2,.4)' }, .65)
      .from('.alive__pe', { yPercent: 120, duration: .42, ease: 'power3.out' }, .4)
      .to('.alive__pe', { scaleY: .78, scaleX: 1.16, transformOrigin: '50% 100%', duration: .08 }, .82)
      .to('.alive__pe', { scaleY: 1, scaleX: 1, duration: .7, ease: 'elastic.out(1.3,.3)' }, .9)
      .from('.alive__cards > *', { rotationX: -95, y: 24, opacity: 0, transformOrigin: '50% 0%', stagger: .1, duration: .65, ease: 'back.out(2)' }, .75)
      .from('.alive__ticker', { yPercent: 110, duration: .4, ease: 'power2.out' }, .9)
      .fromTo('.ray__alive .ray__astar', { scale: 0, rotation: 0 }, { scale: 1, rotation: 360, duration: .8, ease: 'back.out(3)' }, .9);
  }

  function resetRay() {
    rayOn = false;
    if (rayTl) rayTl.kill();
    stopAlive();
    stopFight();
    stopBolt();
    fx.innerHTML = '';
    gsap.set(['.ray__alive', cloud, '.ray__flash'], { visibility: 'hidden' });
    gsap.set([gunWrap, gunBody, screen], { x: 0, y: 0, rotation: 0 });
    gsap.set('.ray__needle', { rotation: 0, svgOrigin: '86 74' });
    gsap.set('.ray__coil', { fill: '#6d2ee6' });
    gsap.set('.ray__tip', { attr: { r: 14 } });
    gsap.set('.ray__generic', { visibility: 'visible', filter: 'none' });
    gsap.fromTo('.ray__generic', { scale: .4 }, { scale: 1, duration: .8, ease: 'elastic.out(1,.45)' });
    steps.forEach((li) => li.classList.remove('is-on'));
    fire.textContent = '⚡ Disparar o raio';
  }
  fire.addEventListener('click', () => { if (rayOn) resetRay(); else fireRay(); });
  addEventListener('resize', () => { if (bolt.style.visibility === 'visible') drawBolt(); });

  // pistola parada: flutua, antena balança, lâmpada pisca
  gsap.from(gunWrap, { x: -260, rotation: -70, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: lab, start: 'top 82%' } });
  loop('.ray', '.ray__gun', { y: -8, duration: BEAT, yoyo: true, ease: 'sine.inOut' });
  loop('.ray', '.ray__antenna', { rotation: 12, svgOrigin: '118 42', duration: BEAT / 2, yoyo: true, ease: 'sine.inOut' });
  loop('.ray', '.ray__alive .ray__sun', { rotation: 360, duration: 30, ease: 'none' });

  /* =========================================================
     PÊ GUIA — anda na faixa de filme conforme a rolagem
     ========================================================= */
  const guide = $('.guide');
  const gPe = $('.guide__pe');
  const gFlip = $('.guide__flip');
  const gBody = $('.guide__body');
  const gFill = $('.guide__fill');
  gsap.set(guide, { y: 150, autoAlpha: 0 });
  const walk = gsap.timeline({ repeat: -1, defaults: { transformOrigin: '50% 100%' } });
  [-7, 7].forEach((tilt) => {
    walk.to(gBody, { y: -9, rotation: tilt, duration: .15, ease: 'sine.out' })
      .to(gBody, { y: 0, rotation: 0, duration: .15, ease: 'sine.in' });
  });
  walk.timeScale(.35);
  const cheer = gsap.timeline({ repeat: -1, paused: true, defaults: { transformOrigin: '50% 100%' } })
    .to(gBody, { y: -26, scaleY: 1.08, scaleX: .94, duration: .28, ease: 'power2.out' })
    .to(gBody, { y: 0, scaleY: 1, scaleX: 1, duration: .24, ease: 'power2.in' })
    .to(gBody, { scaleY: .85, scaleX: 1.12, duration: .06 })
    .to(gBody, { scaleY: 1, scaleX: 1, duration: .12 });
  const gx = gsap.quickTo(gPe, 'x', { duration: .45, ease: 'power3' });
  const gFillSet = gsap.quickSetter(gFill, 'scaleX');
  let gShown = false;
  let gDir = 1;
  let gEnd = false;
  let idleTimer = null;
  const showGuide = (on) => {
    if (on === gShown) return;
    gShown = on;
    gsap.to(guide, { y: on ? 0 : 150, autoAlpha: on ? 1 : 0, duration: on ? .7 : .4, ease: on ? 'back.out(1.8)' : 'power2.in', overwrite: true });
  };
  ScrollTrigger.create({ trigger: '.hero', start: 'bottom 55%', onEnter: () => showGuide(true), onLeaveBack: () => showGuide(false) });
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const p = self.progress;
      gFillSet(p);
      gx(p * Math.max(0, innerWidth - gPe.offsetWidth - 16) + 8);
      if (self.direction !== gDir) {
        gDir = self.direction;
        gsap.to(gFlip, { scaleX: gDir, duration: .35, ease: 'back.out(2.5)', overwrite: true });
      }
      const atEnd = p > .985;
      if (atEnd !== gEnd) {
        gEnd = atEnd;
        setPose(gPe, atEnd ? 'jump' : 'stride');
        if (atEnd) { walk.pause(); cheer.restart(); } else { cheer.pause(); gsap.set(gBody, { y: 0, scaleX: 1, scaleY: 1 }); walk.play(); }
      }
      if (!gEnd) {
        const speed = gsap.utils.clamp(.6, 2.6, Math.abs(self.getVelocity()) / 900);
        gsap.to(walk, { timeScale: speed, duration: .25, overwrite: true });
        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => gsap.to(walk, { timeScale: .35, duration: .6, overwrite: true }), 180);
      }
    },
  });
  gPe.addEventListener('click', () => {
    gsap.fromTo(gBody, { scaleY: .7, scaleX: 1.25 }, { scaleY: 1, scaleX: 1, duration: .7, ease: 'elastic.out(1.3,.3)', transformOrigin: '50% 100%' });
    scrollToEl(0, { duration: 1.8 });
  });

  /* ---------- Ajustes finais ---------- */
  const refresh = () => ScrollTrigger.refresh();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  addEventListener('load', refresh);
})();
