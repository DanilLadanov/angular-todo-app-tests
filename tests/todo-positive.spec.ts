import { test, expect } from '@playwright/test';
import { TodoPage } from './pages/TodoListPage';
import { TODOS } from './fixtures/testData';

test.describe('Позитивные сценарии', () => {
    let todoPage: TodoPage;

    test.beforeEach(async ({ page }) => {
        todoPage = new TodoPage(page);
        await todoPage.goto();
    });

    test('TC-1: Создание новой задачи', async () => {
        const initialCount = await todoPage.getVisibleTodoCount();
        const taskName = TODOS.newTask;
        await todoPage.addTodo(taskName);

        // Ждём, пока количество задач увеличится на 1
        await expect(todoPage.todoItems).toHaveCount(initialCount + 1);

        // Проверяем, что задача с нужным текстом присутствует
        const taskLocator = todoPage.todoItems.filter({ hasText: taskName });
        await expect(taskLocator).toBeVisible();

        // Проверяем, что задача не выполнена
        const checkbox = taskLocator.locator('.task-checkbox');
        await expect(checkbox).not.toBeChecked();
    });

    test('TC-2: Отметка задачи как выполненной', async () => {
        const firstItem = todoPage.todoItems.first();
        const checkbox = firstItem.locator('.task-checkbox');
        await expect(checkbox).toBeVisible();

        // Убедимся, что задача не выполнена
        await expect(checkbox).not.toBeChecked();

        await checkbox.click();
        await expect(checkbox).toBeChecked();
        await checkbox.click();
        await expect(checkbox).not.toBeChecked();
    });

    test('TC-3: Редактирование текста задачи', async () => {
        const firstItem = todoPage.todoItems.first();
        await expect(firstItem).toBeVisible();

        const newText = TODOS.editTask;
        await todoPage.editTodo(0, newText);

        // Ждём, что текст изменился
        const title = firstItem.locator('.task-title');
        await expect(title).toHaveText(newText);
    });

    test('TC-4: Удаление задачи', async () => {
        const initialCount = await todoPage.getVisibleTodoCount();
        expect(initialCount).toBeGreaterThan(0);

        await todoPage.deleteTodo(0);

        // Ждём, пока количество задач уменьшится
        await expect(todoPage.todoItems).toHaveCount(initialCount - 1);
    });

    test('TC-5: Фильтрация задач по статусу', async () => {

        await todoPage.filterBy('Active');
        const activeItems = todoPage.todoItems;
        // Проверяем, что все видимые чекбоксы не отмечены
        const checkboxes = await activeItems.locator('.task-checkbox').all();
        for (const cb of checkboxes) {
            await expect(cb).not.toBeChecked();
        }

        await todoPage.filterBy('Completed');
        const completedItems = todoPage.todoItems;
        const completedCheckboxes = await completedItems.locator('.task-checkbox').all();
        for (const cb of completedCheckboxes) {
            await expect(cb).toBeChecked();
        }

        await todoPage.filterBy('All');
        const allCount = await todoPage.getVisibleTodoCount();
        expect(allCount).toBeGreaterThan(0);
    });

    test('TC-7: Создание задачи с очень длинным текстом', async () => {
        const longText = TODOS.longText;
        const initialCount = await todoPage.getVisibleTodoCount();
        await todoPage.addTodo(longText);

        await expect(todoPage.todoItems).toHaveCount(initialCount + 1);
        const taskLocator = todoPage.todoItems.filter({ hasText: longText });
        await expect(taskLocator).toBeVisible();

        const title = taskLocator.locator('.task-title');
        const text = await title.textContent();
        expect(text).toContain(longText);
    });
});