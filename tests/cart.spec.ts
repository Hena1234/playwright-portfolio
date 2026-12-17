import { test, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { Header } from '../pages/Header';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { BACKPACK, BIKE_LIGHT } from '../test-data/products';
import { PASSWORD } from '../test-data/users';

test.describe('장바구니', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', PASSWORD);
  });

  test('TC-21 장바구니 내용 확인', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const listed = await inventoryPage.readItem(BACKPACK);
    await inventoryPage.addToCart(BACKPACK);

    await new Header(page).openCart();

    await expect(page).toHaveURL(CartPage.path);
    await expect(cartPage.items).toHaveCount(1);
    const item = cartPage.item(BACKPACK);
    await expect(item.name).toHaveText(listed.name);
    await expect(item.quantity).toHaveText('1');
    await expect(item.price).toHaveText(listed.price);
  });

  test('TC-23 장바구니에서 상품 빼기', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const header = new Header(page);
    await inventoryPage.addToCart(BACKPACK);
    await inventoryPage.addToCart(BIKE_LIGHT);
    await header.openCart();
    await expect(cartPage.items).toHaveCount(2);

    await cartPage.item(BACKPACK).removeButton.click();

    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.item(BIKE_LIGHT).root).toBeVisible();
    await expect(header.cartBadge).toHaveText('1');
  });
});
