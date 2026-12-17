import { expect, test } from '@playwright/test';

// Needs the game data, static/list and the images of card 4041 in static/thumbs and static/cards.
const setLang = (lang: string) =>
	`localStorage.setItem('otn.preferences.v1', '{"lang":"${lang}"}')`;

for (const [lang, folder] of [
	['es', 'es'],
	['fr', 'en']
] as const) {
	test(`card page shows the ${folder} image for ${lang} and zooms on click`, async ({ page }) => {
		await page.addInitScript(setLang(lang));
		await page.goto('/#/card/4041');
		const image = page.locator(`article img[src$="thumbs/${folder}/4041.webp"]`);
		await expect(image).toBeVisible();
		expect(await image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBe(223);

		await image.click();
		const zoomed = page.locator(`[role=dialog] img[src$="cards/${folder}/4041.webp"]`);
		await expect(zoomed).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(zoomed).toBeHidden();
	});
}

test('a card without image shows the placeholder', async ({ page }) => {
	await page.addInitScript(setLang('es'));
	await page.goto('/#/card/3401');
	await expect(page.locator('article').getByText('Sin ilustración disponible.')).toBeVisible();
	await expect(page.locator('article img[src*="thumbs/"]')).toHaveCount(0);
});

test('search rows show the 60 px list image of the card', async ({ page }) => {
	await page.addInitScript(setLang('es'));
	await page.goto('/#/?q=mago+oscuro');
	const image = page.locator('a[href="#/card/4041"] img[src$="list/en/4041.webp"]');
	await expect(image).toBeVisible();
	expect(await image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBe(82);
	expect((await image.boundingBox())?.height).toBe(60);
});
