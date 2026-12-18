import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { MAX_LOGIN_MS } from '../test-data/performance';
import { PASSWORD } from '../test-data/users';

const ERROR_ICON_RED = 'rgb(226, 35, 26)';

test.describe('로그인', () => {
  test('TC-01 정상 계정으로 로그인', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.login('standard_user', PASSWORD);

    await expect(page).toHaveURL(InventoryPage.path);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items.first()).toBeVisible();
  });

  test('TC-02 잠긴 계정 로그인 차단', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login('locked_out_user', PASSWORD);

    await expect(loginPage.errorMessage).toHaveText(
      'Epic sadface: Sorry, this user has been locked out.',
    );
    await expect(page).toHaveURL('/');
  });

  // 필수 입력칸 누락: 같은 절차에 데이터만 바꿔 확인한다.
  const missingFieldCases = [
    {
      title: 'TC-03 아이디 미입력 시 에러',
      username: '',
      error: 'Epic sadface: Username is required',
      checkErrorIcons: true,
    },
    {
      title: 'TC-04 비밀번호 미입력 시 에러',
      username: 'standard_user',
      error: 'Epic sadface: Password is required',
      checkErrorIcons: false,
    },
  ];

  for (const { title, username, error, checkErrorIcons } of missingFieldCases) {
    test(title, async ({ page }) => {
      const loginPage = new LoginPage(page);

      await loginPage.goto();
      await loginPage.login(username, '');

      await expect(loginPage.errorMessage).toHaveText(error);
      if (checkErrorIcons) {
        for (const icon of [loginPage.usernameErrorIcon, loginPage.passwordErrorIcon]) {
          await expect(icon).toBeVisible();
          await expect(icon).toHaveCSS('color', ERROR_ICON_RED);
        }
      }
    });
  }

  test('TC-05 틀린 비밀번호로 로그인', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login('standard_user', 'wrong_password');

    await expect(loginPage.errorMessage).toHaveText(
      'Epic sadface: Username and password do not match any user in this service',
    );
    await expect(page).toHaveURL('/');
  });

  test('TC-07 로그인 없이 상품 목록 URL 직접 접근', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.goto();

    await expect(page).toHaveURL('/');
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.errorMessage).toHaveText(
      "Epic sadface: You can only access '/inventory.html' when you are logged in.",
    );
  });

  test('TC-06 에러 메시지 닫기', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginButton.click();
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.usernameErrorIcon).toBeVisible();
    await expect(loginPage.passwordErrorIcon).toBeVisible();

    await loginPage.dismissError();

    await expect(loginPage.errorMessage).toBeHidden();
    await expect(loginPage.usernameErrorIcon).toBeHidden();
    await expect(loginPage.passwordErrorIcon).toBeHidden();
  });

  test('TC-08 성능 지연 계정 로그인 시간', async ({ page }, testInfo) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    await loginPage.goto();
    await loginPage.usernameInput.fill('performance_glitch_user');
    await loginPage.passwordInput.fill(PASSWORD);

    const startedAt = Date.now();
    await loginPage.loginButton.click();
    await expect(inventoryPage.items.first()).toBeVisible({ timeout: 20_000 });
    const elapsedMs = Date.now() - startedAt;

    testInfo.annotations.push({ type: '로그인 시간', description: `${elapsedMs}ms (기준 ${MAX_LOGIN_MS}ms)` });
    console.log(`[${testInfo.project.name}] TC-08 로그인 시간: ${elapsedMs}ms (기준 ${MAX_LOGIN_MS}ms)`);
    await expect(page).toHaveURL(InventoryPage.path);

    // performance_glitch_user는 로그인이 일부러 약 5초 지연되어 아래 시간 비교는 실패가 예상된다.
    // 결함 내용: bug-reports/TC-08.md
    // 지연이 고쳐지거나 MAX_LOGIN_MS를 측정값보다 크게 바꾸면 이 테스트가 실패로 표시된다. 그때 test.fail()을 지운다.
    // 로그인 실패 등 다른 문제까지 예상된 실패로 묻히지 않도록 시간 비교 직전에 선언한다.
    test.fail(true, '알려진 로그인 지연 결함 (bug-reports/TC-08.md)');
    expect(elapsedMs, `로그인 시간 ${elapsedMs}ms가 기준 ${MAX_LOGIN_MS}ms를 넘음`).toBeLessThanOrEqual(MAX_LOGIN_MS);
  });
});
