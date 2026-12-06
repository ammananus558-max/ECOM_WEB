export async function createPaymentSession({ orderId, currency = 'PKR' }) {
  const endpoint = import.meta.env.VITE_PAYMENT_SESSION_ENDPOINT
  if (!endpoint) throw new Error('Online payments are not enabled. Configure a trusted backend payment-session endpoint first.')
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId, currency }),
  })
  if (!response.ok) throw new Error(`Payment session request failed (${response.status}).`)
  return response.json()
}
