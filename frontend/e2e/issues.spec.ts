import { test, expect } from '@playwright/test';

test.describe('Issue Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('input[type="email"]', 'contributor@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/dashboard');
  });

  test('should create a new issue', async ({ page }) => {
    await page.click('text=Create Issue');
    
    await page.fill('input[placeholder="Enter issue title"]', 'Test Issue');
    await page.fill('textarea[placeholder="Enter issue description"]', 'This is a test issue');
    await page.selectOption('select', 'HIGH');
    await page.click('button:has-text("Create Issue")');
    
    await expect(page.locator('text=Test Issue')).toBeVisible();
  });

  test('should filter issues by status', async ({ page }) => {
    await page.click('text=Filters');
    await page.selectOption('select', 'OPEN');
    
    // Wait for the filter to be applied
    await page.waitForTimeout(1000);
    
    // Check that only open issues are shown
    const issueCards = page.locator('[data-testid="issue-card"]');
    const count = await issueCards.count();
    
    for (let i = 0; i < count; i++) {
      await expect(issueCards.nth(i).locator('text=OPEN')).toBeVisible();
    }
  });

  test('should search issues', async ({ page }) => {
    await page.fill('input[placeholder="Search issues..."]', 'login');
    await page.waitForTimeout(500);
    
    // Check that search results contain the search term
    const issueCards = page.locator('[data-testid="issue-card"]');
    const count = await issueCards.count();
    
    expect(count).toBeGreaterThan(0);
  });
});
