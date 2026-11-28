import { test, expect } from '@playwright/test';

test('TV preenche a tela com um projeto e usa o botão de volume no modo um por vez', async ({ page }) => {
  const project = { id: 'a', title: 'Projeto A' };
  let items = [project], layout = 'grid';
  await page.route('**/api/featured', route => route.fulfill({ json: { items, homepage: { projects: { layout } } } }));
  await page.route('**/projeto/**', route => route.fulfill({ body: 'Prévia' }));
  const screen = page.locator('[data-portfolio]');
  const next = page.getByRole('button', { name: 'Próximo projeto na TV' });

  await page.goto('/');
  await expect(screen).toHaveClass(/portfolio-screen--single/);
  await expect(next).toBeHidden();

  items = [project, { id: 'b', title: 'Projeto B' }];
  await page.reload();
  await expect(screen.getByRole('link')).toHaveCount(2);
  await expect(next).toBeHidden();

  layout = 'single';
  await page.reload();
  await expect(screen.getByRole('link')).toHaveCount(1);
  await next.click();
  await expect(screen.getByRole('link', { name: 'Projeto B' })).toBeVisible();
  await next.click();
  await expect(screen.getByRole('link', { name: 'Projeto A' })).toBeVisible();
});
