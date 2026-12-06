import { useEffect, useMemo, useState } from 'react'
import { CartContext } from './contexts'

const readStored = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback
  } catch {
    return fallback
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readStored('maison-cart', []))
  const [wishlist, setWishlist] = useState(() => readStored('maison-wishlist', []))

  useEffect(() => localStorage.setItem('maison-cart', JSON.stringify(items)), [items])
  useEffect(() => localStorage.setItem('maison-wishlist', JSON.stringify(wishlist)), [wishlist])

  const addToCart = (product, quantity = 1) => setItems((current) => {
    const found = current.find((item) => item.product.id === product.id)
    return found
      ? current.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item)
      : [...current, { product, quantity }]
  })
  const changeQuantity = (id, quantity) => setItems((current) => quantity < 1
    ? current.filter((item) => item.product.id !== id)
    : current.map((item) => item.product.id === id ? { ...item, quantity } : item))
  const removeFromCart = (id) => setItems((current) => current.filter((item) => item.product.id !== id))
  const toggleWishlist = (id) => setWishlist((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  const clearCart = () => setItems([])
  const count = items.reduce((total, item) => total + item.quantity, 0)
  const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0)
  const savings = items.reduce((total, item) => total + (item.product.compareAt - item.product.price) * item.quantity, 0)
  const shipping = subtotal === 0 || subtotal >= 15000 ? 0 : 350
  const total = subtotal + shipping
  const value = useMemo(() => ({
    items, wishlist, count, subtotal, savings, shipping, total,
    addToCart, changeQuantity, removeFromCart, toggleWishlist, clearCart,
  }), [items, wishlist, count, subtotal, savings, shipping, total])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

