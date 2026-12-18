import { test, expect, type Page } from '@playwright/test';
import { Header } from '../pages/Header';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { BACKPACK } from '../test-data/products';
import { PASSWORD } from '../test-data/users';

const SORT_LABELS = ['Name (A to Z)', 'Name (Z to A)', 'Price (low to high)', 'Price (high to low)'];
const byName = (a: string, b: string) => a.localeCompare(b, 'en');

async function loginAs(page: Page, username: string) {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(username, PASSWORD);
  await expect(new InventoryPage(page).items.first()).toBeVisible();
}

test.describe('상품 목록', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', PASSWORD);
    await expect(new InventoryPage(page).items.first()).toBeVisible();
  });

  test('TC-09 상품 목록 기본 표시', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await expect(inventoryPage.items).toHaveCount(6);
    for (const item of await inventoryPage.items.all()) {
      await expect(item.getByTestId('inventory-item-name')).not.toBeEmpty();
      await expect(item.getByTestId('inventory-item-desc')).not.toBeEmpty();
      await expect(item.getByTestId('inventory-item-price')).toHaveText(/^\$\d+\.\d{2}$/);
      await expect(item.locator('img')).toBeVisible();
      await expect(item.getByRole('button', { name: 'Add to cart', exact: true })).toBeVisible();
    }
  });

  test('TC-10 정렬 기본값 Name (A to Z)', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await expect(inventoryPage.sortOptions).toHaveText(SORT_LABELS);
    await expect(inventoryPage.selectedSort).toHaveText('Name (A to Z)');
    const names = await inventoryPage.readNames();
    expect(names).toEqual([...names].sort(byName));
  });

  test('TC-11 이름 내림차순 정렬', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const descending = (await inventoryPage.readNames()).sort(byName).reverse();

    await inventoryPage.sortBy('Name (Z to A)');

    await expect.poll(() => inventoryPage.readNames()).toEqual(descending);
  });

  test('TC-12 가격 낮은순 정렬', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const ascending = (await inventoryPage.readPrices()).sort((a, b) => a - b);

    await inventoryPage.sortSelect.selectOption({ label: 'Price (low to high)' });

    await expect.poll(() => inventoryPage.readPrices()).toEqual(ascending);
  });

  test('TC-13 가격 높은순 정렬', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const descending = (await inventoryPage.readPrices()).sort((a, b) => b - a);

    await inventoryPage.sortBy('Price (high to low)');

    await expect.poll(() => inventoryPage.readPrices()).toEqual(descending);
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

test.describe('상품 목록: 결함 계정', () => {
  test('TC-16 상품별 이미지 표시', async ({ page, browser }) => {
    // 기준: standard_user 화면의 같은 상품 이미지 주소. 파일명에 해시가 있어 매번 실제 화면에서 읽는다.
    const standardPage = await browser.newPage();
    await loginAs(standardPage, 'standard_user');
    const expected = await new InventoryPage(standardPage).readImageSources();
    await standardPage.close();

    await loginAs(page, 'problem_user');
    const actual = await new InventoryPage(page).readImageSources();
    expect(Object.keys(actual).sort()).toEqual(Object.keys(expected).sort());

    // problem_user에는 모든 상품에 같은 이미지가 표시되는 결함이 일부러 심어져 있어 아래 비교는 실패가 예상된다.
    // 결함 내용: bug-reports/TC-16.md
    // 결함이 고쳐져 비교가 통과하면 이 테스트가 실패로 표시된다. 그때 test.fail()을 지운다.
    // 로그인 실패 등 다른 문제까지 예상된 실패로 묻히지 않도록 비교 직전에 선언한다.
    test.fail(true, '알려진 이미지 결함 (bug-reports/TC-16.md)');
    expect(actual).toEqual(expected);
    expect(new Set(Object.values(actual)).size, '같은 이미지가 반복됨').toBe(Object.keys(actual).length);
  });
});
