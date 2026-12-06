import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Dialog, DialogContent, IconButton } from '@mui/material'
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded'
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import { useCart } from '../hooks/useCart'
import { formatPrice } from '../utils/currency'

export default function ProductCard({ product, notify }) {
  const { addToCart, wishlist, toggleWishlist } = useCart()
  const [quickView, setQuickView] = useState(false)
  const discount = Math.round((1 - product.price / product.compareAt) * 100)

  const add = () => {
    addToCart(product)
    notify(`${product.name} added to your bag`)
  }

  return (
    <>
      <article className="product-card">
        <div className="product-image-wrap">
          <Link to={`/product/${product.slug}`} className="product-image-link" aria-label={`View ${product.name}`}>
            <img className="product-image" src={product.image} alt={product.name} loading="lazy" />
          </Link>
          <span className="discount-tag">−{discount}%</span>
          <IconButton
            className="wishlist-button"
            aria-label={wishlist.includes(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
            onClick={() => toggleWishlist(product.id)}
          >
            {wishlist.includes(product.id) ? <FavoriteRoundedIcon color="error" /> : <FavoriteBorderRoundedIcon />}
          </IconButton>
          <button type="button" className="quick-view" onClick={() => setQuickView(true)}>
            <VisibilityOutlinedIcon fontSize="small" /> Quick view
          </button>
        </div>
        <div className="product-info">
          <span className="product-category">{product.category}</span>
          <Link className="product-name" to={`/product/${product.slug}`}>{product.name}</Link>
          <div className="product-rating"><span aria-label={`${product.rating} out of 5 stars`}>★★★★★</span><small>{product.rating} ({product.reviews})</small></div>
          <div className="product-bottom">
            <div className="product-prices"><strong>{formatPrice(product.price)}</strong><del>{formatPrice(product.compareAt)}</del></div>
            <IconButton className="add-icon" aria-label={`Add ${product.name} to cart`} onClick={add}><AddRoundedIcon /></IconButton>
          </div>
        </div>
      </article>
      <Dialog open={quickView} onClose={() => setQuickView(false)} maxWidth="md" fullWidth>
        <IconButton className="dialog-close" aria-label="Close quick view" onClick={() => setQuickView(false)}><CloseRoundedIcon /></IconButton>
        <DialogContent className="quick-dialog">
          <img src={product.image} alt={product.name} />
          <div>
            <span className="eyebrow">{product.category}</span>
            <h2>{product.name}</h2>
            <p>{product.description}</p>
            <div className="product-rating"><span>★★★★★</span><small>{product.rating} ({product.reviews} reviews)</small></div>
            <p className="quick-price">{formatPrice(product.price)} <del>{formatPrice(product.compareAt)}</del></p>
            <button type="button" className="button button-primary" onClick={() => { add(); setQuickView(false) }}>Add to bag</button>
            <Link className="text-link" to={`/product/${product.slug}`} onClick={() => setQuickView(false)}>View full details</Link>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
