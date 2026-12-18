import type { Locator, Page } from '@playwright/test';
import { toCents } from './price';

/** 결제 2단계: 주문 내용과 금액 확인 */
export class CheckoutOverviewPage {
  static readonly path = '/checkout-step-two.html';

  readonly title: Locator;
  readonly items: Locator;
  readonly paymentInfoLabel: Locator;
  readonly paymentInfoValue: Locator;
  readonly shippingInfoLabel: Locator;
  readonly shippingInfoValue: Locator;
  readonly itemTotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('cart-list').getByTestId('inventory-item');
    this.paymentInfoLabel = page.getByTestId('payment-info-label');
    this.paymentInfoValue = page.getByTestId('payment-info-value');
    this.shippingInfoLabel = page.getByTestId('shipping-info-label');
    this.shippingInfoValue = page.getByTestId('shipping-info-value');
    this.itemTotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');
  }

  /** 화면에 표시된 금액 (센트 단위) */
  async readAmounts() {
    return {
      itemTotal: toCents(await this.itemTotal.innerText()),
      tax: toCents(await this.tax.innerText()),
      total: toCents(await this.total.innerText()),
    };
  }

  item(name: string) {
    const item = this.items.filter({ has: this.page.getByText(name, { exact: true }) });
    return {
      name: item.getByTestId('inventory-item-name'),
      quantity: item.getByTestId('item-quantity'),
      price: item.getByTestId('inventory-item-price'),
    };
  }

  async cancel() {
    await this.cancelButton.click();
  }

  async finish() {
    await this.finishButton.click();
  }
}
