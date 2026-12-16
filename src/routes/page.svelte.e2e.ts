import { expect, test } from '@playwright/test';

// Needs the game data in static/data.
test('the search page lists cards', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('searchbox')).toBeVisible();
	await expect(page.locator('a[href^="#/card/"]').first()).toBeVisible();
});

test('the filter in the address is applied on load', async ({ page }) => {
	await page.goto('/#/?q=robar&t=M');
	await expect(page.getByRole('searchbox')).toHaveValue('robar');
	await page.waitForTimeout(500);
	expect(page.url()).toContain('q=robar');
});

test('an original card links to its alternate artworks and back', async ({ page }) => {
	await page.goto('/#/card/4041');
	await page.locator('a[href="#/card/3808"]').click();
	await expect(page.locator('a[href="#/card/4041"]')).toBeVisible();
});

test('back from a card restores the search typed before opening it', async ({ page }) => {
	await page.goto('/');
	const box = page.getByRole('searchbox');
	await box.fill('dragon');
	await expect.poll(() => page.url()).toContain('q=dragon');
	await page.locator('a[href^="#/card/"]').first().click();
	await expect(page).toHaveURL(/#\/card\//);
	await page.goBack();
	await expect(box).toHaveValue('dragon');
	expect(page.url()).toContain('q=dragon');
});

test('back from a card restores a type filter chosen in the panel', async ({ page }) => {
	await page.goto('/');
	const monsters = page.locator('aside').getByRole('button', { name: /^(monstruo|monster)$/i });
	await monsters.click();
	await expect.poll(() => page.url()).toContain('t=M');
	await page.locator('a[href^="#/card/"]').first().click();
	await expect(page).toHaveURL(/#\/card\//);
	await page.goBack();
	await expect(monsters).toHaveAttribute('aria-pressed', 'true');
	expect(page.url()).toContain('t=M');
	await expect(monsters).toHaveAttribute('aria-pressed', 'true');
});

test('a monster card shows its class in the sheet and in the list', async ({ page }) => {
	await page.goto('/#/card/4041');
	await expect(
		page.locator('dt', { hasText: /^(Clase|Monster class)/ }).locator('+ dd')
	).toHaveText('Normal');
	await page.goto('/#/?q=dark magician&t=M');
	await expect(page.locator('a[href^="#/card/"]').first()).toContainText(/(Normal|Effect|Efecto)/);
});

test('cards of locked packs are dimmed once the toggle is on', async ({ page }) => {
	await page.goto('/');
	const dimmed = page.locator('a[href^="#/card/"].opacity-40');
	await expect(page.locator('a[href^="#/card/"]').first()).toBeVisible();
	await expect(dimmed).toHaveCount(0);
	await page.getByRole('switch').click();
	await expect(dimmed.first()).toBeVisible();
});
