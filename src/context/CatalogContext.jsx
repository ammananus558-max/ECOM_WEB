import { useEffect, useMemo, useState } from 'react'
import { products as initialProducts } from '../data/products'
import { CatalogContext } from './contexts'

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState(() => {
    try { return JSON.parse(localStorage.getItem('maison-products')) || initialProducts } catch { return initialProducts }
  })

  useEffect(() => localStorage.setItem('maison-products', JSON.stringify(products)), [products])

  const value = useMemo(() => ({
    products,
    saveProduct: (product) => setProducts((current) => {
      const exists = current.some((item) => item.id === product.id)
      return exists ? current.map((item) => item.id === product.id ? product : item) : [product, ...current]
    }),
    deleteProduct: (id) => setProducts((current) => current.filter((product) => product.id !== id)),
  }), [products])

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

