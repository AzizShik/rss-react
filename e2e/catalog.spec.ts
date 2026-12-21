import { expect, test } from '@playwright/test';
import { CatalogPageObject } from './catalog-page.ts';

test.describe('Character catalog journeys', () => {
  test('paginates the list with the page reflected in the URL', async ({ page }) => {
    const catalog = new CatalogPageObject(page);

    await catalog.gotoCatalog();
    await catalog.expectCharacterVisible('Rick Sanchez');
    await expect(page).toHaveURL(/\?page=1/u);

    await catalog.nextPage();

    await expect(page).toHaveURL(/page=2/u);
    await expect(page.getByText(/page 2 of/iu)).toBeVisible();
  });

  test('searches and resets the page to 1 in the URL', async ({ page }) => {
    const catalog = new CatalogPageObject(page);

    await catalog.open('/?page=2');
    await catalog.search('rick');

    await expect(page).toHaveURL(/page=1&search=rick/u);
    await catalog.expectCharacterVisible('Rick Sanchez');
  });
});

test.describe('Detail and 404 journeys', () => {
  test('opens a detail beside the list and closes it back to the list URL', async ({ page }) => {
    const catalog = new CatalogPageObject(page);

    await catalog.gotoCatalog();
    await catalog.expectCharacterVisible('Rick Sanchez');

    await catalog.openCharacter('Rick Sanchez');

    await expect(page).toHaveURL(/\/characters\/1\?page=1/u);
    await catalog.expectDetailVisible('Rick Sanchez');
    await catalog.expectCharacterVisible('Morty Smith');

    await catalog.closeDetail();

    await expect(page).toHaveURL(/\?page=1$/u);
    await catalog.expectDetailHidden('Rick Sanchez');
  });

  test('shows the 404 page for an unknown route and links back to the catalog', async ({
    page,
  }) => {
    const catalog = new CatalogPageObject(page);

    await catalog.open('/no-such-page');

    await expect(page.getByRole('heading', { name: /404/iu })).toBeVisible();
    await page.getByRole('link', { name: /back to the catalog/iu }).click();

    await expect(page).toHaveURL(/\?page=1$/u);
    await catalog.expectCharacterVisible('Rick Sanchez');
  });
});
