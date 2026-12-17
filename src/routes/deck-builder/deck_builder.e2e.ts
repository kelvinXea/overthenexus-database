import { expect, test, type Page } from '@playwright/test';

// Needs the game data in static/data.
async function search(page: Page, query: string) {
	await page.getByRole('searchbox').fill(query);
	await expect(page.getByRole('group', { name: new RegExp(query, 'i') }).first()).toBeVisible();
}

const mainDeck = (page: Page) => page.getByRole('region', { name: 'Main Deck' });
const extraDeck = (page: Page) => page.getByRole('region', { name: 'Extra Deck' });
const rowOf = (page: Page, name: string) =>
	page.getByRole('group', { name: new RegExp(`^${name}$`, 'i') }).first();

test.beforeEach(async ({ page }) => {
	await page.goto('/#/deck-builder');
	await page.evaluate(() => {
		localStorage.removeItem('otn.deck.v1');
		localStorage.removeItem('otn.decks.v1');
	});
	await page.reload();
});

test('double-click adds a card, at most 3 copies, and the deck survives a reload', async ({
	page
}) => {
	await search(page, 'Celtic Guardian');
	const row = rowOf(page, 'Celtic Guardian');
	await row.dblclick();
	await expect(mainDeck(page).getByRole('button')).toHaveCount(1);
	await row.dblclick();
	await row.dblclick();
	await expect(mainDeck(page).getByRole('button')).toHaveCount(3);
	await row.dblclick();
	await expect(mainDeck(page).getByRole('button')).toHaveCount(3);
	await expect(page.getByRole('status')).toBeVisible();

	await page.reload();
	await expect(mainDeck(page).getByRole('button')).toHaveCount(3);
});

test('the last banlist applies: forbidden refused, limited capped at one', async ({ page }) => {
	await search(page, 'Sangan');
	await rowOf(page, 'Sangan').dblclick();
	await rowOf(page, 'Sangan').dblclick();
	await expect(mainDeck(page).getByRole('button')).toHaveCount(1);
});

test('a forbidden card cannot be added, and removing a copy works', async ({ page }) => {
	await search(page, 'Pot of Greed');
	await rowOf(page, 'Pot of Greed').dblclick();
	await expect(mainDeck(page).getByRole('button')).toHaveCount(0);

	await search(page, 'Celtic Guardian');
	await rowOf(page, 'Celtic Guardian').dblclick();
	await mainDeck(page).getByRole('button').first().dblclick();
	await expect(mainDeck(page).getByRole('button')).toHaveCount(0);
});

test('Fusion and Synchro cards go to the Extra Deck; dragging to the wrong row is refused', async ({
	page
}) => {
	await search(page, 'Stardust Dragon');
	const row = rowOf(page, 'Stardust Dragon');
	await row.dblclick();
	await expect(extraDeck(page).getByRole('button')).toHaveCount(1);
	await expect(mainDeck(page).getByRole('button')).toHaveCount(0);

	await row.dragTo(mainDeck(page));
	await expect(mainDeck(page).getByRole('button')).toHaveCount(0);

	await search(page, 'Celtic Guardian');
	await rowOf(page, 'Celtic Guardian').dragTo(mainDeck(page));
	await expect(mainDeck(page).getByRole('button')).toHaveCount(1);
	await rowOf(page, 'Celtic Guardian').dragTo(extraDeck(page));
	await expect(extraDeck(page).getByRole('button')).toHaveCount(1);
});

test('two quick clicks on + add two copies', async ({ page }) => {
	await search(page, 'Celtic Guardian');
	await page.getByRole('button', { name: /^(añadir|add) celtic guardian$/i }).dblclick();
	await expect(mainDeck(page).getByRole('button')).toHaveCount(2);
});

test('decks are saved incomplete, listed in red, and reopened', async ({ page }) => {
	await search(page, 'Celtic Guardian');
	await rowOf(page, 'Celtic Guardian').dblclick();
	await page.getByRole('textbox', { name: /nombre del mazo|deck name/i }).fill('Prueba');
	await page.getByRole('button', { name: /^(guardar|save)/i }).click();
	await page.getByRole('button', { name: /^(nuevo|new)$/i }).click();
	await expect(mainDeck(page).getByRole('button')).toHaveCount(0);

	// Unsaved changes: opening another deck and «New» both ask before discarding.
	await search(page, 'Celtic Guardian');
	await rowOf(page, 'Celtic Guardian').dblclick();
	await page.getByRole('button', { name: /^(nuevo|new)$/i }).click();
	await expect(mainDeck(page).getByRole('button')).toHaveCount(1);
	await page.getByRole('button', { name: /^(descartar|discard)$/i }).click();
	await expect(mainDeck(page).getByRole('button')).toHaveCount(0);

	await page.getByRole('button', { name: /^(mis mazos|my decks)/i }).click();
	const entry = page.getByRole('dialog').getByRole('button', { name: /^Prueba/ });
	await expect(entry.locator('.text-frame-trap')).toHaveCount(1);
	await entry.click();
	await expect(mainDeck(page).getByRole('button')).toHaveCount(1);

	await page.reload();
	await page.getByRole('button', { name: /^(mis mazos|my decks)/i }).click();
	await expect(page.getByRole('dialog').getByRole('button', { name: /^Prueba/ })).toBeVisible();
});
