export function formatPrice(value) {
  return `Rs. ${new Intl.NumberFormat('en-PK').format(value)}`
}
