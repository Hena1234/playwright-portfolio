import type { Locator, Page } from '@playwright/test';
import { toCents } from './price';

/** 결제 2단계: 주문 내용과 금액 확인 */
export class CheckoutOverviewPage {
  static readonly path = '/checkout-step-two.html';

  readonly itemTotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly finishButton: Locator;

  constructor(page: Page) {
    this.itemTotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
  }

  /** 화면에 표시된 금액 (센트 단위) */
  async readAmounts() {
    return {
      itemTotal: toCents(await this.itemTotal.innerText()),
      tax: toCents(await this.tax.innerText()),
      total: toCents(await this.total.innerText()),
    };
  }

  async finish() {
    await this.finishButton.click();
  }
}
