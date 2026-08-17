const { defineConfig } = require('cypress')

module.exports = defineConfig({
  allowCypressEnv: false,
  includeShadowDom: true,

  e2e: {
    setupNodeEvents(on, config) {},
    baseUrl: 'http://127.0.0.1:5500/', //set your localhost url to baseUrl and serve the index.html from the assignment FiddleJS file
    retries: 3,
    defaultCommandTimeout: 20000,
    requestTimeout: 20000,
  },
})
