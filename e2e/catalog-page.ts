import { expect, type Locator, type Page } from '@playwright/test';

export class CatalogPageObject {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  get searchInput(): Locator {
    return this.page.getByLabel(/search characters/iu);
  }

  get nextButton(): Locator {
    return this.page.getByRole('button', { name: /next/iu });
  }

  get closeLink(): Locator {
    return this.page.getByRole('link', { name: /^close$/iu });
  }

  characterLink(name: string): Locator {
    return this.page.getByRole('link', { name: new RegExp(name, 'iu') });
  }

  detailHeading(name: string): Locator {
    return this.page.getByRole('heading', { name, exact: true });
  }

  async open(path = '/'): Promise<void> {
    await this.page.goto(path);
  }

  async gotoCatalog(): Promise<void> {
    await this.open('/');
    await expect(this.page.getByRole('heading', { name: /character catalog/iu })).toBeVisible();
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
  }

  async nextPage(): Promise<void> {
    await this.nextButton.click();
  }

  async openCharacter(name: string): Promise<void> {
    await this.characterLink(name).click();
  }

  async closeDetail(): Promise<void> {
    await this.closeLink.click();
  }

  async expectCharacterVisible(name: string): Promise<void> {
    await expect(this.characterLink(name)).toBeVisible();
  }

  async expectDetailVisible(name: string): Promise<void> {
    await expect(this.detailHeading(name)).toBeVisible();
  }

  async expectDetailHidden(name: string): Promise<void> {
    await expect(this.detailHeading(name)).toBeHidden();
  }
}
