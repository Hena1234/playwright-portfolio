import { test, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CheckoutCompletePage } from '../pages/CheckoutCompletePage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage';
import { Header } from '../pages/Header';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { toCents } from '../pages/price';
import { CUSTOMER } from '../test-data/customer';
import { BACKPACK, BIKE_LIGHT } from '../test-data/products';
import { PASSWORD } from '../test-data/users';

const TAX_RATE = 0.08;

test.describe('결제 확인·완료', () => {
  /** 상품 목록에 표시된 두 상품의 가격 합계 (센트 단위) */
  let listedPriceSum: number;

  // 로그인 → 상품 2개 담기 → 결제 정보 입력 → 결제 확인 화면
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', PASSWORD);

    listedPriceSum = 0;
    for (const product of [BACKPACK, BIKE_LIGHT]) {
      listedPriceSum += toCents((await inventoryPage.readItem(product)).price);
      await inventoryPage.addToCart(product);
    }
    await new Header(page).openCart();
    await new CartPage(page).checkout();
    await new CheckoutInfoPage(page).submit(CUSTOMER);
    await expect(page).toHaveURL(CheckoutOverviewPage.path);
  });

  test('TC-35 상품 금액 합계 계산', async ({ page }) => {
    const { itemTotal } = await new CheckoutOverviewPage(page).readAmounts();

    expect(itemTotal).toBe(listedPriceSum);
  });

  test('TC-36 세금과 총액 계산', async ({ page }) => {
    const { itemTotal, tax, total } = await new CheckoutOverviewPage(page).readAmounts();

    expect(tax).toBe(Math.round(itemTotal * TAX_RATE));
    expect(total).toBe(itemTotal + tax);
  });

  test('TC-37 주문 완료', async ({ page }) => {
    const completePage = new CheckoutCompletePage(page);
    const header = new Header(page);
    await expect(header.cartBadge).toHaveText('2');

    await new CheckoutOverviewPage(page).finish();

    await expect(page).toHaveURL(CheckoutCompletePage.path);
    await expect(completePage.message).toHaveText('Thank you for your order!');
    await expect(header.cartBadge).toBeHidden();

    await completePage.backHomeButton.click();

    await expect(page).toHaveURL(InventoryPage.path);
    await expect(new InventoryPage(page).items.first()).toBeVisible();
  });

  test('TC-38 결제 확인 단계에서 취소', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const header = new Header(page);

    await new CheckoutOverviewPage(page).cancel();

    await expect(page).toHaveURL(InventoryPage.path);
    await expect(header.cartBadge).toHaveText('2');
    await expect(inventoryPage.cartButton(BACKPACK)).toHaveText('Remove');
    await expect(inventoryPage.cartButton(BIKE_LIGHT)).toHaveText('Remove');
  });
});

test.describe('결제 확인 화면', () => {
  test('TC-34 결제 확인 화면 정보 표시', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const overviewPage = new CheckoutOverviewPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', PASSWORD);
    const listed = [];
    for (const product of [BACKPACK, BIKE_LIGHT]) {
      listed.push(await inventoryPage.readItem(product));
      await inventoryPage.addToCart(product);
    }
    await new Header(page).openCart();
    await new CartPage(page).checkout();

    await new CheckoutInfoPage(page).submit(CUSTOMER);

    await expect(page).toHaveURL(CheckoutOverviewPage.path);
    await expect(overviewPage.title).toHaveText('Checkout: Overview');
    await expect(overviewPage.items).toHaveCount(listed.length);
    for (const { name, price } of listed) {
      const item = overviewPage.item(name);
      await expect(item.name).toHaveText(name);
      await expect(item.quantity).toHaveText('1');
      await expect(item.price).toHaveText(price);
    }
    // 결제·배송 정보는 항목 이름(라벨)만 정확히 비교하고, 값은 비어 있지 않은지만 확인한다.
    await expect(overviewPage.paymentInfoLabel).toHaveText('Payment Information:');
    await expect(overviewPage.shippingInfoLabel).toHaveText('Shipping Information:');
    await expect(overviewPage.paymentInfoValue).not.toBeEmpty();
    await expect(overviewPage.shippingInfoValue).not.toBeEmpty();

    await expect(overviewPage.itemTotal).toHaveText(/^Item total: \$\d+\.\d{2}$/);
    await expect(overviewPage.tax).toHaveText(/^Tax: \$\d+\.\d{2}$/);
    await expect(overviewPage.total).toHaveText(/^Total: \$\d+\.\d{2}$/);
    const { itemTotal, tax, total } = await overviewPage.readAmounts();
    const listedPriceSum = listed.reduce((sum, { price }) => sum + toCents(price), 0);
    expect(itemTotal, 'Item total = 담은 상품 가격 합계').toBe(listedPriceSum);
    expect(total, 'Total = Item total + Tax').toBe(itemTotal + tax);
  });
});
