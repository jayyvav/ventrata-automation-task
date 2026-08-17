import { isMobile } from '../support/util'

context('Ventrata interview - Round 2 - QA Automation task', () => {
  const apiUrl = 'https://checkout-api.ventrata.com/octo'
  const ordersUrl = `${apiUrl}/orders/*`

  beforeEach(() => {
    cy.intercept('GET', `${apiUrl}/ventrata/checkout/config`).as('configLoad')
    cy.intercept('GET', `${apiUrl}/products/*`).as('productsLoad')
    cy.visit('/')
  })

  it('should verify booking flow', () => {
    const dateTimeButton = 'button[data-cy=select-date-and-time-button]'
    const navHeader = '[data-cy=navigation-header]'

    // 1. Navigate to Product Page & Initial Selection:
    cy.wait(['@configLoad', '@productsLoad']).then(() => {
      cy.get('button[data-cy=package-product]').click()
    })

    // 2. Ticket Quantity & Booking Window:
    cy.intercept('POST', `${apiUrl}/orders`).as('orderCreation')

    cy.setTicketAmounts(20)
    cy.btnClick('Continue')
    cy.wait('@orderCreation')

    // 3. Date Selection - Initial Product:
    cy.intercept('PATCH', ordersUrl).as('updateOrder')

    cy.verifyOnlyFirstProductAvailability()
    cy.get(dateTimeButton).first().click()
    cy.get('button[aria-disabled=false] [data-cy=day-number]').first().click()

    cy.contains('Save').click()
    cy.wait('@updateOrder').then(() => {
      cy.verifyRemainingProductsAvailability()
    })

    // 4. Date & Time Selection - Subsequent Product (Two Scenarios):
    cy.selectTimeslotIfAvailable()

    // 5. Reset selection:
    cy.intercept('DELETE', `${apiUrl}/bookings/*`).as('resetLoad')

    cy.btnClick('Reset selection')
    cy.wait(['@resetLoad', '@updateOrder']).then(() => {
      cy.get('[data-cy=selected-counter]').should('contain', '0/4')
    })

    // 6. Revised Date & Time Selection (Full Flow):
    cy.intercept('GET', ordersUrl).as('orderLoad')

    // I. Empire State Building – Observatory Admission
    cy.get(dateTimeButton).first().click()
    cy.get('[data-cy=month-navigation-right]').click()
    cy.get('button[aria-disabled=false] [data-cy=day-number]').last().click()
    cy.wait('@orderLoad').then(() => {
      cy.contains('Save').click()
    })

    // II. Madame Tussauds New York
    cy.wait('@updateOrder').then(() => {
      cy.get(dateTimeButton).first().click()
      cy.get('[data-cy=timeslot]').last().click()
      cy.wait('@orderLoad').then(() => {
        cy.contains('Save').click()
      })
    })

    // III. Statue of Liberty & Ellis Island Ferry Tour
    cy.wait('@updateOrder').then(() => {
      cy.get(dateTimeButton).last().click()
      cy.wait('@orderLoad').then(() => {
        cy.contains('Save').click()
      })
    })

    cy.wait('@updateOrder').then(() => {
      cy.btnClick('Continue')
    })

    // 7. Questions Page & Validation:
    cy.btnClick('Continue')
    cy.verifyValidationError()

    cy.fillInQuestionaire()
    cy.btnClick('Continue')

    cy.wait(['@updateOrder', '@orderLoad']).then(() => {
      cy.get(navHeader).should('contain', isMobile() ? 'Shopping Cart' : 'Checkout')
    })

    // 8. Checkout Page - Price & Promo Code:
    cy.verifyPriceEntries()
    if (isMobile()) cy.btnClick('Continue')
    cy.applyGiftCode('CYPRESSFREE')

    cy.wait('@updateOrder').then(() => {
      cy.get('[data-cy=total-due]').should('contain', '€0.00')
    })

    // 9. Finalizing the Order:
    cy.intercept('POST', `${apiUrl}/orders/**/confirm`).as('checkoutSuccess')

    cy.fillInCheckoutDetails()
    
    cy.get('span').contains('Confirm Order').click()
    cy.wait(['@orderLoad', '@updateOrder', '@checkoutSuccess'], {
      timeout: 90000,
    }).then(() => {
      cy.get('[data-cy=paid-amount]').should('contain', '€0').and('contain', 'Payment success!')
    })
  })
})
