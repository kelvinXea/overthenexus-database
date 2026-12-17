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

test('the clear button empties the search and keeps the filters, shown as removable chips', async ({
	page
}) => {
	await page.goto('/#/?q=dragon&t=M&lv=4');
	const box = page.getByRole('searchbox');
	const chips = page.getByRole('list', { name: /^(filtros|filters)$/i }).getByRole('button');
	await expect(chips).toHaveCount(2);
	await page.getByRole('button', { name: /^(borrar búsqueda|clear search)$/i }).click();
	await expect(box).toHaveValue('');
	await expect(chips).toHaveCount(2);
	await chips.first().click();
	await expect(chips).toHaveCount(1);
	await expect.poll(() => page.url()).not.toContain('t=M');
});

test('the logo resets the filter of the page it is already on', async ({ page }) => {
	await page.goto('/#/?q=dragon&t=M');
	await expect(page.getByRole('searchbox')).toHaveValue('dragon');
	await page.locator('header a[href="#/"]').first().click();
	await expect(page.getByRole('searchbox')).toHaveValue('');
	await expect(page.getByRole('list', { name: /^(filtros|filters)$/i })).toHaveCount(0);
});

test('the header fits a 360 px phone', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await page.goto('/');
	await expect(page.getByRole('searchbox')).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('each page sets its own title and leaving a card restores it', async ({ page }) => {
	await page.goto('/#/card/4041');
	await expect(page).toHaveTitle(/·/);
	const cardTitle = await page.title();
	await page.locator('header a[href="#/packs"]').click();
	await expect(page).toHaveTitle(/packs/i);
	await page.locator('header a[href="#/"]').first().click();
	await expect(page).not.toHaveTitle(cardTitle);
	await expect(page).toHaveTitle(/(base de datos|database)/i);
});

test('missing cards and pages show a way back to the search', async ({ page }) => {
	for (const url of ['/#/card/99999999', '/#/nope']) {
		await page.goto(url);
		await page.getByRole('link', { name: /^(ir al buscador|go to search)$/i }).click();
		await expect(page.getByRole('searchbox')).toBeVisible();
	}
});

test('Back on a card opened directly goes to the search instead of leaving the site', async ({
	page
}) => {
	await page.goto('/#/card/4041');
	await page.getByRole('link', { name: /^← (volver|back)$/i }).click();
	await expect(page.getByRole('searchbox')).toBeVisible();
});

test.describe('on a touch phone', () => {
	test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

	test('opening the filter panel does not show a tooltip', async ({ page }) => {
		await page.goto('/');
		await page.getByRole('button', { name: /^(filtros|filters)/i }).tap();
		await expect(page.getByRole('dialog')).toBeVisible();
		await page.waitForTimeout(400);
		await expect(page.locator('[data-tooltip-content]')).toHaveCount(0);
	});
});

test('archetypes are picked from a searchable list and arrow keys do not add any', async ({
	page
}) => {
	await page.goto('/');
	const box = page.locator('aside').getByRole('combobox', { name: /^(arquetipo|archetype)/i });
	await box.click();
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Escape');
	await expect(page.getByRole('list', { name: /^(filtros|filters)$/i })).toHaveCount(0);
	await box.pressSequentially('drag');
	const option = page.getByRole('listbox').getByRole('option').first();
	const name = (await option.innerText()).trim();
	await option.click();
	const chips = page.getByRole('list', { name: /^(filtros|filters)$/i }).getByRole('button');
	await expect(chips).toHaveCount(1);
	await expect(chips.first()).toContainText(name);
	await expect.poll(() => page.url()).toContain('ar=');
});

test.describe('on a touch phone', () => {
	test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

	test('the filter panel dialog lets the pack list open and pick', async ({ page }) => {
		await page.goto('/');
		await page.getByRole('button', { name: /^(filtros|filters)/i }).tap();
		await page
			.getByRole('dialog')
			.getByRole('combobox', { name: /^(pack|baraja)/i })
			.tap();
		await page.getByRole('listbox').getByRole('option').first().tap();
		await page.keyboard.press('Escape');
		await expect(page.getByRole('dialog')).toBeVisible();
		await expect.poll(() => page.url()).toContain('pk=');
	});
});

test('the mode switch is two toggle buttons', async ({ page }) => {
	await page.goto('/');
	const group = page.getByRole('group', { name: /(modo|mode)/i });
	const [normal, turbo] = [group.getByRole('button').first(), group.getByRole('button').last()];
	await expect(normal).toHaveAttribute('aria-pressed', 'true');
	await turbo.click();
	await expect(turbo).toHaveAttribute('aria-pressed', 'true');
	await expect(normal).toHaveAttribute('aria-pressed', 'false');
});

test('the sort list reorders the results', async ({ page }) => {
	await page.goto('/');
	await page
		.locator('aside')
		.getByRole('combobox', { name: /^(orden|sort)$/i })
		.click();
	await page
		.getByRole('listbox')
		.getByRole('option', { name: /^(número de carta|card number)$/i })
		.click();
	await expect.poll(() => page.url()).toContain('o=id');
});

test('the empty state offers to clear the search and the filters', async ({ page }) => {
	await page.goto('/#/?q=zzzzqx&t=M');
	const empty = page.getByText(
		/^(ninguna carta cumple todo eso\.|no card matches all of that\.)$/i
	);
	const actions = empty.locator('xpath=..');
	await expect(empty).toBeVisible();
	await actions.getByRole('button', { name: /^(quitar filtros|remove filters)$/i }).click();
	await expect(page.getByRole('list', { name: /^(filtros|filters)$/i })).toHaveCount(0);
	await expect(empty).toBeVisible();
	await actions.getByRole('button', { name: /^(borrar búsqueda|clear search)$/i }).click();
	await expect(empty).toHaveCount(0);
	await expect(page.getByRole('searchbox')).toHaveValue('');
});

test('the dimming explanation shows once, with a link to the packs page', async ({ page }) => {
	await page.goto('/');
	const note = page.getByRole('status').filter({ hasText: /(gestionar packs|manage packs)/i });
	await expect(note).toHaveCount(0);
	await page.getByRole('switch').click();
	await expect(note).toBeVisible();
	await note.getByRole('button', { name: /^(cerrar|close)$/i }).click();
	await expect(note).toHaveCount(0);
	await page.getByRole('switch').click();
	await page.getByRole('switch').click();
	await expect(note).toHaveCount(0);
	await page.reload();
	await page.getByRole('switch').click();
	await page.getByRole('switch').click();
	await expect(note).toHaveCount(0);
});

test('the dimming explanation links to the packs page', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('switch').click();
	await page.getByRole('link', { name: /(gestionar packs|manage packs)/i }).click();
	await expect(page).toHaveURL(/#\/packs/);
});

test('the search page has a heading and list items that know their position', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
	await expect(page.locator('li[aria-posinset="1"]')).toHaveAttribute('aria-setsize', /\d+/);
});

test('names in other languages carry their language', async ({ page }) => {
	await page.goto('/#/card/4041');
	await expect(page.locator('header p span[lang="fr"]')).toBeVisible();
});

test('the side filter panel is mounted only on wide screens', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('aside')).toHaveCount(1);
	await page.setViewportSize({ width: 800, height: 860 });
	await expect(page.locator('aside')).toHaveCount(0);
});
