import { test, expect } from '@playwright/test';
import { Header } from '../pages/Header';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { BACKPACK } from '../test-data/products';
import { PASSWORD } from '../test-data/users';

test.describe('상품 목록', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', PASSWORD);
    await expect(new InventoryPage(page).items.first()).toBeVisible();
  });

  test('TC-12 가격 낮은순 정렬', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const ascending = (await inventoryPage.readPrices()).sort((a, b) => a - b);

    await inventoryPage.sortSelect.selectOption({ label: 'Price (low to high)' });

    await expect.poll(() => inventoryPage.readPrices()).toEqual(ascending);
  });

  test('TC-14 목록에서 장바구니 담기', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const header = new Header(page);
    await expect(header.cartBadge).toBeHidden();

    await inventoryPage.addToCart(BACKPACK);

    await expect(inventoryPage.cartButton(BACKPACK)).toHaveText('Remove');
    await expect(header.cartBadge).toHaveText('1');
  });

  test('TC-15 목록에서 장바구니 빼기', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const header = new Header(page);
    await inventoryPage.addToCart(BACKPACK);
    await expect(header.cartBadge).toHaveText('1');

    await inventoryPage.removeFromCart(BACKPACK);

    await expect(inventoryPage.cartButton(BACKPACK)).toHaveText('Add to cart');
    await expect(header.cartBadge).toBeHidden();
  });
});
