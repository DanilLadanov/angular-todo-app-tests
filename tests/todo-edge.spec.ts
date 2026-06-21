import { test, expect } from '@playwright/test';
import { TodoPage } from './pages/TodoListPage';

test.describe('Edge-case сценарии', () => {
    let todoPage: TodoPage;

    test.beforeEach(async ({ page }) => {
        todoPage = new TodoPage(page);
        await todoPage.goto();
    });

    test('TC-8: Перезагрузка сбрасывает изменения', async () => {
        const initialTexts = await todoPage.getTodoTexts();

        await todoPage.addTodo('Temporary');
        await todoPage.editTodo(0, 'Edited');
        const count = await todoPage.getVisibleTodoCount();
        if (count > 1) {
            await todoPage.deleteTodo(1);
        }

        await todoPage.page.reload();
        await todoPage.goto();

        const afterReloadTexts = await todoPage.getTodoTexts();
        expect(afterReloadTexts.map(t => t.trim())).toEqual(initialTexts.map(t => t.trim()));
    });

    test('TC-9: Создание двух задач и независимость операций', async () => {
        const initialCount = await todoPage.getVisibleTodoCount();
        await todoPage.addTodo('Task A');
        await todoPage.addTodo('Task B');
        await expect(todoPage.todoItems).toHaveCount(initialCount + 2);

        // Находим индексы задач по тексту
        const allTexts = await todoPage.getTodoTexts();
        const trimmedTexts = allTexts.map(t => t.trim());
        const indexA = trimmedTexts.indexOf('Task A');
        const indexB = trimmedTexts.indexOf('Task B');
        expect(indexA).not.toBe(-1);
        expect(indexB).not.toBe(-1);

        // Отмечаем Task A
        await todoPage.toggleTodo(indexA);
        const statuses = await todoPage.getTodoStatuses();
        expect(statuses[indexA]).toBe(true);
        expect(statuses[indexB]).toBe(false);

        // Редактируем Task A
        await todoPage.editTodo(indexA, 'Updated A');

        // Проверяем, что Task A изменился, а Task B нет (по факту Task A не изменится - см. баг BUG-2)
        const updatedTexts = await todoPage.getTodoTexts();
        expect(updatedTexts[indexA].trim()).toBe('Updated A');
        expect(updatedTexts[indexB].trim()).toBe('Task B');

        // Удаляем Task A, проверяем что Task A удаляется, а Task B нет (по факту удалятся оба - см. баг BUG-4)
        await todoPage.deleteTodo(indexA);
        const afterDeleteTexts = await todoPage.getTodoTexts();
        const trimmedAfterDelete = afterDeleteTexts.map(t => t.trim());
        expect(trimmedAfterDelete).not.toContain('Updated A');
        expect(trimmedAfterDelete).toContain('Task B');
    });
});