const getRandomNumber = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

const isMobile = () => Cypress.config('viewportWidth') < 500

const sanitizePriceInput = (input) => {
  return parseFloat(input.replace(/[^\d.]/g, ''))
}

export { getRandomNumber, isMobile, sanitizePriceInput }
