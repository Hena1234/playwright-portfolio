import { test, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { Header } from '../pages/Header';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { CUSTOMER } from '../test-data/customer';
import { BACKPACK } from '../test-data/products';
import { PASSWORD } from '../test-data/users';

// TC-28을 비고대로 필수 입력칸 3종으로 확장했다.
const missingFieldCases = [
  { title: 'TC-28 First Name 누락', field: 'firstName', error: 'Error: First Name is required' },
  { title: 'TC-28 확장: Last Name 누락', field: 'lastName', error: 'Error: Last Name is required' },
  { title: 'TC-28 확장: Postal Code 누락', field: 'postalCode', error: 'Error: Postal Code is required' },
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
});
