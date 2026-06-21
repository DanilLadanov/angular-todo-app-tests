import { Page, Locator } from '@playwright/test';

export class TodoPage {
    readonly page: Page;
    readonly inputField: Locator;
    readonly addButton: Locator;
    readonly todoItems: Locator;
    readonly filterAll: Locator;
    readonly filterActive: Locator;
    readonly filterCompleted: Locator;
    readonly errorMessage: Locator;

    constructor(page: Page) {
        this.page = page;
        this.inputField = page.locator('input.task-input');
        this.addButton = page.locator('button:has-text("Add")');
        this.todoItems = page.locator('.task-item');
        this.filterAll = page.locator('button:has-text("All")');
        this.filterActive = page.locator('button:has-text("Active")');
        this.filterCompleted = page.locator('button:has-text("Completed")');
        // локатор ошибки выдуманный, сообщения об ошибке сейчас нет - см. баги BUG-5, BUG-6
        this.errorMessage = page.locator('.error-message');
    }

    async goto() {
        await this.page.goto('/');
        await this.page.waitForSelector('.task-item', { state: 'visible', timeout: 10000 });
    }

    async addTodo(text: string) {
        await this.inputField.fill(text);
        await this.addButton.click();
    }

    async toggleTodo(index: number) {
        const checkbox = this.todoItems.nth(index).locator('.task-checkbox');
        await checkbox.click();
    }

    async editTodo(index: number, newText: string) {
        const item = this.todoItems.nth(index);
        await item.locator('.edit-button').click();
        const input = item.locator('input.edit-input');
        await input.fill(newText);
        await item.locator('button:has-text("Save")').click();
    }

    async deleteTodo(index: number) {
        const item = this.todoItems.nth(index);
        await item.locator('.delete-button').click();
    }

    async getTodoTexts(): Promise<string[]> {
        return await this.todoItems.locator('.task-title').allTextContents();
    }

    async getTodoStatuses(): Promise<boolean[]> {
        const checkboxes = await this.todoItems.locator('.task-checkbox').all();
        return await Promise.all(checkboxes.map(cb => cb.isChecked()));
    }

    async filterBy(status: 'All' | 'Active' | 'Completed') {
        if (status === 'All') await this.filterAll.click();
        else if (status === 'Active') await this.filterActive.click();
        else if (status === 'Completed') await this.filterCompleted.click();
    }

    async getVisibleTodoCount(): Promise<number> {
        return await this.todoItems.count();
    }

    async isErrorMessageVisible(): Promise<boolean> {
        return await this.errorMessage.isVisible().catch(() => false);
    }

    async getErrorMessageText(): Promise<string | null> {
        if (await this.isErrorMessageVisible()) {
            return await this.errorMessage.textContent();
        }
        return null;
    }
}