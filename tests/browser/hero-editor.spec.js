import { expect, test } from '@playwright/test';

const editor = '[data-hero-editor]';
const accent = color => `[data-editor-color="${color}"]`;
const originalText = 'presença';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/api/featured', route => route.fulfill({ json: { items: [] } }));
  await page.route('**/_vercel/insights/script.js', route => route.fulfill({
    contentType: 'application/javascript',
    body: '',
  }));
});

test('Editor do hero altera texto, cor e tipografia, salva e restaura a prévia', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const root = page.locator(editor);
  const phrase = root.locator('[data-editor-text]');

  await root.locator('[data-editor-tool="text"]').click();
  await phrase.fill('identidade');
  await phrase.press('Enter');
  await expect(phrase).toHaveText('identidade');
  await expect(root).toHaveAttribute('data-editor-mode', 'select');

  await root.locator(accent('#ea7ef0')).click();
  await expect(root.locator(accent('#ea7ef0'))).toHaveAttribute('aria-pressed', 'true');
  await root.locator('[data-editor-type]').click();
  await expect(root).toHaveAttribute('data-editor-font', 'editorial');
  await expect(root.locator('[data-editor-type-label]')).toHaveText('Serifada');

  await root.locator('[data-editor-publish]').click();
  await expect(root.locator('[data-editor-status]')).toContainText('neste navegador');
  await page.reload();
  await expect(phrase).toHaveText('identidade');
  await expect(root).toHaveAttribute('data-editor-font', 'editorial');
  await expect(root.locator(accent('#ea7ef0'))).toHaveAttribute('aria-pressed', 'true');

  await root.locator('[data-editor-reset]').click();
  await expect(phrase).toHaveText(originalText);
  await expect(root).toHaveAttribute('data-editor-font', 'normal');
  await page.reload();
  await expect(phrase).toHaveText(originalText);
});

test('Editor do hero desenha, arrasta e remove elementos', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const root = page.locator(editor);
  const canvas = root.locator('[data-editor-canvas]');

  async function draw(tool, from, to) {
    await root.locator(`[data-editor-tool="${tool}"]`).click();
    await expect(root).toHaveAttribute('data-editor-mode', tool);
    const bounds = await canvas.boundingBox();
    expect(bounds).not.toBeNull();
    await page.mouse.move(bounds.x + bounds.width * from[0], bounds.y + bounds.height * from[1]);
    await page.mouse.down();
    await page.mouse.move(bounds.x + bounds.width * to[0], bounds.y + bounds.height * to[1], { steps: 6 });
    await page.mouse.up();
  }

  await draw('rectangle', [.13, .28], [.3, .46]);
  await draw('circle', [.49, .17], [.62, .48]);
  await draw('pencil', [.33, .65], [.62, .74]);
  await expect(root.locator('[data-editor-shape]')).toHaveCount(3);
  await expect(root.locator('[data-editor-shape="pencil"]')).toHaveAttribute('points', /\S+ \S+ \S+/);
  await root.locator('[data-editor-tool="select"]').click();

  const rectangle = root.locator('[data-editor-shape="rectangle"]');
  const oldX = await rectangle.getAttribute('x');
  const bounds = await canvas.boundingBox();
  await page.mouse.move(bounds.x + bounds.width * .19, bounds.y + bounds.height * .35);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width * .25, bounds.y + bounds.height * .39, { steps: 4 });
  await page.mouse.up();
  await expect(rectangle).not.toHaveAttribute('x', oldX);

  await page.keyboard.press('Delete');
  await expect(rectangle).toHaveCount(0);
  await expect(root.locator('[data-editor-shape]')).toHaveCount(2);
});

test('Editor do hero permite criar, mover e apagar formas pelo teclado', async ({ page }) => {
  await page.goto('/');
  const root = page.locator(editor);
  const canvas = root.locator('[data-editor-canvas]');
  const rectangle = root.locator('[data-editor-shape="rectangle"]');

  await root.getByRole('button', { name: 'Retângulo' }).press('Enter');
  await expect(canvas).toBeFocused();
  await expect(root.locator('[data-editor-hint]')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(rectangle).toHaveCount(1);
  const before = Number(await rectangle.getAttribute('x'));
  await page.keyboard.press('ArrowRight');
  await expect.poll(async () => Number(await rectangle.getAttribute('x'))).toBeGreaterThan(before);
  await page.keyboard.press('Delete');
  await expect(rectangle).toHaveCount(0);
});

test.describe('Editor do hero no celular', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });

  test('aceita desenho e seleção com toque', async ({ page, context }) => {
    await page.goto('/');
    const root = page.locator(editor);
    const canvas = root.locator('[data-editor-canvas]');
    await root.getByRole('button', { name: 'Círculo' }).tap();
    const bounds = await canvas.boundingBox();
    expect(bounds).not.toBeNull();
    const x = Math.round(bounds.x + bounds.width * .3);
    const y = Math.round(bounds.y + bounds.height * .4);
    await page.touchscreen.tap(x, y);
    const circle = root.locator('[data-editor-shape="circle"]');
    await expect(circle).toHaveCount(1);
    const before = Number(await circle.getAttribute('cx'));
    const cdp = await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 35, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(async () => Number(await circle.getAttribute('cx'))).toBeGreaterThan(before);
  });
});
