const { test, expect } = require('@playwright/test');

test.describe('Habit Tracker Application', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the app
    await page.goto('/');

    // Clear any existing habits by deleting them
    const deleteButtons = page.locator('.delete-btn');
    const count = await deleteButtons.count();
    for (let i = 0; i < count; i++) {
      if (await deleteButtons.first().isVisible()) {
        await deleteButtons.first().click();
        await page.waitForTimeout(100);
      }
    }
  });

  test('should load the habit tracker page', async ({ page }) => {
    await expect(page.locator('header h1')).toContainText('Habit Tracker');
    await expect(page.locator('.subtitle')).toContainText('Build better habits');
  });

  test('should show empty state when no habits exist', async ({ page }) => {
    await expect(page.locator('.empty-state')).toBeVisible();
    await expect(page.locator('.empty-state')).toContainText('No habits yet');
  });

  test('should add a new habit', async ({ page }) => {
    // Fill in habit name
    await page.fill('#habitName', 'Exercise');

    // Select color
    await page.selectOption('#habitColor', '#10B981');

    // Submit form
    await page.click('button[type="submit"]');

    // Verify habit appears
    await expect(page.locator('.habit-card')).toHaveCount(1);
    await expect(page.locator('.habit-name')).toContainText('Exercise');

    // Verify streak is 0
    await expect(page.locator('.streak-count')).toContainText('0');
  });

  test('should not add habit with empty name', async ({ page }) => {
    // Try to submit without entering a name
    await page.click('button[type="submit"]');

    // Verify no habit was added
    await expect(page.locator('.empty-state')).toBeVisible();
    await expect(page.locator('.habit-card')).toHaveCount(0);
  });

  test('should mark habit as completed', async ({ page }) => {
    // Add a habit first
    await page.fill('#habitName', 'Read Books');
    await page.click('button[type="submit"]');
    await page.waitForSelector('.habit-card');

    // Click checkbox to complete
    await page.click('.habit-checkbox');

    // Verify it shows as completed
    await expect(page.locator('.habit-checkbox.completed')).toBeVisible();
    await expect(page.locator('.habit-checkbox')).toContainText('✓');

    // Verify streak increased to 1
    await expect(page.locator('.streak-count')).toContainText('1');
  });

  test('should unmark habit as completed', async ({ page }) => {
    // Add and complete a habit
    await page.fill('#habitName', 'Meditate');
    await page.click('button[type="submit"]');
    await page.waitForSelector('.habit-card');
    await page.click('.habit-checkbox');
    await page.waitForSelector('.habit-checkbox.completed');

    // Click checkbox again to unmark
    await page.click('.habit-checkbox');

    // Verify it's no longer completed
    await expect(page.locator('.habit-checkbox')).not.toHaveClass(/completed/);

    // Verify streak went back to 0
    await expect(page.locator('.streak-count')).toContainText('0');
  });

  test('should delete a habit', async ({ page }) => {
    // Add a habit
    await page.fill('#habitName', 'Drink Water');
    await page.click('button[type="submit"]');
    await page.waitForSelector('.habit-card');

    // Click delete button
    await page.click('.delete-btn');

    // Verify habit is gone
    await expect(page.locator('.habit-card')).toHaveCount(0);
    await expect(page.locator('.empty-state')).toBeVisible();
  });

  test('should add multiple habits', async ({ page }) => {
    // Add first habit
    await page.fill('#habitName', 'Exercise');
    await page.selectOption('#habitColor', '#10B981');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(100);

    // Add second habit
    await page.fill('#habitName', 'Read');
    await page.selectOption('#habitColor', '#F59E0B');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(100);

    // Add third habit
    await page.fill('#habitName', 'Meditate');
    await page.selectOption('#habitColor', '#EF4444');
    await page.click('button[type="submit"]');
    await page.waitForSelector('.habit-card:nth-child(3)');

    // Verify all habits are shown
    await expect(page.locator('.habit-card')).toHaveCount(3);
  });

  test('should display streak counter with correct color', async ({ page }) => {
    // Add habit with specific color
    await page.fill('#habitName', 'Test Habit');
    await page.selectOption('#habitColor', '#EF4444'); // Red
    await page.click('button[type="submit"]');
    await page.waitForSelector('.habit-card');

    // Complete the habit
    await page.click('.habit-checkbox');

    // Verify streak counter has the habit's color
    const streakCount = page.locator('.streak-count');
    await expect(streakCount).toHaveCSS('background-color', 'rgb(239, 68, 68)');
    await expect(streakCount).toContainText('1');
  });

  test('should have proper form focus management', async ({ page }) => {
    // Add a habit
    await page.fill('#habitName', 'First Habit');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(100);

    // Verify input is cleared and focused for next habit
    const input = page.locator('#habitName');
    await expect(input).toHaveValue('');
    await expect(input).toBeFocused();
  });

  test('should handle long habit names', async ({ page }) => {
    // Add habit with a long name
    const longName = 'Practice playing the piano for at least 30 minutes every single day';
    await page.fill('#habitName', longName);
    await page.click('button[type="submit"]');

    // Verify it's truncated or handled properly
    await expect(page.locator('.habit-card')).toBeVisible();
    const displayedName = await page.locator('.habit-name').textContent();
    expect(displayedName.length).toBeGreaterThan(0);
  });

  test('should maintain UI responsiveness after multiple actions', async ({ page }) => {
    // Add multiple habits quickly
    const habitsToAdd = ['Habit 1', 'Habit 2', 'Habit 3', 'Habit 4', 'Habit 5'];

    for (const habit of habitsToAdd) {
      await page.fill('#habitName', habit);
      await page.click('button[type="submit"]');
      await page.waitForTimeout(50);
    }

    // Complete some habits
    const checkboxes = page.locator('.habit-checkbox');
    await checkboxes.nth(0).click();
    await checkboxes.nth(2).click();
    await checkboxes.nth(4).click();

    // Verify UI updates correctly
    await expect(page.locator('.habit-checkbox.completed')).toHaveCount(3);
    await expect(page.locator('.habit-card')).toHaveCount(5);
  });

  test('should display streak icon and label', async ({ page }) => {
    await page.fill('#habitName', 'Test Habit');
    await page.click('button[type="submit"]');
    await page.waitForSelector('.habit-card');

    // Verify streak icon and label are present
    await expect(page.locator('.streak-icon')).toContainText('🔥');
    await expect(page.locator('.habit-streak')).toContainText('day streak');
  });
});
