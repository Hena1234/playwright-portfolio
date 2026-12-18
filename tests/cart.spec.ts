import { test, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { Header } from '../pages/Header';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { BACKPACK, BIKE_LIGHT, BOLT_T_SHIRT } from '../test-data/products';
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

  test('TC-22 여러 상품 담기', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const header = new Header(page);
    await expect(header.cartBadge).toBeHidden();

    for (const product of [BACKPACK, BIKE_LIGHT, BOLT_T_SHIRT]) {
      await inventoryPage.addToCart(product);
    }
    await header.openCart();

    await expect(header.cartBadge).toHaveText('3');
    await expect(cartPage.items).toHaveCount(3);
    for (const product of [BACKPACK, BIKE_LIGHT, BOLT_T_SHIRT]) {
      await expect(cartPage.item(product).root).toBeVisible();
    }
  });

  test('TC-24 쇼핑 계속하기', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const header = new Header(page);
    await inventoryPage.addToCart(BACKPACK);
    await header.openCart();
    await expect(page).toHaveURL(CartPage.path);

    await new CartPage(page).continueShopping();

    await expect(page).toHaveURL(InventoryPage.path);
    await expect(inventoryPage.items.first()).toBeVisible();
    await expect(header.cartBadge).toHaveText('1');
  });

  test('TC-25 새로고침 후 장바구니 유지', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const header = new Header(page);
    await inventoryPage.addToCart(BACKPACK);
    await inventoryPage.addToCart(BIKE_LIGHT);
    await expect(header.cartBadge).toHaveText('2');

    // 상품을 담은 상품 목록 화면에서 새로고침한다.
    await page.reload();

    await expect(inventoryPage.items.first()).toBeVisible();
    await expect(header.cartBadge).toHaveText('2');
    await header.openCart();
    await expect(cartPage.items).toHaveCount(2);
    await expect(cartPage.item(BACKPACK).root).toBeVisible();
    await expect(cartPage.item(BIKE_LIGHT).root).toBeVisible();
  });

  test('TC-26 빈 장바구니 화면', async ({ page }) => {
    const cartPage = new CartPage(page);
    const header = new Header(page);

    await header.openCart();

    await expect(page).toHaveURL(CartPage.path);
    await expect(cartPage.checkoutButton).toBeVisible();
    await expect(cartPage.items).toHaveCount(0);
    await expect(header.cartBadge).toBeHidden();
  });

  test('TC-27 빈 장바구니로 결제 시도', async ({ page }, testInfo) => {
    const cartPage = new CartPage(page);
    await new Header(page).openCart();
    await expect(cartPage.checkoutButton).toBeVisible();
    await expect(cartPage.items).toHaveCount(0);

    await cartPage.checkout();

    // 화면이 바뀌지 않는 것을 확인하려면 기다려야 하므로, 3초 동안 결제 정보 화면으로 넘어가는지 지켜본다.
    const movedToCheckout = await page
      .waitForURL(CheckoutInfoPage.path, { timeout: 3_000 })
      .then(() => true, () => false);
    testInfo.annotations.push({ type: '이동한 주소', description: page.url() });

    // 빈 장바구니로도 결제 정보 화면으로 넘어가는 결함이 있어 아래 확인은 실패가 예상된다.
    // 결함 내용: bug-reports/TC-27.md
    // 결함이 고쳐져 확인이 통과하면 이 테스트가 실패로 표시된다. 그때 test.fail()을 지운다.
    // 장바구니 열기 실패 등 다른 문제까지 예상된 실패로 묻히지 않도록 확인 직전에 선언한다.
    test.fail(true, '알려진 빈 장바구니 결제 결함 (bug-reports/TC-27.md)');
    expect(movedToCheckout, `빈 장바구니로 결제 정보 화면(${page.url()})으로 넘어감`).toBe(false);
  });
});
