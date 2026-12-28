import { test, expect } from '@playwright/test';

test('renders sign-in screen and toggles to register', async ({ page }) => {
  await page.goto('http://localhost:5173');
  await expect(page.getByText('Sign in to DingDong Web')).toBeVisible();
  await page.getByText('Need an account? Register').click();
  await expect(page.getByText('Create DingDong Account')).toBeVisible();
});
