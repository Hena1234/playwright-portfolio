import type { Locator, Page } from '@playwright/test';
import { toCents } from './price';

export class InventoryPage {
  static readonly path = '/inventory.html';

  readonly title: Locator;
  readonly items: Locator;
  readonly sortSelect: Locator;
  readonly footerCopy: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-list').getByTestId('inventory-item');
    this.sortSelect = page.getByTestId('product-sort-container');
    this.footerCopy = page.getByTestId('footer-copy');
  }

  async goto() {
    await this.page.goto(InventoryPage.path);
  }

  item(name: string) {
    return this.items.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  /** 담기 전에는 "Add to cart", 담은 뒤에는 "Remove"로 바뀌는 버튼 */
  cartButton(name: string) {
    return this.item(name).locator('button');
  }

  async addToCart(name: string) {
    await this.item(name).getByRole('button', { name: 'Add to cart', exact: true }).click();
  }

  async removeFromCart(name: string) {
    await this.item(name).getByRole('button', { name: 'Remove', exact: true }).click();
  }

  async openDetail(name: string) {
    await this.item(name).getByTestId('inventory-item-name').click();
  }

  async readItem(name: string) {
    const item = this.item(name);
    return {
      name: await item.getByTestId('inventory-item-name').innerText(),
      description: await item.getByTestId('inventory-item-desc').innerText(),
      price: await item.getByTestId('inventory-item-price').innerText(),
    };
  }

  async readPrices() {
    return (await this.items.getByTestId('inventory-item-price').allInnerTexts()).map(toCents);
  }

  /** 스크린샷 전에 이미지 로딩(실패 포함)이 끝날 때까지 기다린다. */
  async waitForImages() {
    await this.items.first().waitFor();
    await this.page.waitForFunction(() => Array.from(document.images).every((img) => img.complete));
  }
}
