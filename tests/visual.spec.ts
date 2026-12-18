import { existsSync } from 'node:fs';
import { test, expect, type Locator, type Page, type TestInfo } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CheckoutCompletePage } from '../pages/CheckoutCompletePage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage';
import { Header } from '../pages/Header';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { CUSTOMER } from '../test-data/customer';
import { BACKPACK } from '../test-data/products';
import { PASSWORD } from '../test-data/users';

// TC-43이 만든 기준 이미지를 TC-44가 함께 사용한다.
const BASELINE = 'inventory.png';

async function openInventoryAs(page: Page, username: string) {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  await loginPage.goto();
  await loginPage.login(username, PASSWORD);
  await inventoryPage.waitForImages();
  return inventoryPage;
}

async function expectToMatchBaseline(page: Page, inventoryPage: InventoryPage) {
  await expect(page).toHaveScreenshot(BASELINE, {
    fullPage: true,
    // 저작권 연도는 해가 바뀌면 달라지므로 비교에서 제외한다.
    mask: [inventoryPage.footerCopy],
  });
}

test.describe('화면 비교', () => {
  // 기준 이미지를 만드는 TC-43이 항상 먼저 실행되도록 순서대로 돌린다.
  test.describe.configure({ mode: 'default' });

  // 창을 띄우면 같은 브라우저도 렌더링이 미세하게 달라져 기준 이미지와 맞지 않는다.
  test.skip(({ headless }) => !headless, '화면 비교는 창을 띄우지 않는 기본 실행에서만 한다.');

  test('TC-43 상품 목록 기준 스크린샷 비교', async ({ page }) => {
    const inventoryPage = await openInventoryAs(page, 'standard_user');

    await expectToMatchBaseline(page, inventoryPage);
  });

  test('TC-44 화면 결함 계정 비교', async ({ page }, testInfo) => {
    // 결함 화면이 기준 이미지로 저장되는 것을 막는다.
    test.skip(
      ['all', 'changed'].includes(testInfo.config.updateSnapshots),
      '기준 이미지 갱신은 TC-43에서만 한다.',
    );
    expect(
      existsSync(testInfo.snapshotPath(BASELINE, { kind: 'screenshot' })),
      '기준 이미지가 없습니다. TC-43을 먼저 실행하세요.',
    ).toBe(true);

    const inventoryPage = await openInventoryAs(page, 'visual_user');

    // visual_user에는 화면 결함이 일부러 심어져 있어 아래 비교는 실패가 예상된다.
    // 결함 내용: bug-reports/TC-44.md
    // 결함이 고쳐져 비교가 통과하면 이 테스트가 실패로 표시된다. 그때 test.fail()을 지운다.
    // 로그인 실패 등 다른 문제까지 예상된 실패로 묻히지 않도록 비교 직전에 선언한다.
    test.fail(true, '알려진 화면 결함 (bug-reports/TC-44.md)');
    await expectToMatchBaseline(page, inventoryPage);
  });
});

const MOBILE_VIEWPORT = { width: 375, height: 667 };

/**
 * 현재 화면에 보이는 버튼과 입력칸이 모두 가로 화면 안에 있는지 확인하고, 화면 전체를 찍어 첨부한다.
 * 닫힌 메뉴 안의 버튼처럼 aria-hidden으로 숨겨진 영역은 사용자에게 보이지 않으므로 제외한다.
 */
async function checkControlsInViewport(page: Page, testInfo: TestInfo, step: string, screenReady: Locator) {
  // 주소가 먼저 바뀌고 화면은 늦게 바뀌므로, 해당 화면에만 있는 요소가 보일 때까지 기다린다.
  await expect(screenReady).toBeVisible();
  const controls = await page.locator('button, input, select').evaluateAll((elements) =>
    elements
      .filter((el) => !el.closest('[aria-hidden="true"], [hidden]'))
      .map((el) => {
        const box = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        const name = (el as HTMLElement).dataset.test || el.id || el.textContent?.trim() || el.tagName;
        return { name, left: Math.round(box.left), right: Math.round(box.right), shown: box.width > 0 && box.height > 0 && style.visibility !== 'hidden' };
      })
      .filter((control) => control.shown),
  );
  const outside = controls.filter((c) => c.left < 0 || c.right > MOBILE_VIEWPORT.width);
  testInfo.annotations.push({ type: `${step} 확인한 버튼·입력칸`, description: controls.map((c) => c.name).join(', ') });

  const path = testInfo.outputPath(`${testInfo.attachments.length + 1}-${step}.png`);
  await page.screenshot({ path, fullPage: true });
  await testInfo.attach(step, { path, contentType: 'image/png' });

  expect(controls.length, `${step}: 확인할 버튼·입력칸이 없음`).toBeGreaterThan(0);
  expect(outside, `${step}: 가로 ${MOBILE_VIEWPORT.width}px 밖으로 나간 버튼·입력칸`).toEqual([]);
}

test.describe('모바일 화면', () => {
  test.use({ viewport: MOBILE_VIEWPORT });

  test('TC-46 모바일 화면 크기 결제 흐름', async ({ page }, testInfo) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const infoPage = new CheckoutInfoPage(page);
    const overviewPage = new CheckoutOverviewPage(page);
    const completePage = new CheckoutCompletePage(page);
    const header = new Header(page);

    await loginPage.goto();
    await checkControlsInViewport(page, testInfo, '로그인', loginPage.loginButton);
    await loginPage.login('standard_user', PASSWORD);
    await expect(page).toHaveURL(InventoryPage.path);
    await checkControlsInViewport(page, testInfo, '상품 목록', inventoryPage.items.first());

    await inventoryPage.addToCart(BACKPACK);
    await expect(header.cartBadge).toHaveText('1');
    await header.openCart();
    await expect(page).toHaveURL(CartPage.path);
    await checkControlsInViewport(page, testInfo, '장바구니', cartPage.checkoutButton);

    await cartPage.checkout();
    await expect(page).toHaveURL(CheckoutInfoPage.path);
    await checkControlsInViewport(page, testInfo, '결제 정보', infoPage.firstNameInput);

    await infoPage.submit(CUSTOMER);
    await expect(page).toHaveURL(CheckoutOverviewPage.path);
    await checkControlsInViewport(page, testInfo, '결제 확인', overviewPage.finishButton);

    await overviewPage.finish();
    await expect(page).toHaveURL(CheckoutCompletePage.path);
    await expect(completePage.message).toHaveText('Thank you for your order!');
    await checkControlsInViewport(page, testInfo, '결제 완료', completePage.backHomeButton);
  });
});
