import { test, expect } from '@playwright/test';

test.describe('AI Messenger E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage before each test
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('shows empty state on first load', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('No conversations yet')).toBeVisible();
    await expect(page.getByText('Start your first chat')).toBeVisible();
    await expect(page.getByText('Messages')).toBeVisible();
  });

  test('creates a new chat when FAB is clicked', async ({ page }) => {
    await page.goto('/');

    // Click the + FAB
    await page.getByLabel('New chat').click();

    // Should navigate to chat view with agent name in header
    await expect(page.getByLabel('Back to chat list')).toBeVisible();
    // Should have at least one message (agent greeting)
    await expect(page.getByPlaceholder('Message...')).toBeVisible();
  });

  test('can send a message and get a reply', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('New chat').click();

    // Type and send a message
    const input = page.getByPlaceholder('Message...');
    await input.fill('Hello agent!');
    await page.getByLabel('Send message').click();

    // User message should appear
    await expect(page.getByText('Hello agent!')).toBeVisible();

    // Wait for agent reply (mock replies come within 1-3 seconds)
    await page.waitForTimeout(4000);

    // Should have more than 2 messages now (greeting + user + reply)
    const messages = page.locator('.animate-fade-in');
    await expect(messages).toHaveCount(3, { timeout: 5000 });
  });

  test('can navigate back to chat list', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('New chat').click();

    // Click back
    await page.getByLabel('Back to chat list').click();

    // Should see the chat list with the new chat
    await expect(page.getByText('Messages')).toBeVisible();
  });

  test('chat persists after reload', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('New chat').click();

    // Send a message
    const input = page.getByPlaceholder('Message...');
    await input.fill('Persistent message');
    await page.getByLabel('Send message').click();

    // Go back
    await page.getByLabel('Back to chat list').click();

    // Reload
    await page.reload();

    // Chat should still appear in the list
    await expect(page.getByText('Persistent message')).toBeVisible({ timeout: 5000 });
  });

  test('can search conversations', async ({ page }) => {
    await page.goto('/');

    // Create a chat
    await page.getByLabel('New chat').click();
    await page.getByLabel('Back to chat list').click();

    // Search for a non-existent term
    const search = page.getByPlaceholder('Search conversations...');
    await search.fill('xyznonexistent');

    await expect(page.getByText('Rex has a theory')).toBeVisible();
  });

  test('settings page opens and shows API config', async ({ page }) => {
    await page.goto('/');

    // Click settings gear
    await page.getByLabel('Settings').click();

    // Should see settings page
    await expect(page.getByText('AI Configuration')).toBeVisible();
    await expect(page.getByText('API Key', { exact: true })).toBeVisible();
    await expect(page.getByText('Model')).toBeVisible();
    await expect(page.getByText('Temperature')).toBeVisible();
    await expect(page.getByText('Appearance')).toBeVisible();
  });

  test('theme toggle works', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Settings').click();

    // Click dark mode
    await page.getByText('🌙 Dark').click();

    // HTML should have dark class
    const hasDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    expect(hasDark).toBe(true);

    // Click light mode
    await page.getByText('☀️ Light').click();
    const hasDarkAfter = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    expect(hasDarkAfter).toBe(false);
  });

  test('can react to a message with double click', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('New chat').click();

    // Double-click the agent's greeting message to open reaction picker
    const firstMessage = page.locator('.animate-fade-in').first().locator('.rounded-2xl');
    await firstMessage.dblclick();

    // Reaction picker should appear
    await expect(page.getByText('❤️')).toBeVisible();
    await expect(page.getByText('👍')).toBeVisible();

    // Click a reaction
    await page.getByText('❤️').click();

    // Reaction badge should appear on the message
    await expect(page.locator('button', { hasText: '❤️' })).toBeVisible();
  });

  test('agent profile sheet opens when clicking header', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('New chat').click();

    // Click on agent name/avatar area in header
    const agentName = page.locator('header button').first();
    // The clickable area is the second element (back button is first)
    const profileClick = page.locator('header button').nth(1);
    await profileClick.click();

    // Profile sheet should show OCEAN personality bars
    await expect(page.getByText('Personality')).toBeVisible({ timeout: 3000 });
  });

  test('multiple chats can be created', async ({ page }) => {
    await page.goto('/');

    // Create first chat
    await page.getByLabel('New chat').click();
    await page.getByLabel('Back to chat list').click();

    // Create second chat
    await page.getByLabel('New chat').click();
    await page.getByLabel('Back to chat list').click();

    // Should have 2 chat rows
    // Each chat row has a button element
    const chatButtons = page.locator('button').filter({ has: page.locator('img') });
    await expect(chatButtons).toHaveCount(2, { timeout: 3000 });
  });
});
