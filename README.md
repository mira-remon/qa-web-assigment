# QA web assignment

This repository contains my Playwright tests for the Vue login application. The original task is available in [ASSIGNMENT.md](./ASSIGNMENT.md).

## Getting started

You need Node.js 20 or newer.

```bash
npm install
npx playwright install chromium
```

Start the application manually with:

```bash
npm run dev
```

Vite serves the application at `http://localhost:5173`.

## Running the tests

Run the Playwright suite with:

```bash
npm run test:e2e
```

There is no need to start Vite separately. Playwright starts the server, waits for it to be ready, runs the tests, and stops it afterwards.

Other commands:

```bash
npm test                   # Unit tests
npm run test:e2e:headed    # Playwright with a visible browser
npm run test:e2e:ui        # Playwright UI mode
npm run test:e2e:report    # Open the latest HTML report
npm run build              # Production build
```

## What is covered

The functional tests cover:

- The login form and masked password field
- Successful login for every user in `js/users.js`
- Incorrect, missing, unknown, whitespace-padded, and case-changed credentials
- Clearing an error when the user starts correcting the form
- Keeping a valid session after a reload
- Rejecting an unknown value stored as a session
- Logout through both available controls

The accessibility tests use axe to run WCAG Level A and AA checks before and after login. There is also a keyboard-only login test. Automated scans catch many common problems, but they do not replace manual keyboard and screen-reader testing.

## AI assistance

I used ChatGPT as a coding assistant in two places:

- To help diagnose an npm 12 installation error caused by `allow-remote=none` and a lockfile that pointed to ABN AMRO's private Nexus registry
- To help optimize the data-driven invalid-login scenarios in `tests/specs/login.spec.js`
- To add few code documentation and generate the readme

I reviewed and adapted the suggestions to this application and verified the result by running the tests and production build.

## Design decisions

### Why use a page object?

`LoginPage.js` keeps the login locators and common actions in one place. This avoids repeating the same selectors and login steps in every test. If the form changes, there is one main file to update. The project has only one page object because adding more layers would not help this small application.

### Why are invalid logins data-driven?

All invalid attempts follow the same steps and expect the same result. Keeping the email, password, and case name in one array avoids duplicate test bodies. It also makes a new boundary case easy to add without changing the test logic.

### How does Playwright start Vite?

The `webServer` section in `playwright.config.js` runs `npm run dev -- --host 127.0.0.1`. Playwright waits until `http://127.0.0.1:5173` responds before starting the tests and stops the server after the run. The tests can therefore use `page.goto('/')` instead of repeating the full URL.

### Why use roles and exact labels?

Role and label locators describe the controls as a user or assistive technology finds them. They are usually more stable than CSS classes. Exact matching is used for the `User` field because partial matching can also match the `User menu` button.

### How are tests isolated?

Playwright gives each test a fresh browser context. The login suite also clears local storage and reloads the page in `beforeEach`. This ensures a session created by one test cannot change the starting state of another test.

### What does axe check?

Axe automatically checks many WCAG Level A and AA rules, including form labels, accessible names, ARIA usage, document structure, and colour contrast. It cannot prove complete accessibility. Screen-reader behaviour, clear wording, logical user journeys, and some keyboard or visual issues still require manual testing. This is why the suite also contains a keyboard-only login test.

### How do screenshots, retries, and traces work?

Playwright takes a screenshot whenever a test fails and attaches it to the HTML report. Local runs do not retry by default. In CI, a failed test is retried once, and Playwright records a trace for that first retry. The trace contains the test actions, DOM snapshots, network activity, and console output for debugging.

### Why reject a forged local-storage session?

The application stores the logged-in user's email in local storage. Checking only whether that value exists would allow any non-empty value to appear authenticated. The application now confirms that the stored email belongs to a known user; otherwise, it removes the value and shows the login form. This improves the demo's session handling, although a production application would validate sessions on a server.

## Project structure

```text
.github/
└── workflows/
    └── tests.yml                 # CI pipeline
css/
└── style.css                    # Application styling
img/                             # Application images
js/
├── users.js                     # Shared login data
└── users.test.js                # Unit test
src/
├── App.vue                      # Vue application
└── main.js                      # Vue entry point
tests/
├── pages/
│   └── LoginPage.js             # Locators and reusable actions
└── specs/
    ├── accessibility.spec.js    # Axe and keyboard tests
    └── login.spec.js            # Login scenarios
ASSIGNMENT.md                    # Original task
README.md                        # Setup and solution notes
index.html                       # Application entry page
package.json                     # Dependencies and commands
playwright.config.js             # Playwright and Vite server setup
vite.config.js                   # Vite and Vitest setup
```

`LoginPage.js` contains the locators and common actions. The specs contain the scenarios. Both the application and tests import the same `users.js` file, so the credentials have one source of truth.

## Reports

Playwright writes its HTML report to `playwright-report/`. A failed test includes a screenshot, and the first retry includes a trace. Open the report with:

```bash
npm run test:e2e:report
```

## Continuous integration

The workflow in `.github/workflows/tests.yml` runs for pushes and pull requests. It installs the dependencies and Chromium, runs the unit tests, builds the application, and then runs the Playwright suite. The Playwright report is uploaded as an artifact even if a test fails.

## npm installation note

The original `package-lock.json` contained package URLs from ABN AMRO's private Nexus registry. With npm 12, remote package downloads are blocked by default through `allow-remote=none`. Because the configured registry was public npm while the lockfile URLs pointed to Nexus, `npm install` returned `EALLOWREMOTE`. Trying the Nexus URL without access to the ABN network then returned `ENOTFOUND`.

For this standalone assignment, I regenerated the lockfile against `https://registry.npmjs.org/`. The current lockfile no longer contains private Nexus URLs, so a normal `npm install` works without ABN network access.
