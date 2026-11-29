(() => {
  'use strict';

  const editor = document.querySelector('[data-hero-editor]');
  const canvas = editor?.querySelector('[data-editor-canvas]');
  const artwork = editor?.querySelector('[data-editor-art]');
  const text = editor?.querySelector('[data-editor-text]');
  if (!canvas || !artwork || !text) return;

  const storageKey = 'promisa-hero-preview-v1';
  const tools = [...editor.querySelectorAll('[data-editor-tool]')];
  const swatches = [...editor.querySelectorAll('[data-editor-color]')];
  const fontControl = editor.querySelector('[data-editor-type]');
  const fontLabel = editor.querySelector('[data-editor-type-label]');
  const status = editor.querySelector('[data-editor-status]');
  const hint = editor.querySelector('[data-editor-hint]');
  const defaultText = text.textContent.trim();
  const defaultAccent = '#8b57f3';
  const accents = new Set(swatches.map(button => button.dataset.editorColor));
  const fonts = [
    { value: 'normal', label: 'Tilt Warp' },
    { value: 'editorial', label: 'Serifada' },
    { value: 'mono', label: 'Monoespaçada' },
  ];
  const drawTools = new Set(['rectangle', 'pencil', 'circle']);
  const hints = {
    select: 'Arraste uma forma ou pressione Enter para selecionar. Use as setas para mover e Delete para remover.',
    rectangle: 'Clique ou arraste na área do título. Com o teclado, pressione Enter para inserir.',
    text: 'Digite no destaque e pressione Enter para concluir.',
    pencil: 'Arraste para desenhar. Com o teclado, pressione Enter para inserir um traço.',
    circle: 'Clique ou arraste na área do título. Com o teclado, pressione Enter para inserir.',
  };
  const defaults = () => ({ text: defaultText, accent: defaultAccent, font: 'normal', shapes: [] });
  const normalizeText = value => [...value.replace(/\s+/g, ' ').trim()].slice(0, 72).join('');
  const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));
  const validPoint = point => Array.isArray(point) && point.length === 2 &&
    point.every(value => Number.isFinite(value) && value >= 0 && value <= 1);

  function readPreview() {
    const result = defaults();
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (!value || typeof value !== 'object') return result;
      if (typeof value.text === 'string') result.text = normalizeText(value.text) || defaultText;
      if (accents.has(value.accent)) result.accent = value.accent;
      if (fonts.some(font => font.value === value.font)) result.font = value.font;
      if (Array.isArray(value.shapes)) {
        result.shapes = value.shapes.slice(0, 16).filter(shape =>
          shape && drawTools.has(shape.type) && accents.has(shape.color) &&
          Array.isArray(shape.points) && shape.points.length >= 2 &&
          shape.points.length <= 180 && shape.points.every(validPoint)
        );
      }
    } catch { /* O editor também funciona sem armazenamento disponível. */ }
    return result;
  }

  let preview = readPreview();
  let mode = 'select';
  let selection = 'text';
  let selectedShape = null;
  let gesture = null;
  let drawingFrame = null;

  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'group');
  canvas.setAttribute('aria-label', 'Área de desenho do título');
  if (hint) {
    hint.id = 'hero-editor-hint';
    canvas.setAttribute('aria-describedby', hint.id);
  }

  function announce(message) {
    if (status && status.textContent !== message) status.textContent = message;
  }

  const markEdited = () => announce('Prévia com alterações. Publique para salvar.');

  function finishText() {
    if (!text.isContentEditable) return;
    const value = normalizeText(text.textContent) || defaultText;
    if (value !== preview.text) markEdited();
    preview.text = value;
    text.removeAttribute('contenteditable');
    text.textContent = preview.text;
  }

  function setSelection(value, shape = null) {
    selection = value;
    selectedShape = shape;
    editor.dataset.editorSelection = selection;
  }

  function selectTool(tool) {
    if (mode === 'text') finishText();
    mode = tool;
    editor.dataset.editorMode = mode;
    tools.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.editorTool === mode)));
    setSelection(mode === 'select' || mode === 'text' ? 'text' : 'none');
    updateHint();
    if (mode === 'text') {
      text.contentEditable = 'plaintext-only';
      text.focus({ preventScroll: true });
      const range = document.createRange();
      range.selectNodeContents(text);
      const selectedText = window.getSelection();
      selectedText?.removeAllRanges();
      selectedText?.addRange(range);
    }
    scheduleArtwork();
  }

  function updateHint() {
    if (!hint) return;
    hint.textContent = hints[mode];
    hint.hidden = mode === 'select' && document.activeElement !== canvas;
  }

  function renderSettings() {
    if (!text.isContentEditable) text.textContent = preview.text;
    editor.style.setProperty('--editor-accent', preview.accent);
    editor.dataset.editorFont = preview.font;
    swatches.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.editorColor === preview.accent)));
    if (fontLabel) fontLabel.textContent = fonts.find(font => font.value === preview.font).label;
  }

  function svgElement(tag, attributes) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, String(value)));
    return node;
  }

  function scheduleArtwork() {
    if (drawingFrame !== null) return;
    drawingFrame = requestAnimationFrame(() => {
      drawingFrame = null;
      renderArtwork();
    });
  }

  function renderArtwork() {
    const { width, height } = artwork.getBoundingClientRect();
    if (!width || !height) return;
    artwork.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const children = preview.shapes.map(shape => {
      const points = shape.points.map(([x, y]) => [x * width, y * height]);
      const [[startX, startY], [endX, endY]] = points;
      const attrs = {
        fill: 'none',
        stroke: shape.color === '#12101c' ? '#777085' : shape.color,
        'stroke-width': shape === selectedShape ? 4 : 3,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'data-editor-shape': shape.type,
        'data-selected': shape === selectedShape,
      };
      const w = Math.abs(endX - startX);
      const h = Math.abs(endY - startY);
      if (shape.type === 'pencil') {
        return svgElement('polyline', { ...attrs, points: points.map(point => point.join(',')).join(' ') });
      }
      if (shape.type === 'circle') {
        return svgElement('circle', { ...attrs, cx: (startX + endX) / 2, cy: (startY + endY) / 2, r: Math.min(w, h) / 2 });
      }
      return svgElement('rect', { ...attrs, x: Math.min(startX, endX), y: Math.min(startY, endY), width: w, height: h, rx: 5 });
    });
    artwork.replaceChildren(...children);
  }

  function pointFromEvent(event) {
    const { left, top, width, height } = artwork.getBoundingClientRect();
    return [clamp((event.clientX - left) / width), clamp((event.clientY - top) / height)];
  }

  function bounds(points) {
    const xs = points.map(point => point[0]);
    const ys = points.map(point => point[1]);
    return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  }

  function moveShape(shape, points, dx, dy) {
    const [left, right, top, bottom] = bounds(points);
    const offsetX = clamp(dx, -left, 1 - right);
    const offsetY = clamp(dy, -top, 1 - bottom);
    shape.points = points.map(([x, y]) => [clamp(x + offsetX), clamp(y + offsetY)]);
  }

  function canAddShape() {
    if (preview.shapes.length < 16) return true;
    announce('Limite de 16 desenhos. Selecione um e pressione Delete para remover.');
    return false;
  }

  function chooseShape(shape) {
    setSelection('art', shape);
    scheduleArtwork();
  }

  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || gesture || mode === 'text') return;
    const [x, y] = pointFromEvent(event);
    if (mode === 'select') {
      const shape = [...preview.shapes].reverse().find(entry => {
        const [l, r, t, b] = bounds(entry.points);
        return x >= l - .015 && x <= r + .015 && y >= t - .025 && y <= b + .025;
      });
      if (!shape) {
        setSelection(event.target.closest('[data-editor-text]') ? 'text' : 'none');
        scheduleArtwork();
        return;
      }
      chooseShape(shape);
      gesture = { pointerId: event.pointerId, shape, origin: [x, y], previous: shape.points };
    } else {
      if (!canAddShape()) return;
      const shape = { type: mode, color: preview.accent, points: [[x, y], [x, y]] };
      preview.shapes.push(shape);
      gesture = { pointerId: event.pointerId, shape, origin: [x, y], drawing: true };
    }
    event.preventDefault();
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture(event.pointerId);
    scheduleArtwork();
  });

  canvas.addEventListener('pointermove', event => {
    if (gesture?.pointerId !== event.pointerId) return;
    const [x, y] = pointFromEvent(event);
    const { shape, origin, previous, drawing } = gesture;
    if (!drawing) {
      moveShape(shape, previous, x - origin[0], y - origin[1]);
    } else if (shape.type === 'pencil') {
      const last = shape.points.at(-1);
      if (Math.hypot(x - last[0], y - last[1]) < .001) return;
      if (shape.points.length >= 180) shape.points = shape.points.filter((_, index) => index % 2 === 0);
      shape.points.push([x, y]);
    } else {
      shape.points[1] = [x, y];
    }
    scheduleArtwork();
  });

  function endGesture(event, cancelled = false) {
    if (gesture?.pointerId !== event.pointerId) return;
    const { shape, origin: [x, y], previous, drawing } = gesture;
    gesture = null;
    if (cancelled) {
      if (drawing) preview.shapes = preview.shapes.filter(item => item !== shape);
      else shape.points = previous;
    } else if (drawing) {
      const [left, right, top, bottom] = bounds(shape.points);
      if (shape.type === 'pencil' && left === right && top === bottom) {
        shape.points[1] = [clamp(x + (x > .95 ? -.004 : .004)), y];
      } else if (shape.type !== 'pencil' && (right - left < .008 || bottom - top < .008)) {
        shape.points = [[clamp(x - .065), clamp(y - .13)], [clamp(x + .065), clamp(y + .13)]];
      }
      selectTool('select');
      chooseShape(shape);
      markEdited();
    } else if (shape.points !== previous) {
      markEdited();
    }
    scheduleArtwork();
  }

  canvas.addEventListener('pointerup', event => endGesture(event));
  canvas.addEventListener('pointercancel', event => endGesture(event, true));
  canvas.addEventListener('lostpointercapture', event => endGesture(event, true));

  text.addEventListener('blur', () => {
    if (mode === 'text') selectTool('select');
  });
  text.addEventListener('keydown', event => {
    if (event.isComposing || (event.key !== 'Enter' && event.key !== 'Escape')) return;
    event.preventDefault();
    if (event.key === 'Escape') text.textContent = preview.text;
    selectTool('select');
    tools.find(button => button.dataset.editorTool === 'text')?.focus();
  });

  const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  canvas.addEventListener('focus', updateHint);
  canvas.addEventListener('blur', updateHint);
  canvas.addEventListener('keydown', event => {
    if (event.target !== canvas) return;
    if (event.key === 'Enter' && drawTools.has(mode)) {
      event.preventDefault();
      if (!canAddShape()) return;
      const points = mode === 'pencil'
        ? [[.4, .56], [.5, .48], [.6, .56]]
        : [[.38, .32], [.62, .68]];
      const shape = { type: mode, color: preview.accent, points };
      preview.shapes.push(shape);
      selectTool('select');
      chooseShape(shape);
      markEdited();
      return;
    }
    if (mode !== 'select') return;
    if (event.key === 'Enter' && preview.shapes.length) {
      event.preventDefault();
      const index = preview.shapes.indexOf(selectedShape);
      chooseShape(preview.shapes[(index + 1) % preview.shapes.length]);
    }
    const direction = Object.hasOwn(directions, event.key) ? directions[event.key] : null;
    if (selectedShape && direction) {
      event.preventDefault();
      const distance = event.shiftKey ? .05 : .015;
      moveShape(selectedShape, selectedShape.points, direction[0] * distance, direction[1] * distance);
      scheduleArtwork();
      markEdited();
    }
  });

  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.key !== 'Delete' || selection !== 'art' || !selectedShape) return;
    if (event.target.closest?.('input,textarea,[contenteditable="true"],[contenteditable="plaintext-only"]')) return;
    if (!editor.contains(event.target) && event.target !== document.body) return;
    preview.shapes = preview.shapes.filter(shape => shape !== selectedShape);
    setSelection('none');
    scheduleArtwork();
    announce('Desenho removido.');
  });

  tools.forEach(button => button.addEventListener('click', event => {
    selectTool(button.dataset.editorTool);
    if (event.detail === 0 && drawTools.has(mode)) canvas.focus();
  }));
  swatches.forEach(button => button.addEventListener('click', () => {
    preview.accent = button.dataset.editorColor;
    if (selectedShape) selectedShape.color = preview.accent;
    renderSettings();
    scheduleArtwork();
    markEdited();
  }));
  fontControl?.addEventListener('click', () => {
    const activeIndex = fonts.findIndex(font => font.value === preview.font);
    preview.font = fonts[(activeIndex + 1) % fonts.length].value;
    renderSettings();
    markEdited();
  });
  editor.querySelector('[data-editor-publish]')?.addEventListener('click', () => {
    finishText();
    selectTool('select');
    try {
      localStorage.setItem(storageKey, JSON.stringify(preview));
      announce('Prévia publicada neste navegador.');
    } catch {
      announce('Prévia aplicada nesta aba. Seu navegador não permitiu salvar.');
    }
  });
  editor.querySelector('[data-editor-reset]')?.addEventListener('click', () => {
    finishText();
    preview = defaults();
    renderSettings();
    selectTool('select');
    try {
      localStorage.removeItem(storageKey);
      announce('Prévia restaurada. A aparência original foi recuperada.');
    } catch {
      announce('A aparência original foi restaurada nesta aba.');
    }
  });

  renderSettings();
  selectTool('select');
  if ('ResizeObserver' in window) new ResizeObserver(scheduleArtwork).observe(artwork);
  else window.addEventListener('resize', scheduleArtwork);
})();
