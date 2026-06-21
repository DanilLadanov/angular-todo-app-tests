import { test, expect } from '@playwright/test';
import { TodoPage } from './pages/TodoListPage';

test.describe('Негативные сценарии', () => {
    let todoPage: TodoPage;

    test.beforeEach(async ({ page }) => {
        todoPage = new TodoPage(page);
        await todoPage.goto();
    });

    test('TC-6: Попытка создания пустой задачи', async () => {
        const initialCount = await todoPage.getVisibleTodoCount();
        await todoPage.addTodo('');

        // Количество не должно измениться
        await expect(todoPage.todoItems).toHaveCount(initialCount);

        // Проверяем, что появилось сообщение об ошибке (по факту его нет - см. баг BUG-6)
        await expect(todoPage.errorMessage).toBeVisible();
    });

    test('TC-10: Ошибка 500 при редактировании новой задачи', async () => {
        // Создаём новую задачу
        const taskName = 'Task for 500';
        const initialCount = await todoPage.getVisibleTodoCount();
        await todoPage.addTodo(taskName);
        await expect(todoPage.todoItems).toHaveCount(initialCount + 1);

        // Находим задачу по тексту
        const newItem = todoPage.todoItems.filter({ hasText: taskName });
        await expect(newItem).toBeVisible();
        const checkbox = newItem.locator('.task-checkbox');

        // Пытаемся отметить как выполненную
        await checkbox.click();

        // Проверяем, что не отметилось из-за ошибки с сервера (по факту нет - см. баг BUG-5)
        await expect(checkbox).not.toBeChecked();

        // Проверяем, что появилось сообщение об ошибке (по факту его нет - см. баг BUG-6)
        await expect(todoPage.errorMessage).toBeVisible();
    });
});