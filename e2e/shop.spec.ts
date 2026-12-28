import { expect, test, type Page } from '@playwright/test';
import type { Product } from '../src/types';

const image =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect width='200' height='200' fill='%23e5e7eb'/%3E%3C/svg%3E";

const products: Product[] = [
  {
    id: 1,
    title: 'Alpha Backpack',
    price: 109.95,
    description: 'A sturdy backpack for everyday trips.',
    category: "men's clothing",
    image,
    rating: { rate: 3.9, count: 120 },
  },
  {
    id: 2,
    title: 'Beta T-Shirt',
    price: 22.3,
    description: 'A slim-fit cotton t-shirt.',
    category: "men's clothing",
    image,
    rating: { rate: 4.1, count: 259 },
  },
  {
    id: 3,
    title: 'Gamma Jacket',
    price: 55.99,
    description: 'A warm winter jacket.',
    category: "men's clothing",
    image,
    rating: { rate: 4.7, count: 500 },
  },
];

function cartRow(page: Page, title: string) {
  return page.getByRole('listitem').filter({ hasText: title });
}

test.beforeEach(async ({ page }) => {
  await page.route('https://fakestoreapi.com/products', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify(products),
    }),
  );
});

test('home page loads product cards from the stub and starts with an empty cart', async ({
  page,
}) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /mini-shop/iu })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Alpha Backpack' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Beta T-Shirt' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Gamma Jacket' })).toBeVisible();
  await expect(page.getByText('Cart is empty')).toBeVisible();
  await expect(page.getByRole('link', { name: /^cart$/iu })).toBeVisible();
});

test('add to cart updates the flyout, totals and header badge', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Add Alpha Backpack to cart' }).click();

  await expect(cartRow(page, 'Alpha Backpack')).toBeVisible();
  await expect(page.getByText('Items: 1')).toBeVisible();
  await expect(page.getByText('Total: $109.95')).toBeVisible();
  await expect(page.getByRole('link', { name: /cart 1/iu })).toBeVisible();
});

test('change quantity updates the total and decrease to zero removes the row', async ({ page }) => {
  await page.goto('/');
  const row = cartRow(page, 'Alpha Backpack');

  await page.getByRole('button', { name: 'Add Alpha Backpack to cart' }).click();
  await expect(row.getByText('1', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Increase quantity of Alpha Backpack' }).click();
  await expect(row.getByText('2', { exact: true })).toBeVisible();
  await expect(page.getByText('Total: $219.90')).toBeVisible();

  await page.getByRole('button', { name: 'Decrease quantity of Alpha Backpack' }).click();
  await expect(row.getByText('1', { exact: true })).toBeVisible();
  await expect(page.getByText('Total: $109.95')).toBeVisible();

  await page.getByRole('button', { name: 'Decrease quantity of Alpha Backpack' }).click();
  await expect(row).toHaveCount(0);
  await expect(page.getByText('Cart is empty')).toBeVisible();
});

test('remove item deletes one row and recalculates the total', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Add Alpha Backpack to cart' }).click();
  await page.getByRole('button', { name: 'Add Beta T-Shirt to cart' }).click();
  await expect(page.getByText('Total: $132.25')).toBeVisible();

  await page.getByRole('button', { name: 'Remove Alpha Backpack from cart' }).click();

  await expect(cartRow(page, 'Alpha Backpack')).toHaveCount(0);
  await expect(cartRow(page, 'Beta T-Shirt')).toBeVisible();
  await expect(page.getByText('Items: 1')).toBeVisible();
  await expect(page.getByText('Total: $22.30')).toBeVisible();
});

test('cart persists across navigation to /cart and back', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Add Alpha Backpack to cart' }).click();
  await expect(cartRow(page, 'Alpha Backpack')).toBeVisible();

  await page.getByRole('link', { name: /cart 1/iu }).click();

  await expect(page).toHaveURL(/\/cart$/u);
  await expect(page.getByText('Alpha Backpack')).toBeVisible();
  await expect(page.getByText('Items: 1')).toBeVisible();

  await page.goBack();

  await expect(page.getByRole('heading', { name: /mini-shop/iu })).toBeVisible();
  await expect(cartRow(page, 'Alpha Backpack')).toBeVisible();
  await expect(page.getByText('Total: $109.95')).toBeVisible();
});

test('cart persists across reload', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Add Alpha Backpack to cart' }).click();
  await expect(page.getByRole('link', { name: /cart 1/iu })).toBeVisible();

  await page.reload();

  await expect(cartRow(page, 'Alpha Backpack')).toBeVisible();
  await expect(page.getByRole('link', { name: /cart 1/iu })).toBeVisible();
  await expect(page.getByText('Items: 1')).toBeVisible();
  await expect(page.getByText('Total: $109.95')).toBeVisible();
});

test('theme toggle switches data-theme and the button name', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.getByRole('button', { name: /switch to dark theme/iu }).click();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: /switch to light theme/iu })).toBeVisible();
});
