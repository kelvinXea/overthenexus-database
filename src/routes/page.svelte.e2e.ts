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
