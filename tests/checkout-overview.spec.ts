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
});
