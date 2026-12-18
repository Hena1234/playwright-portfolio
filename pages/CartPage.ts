import type { Locator, Page } from '@playwright/test';

export class CartPage {
  static readonly path = '/cart.html';

  readonly items: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(private readonly page: Page) {
    this.items = page.getByTestId('cart-list').getByTestId('inventory-item');
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
  }

  item(name: string) {
    const item = this.items.filter({ has: this.page.getByText(name, { exact: true }) });
    return {
      root: item,
      name: item.getByTestId('inventory-item-name'),
      quantity: item.getByTestId('item-quantity'),
      price: item.getByTestId('inventory-item-price'),
      removeButton: item.getByRole('button', { name: 'Remove', exact: true }),
    };
  }

  async checkout() {
    await this.checkoutButton.click();
  }

  async continueShopping() {
    await this.continueShoppingButton.click();
  }
}
