import { test, expect } from '@playwright/test';
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'self'";
const featured = { items: [{ id: 'demo-padaria', title: 'Padaria Exemplo', category: 'Alimentação', demo: true }, { id: 'kaetano', title: 'Kaetano Ink', category: 'Tatuagem', demo: false, siteUrl: 'https://example.org/' }] };

async function prepare(page, errors, csp) {
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && /Content Security Policy|Refused/.test(m.text())) csp.push(m.text()); });
  // Mesma regra de segurança da Vercel (vercel.json) e uma vitrine fictícia vinda do painel.
  await page.route('**/', async route => { const r = await route.fetch(); await route.fulfill({ response: r, headers: { ...r.headers(), 'content-security-policy': CSP } }); });
  await page.route('**/api/featured', route => route.fulfill({ json: featured }));
  await page.route('**/_vercel/insights/script.js', route => route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.route('**/projeto/**', route => route.fulfill({ contentType: 'text/html', body: '<html><body style="margin:0;background:#9c6aff;color:#fff;font:60px sans-serif">Prévia</body></html>' }));
}

for (const [name, size] of [['computador', { width: 1440, height: 900 }], ['celular', { width: 390, height: 844 }]]) {
  test(`Site inicial (${name}): carrega com animação, sem erros, com a regra de segurança, fontes locais e WhatsApp`, async ({ page }) => {
    const errors = [], csp = [];
    await page.setViewportSize(size);
    await prepare(page, errors, csp);
    await page.goto('/');
    await expect(page).toHaveTitle(/Promisa/);
    await expect(page.locator('.hero h1')).toBeVisible();
    expect(await page.locator('script:not([src]):not([type="application/ld+json"])').count()).toBe(0);
    await expect(page.locator('a[href^="https://wa.me/5549933811600"]').first()).toHaveAttribute('href', /wa\.me\/5549933811600/);
    await expect(page.locator('footer a.admin-footer-link[href="/acesso.html"]')).toHaveText('Área administrativa');
    await expect(page.locator('footer a[href="/privacidade.html"]')).toHaveText('Privacidade');
    await expect(page.locator('.theater__reel [role="tab"]')).toHaveCount(2);
    expect(await page.evaluate(async () => { await document.fonts.ready; return ['Bowlby One', 'DM Sans', 'Shrikhand'].every(f => document.fonts.check(`20px "${f}"`, 'Promisa')); })).toBe(true);
    await page.mouse.wheel(0, 4000);
    await page.waitForTimeout(800);
    expect(errors).toEqual([]);
    expect(csp).toEqual([]);
  });
}

test('Site inicial: TV de projetos abre os projetos do painel e mostra cartaz para site de fora', async ({ page }) => {
  const errors = [], csp = [];
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await prepare(page, errors, csp);
  await page.goto('/');
  const reel = page.locator('.theater__reel');
  await reel.getByRole('tab', { name: /Padaria Exemplo/ }).click();
  await expect(page.locator('.theater__view iframe')).toHaveAttribute('src', '/projeto/demo-padaria/');
  await expect(page.locator('.theater__open')).toHaveAttribute('href', '/projeto/demo-padaria/');
  await expect(page.locator('.theater__title')).toHaveText('Padaria Exemplo');
  await reel.getByRole('tab', { name: /Kaetano Ink/ }).click();
  await expect(page.locator('.theater__view iframe')).toHaveCount(0);
  await expect(page.locator('.theater__poster a')).toHaveAttribute('href', 'https://example.org/');
  expect(errors).toEqual([]);
  expect(csp).toEqual([]);
});
