import { useContext } from 'react'
import { CatalogContext } from '../context/contexts'

export const useCatalog = () => useContext(CatalogContext)
