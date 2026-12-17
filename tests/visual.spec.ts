import { existsSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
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
