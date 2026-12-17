import type { Locator, Page } from '@playwright/test';

export class CheckoutCompletePage {
  static readonly path = '/checkout-complete.html';

  readonly message: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    this.message = page.getByTestId('complete-header');
    this.backHomeButton = page.getByTestId('back-to-products');
  }
}
