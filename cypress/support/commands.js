import { getRandomNumber, sanitizePriceInput } from './util'

const dateTimeButton = 'button[data-cy=select-date-and-time-button]'

Cypress.Commands.add('applyGiftCode', (code) => {
  cy.btnClick('Enter promo / gift card code')
  cy.get('[data-cy=code-input]').type(code)
  cy.btnClick('Check')
})

Cypress.Commands.add('btnClick', (action) => {
  cy.get('button').contains(action).click()
})

Cypress.Commands.add('checkMandatoryCheckboxes', () => {
  cy.get('[type=checkbox]')
    .filter('input[aria-required=true]')
    .each(($el) => {
      cy.wrap($el).click()
    })
})

Cypress.Commands.add('clickRandomTimeslot', () => {
  cy.get('[data-cy=timeslot]')
    .its('length')
    .then((lt) => Cypress._.random(0, lt - 1))
    .then((m) => {
      cy.get('[data-cy=timeslot]').eq(m).click()
    })
})

Cypress.Commands.add('fillInCheckoutDetails', () => {
  cy.get('[data-cy=firstName-input]').type('Cypress Test First Name')
  cy.get('[data-cy=lastName-input]').type('Cypress Test Last Name')
  cy.get('[data-cy=state-input]').type('Cypress Test State')

  cy.checkMandatoryCheckboxes()
  cy.selectDropdownOption('Canada')
})

Cypress.Commands.add('fillInQuestionaire', () => {
  cy.get('textarea[data-cy*=textarea]').type('Cypress interview test text')
  cy.selectDropdownOption('one')
  cy.checkMandatoryCheckboxes()
})

Cypress.Commands.add('selectDropdownOption', (text) => {
  cy.get('input[role=combobox]').filter('input[aria-required=true]').click()
  cy.get('[data-cy*=select-option]').contains(text).click()
})

Cypress.Commands.add('selectTimeslotIfAvailable', () => {
  cy.intercept('GET', 'https://checkout-api.ventrata.com/octo/availability/calendar?orderId=*').as(
    'statusLoad',
  )

  cy.get('button[data-cy=select-date-and-time-button]').first().click()
  cy.wait('@statusLoad').then((xhr) => {
    if (xhr.response.body[0].status !== 'CLOSED') {
      cy.clickRandomTimeslot()
      cy.contains('Save').click()
      cy.wait('@updateOrder')
    } else {
      cy.get('[data-cy=close-selection]').click()
    }
  })
})

Cypress.Commands.add('setTicketAmounts', (tickets = 1) => {
  const addTicketButton = 'button[data-cy=increase-button]'

  const max = tickets > 20 ? 20 : tickets
  const adultTicketsCount = getRandomNumber(0, max)
  const childTicketsCount = getRandomNumber(
    adultTicketsCount === 0 ? 1 : 0,
    max - adultTicketsCount,
  )

  Cypress._.times(adultTicketsCount, () => cy.get(addTicketButton).first().click())
  Cypress._.times(childTicketsCount, () => cy.get(addTicketButton).last().click())
})

Cypress.Commands.add('verifyOnlyFirstProductAvailability', () => {
  cy.get(dateTimeButton).first().should('not.be.disabled')
  cy.get(dateTimeButton).eq(1).should('be.disabled')
  cy.get(dateTimeButton).eq(2).should('be.disabled')
  cy.get(dateTimeButton).last().should('be.disabled')
})

Cypress.Commands.add('verifyPriceEntries', () => {
  cy.get('[data-cy=cart-price]')
    .invoke('text')
    .then((cartPrice) => {
      cy.get('[data-cy=total-due-value]')
        .invoke('text')
        .should((totalDueValue) => {
          expect(sanitizePriceInput(cartPrice)).to.equal(sanitizePriceInput(totalDueValue))
        })
    })
})

Cypress.Commands.add('verifyRemainingProductsAvailability', () => {
  cy.get(dateTimeButton).eq(0).should('not.be.disabled')
  cy.get(dateTimeButton).eq(1).should('not.be.disabled')
  cy.get(dateTimeButton).last().should('not.be.disabled')
})

Cypress.Commands.add('verifyValidationError', () => {
  cy.get('span[data-cy*=textarea-error]')
    .should('be.visible')
    .and('contain', 'This field is required.')
})
