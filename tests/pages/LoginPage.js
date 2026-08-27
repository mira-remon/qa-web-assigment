export class LoginPage {
  /**
   * Keeps the login-page locators and common user actions in one place.
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page
    this.emailInput = page.getByLabel('User', { exact: true })
    this.passwordInput = page.getByLabel('Password', { exact: true })
    this.loginButton = page.getByRole('button', { name: 'LOGIN' })
    this.logoutButton = page.getByRole('button', { name: 'Logout' })
    this.userMenuButton = page.getByRole('button', { name: 'User menu', exact: true })
    this.signOutButton = page.getByRole('button', { name: 'Sign Out' })
    this.errorMessage = page.getByText('Invalid email or password. Please try again.')
  }

  /** Opens the login page. */
  async open() {
    await this.page.goto('/')
  }

  /** Submits the login form with the supplied credentials. */
  async login(email, password) {
    await this.emailInput.fill(email)
    await this.passwordInput.fill(password)
    await this.loginButton.click()
  }

  /** Logs out through the main navigation button. */
  async logout() {
    await this.logoutButton.click()
  }

  /** Opens the user menu and signs out. */
  async signOutFromUserMenu() {
    await this.userMenuButton.click()
    await this.signOutButton.click()
  }
}
