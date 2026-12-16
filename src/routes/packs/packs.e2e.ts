import { expect, test } from '@playwright/test';

// Needs the game data in static/data.
test('the starting packs are ticked and locked; ticks survive a reload', async ({ page }) => {
	await page.goto('/#/packs');
	const boxes = page.getByRole('checkbox', { name: /^(tengo|have it):/i });
	await expect(boxes).toHaveCount(60);
	await expect(page.locator('input[type=checkbox]:disabled:checked')).toHaveCount(7);

	const fifth = boxes.nth(4);
	await fifth.check();
	await page.reload();
	await expect(boxes.nth(4)).toBeChecked();
});

test('a pack opens the card search filtered by it', async ({ page }) => {
	await page.goto('/#/packs');
	await page.locator('a[href="#/?pk=5"]').click();
	await expect(page).toHaveURL(/#\/\?pk=5/);
	await expect(page.locator('a[href^="#/card/"]').first()).toBeVisible();
});
