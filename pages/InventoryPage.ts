import type { Locator, Page } from '@playwright/test';
import { toCents } from './price';

export class InventoryPage {
  static readonly path = '/inventory.html';

  readonly title: Locator;
  readonly items: Locator;
  readonly sortSelect: Locator;
  readonly sortOptions: Locator;
  readonly selectedSort: Locator;
  readonly footerCopy: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-list').getByTestId('inventory-item');
    this.sortSelect = page.getByTestId('product-sort-container');
    this.sortOptions = this.sortSelect.locator('option');
    // 실제 select는 화면에 보이지 않고, 선택된 값은 이 라벨에 표시된다.
    this.selectedSort = page.getByTestId('active-option');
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

  async openDetailByImage(name: string) {
    // 상품명 링크도 같은 aria-label("View details for ...")을 가져서, 이미지(alt)로 찾는다.
    await this.item(name).getByAltText(name, { exact: true }).click();
  }

  async readItem(name: string) {
    const item = this.item(name);
    return {
      name: await item.getByTestId('inventory-item-name').innerText(),
      description: await item.getByTestId('inventory-item-desc').innerText(),
      price: await item.getByTestId('inventory-item-price').innerText(),
    };
  }

  async sortBy(label: string) {
    await this.sortSelect.selectOption({ label });
  }

  async readNames() {
    return this.items.getByTestId('inventory-item-name').allInnerTexts();
  }

  /** 상품명별 이미지 주소(src) */
  async readImageSources() {
    const sources: Record<string, string | null> = {};
    for (const item of await this.items.all()) {
      const name = await item.getByTestId('inventory-item-name').innerText();
      sources[name] = await item.locator('img').getAttribute('src');
    }
    return sources;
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
