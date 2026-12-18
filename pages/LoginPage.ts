import type { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly errorCloseButton: Locator;
  readonly usernameErrorIcon: Locator;
  readonly passwordErrorIcon: Locator;

  constructor(private readonly page: Page) {
    this.usernameInput = page.getByTestId('username');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.errorMessage = page.getByTestId('error');
    this.errorCloseButton = page.getByTestId('error-button');
    this.usernameErrorIcon = this.errorIconOf(this.usernameInput);
    this.passwordErrorIcon = this.errorIconOf(this.passwordInput);
  }

  async goto() {
    await this.page.goto('/');
  }

  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async dismissError() {
    await this.errorCloseButton.click();
  }

  /** 에러 아이콘에는 data-test 속성이 없어, 같은 입력 그룹 안에서 클래스로 찾는다. */
  private errorIconOf(input: Locator) {
    return this.page.locator('.form_group').filter({ has: input }).locator('.error_icon');
  }
}
