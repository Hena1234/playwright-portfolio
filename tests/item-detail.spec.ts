import { test, expect, type Page } from '@playwright/test';
import { Header } from '../pages/Header';
import { InventoryPage } from '../pages/InventoryPage';
import { ItemDetailPage } from '../pages/ItemDetailPage';
import { LoginPage } from '../pages/LoginPage';
import { BACKPACK } from '../test-data/products';
import { PASSWORD } from '../test-data/users';

test.describe('상품 상세', () => {
  test('TC-17 상품 상세 이동과 정보 일치', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const detailPage = new ItemDetailPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', PASSWORD);
    const listed = await inventoryPage.readItem(BACKPACK);

    await inventoryPage.openDetail(BACKPACK);

    await expect(page).toHaveURL(/\/inventory-item\.html\?id=\d+$/);
    await expect(detailPage.name).toHaveText(listed.name);
    await expect(detailPage.description).toHaveText(listed.description);
    await expect(detailPage.price).toHaveText(listed.price);
  });

  test('TC-18 상세에서 장바구니 담기', async ({ page }) => {
    const detailPage = new ItemDetailPage(page);
    const header = new Header(page);
    await loginAs(page, 'standard_user');
    await new InventoryPage(page).openDetail(BACKPACK);
    await expect(detailPage.name).toHaveText(BACKPACK);
    await expect(header.cartBadge).toBeHidden();

    await detailPage.addToCart();

    await expect(detailPage.cartButton).toHaveText('Remove');
    await expect(header.cartBadge).toHaveText('1');
  });

  test('TC-19 상세에서 목록으로 돌아가기', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const detailPage = new ItemDetailPage(page);
    const header = new Header(page);
    // 사전조건: 상세에서 상품을 담은 상태
    await loginAs(page, 'standard_user');
    await inventoryPage.openDetail(BACKPACK);
    await detailPage.addToCart();
    await expect(detailPage.cartButton).toHaveText('Remove');

    await detailPage.backToProducts();

    await expect(page).toHaveURL(InventoryPage.path);
    await expect(inventoryPage.items.first()).toBeVisible();
    await expect(inventoryPage.cartButton(BACKPACK)).toHaveText('Remove');
    await expect(header.cartBadge).toHaveText('1');
  });

  test('TC-20 이미지 클릭으로 상세 이동', async ({ page }) => {
    await loginAs(page, 'standard_user');

    const opened = await openEachDetailByImage(page);

    expect(opened).toEqual(expectedDetails(opened));
  });
});

test.describe('상품 상세: 결함 계정', () => {
  test('TC-20 이미지 클릭으로 상세 이동', async ({ page }) => {
    await loginAs(page, 'problem_user');

    const opened = await openEachDetailByImage(page);
    test.info().annotations.push({ type: '클릭한 상품 → 상세 상품명', description: JSON.stringify(opened) });

    // problem_user는 이미지를 누르면 다른 상품(또는 ITEM NOT FOUND)의 상세로 이동하는 결함이 있어 아래 비교는 실패가 예상된다.
    // 결함 내용: bug-reports/TC-20.md
    // 결함이 고쳐져 비교가 통과하면 이 테스트가 실패로 표시된다. 그때 test.fail()을 지운다.
    // 로그인, 상세 화면 표시 등 앞 단계 문제까지 예상된 실패로 묻히지 않도록 비교 직전에 선언한다.
    test.fail(true, '알려진 상세 이동 결함 (bug-reports/TC-20.md)');
    expect(opened).toEqual(expectedDetails(opened));
  });
});

async function loginAs(page: Page, username: string) {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(username, PASSWORD);
  await expect(new InventoryPage(page).items.first()).toBeVisible();
}

/** 목록의 상품마다 이미지를 눌러 상세로 이동하고, 상세에 표시된 상품명을 모은다. { 클릭한 상품: 상세 상품명 } */
async function openEachDetailByImage(page: Page) {
  const inventoryPage = new InventoryPage(page);
  const detailPage = new ItemDetailPage(page);
  const opened: Record<string, string> = {};
  for (const name of await inventoryPage.readNames()) {
    await inventoryPage.goto();
    await expect(inventoryPage.items.first()).toBeVisible();

    await inventoryPage.openDetailByImage(name);

    await expect(page).toHaveURL(/\/inventory-item\.html\?id=\d+$/);
    await expect(detailPage.name).toBeVisible();
    opened[name] = await detailPage.name.innerText();
  }
  return opened;
}

/** 기대 결과: 클릭한 상품과 같은 상품명의 상세 화면 */
function expectedDetails(opened: Record<string, string>) {
  return Object.fromEntries(Object.keys(opened).map((name) => [name, name]));
}
