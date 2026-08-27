import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { users } from '../../js/users.js'
import { LoginPage } from '../pages/LoginPage.js'

/** Runs the automated WCAG A and AA rules provided by axe. */
async function expectNoAccessibilityIssues(page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze()

  expect(results.violations).toEqual([])
}

test.describe('Accessibility', () => {
  test('login page meets WCAG A and AA checks', async ({ page }) => {
    const loginPage = new LoginPage(page)
    await loginPage.open()

    await expectNoAccessibilityIssues(page)
  })

  test('logged-in page meets WCAG A and AA checks', async ({ page }) => {
    const loginPage = new LoginPage(page)
    await loginPage.open()
    await loginPage.login(users[0].email, users[0].password)

    await expectNoAccessibilityIssues(page)
  })

  test('allows a user to log in using only the keyboard', async ({ page }) => {
    const loginPage = new LoginPage(page)
    await loginPage.open()

    await expect(loginPage.emailInput).toBeFocused()
    await loginPage.emailInput.fill(users[0].email)
    await page.keyboard.press('Tab')
    await expect(loginPage.passwordInput).toBeFocused()
    await loginPage.passwordInput.fill(users[0].password)
    await page.keyboard.press('Tab')
    await expect(loginPage.loginButton).toBeFocused()
    await page.keyboard.press('Enter')

    await expect(loginPage.logoutButton).toBeVisible()
  })
})
