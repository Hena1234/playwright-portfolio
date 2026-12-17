import { test, expect } from '@playwright/test';
import { Header } from '../pages/Header';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { PASSWORD } from '../test-data/users';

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
});
