import { test, expect, type Page } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { Header } from '../pages/Header';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { BACKPACK, BIKE_LIGHT } from '../test-data/products';
import { PASSWORD } from '../test-data/users';

const SAUCE_LABS_URL = 'https://saucelabs.com/';

test.describe('메뉴', () => {
  test('TC-39 로그아웃', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', PASSWORD);
    await expect(page).toHaveURL(InventoryPage.path);

    await new Header(page).logout();

    await expect(page).toHaveURL('/');
    await expect(loginPage.loginButton).toBeVisible();

    await page.goBack();

    // 접근 차단 문구로 뒤로 가기가 실제로 처리되었는지 확인한 뒤, 화면 상태를 본다.
    await expect(loginPage.errorMessage).toContainText("You can only access '/inventory.html'");
    await expect(page).toHaveURL('/');
    await expect(inventoryPage.items).toHaveCount(0);
  });

  test('TC-40 앱 상태 초기화', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const header = new Header(page);
    await loginAsStandardUser(page);
    await inventoryPage.addToCart(BACKPACK);
    await inventoryPage.addToCart(BIKE_LIGHT);
    await expect(header.cartBadge).toHaveText('2');

    // 새로고침 없이 바로 확인한다.
    await header.resetAppState();

    await expect(header.cartBadge).toBeHidden();

    // Reset App State 뒤에도 담았던 상품의 버튼이 Remove로 남는 결함이 있어 아래 확인은 실패가 예상된다.
    // 결함 내용: bug-reports/TC-40.md
    // 결함이 고쳐져 확인이 통과하면 이 테스트가 실패로 표시된다. 그때 test.fail()을 지운다.
    // 장바구니 숫자 확인 등 앞 단계 문제까지 예상된 실패로 묻히지 않도록 확인 직전에 선언한다.
    test.fail(true, '알려진 초기화 결함 (bug-reports/TC-40.md)');
    await expect(inventoryPage.items.locator('button')).toHaveText(Array(6).fill('Add to cart'));
  });

  test('TC-41 All Items로 목록 이동', async ({ page }) => {
    const header = new Header(page);
    await loginAsStandardUser(page);
    await header.openCart();
    await expect(page).toHaveURL(CartPage.path);

    await header.goToAllItems();

    await expect(page).toHaveURL(InventoryPage.path);
    await expect(new InventoryPage(page).items.first()).toBeVisible();
  });

  test('TC-42 About 링크 이동', async ({ page }) => {
    await loginAsStandardUser(page);

    await new Header(page).openAbout();

    // 외부 사이트라 전체 로딩은 기다리지 않고, 주소가 바뀌는 것까지만 확인한다.
    await page.waitForURL(SAUCE_LABS_URL, { waitUntil: 'commit' });
    expect(page.url()).toBe(SAUCE_LABS_URL);
  });
});

test.describe('메뉴: 결함 계정', () => {
  test('TC-42 About 링크 이동', async ({ page }) => {
    await loginAs(page, 'problem_user');

    await new Header(page).openAbout();

    // 외부 사이트라 전체 로딩은 기다리지 않고, saucedemo를 벗어나 주소가 바뀌는 것까지만 확인한다.
    await page.waitForURL((url) => url.hostname !== 'www.saucedemo.com', { waitUntil: 'commit' });
    test.info().annotations.push({ type: '이동한 주소', description: page.url() });

    // problem_user는 About이 https://saucelabs.com/error/404 로 이동하는 결함이 있어 아래 비교는 실패가 예상된다.
    // 결함 내용: bug-reports/TC-42.md
    // 결함이 고쳐져 비교가 통과하면 이 테스트가 실패로 표시된다. 그때 test.fail()을 지운다.
    // 로그인, 메뉴 열기 등 앞 단계 문제까지 예상된 실패로 묻히지 않도록 비교 직전에 선언한다.
    test.fail(true, '알려진 About 링크 결함 (bug-reports/TC-42.md)');
    expect(page.url()).toBe(SAUCE_LABS_URL);
  });
});

async function loginAs(page: Page, username: string) {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(username, PASSWORD);
  await expect(new InventoryPage(page).items.first()).toBeVisible();
}

async function loginAsStandardUser(page: Page) {
  await loginAs(page, 'standard_user');
}
