import { test, expect } from '@playwright/test';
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
});
