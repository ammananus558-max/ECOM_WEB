import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { IconButton } from '@mui/material'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded'
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined'
import MenuRoundedIcon from '@mui/icons-material/MenuRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import { useCart } from '../hooks/useCart'
import { useCatalog } from '../hooks/useCatalog'
import { useThemeMode } from '../hooks/useThemeMode'
import { matchesProductQuery } from '../utils/search'

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { count, wishlist } = useCart()
  const { products } = useCatalog()
  const { mode, toggleMode } = useThemeMode()
  const navigate = useNavigate()
  const suggestions = query.trim()
    ? products.filter((product) => matchesProductQuery(product, query)).slice(0, 5)
    : []
  const nav = [
    ['Home', '/'],
    ['Shop', '/shop'],
    ['Categories', '/#categories'],
    ['New arrivals', '/shop?sort=newest'],
    ['Best sellers', '/shop?sort=popular'],
    ['About us', '/#about'],
    ['Contact', '/#footer-newsletter'],
  ]

  const search = (event) => {
    event.preventDefault()
    navigate(`/shop?q=${encodeURIComponent(query)}`)
    setSearchOpen(false)
    setMenuOpen(false)
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="Maison home"><span className="brand-mark">m</span>maison<span className="brand-period">.</span></Link>
        <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          {nav.map(([label, path]) => <NavLink end key={label} to={path} onClick={() => setMenuOpen(false)}>{label}</NavLink>)}
          <NavLink className="mobile-auth-link" to="/login" onClick={() => setMenuOpen(false)}>Sign in</NavLink>
          <NavLink className="mobile-auth-link" to="/register" onClick={() => setMenuOpen(false)}>Create an account</NavLink>
        </nav>
        <div className="header-actions">
          {searchOpen && <form className="header-search" onSubmit={search}><input autoFocus aria-label="Search products" placeholder="Search products..." value={query} onChange={(event) => setQuery(event.target.value)} /><button type="submit" aria-label="Submit search"><SearchRoundedIcon fontSize="small" /></button>{query.trim() && <div className="search-suggestions">{suggestions.length ? suggestions.map((product) => <Link key={product.id} to={`/product/${product.slug}`} onClick={() => setSearchOpen(false)}><img src={product.image} alt="" /><span><b>{product.name}</b><small>{product.category}</small></span></Link>) : <span className="no-suggestions">No matching finds. Press enter to search.</span>}<button type="submit" className="all-results">View all results →</button></div>}</form>}
          <IconButton aria-label="Search" onClick={() => setSearchOpen((open) => !open)}><SearchRoundedIcon /></IconButton>
          <IconButton aria-label="Toggle light and dark theme" onClick={toggleMode}>{mode === 'light' ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}</IconButton>
          <Link className="header-icon" to="/wishlist" aria-label={`Wishlist, ${wishlist.length} items`}><FavoriteBorderRoundedIcon /><span className="icon-count">{wishlist.length}</span></Link>
          <Link className="header-icon" to="/cart" aria-label={`Shopping bag, ${count} items`}><ShoppingBagOutlinedIcon /><span className="icon-count">{count}</span></Link>
          <Link className="account-link" to="/login">Sign in</Link>
          <Link className="signup-link" to="/register">Sign up</Link>
          <IconButton className="mobile-menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <CloseRoundedIcon /> : <MenuRoundedIcon />}</IconButton>
        </div>
      </div>
    </header>
  )
}
