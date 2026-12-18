import { test, expect, type Page } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage';
import { Header } from '../pages/Header';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { CUSTOMER } from '../test-data/customer';
import { BACKPACK } from '../test-data/products';
import { PASSWORD } from '../test-data/users';

// 필수 입력칸 3종(TC-28, 29, 30)을 같은 절차로 확인한다.
const missingFieldCases = [
  { title: 'TC-28 First Name 누락', field: 'firstName', error: 'Error: First Name is required' },
  { title: 'TC-29 Last Name 누락', field: 'lastName', error: 'Error: Last Name is required' },
  { title: 'TC-30 Postal Code 누락', field: 'postalCode', error: 'Error: Postal Code is required' },
];

test.describe('결제 정보', () => {
  for (const { title, field, error } of missingFieldCases) {
    test(title, async ({ page }) => {
      const loginPage = new LoginPage(page);
      const infoPage = new CheckoutInfoPage(page);
      await loginPage.goto();
      await loginPage.login('standard_user', PASSWORD);
      await new InventoryPage(page).addToCart(BACKPACK);
      await new Header(page).openCart();
      await new CartPage(page).checkout();

      await infoPage.submit({ ...CUSTOMER, [field]: '' });

      await expect(infoPage.errorMessage).toHaveText(error);
      await expect(page).toHaveURL(CheckoutInfoPage.path);
    });
  }

  test('TC-32 결제 오류 계정의 정보 입력', async ({ page }, testInfo) => {
    const infoPage = new CheckoutInfoPage(page);
    await openCheckoutInfoWithItem(page, 'error_user');

    await infoPage.fill(CUSTOMER);
    const entered = await infoPage.readValues();
    testInfo.annotations.push({ type: '입력칸 실제 값', description: JSON.stringify(entered) });
    await infoPage.continueButton.click();

    // error_user는 Last Name 칸에 입력이 들어가지 않는 결함이 일부러 심어져 있어 아래 확인은 실패가 예상된다.
    // 결함 내용: bug-reports/TC-32.md
    // 결함이 고쳐져 확인이 통과하면 이 테스트가 실패로 표시된다. 그때 test.fail()을 지운다.
    // 로그인, 장바구니 등 앞 단계 문제까지 예상된 실패로 묻히지 않도록 확인 직전에 선언한다.
    test.fail(true, '알려진 입력 결함 (bug-reports/TC-32.md)');
    expect(entered, '입력칸 실제 값').toEqual(CUSTOMER);
    await expect(page).toHaveURL(CheckoutOverviewPage.path);
  });

  test('TC-33 결제 정보 입력 취소', async ({ page }) => {
    const cartPage = new CartPage(page);
    await openCheckoutInfoWithItem(page, 'standard_user');

    await new CheckoutInfoPage(page).cancel();

    await expect(page).toHaveURL(CartPage.path);
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.item(BACKPACK).root).toBeVisible();
    await expect(new Header(page).cartBadge).toHaveText('1');
  });
});

/** 로그인 → 상품 1개 담기 → 장바구니 → Checkout */
async function openCheckoutInfoWithItem(page: Page, username: string) {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(username, PASSWORD);
  await new InventoryPage(page).addToCart(BACKPACK);
  await new Header(page).openCart();
  await new CartPage(page).checkout();
  await expect(page).toHaveURL(CheckoutInfoPage.path);
}
