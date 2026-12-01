import { test, expect } from '@playwright/test';

test('Página inicial edita o carrossel e o Caminho 01 pelo painel', async ({ page }) => {
  const homepage = {};
  await page.route('**/api/cloud?action=homepage-*', async route => {
    const action = new URL(route.request().url()).searchParams.get('action');
    if (action === 'homepage-read') return route.fulfill({ json: homepage });
    const { section, values } = route.request().postDataJSON();
    homepage[section] = values;
    await route.fulfill({ json: { content: values } });
  });
  await page.route('**/api/featured', route => route.fulfill({ json: { items: [], homepage } }));

  await page.goto('/acesso.html');
  await page.locator('#admin-password').fill('browser-test-only-password');
  await page.locator('#access-submit').click();
  await expect(page.locator('#choice-panel')).toBeVisible();
  await page.goto('/admin?tab=homepage');

  await expect(page.getByRole('heading', { name: 'Página inicial' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Projetos do portfólio' })).toBeVisible();
  const projects = page.getByRole('region', { name: 'Projetos reais' });
  const path = page.getByRole('region', { name: 'Caminho 01 · O site' });
  await expect(projects.getByLabel('Título', { exact: true })).toHaveValue('Em cartaz: portfólio digital');
  await projects.getByLabel('Título', { exact: true }).fill('Conheça nossos projetos.');
  await projects.getByRole('button', { name: 'Salvar e publicar' }).click();
  await expect(projects.getByRole('status')).toContainText('Publicado');
  await path.getByLabel('Trecho em destaque', { exact: true }).fill('crescer');
  await path.getByLabel('Item 2 · Título', { exact: true }).fill('Chama no zap');
  await path.getByLabel('Link do botão', { exact: true }).fill('#monte');
  await path.getByRole('button', { name: 'Salvar e publicar' }).click();
  await expect(path.getByRole('status')).toContainText('Publicado');

  await page.reload();
  await expect(projects.getByLabel('Título', { exact: true })).toHaveValue('Conheça nossos projetos.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#projetos .head .title')).toHaveText('Conheça nossos projetos.');
  await expect(page.locator('#caminho-01 .comic__text b')).toHaveText('crescer');
  await expect(page.locator('#caminho-01 .comic__text')).toContainText('Para quem quer crescer, não só aparecer.');
  await expect(page.locator('#caminho-01 .comic__feats li').nth(1)).toHaveText('Chama no zap O cliente chama sem procurar o botão.');
  await expect(page.locator('#caminho-01 a.btn')).toHaveAttribute('href', '#monte');
  await expect(page.locator('#caminho-01 a.btn')).toContainText('Ver os planos de site');
});
test('Menu administrativo dos portfólios publica projeto só para a equipe', async ({ page }) => {
  await page.goto('/acesso.html');
  await page.locator('#admin-password').fill('browser-test-only-password');
  await page.locator('#access-submit').click();
  await expect(page.locator('#choice-panel')).toBeVisible();
  await page.goto('/admin?tab=clients');
  await page.locator('#clientHtmlInput').setInputFiles({
    name: 'portfolio.html', mimeType: 'text/html', buffer: Buffer.from('<h1>Projeto de teste</h1>')
  });
  await expect(page.locator('#clientSiteList')).toContainText('portfolio');
  await page.locator('#nav button').filter({ hasText: 'Portfólios da equipe' }).first().click();
  await expect(page.getByRole('heading', { name: 'Projetos da TV e da equipe' })).toBeVisible();
  await page.mouse.move(700, 120);
  await page.locator('#homepageProjects select').selectOption({ label: 'portfolio' });
  await page.getByRole('button', { name: 'Editar destaque' }).click();
  await page.getByLabel('Portfólio do profissional').selectOption('vitoria');
  await expect(page.getByLabel('Mostrar na TV da página inicial')).not.toBeChecked();
  await page.route('**/api/cloud?action=featured-publish', route => route.fulfill({ json: { published: 1, skipped: [] } }));
  const request = page.waitForRequest('**/api/cloud?action=featured-publish');
  await page.getByRole('button', { name: 'Salvar e publicar' }).click();
  expect((await request).postDataJSON().items).toEqual([expect.objectContaining({ person: 'vitoria', tv: false })]);
  await expect(page.locator('#homepageProjects select')).toContainText('Vitória');
});
