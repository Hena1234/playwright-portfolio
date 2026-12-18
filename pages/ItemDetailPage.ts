import type { Locator, Page } from '@playwright/test';

export class ItemDetailPage {
  readonly name: Locator;
  readonly description: Locator;
  readonly price: Locator;
  /** 담기 전에는 "Add to cart", 담은 뒤에는 "Remove"로 바뀌는 버튼 */
  readonly cartButton: Locator;
  readonly backButton: Locator;

  constructor(page: Page) {
    // 목록 화면과 data-test 값이 같아, 상세 화면에만 있는 컨테이너 안에서 찾는다.
    const container = page.locator('.inventory_details_container');
    this.name = container.getByTestId('inventory-item-name');
    this.description = container.getByTestId('inventory-item-desc');
    this.price = container.getByTestId('inventory-item-price');
    this.cartButton = container.getByRole('button');
    this.backButton = page.getByTestId('back-to-products');
  }

  async addToCart() {
    await this.cartButton.filter({ hasText: /^Add to cart$/ }).click();
  }

  async backToProducts() {
    await this.backButton.click();
  }
}
