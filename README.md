# Ventrata interview - Round 2 - QA Automation task

Repository for Ventrata Round 2 Interview, using latest Cypress version (15.20.1, Aug 17 2026).

## Getting started

Make sure you have Node.js (LTS) installed.
Clone the repository and run `npm install` inside.

### Details & recommendations

Start localhost (eg. VSCode Live Server extension) and replace `baseUrl` in `cypress.config.js`.

To run in browser, run `npm run open` or `npm run open:mobile` for a mobile viewport.
To run headless, run `npm run headless:electron` or `npm run headless:mobile`. 

For a faster run, feel free to lower or omit the only setTicketAmounts() parameter in the booking flow test file.