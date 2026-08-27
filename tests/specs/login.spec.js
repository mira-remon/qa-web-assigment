import { test, expect } from '@playwright/test'
import { users } from '../../js/users.js'
import { LoginPage } from '../pages/LoginPage.js'

const invalidLogins = [
  { name: 'an incorrect password', email: users[0].email, password: 'wrong-password' },
  { name: 'an unknown email', email: 'unknown@example.com', password: users[0].password },
  { name: 'an empty form', email: '', password: '' },
  { name: 'an empty email', email: '', password: users[0].password },
  { name: 'an empty password', email: users[0].email, password: '' },
  { name: 'spaces around the email', email: ` ${users[0].email} `, password: users[0].password },
  { name: 'different email casing', email: users[0].email.toUpperCase(), password: users[0].password },
  { name: 'different password casing', email: users[2].email, password: users[2].password.toUpperCase() }
]

test.describe('Login', () => {
  let loginPage

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page)
    await loginPage.open()
    // Each test starts without a session so tests do not affect one another.
    await page.evaluate(() => localStorage.clear())
    await page.reload()
  })

  test('shows the login form', async () => {
    await expect(loginPage.emailInput).toBeVisible()
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password')
    await expect(loginPage.loginButton).toBeVisible()
  })

  // The same login behaviour is checked for every user in js/users.js.
  for (const user of users) {
    test(`logs in with ${user.email}`, async ({ page }) => {
      await loginPage.login(user.email, user.password)

      await expect(page.getByText('Home', { exact: true })).toBeVisible()
      await expect(loginPage.logoutButton).toBeVisible()
      await expect(loginPage.emailInput).toBeHidden()
      await expect.poll(() => page.evaluate(() => localStorage.getItem('logged')))
        .toBe(user.email)
    })
  }

  for (const attempt of invalidLogins) {
    test(`rejects ${attempt.name}`, async () => {
      await loginPage.login(attempt.email, attempt.password)

      await expect(loginPage.errorMessage).toBeVisible()
      await expect(loginPage.emailInput).toBeVisible()
      await expect(loginPage.logoutButton).toBeHidden()
    })
  }

  test('clears the error when the user edits a field', async () => {
    await loginPage.login('unknown@example.com', 'unknown')
    await expect(loginPage.errorMessage).toBeVisible()

    await loginPage.emailInput.fill(users[0].email)
    await expect(loginPage.errorMessage).toBeHidden()
  })

  test('keeps the user logged in after a page reload', async ({ page }) => {
    await loginPage.login(users[0].email, users[0].password)
    await page.reload()

    await expect(loginPage.logoutButton).toBeVisible()
  })

  test('rejects an unknown saved session', async ({ page }) => {
    await page.evaluate(() => localStorage.setItem('logged', 'unknown@example.com'))
    await page.reload()

    await expect(loginPage.emailInput).toBeVisible()
    await expect.poll(() => page.evaluate(() => localStorage.getItem('logged')))
      .toBeNull()
  })

  test('logs out and clears the saved session', async ({ page }) => {
    await loginPage.login(users[0].email, users[0].password)
    await loginPage.logout()

    await expect(loginPage.emailInput).toBeVisible()
    await expect.poll(() => page.evaluate(() => localStorage.getItem('logged')))
      .toBeNull()
  })

  test('signs out from the user menu', async ({ page }) => {
    await loginPage.login(users[0].email, users[0].password)
    await loginPage.signOutFromUserMenu()

    await expect(loginPage.emailInput).toBeVisible()
    await expect.poll(() => page.evaluate(() => localStorage.getItem('logged')))
      .toBeNull()
  })
})
