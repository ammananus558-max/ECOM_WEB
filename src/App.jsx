import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Alert, Dialog, DialogContent, IconButton, Snackbar } from '@mui/material'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded'
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded'
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined'
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded'
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import { useForm, useWatch } from 'react-hook-form'
import ProductCard from './components/ProductCard'
import SiteHeader from './components/SiteHeader'
import SiteFooter from './components/SiteFooter'
import { categories, promotionalBanners, reviews } from './data/products'
import { useAuth } from './hooks/useAuth'
import { useCart } from './hooks/useCart'
import { useCatalog } from './hooks/useCatalog'
import { useThemeMode } from './hooks/useThemeMode'
import { isFirebaseConfigured } from './services/firebase'
import { formatPrice } from './utils/currency'
import { matchesProductQuery } from './utils/search'

function useNotice() {
  const [notice, setNotice] = useState('')
  const notify = (message, severity = 'success') => setNotice({ message, severity })
  const toast = <Snackbar open={Boolean(notice)} autoHideDuration={2800} onClose={() => setNotice('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity={notice?.severity || 'success'} variant="filled" onClose={() => setNotice('')}>{notice?.message}</Alert></Snackbar>
  return { notify, toast }
}

function PageIntro({ eyebrow, title, copy, children }) {
  return <section className="page-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{copy && <p>{copy}</p>}{children}</section>
}

function makeOrderId() {
  return `MS-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
}

function ProductGrid({ products, notify }) {
  if (!products.length) return <div className="empty-products"><span>Nothing here just yet.</span><p>Try clearing a filter or exploring another category.</p></div>
  return <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} notify={notify} />)}</div>
}

function HomePage({ notify }) {
  const { products } = useCatalog()
  const featured = products.slice(0, 8)
  const bestsellers = products.filter((product) => product.popular).slice(8, 12)
  const newArrivals = products.filter((product) => product.isNew).slice(0, 4)
  const trending = [...products].sort((a, b) => b.rating - a.rating).slice(0, 4)

  return (
    <>
      <main>
        <section className="hero-shell">
          <div className="hero-copy">
            <span className="hero-kicker"><span className="hero-kicker-dot" /> THE MAISON EDIT · UP TO 25% OFF</span>
            <h1>Good things,<br /><em>thoughtfully</em> found.</h1>
            <p>A considered collection for the everyday. Discover pieces made to bring a little more joy to the way you live.</p>
            <div className="hero-actions"><Link className="button button-primary" to="/shop">Explore the collection <ArrowForwardRoundedIcon /></Link><Link className="button button-quiet" to="/shop?sort=newest">Discover what's new <ArrowOutwardRoundedIcon /></Link></div>
            <div className="hero-proof"><div className="avatar-stack"><span>AK</span><span>HR</span><span>SM</span></div><div><strong>Loved by 2,400+ customers</strong><small>★★★★★ <b>4.9</b> average rating</small></div></div>
          </div>
          <div className="hero-art">
            <img src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=88" alt="A calm, thoughtfully curated modern living space" fetchPriority="high" />
            <div className="hero-float-card"><span className="float-icon">✳</span><div><small>A little something lovely</small><strong>Made for everyday.</strong></div><span className="float-arrow">↗</span></div>
            <div className="hero-roundel"><span>MAISON<br />MADE</span><b>✳</b></div>
          </div>
          <div className="hero-index">01 <span /> 04</div>
        </section>

        <section className="trust-strip" aria-label="Our promises">
          <div><LocalShippingOutlinedIcon /><span><b>Thoughtful delivery</b><small>Free over Rs. 15,000</small></span></div>
          <div><ReplayRoundedIcon /><span><b>Easy 14-day returns</b><small>Hassle-free, always</small></span></div>
          <div><ShieldOutlinedIcon /><span><b>Quality, considered</b><small>Pieces made to last</small></span></div>
          <div><FavoriteBorderRoundedIcon /><span><b>A little more personal</b><small>Care in every detail</small></span></div>
        </section>

        <section className="section-block categories-section" id="categories">
          <div className="section-heading"><div><span className="eyebrow">A good place to start</span><h2>Find your kind of lovely</h2></div><Link className="text-link" to="/shop">All categories <ArrowForwardRoundedIcon /></Link></div>
          <div className="category-grid">{categories.map((category) => <Link className="category-tile" key={category.name} to={`/shop?category=${encodeURIComponent(category.name)}`}><img src={category.image.replace('w=800', 'w=560')} alt="" loading="lazy" /><span className="category-wash" /><span className="category-name">{category.name}<ArrowForwardRoundedIcon /></span></Link>)}</div>
        </section>

        <section className="section-block product-section">
          <div className="section-heading"><div><span className="eyebrow">Picked with care</span><h2>Little things, lovely finds</h2><p>Some of the pieces our community can't stop talking about.</p></div><Link className="text-link" to="/shop">Shop everything <ArrowForwardRoundedIcon /></Link></div>
          <ProductGrid products={featured} notify={notify} />
        </section>

        <section className="section-block offer-section">
          <div className="section-heading"><div><span className="eyebrow">Good things, just for you</span><h2>A little inspiration</h2></div></div>
          <div className="offer-grid">{promotionalBanners.map((banner, index) => <Link className={`offer-tile offer-tile-${index + 1}`} key={banner.title} to={`/shop?category=${encodeURIComponent(banner.category)}`}><img src={banner.image} alt="" loading="lazy" /><span className="offer-shade" /><span className="offer-copy"><small>{banner.label}</small><b>{banner.title}</b><span>Find your favorite <ArrowForwardRoundedIcon /></span></span></Link>)}</div>
        </section>

        <section className="promo-band">
          <div className="promo-content"><span className="eyebrow">A softer kind of gifting</span><h2>A lovely little something<br />for someone lovely.</h2><p>Thoughtful gifts, beautifully wrapped and delivered with care. Find a new favorite for someone special.</p><Link className="button button-light" to="/shop?category=Accessories">Explore gift ideas <ArrowForwardRoundedIcon /></Link></div>
          <div className="promo-image"><img src="https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1100&q=85" alt="Thoughtfully wrapped gifts ready for someone special" loading="lazy" /></div>
          <span className="promo-stamp">A LITTLE<br />JOY INSIDE</span>
        </section>

        <section className="section-block bestseller-section">
          <div className="section-heading"><div><span className="eyebrow">The community favorites</span><h2>Most-loved lately</h2></div><Link className="text-link" to="/shop?sort=popular">See best sellers <ArrowForwardRoundedIcon /></Link></div>
          <ProductGrid products={bestsellers} notify={notify} />
        </section>

        <section className="section-block new-arrivals-section">
          <div className="section-heading"><div><span className="eyebrow">Just found their way here</span><h2>Freshly arrived</h2></div><Link className="text-link" to="/shop?sort=newest">See what's new <ArrowForwardRoundedIcon /></Link></div>
          <ProductGrid products={newArrivals} notify={notify} />
        </section>

        <section className="section-block trending-section">
          <div className="section-heading"><div><span className="eyebrow">A few things on our mind</span><h2>Trending now</h2></div><Link className="text-link" to="/shop?sort=popular">Explore the edit <ArrowForwardRoundedIcon /></Link></div>
          <ProductGrid products={trending} notify={notify} />
        </section>

        <section className="review-section" id="about">
          <div className="review-intro"><span className="eyebrow">Kind words, kindly shared</span><h2>Good things are<br />better together.</h2><div className="review-score">★★★★★ <span>4.9 / 5 from our lovely community</span></div></div>
          <div className="review-grid">{reviews.map((review) => <article className="review-card" key={review.name}><span className="review-stars">{'★'.repeat(review.stars)}</span><p>“{review.copy}”</p><div className="review-author"><span className="review-initial">{review.name.slice(0, 1)}</span><span><b>{review.name}</b><small>{review.city} · Verified customer</small></span><span className="verified-mark">✓</span></div></article>)}</div>
        </section>
      </main>
    </>
  )
}

function ShopPage({ notify }) {
  const { products } = useCatalog()
  const [params, setParams] = useSearchParams()
  const [rating, setRating] = useState('')
  const selectedCategory = params.get('category') || ''
  const query = params.get('q') || ''
  const sort = params.get('sort') || ''
  const [maximum, setMaximum] = useState(300000)
  const visible = useMemo(() => {
    let result = products.filter((product) => {
      return matchesProductQuery(product, query) && (!selectedCategory || product.category === selectedCategory) && product.price <= maximum && (!rating || product.rating >= Number(rating))
    })
    if (sort === 'price-low') result = [...result].sort((a, b) => a.price - b.price)
    if (sort === 'price-high') result = [...result].sort((a, b) => b.price - a.price)
    if (sort === 'newest') result = [...result].sort((a, b) => Number(b.isNew) - Number(a.isNew))
    if (sort === 'popular') result = [...result].sort((a, b) => Number(b.popular) - Number(a.popular))
    return result
  }, [products, query, selectedCategory, maximum, rating, sort])
  const changeParam = (key, value) => {
    const updated = new URLSearchParams(params)
    if (value) updated.set(key, value)
    else updated.delete(key)
    setParams(updated)
  }
  const clear = () => { setParams({}); setRating(''); setMaximum(300000) }

  return <main className="content-page shop-page">
    <PageIntro eyebrow="The full collection" title="Find your new favorite." copy="Considered pieces for everyday living. Find something lovely, made to last." />
    <div className="shop-layout">
      <aside className="filter-sidebar">
        <div className="filter-title"><h2>Make it yours</h2><button type="button" className="filter-clear" onClick={clear}>Clear all</button></div>
        <div className="filter-group"><h3>Categories</h3><button className={!selectedCategory ? 'filter-choice active' : 'filter-choice'} onClick={() => changeParam('category', '')}>All pieces <span>{products.length}</span></button>{categories.map((category) => <button key={category.name} className={selectedCategory === category.name ? 'filter-choice active' : 'filter-choice'} onClick={() => changeParam('category', category.name)}>{category.name}<span>{products.filter((product) => product.category === category.name).length}</span></button>)}</div>
        <div className="filter-group"><h3>Price range</h3><input className="price-slider" type="range" min="3000" max="300000" step="1000" value={maximum} onChange={(event) => setMaximum(Number(event.target.value))} aria-label="Maximum price" /><div className="price-range-label"><span>Rs. 3,000</span><span>Rs. {new Intl.NumberFormat('en-PK').format(maximum)}</span></div></div>
        <div className="filter-group"><h3>Customer rating</h3>{['4.5', '4.0', '3.5'].map((value) => <label className="rating-filter" key={value}><input type="radio" name="rating" checked={rating === value} onChange={() => setRating(value)} /><span>★ {value} & up</span></label>)}</div>
        <div className="sidebar-note">Good things take time.<br /><b>We deliver with care, all across Pakistan.</b></div>
      </aside>
      <div className="shop-results">
        <div className="shop-toolbar"><p><b>{visible.length}</b> lovely {visible.length === 1 ? 'find' : 'finds'}{selectedCategory ? ` in ${selectedCategory}` : ''}{query ? ` for “${query}”` : ''}</p><label>Sort by <select value={sort} onChange={(event) => changeParam('sort', event.target.value)}><option value="">Recommended</option><option value="popular">Most loved</option><option value="newest">Just arrived</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div>
        <ProductGrid products={visible} notify={notify} />
      </div>
    </div>
  </main>
}

function ProductPage({ notify }) {
  const { slug } = useParams()
  const { products } = useCatalog()
  const { addToCart, wishlist, toggleWishlist } = useCart()
  const navigate = useNavigate()
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(null)
  const product = products.find((item) => item.slug === slug || item.id === slug)
  if (!product) return <NotFoundPage />
  const related = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4)
  const gallery = [product.image, ...related.map((item) => item.image)]
  const activeImage = selectedImage?.slug === slug ? selectedImage.src : product.image
  const add = () => { addToCart(product, quantity); notify(`${product.name} added to your bag`) }

  return <main className="content-page detail-page">
    <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><span>{product.name}</span></div>
    <section className="product-detail">
      <div><div className="detail-image"><span className="discount-tag">−{Math.round((1 - product.price / product.compareAt) * 100)}%</span><img src={activeImage} alt={product.name} /></div><div className="detail-thumbnails">{gallery.map((image, index) => <button className={activeImage === image ? 'selected' : ''} key={`${image}-${index}`} onClick={() => setSelectedImage({ slug, src: image })} aria-label={`View product image ${index + 1}`}><img src={image} alt="" /></button>)}</div></div>
      <div className="detail-info"><span className="eyebrow">{product.category} · MAISON EDIT</span><h1>{product.name}</h1><div className="product-rating"><span>★★★★★</span><small>{product.rating} · {product.reviews} thoughtful reviews</small></div><p className="detail-description">{product.description} Designed with care and chosen to bring lasting joy to your everyday.</p><div className="detail-price">{formatPrice(product.price)} <del>{formatPrice(product.compareAt)}</del><span>Save {Math.round((1 - product.price / product.compareAt) * 100)}%</span></div><p className="availability"><i /> In stock · Ships in 1–3 business days</p><div className="purchase-row"><div className="quantity-picker"><button aria-label="Decrease quantity" onClick={() => setQuantity((number) => Math.max(1, number - 1))}>−</button><span>{quantity}</span><button aria-label="Increase quantity" onClick={() => setQuantity((number) => number + 1)}>+</button></div><button className="button button-primary add-to-bag" onClick={add}>Add to bag — {formatPrice(product.price * quantity)}</button></div><button className={`detail-wishlist ${wishlist.includes(product.id) ? 'wishlisted' : ''}`} onClick={() => toggleWishlist(product.id)}><FavoriteBorderRoundedIcon /> {wishlist.includes(product.id) ? 'Saved to your wishlist' : 'Add to wishlist'}</button><div className="detail-promises"><span><LocalShippingOutlinedIcon /> Free delivery over Rs. 15,000</span><span><ReplayRoundedIcon /> Easy 14-day returns</span></div><button className="text-link buy-now" onClick={() => { add(); navigate('/checkout') }}>Buy now <ArrowForwardRoundedIcon /></button></div>
    </section>
    <section className="section-block related-section"><div className="section-heading"><div><span className="eyebrow">Good company</span><h2>You may also love</h2></div><Link className="text-link" to="/shop">Explore the collection <ArrowForwardRoundedIcon /></Link></div><ProductGrid products={related} notify={notify} /></section>
  </main>
}

function CartPage({ notify }) {
  const { items, subtotal, savings, shipping, total, changeQuantity, removeFromCart } = useCart()
  return <main className="content-page cart-page"><PageIntro eyebrow="Your little collection" title="Your bag." copy="Take another look at the things you've found." />
    {!items.length ? <div className="empty-state"><div className="empty-icon">♡</div><h2>A little room for something lovely.</h2><p>Your bag is waiting for its first find.</p><Link className="button button-primary" to="/shop">Explore the collection <ArrowForwardRoundedIcon /></Link></div> : <div className="cart-layout"><div className="cart-items"><div className="cart-table-head"><span>Lovely finds ({items.reduce((sum, item) => sum + item.quantity, 0)})</span><span>Subtotal</span></div>{items.map(({ product, quantity }) => <article className="cart-item" key={product.id}><Link to={`/product/${product.slug}`}><img src={product.image} alt={product.name} /></Link><div className="cart-item-info"><span className="eyebrow">{product.category}</span><Link to={`/product/${product.slug}`}><h2>{product.name}</h2></Link><p>{formatPrice(product.price)} each</p><div className="quantity-picker compact"><button aria-label="Decrease quantity" onClick={() => changeQuantity(product.id, quantity - 1)}><RemoveRoundedIcon /></button><span>{quantity}</span><button aria-label="Increase quantity" onClick={() => changeQuantity(product.id, quantity + 1)}><AddRoundedIcon /></button></div></div><strong className="cart-line-total">{formatPrice(product.price * quantity)}</strong><IconButton aria-label={`Remove ${product.name}`} onClick={() => { removeFromCart(product.id); notify('Item removed from your bag') }}><DeleteOutlineRoundedIcon /></IconButton></article>)}
      <Link to="/shop" className="continue-shopping">← Continue exploring</Link></div>
      <OrderSummary subtotal={subtotal} savings={savings} shipping={shipping} total={total} action={<Link className="button button-primary full-button" to="/checkout">Continue to checkout <ArrowForwardRoundedIcon /></Link>} /></div>}
  </main>
}

function OrderSummary({ subtotal, savings, shipping, total, action }) {
  return <aside className="order-summary"><h2>A little overview</h2><div className="summary-row"><span>Subtotal</span><b>{formatPrice(subtotal)}</b></div><div className="summary-row savings-row"><span>Your savings</span><b>− {formatPrice(savings)}</b></div><div className="summary-row"><span>Delivery</span><b>{shipping ? formatPrice(shipping) : 'On us'}</b></div><p className="free-delivery-note">{shipping ? `Add ${formatPrice(15000 - subtotal)} for complimentary delivery.` : 'Complimentary delivery is yours.'}</p><div className="summary-total"><span>Total</span><strong>{formatPrice(total)}</strong></div><p className="tax-note">Taxes included · No surprise at checkout</p>{action}</aside>
}

function CheckoutPage({ notify }) {
  const { items, subtotal, savings, shipping, total, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [method, setMethod] = useState('Cash on delivery')
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { name: user?.name || '', email: user?.email || '', phone: user?.phone || '' } })

  const submit = (values) => {
    const order = {
      id: makeOrderId(),
      customer: values,
      items: items.map((item) => ({ product: item.product, quantity: item.quantity })),
      subtotal, savings, shipping, total, method, status: 'Confirmed', createdAt: new Date().toISOString(),
    }
    const orders = readOrders()
    localStorage.setItem('maison-orders', JSON.stringify([order, ...orders]))
    clearCart()
    notify('Your demo order is confirmed')
    navigate(`/orders/${order.id}`)
  }

  if (!items.length) return <main className="content-page"><PageIntro eyebrow="Almost there" title="Your bag is waiting." copy="Add a find or two before checking out." /><Link className="button button-primary" to="/shop">Explore the collection <ArrowForwardRoundedIcon /></Link></main>

  return <main className="content-page checkout-page"><PageIntro eyebrow="A few final details" title="Let's make it yours." copy="A safe demo checkout — no real payment details are collected." />
    <form className="checkout-layout" onSubmit={handleSubmit(submit)} noValidate>
      <div className="checkout-main"><section className="checkout-card"><div className="checkout-section-title"><span>01</span><div><h2>Where should we send it?</h2><p>Your details are only saved with this demo order.</p></div></div><div className="form-grid">
        <FormField label="Full name" name="name" register={register} error={errors.name} rules={{ required: 'Please enter your name.' }} />
        <FormField label="Email address" name="email" type="email" register={register} error={errors.email} rules={{ required: 'Please enter an email.', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' } }} />
        <FormField label="Phone number" name="phone" type="tel" register={register} error={errors.phone} rules={{ required: 'Please enter your phone number.', minLength: { value: 7, message: 'Enter a valid phone number.' } }} />
        <FormField label="City" name="city" register={register} error={errors.city} rules={{ required: 'Please enter your city.' }} />
        <FormField label="Complete address" name="address" wide register={register} error={errors.address} rules={{ required: 'Please enter a delivery address.' }} />
        <FormField label="Postal code" name="postal" register={register} error={errors.postal} rules={{ required: 'Please enter your postal code.' }} />
        <FormField label="Delivery notes (optional)" name="notes" wide register={register} />
      </div></section>
      <section className="checkout-card payment-card"><div className="checkout-section-title"><span>02</span><div><h2>How would you like to pay?</h2><p>Payment is simulated for this demo only.</p></div></div><div className="payment-options">{['Cash on delivery', 'Bank transfer', 'Online payment (demo)'].map((option) => <label className={`payment-option ${method === option ? 'selected' : ''}`} key={option}><input type="radio" name="payment" value={option} checked={method === option} onChange={() => setMethod(option)} /><span className="payment-radio" /><span><b>{option}</b><small>{option === 'Cash on delivery' ? 'Pay in cash when your order arrives' : option === 'Bank transfer' ? 'Instructions will be shown on confirmation' : 'No card details needed or collected'}</small></span></label>)}</div><div className="demo-payment-note"><ShieldOutlinedIcon /><span><b>Safe demo checkout.</b> No actual payment is processed, and no card numbers are requested.</span></div></section></div>
      <div className="checkout-aside"><div className="checkout-card checkout-order-list"><h2>Your finds <span>({items.length})</span></h2>{items.map(({ product, quantity }) => <div className="checkout-item" key={product.id}><img src={product.image} alt="" /><span><b>{product.name}</b><small>Qty {quantity} · {formatPrice(product.price)}</small></span><strong>{formatPrice(product.price * quantity)}</strong></div>)}</div><OrderSummary subtotal={subtotal} savings={savings} shipping={shipping} total={total} action={<button className="button button-primary full-button" type="submit">Place demo order <ArrowForwardRoundedIcon /></button>} /><p className="checkout-privacy"><ShieldOutlinedIcon /> Your information stays on this device.</p></div>
    </form>
  </main>
}

function FormField({ label, name, register, error, rules, type = 'text', wide }) {
  return <label className={`form-field ${wide ? 'field-wide' : ''}`}><span>{label}</span><input type={type} {...register(name, rules)} aria-invalid={Boolean(error)} />{error && <small className="field-error">{error.message}</small>}</label>
}

function readOrders() {
  try { return JSON.parse(localStorage.getItem('maison-orders') || '[]') } catch { return [] }
}

const orderStages = ['Confirmed', 'Processing', 'Shipped', 'Delivered']
function WishlistPage({ notify }) {
  const { products } = useCatalog()
  const { wishlist } = useCart()
  const saved = products.filter((product) => wishlist.includes(product.id))
  return <main className="content-page"><PageIntro eyebrow="The pieces that stayed with you" title="Your wishlist." copy="Keep your favorite finds close, ready for whenever the moment feels right." />{saved.length ? <ProductGrid products={saved} notify={notify} /> : <div className="empty-state"><div className="empty-icon">♡</div><h2>Save a little something lovely.</h2><p>Tap the heart on any piece and it will be waiting here.</p><Link className="button button-primary" to="/shop">Explore the collection <ArrowForwardRoundedIcon /></Link></div>}</main>
}

function OrderDetailPage() {
  const { id } = useParams()
  const order = readOrders().find((item) => item.id === id)
  if (!order) return <main className="content-page"><PageIntro eyebrow="Order history" title="We couldn't find that one." copy="Your demo orders are kept on this device." /><Link to="/orders" className="button button-primary">View my orders</Link></main>
  const date = new Date(order.createdAt).toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' })
  return <main className="content-page order-detail-page"><div className="order-confirm-hero"><span className="confirm-check">✓</span><span className="eyebrow">A lovely choice</span><h1>Your order is confirmed.</h1><p>Thanks, {order.customer.name}. Your demo order is safely saved on this device.</p><div className="order-id-line">ORDER <b>{order.id}</b><span>·</span>{date}</div></div><div className="order-detail-layout"><section className="checkout-card"><h2>On its way, in spirit</h2><div className="tracking-steps">{orderStages.map((stage, index) => <div className={`tracking-step ${orderStages.indexOf(order.status) >= index ? 'completed' : ''}`} key={stage}><span className="tracking-dot">{orderStages.indexOf(order.status) >= index ? '✓' : index + 1}</span><span><b>{stage}</b><small>{index === 0 ? date : index === 1 ? 'We are getting things ready' : index === 2 ? 'On its way to you' : 'Delivered with care'}</small></span></div>)}</div><div className="order-lines">{order.items.map((item) => <div className="checkout-item" key={item.product.id}><img src={item.product.image} alt="" /><span><b>{item.product.name}</b><small>Qty {item.quantity}</small></span><strong>{formatPrice(item.product.price * item.quantity)}</strong></div>)}</div></section><aside className="checkout-card order-address"><h2>Delivery details</h2><p><b>{order.customer.name}</b></p><p>{order.customer.address}<br />{order.customer.city}, {order.customer.postal}</p><p>{order.customer.email}<br />{order.customer.phone}</p><div className="summary-total"><span>Order total</span><strong>{formatPrice(order.total)}</strong></div><p>Payment: {order.method} <span className="demo-label">DEMO</span></p></aside></div><div className="order-next-links"><Link className="button button-primary" to="/shop">Keep exploring <ArrowForwardRoundedIcon /></Link><Link className="text-link" to="/orders">View all orders</Link></div></main>
}

function OrdersPage() {
  const orders = readOrders()
  return <main className="content-page"><PageIntro eyebrow="The good things you found" title="Your orders." copy="Your demo order history lives on this device." />{!orders.length ? <div className="empty-state"><div className="empty-icon">⌑</div><h2>No orders just yet.</h2><p>Your next favorite is waiting to be found.</p><Link to="/shop" className="button button-primary">Explore the collection <ArrowForwardRoundedIcon /></Link></div> : <div className="orders-list">{orders.map((order) => <Link className="order-history-card" key={order.id} to={`/orders/${order.id}`}><div className="order-history-heading"><span><small>ORDER PLACED</small><b>{new Date(order.createdAt).toLocaleDateString('en-PK')}</b></span><span><small>ORDER NUMBER</small><b>{order.id}</b></span><span><small>STATUS</small><b className="status-pill">{order.status}</b></span><ArrowForwardRoundedIcon /></div><div className="order-history-content"><div className="order-thumbs">{order.items.slice(0, 3).map((item) => <img key={item.product.id} src={item.product.image} alt="" />)}</div><span>{order.items.length} {order.items.length === 1 ? 'find' : 'finds'} · {order.method}</span><strong>{formatPrice(order.total)}</strong></div></Link>)}</div>}</main>
}

function AuthPage({ mode, notify }) {
  const { login, register, user, authError, googleLogin: signInGoogle, resetPassword } = useAuth()
  const navigate = useNavigate()
  const { register: field, handleSubmit, control, formState: { errors } } = useForm({ defaultValues: { remember: true } })
  const resetEmail = useWatch({ control, name: 'email' })
  const [message, setMessage] = useState('')
  const [messageSeverity, setMessageSeverity] = useState('error')
  const [showPassword, setShowPassword] = useState(false)
  if (user) return <Navigate to="/profile" replace />
  const submit = async (values) => {
    try {
      if (mode === 'register') await register({ name: values.name.trim(), email: values.email.toLowerCase().trim(), phone: values.phone.trim(), password: values.password })
      else await login(values.email.toLowerCase().trim(), values.password, values.remember)
      notify(mode === 'register' ? 'Account created' : 'Signed in')
      navigate('/profile')
    } catch (error) {
      setMessageSeverity('error')
      setMessage(error.message)
    }
  }
  const passwordReset = async () => {
    const email = resetEmail
    if (!email) {
      setMessageSeverity('error')
      setMessage('Enter your email address above first.')
      return
    }
    try {
      await resetPassword(email)
      setMessageSeverity('success')
      setMessage('Password reset instructions have been sent to your email.')
    } catch (error) {
      setMessageSeverity('error')
      setMessage(error.message)
    }
  }
  const googleLogin = async () => {
    try {
      await signInGoogle()
      notify('Signed in with Google')
      navigate('/profile')
    } catch (error) {
      setMessageSeverity('error')
      setMessage(error.message)
    }
  }
  return <main className="auth-page"><div className="auth-image-panel"><img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1100&q=85" alt="A thoughtful edit of timeless everyday pieces" /><div className="auth-image-caption"><span className="eyebrow">A more considered everyday</span><h2>Make room for<br />the things you love.</h2></div></div><div className="auth-form-panel"><div className="auth-form-inner"><Link className="auth-back" to="/">← Back to maison</Link><span className="eyebrow">{mode === 'register' ? 'Your story, beautifully started' : 'Good to see you again'}</span><h1>{mode === 'register' ? 'Create your account.' : 'Welcome back.'}</h1><p className="auth-intro">{mode === 'register' ? 'Join us for considered finds and little moments of joy.' : 'Sign in to find your orders, saved pieces, and details.'}</p><div className="demo-auth-note"><ShieldOutlinedIcon /><span>{isFirebaseConfigured ? 'Sign-in is handled by the Firebase project configured for this app.' : 'Demo account stored only in this browser. No external authentication is configured.'}</span></div>{(authError || message) && <Alert severity={authError ? 'error' : messageSeverity} className="auth-error">{authError || message}</Alert>}
      <form className="auth-form" onSubmit={handleSubmit(submit)} noValidate>
        {mode === 'register' && <FormField label="Full name" name="name" register={field} error={errors.name} rules={{ required: 'Please enter your name.' }} />}
        <FormField label="Email address" name="email" type="email" register={field} error={errors.email} rules={{ required: 'Please enter an email.', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' } }} />
        {mode === 'register' && <FormField label="Phone number" name="phone" type="tel" register={field} error={errors.phone} rules={{ required: 'Please enter your phone number.' }} />}
        <label className="form-field"><span>Password</span><div className="password-input-wrap"><input type={showPassword ? 'text' : 'password'} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} {...field('password', { required: 'Please enter a password.', minLength: mode === 'register' ? { value: 8, message: 'Use at least 8 characters.' } : undefined })} aria-invalid={Boolean(errors.password)} /><button type="button" onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? 'Hide' : 'Show'}</button></div>{errors.password && <small className="field-error">{errors.password.message}</small>}</label>
        {mode === 'register' && <label className="form-field"><span>Confirm password</span><div className="password-input-wrap"><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" {...field('confirmPassword', { required: 'Please confirm your password.', validate: (value, values) => value === values.password || 'Passwords do not match.' })} aria-invalid={Boolean(errors.confirmPassword)} /><button type="button" onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? 'Hide' : 'Show'}</button></div>{errors.confirmPassword && <small className="field-error">{errors.confirmPassword.message}</small>}</label>}
        {mode === 'login' && <div className="auth-options"><label><input type="checkbox" {...field('remember')} /> Remember me on this device</label><button type="button" className="text-link" onClick={passwordReset}>Forgot password?</button></div>}
        {mode === 'register' && <label className="terms-field"><input type="checkbox" {...field('terms', { required: 'Please accept the terms to continue.' })} /><span>I agree to the <a href="mailto:hello@maison.example?subject=Terms%20and%20conditions">terms and conditions</a>.</span></label>}
        {errors.terms && <small className="field-error">{errors.terms.message}</small>}
        <button className="button button-primary full-button auth-submit" type="submit">{mode === 'register' ? 'Create demo account' : 'Sign in'} <ArrowForwardRoundedIcon /></button>
      </form><div className="auth-divider"><span>or</span></div><button className="google-button" type="button" onClick={googleLogin}>G <span>Continue with Google</span></button><p className="auth-switch">{mode === 'register' ? 'Already have a local account?' : 'New to maison?'} <Link to={mode === 'register' ? '/login' : '/register'}>{mode === 'register' ? 'Sign in' : 'Create an account'}</Link></p></div></div></main>
}

function ProfilePage({ notify }) {
  const { user, logout } = useAuth()
  const { wishlist } = useCart()
  const { products } = useCatalog()
  const { mode, toggleMode } = useThemeMode()
  if (!user) return <Navigate to="/login" replace />
  const orders = readOrders().filter((order) => order.customer.email.toLowerCase() === user.email.toLowerCase())
  const saved = products.filter((product) => wishlist.includes(product.id))
  const addresses = [...new Map(orders.filter((order) => order.customer.address).map((order) => [`${order.customer.address}-${order.customer.city}-${order.customer.postal}`, order.customer])).values()]
  const signOut = async () => {
    try {
      await logout()
      notify('You have signed out')
    } catch (error) {
      notify(`Sign out failed: ${error.message}`, 'error')
    }
  }
  return <main className="content-page profile-page"><PageIntro eyebrow="Your maison" title={`Lovely to see you, ${user.name.split(' ')[0]}.`} copy="Your details, saved pieces, and everything you've found so far." /><div className="profile-layout"><aside className="profile-sidebar"><div className="profile-user"><span>{user.name.slice(0, 1).toUpperCase()}</span><div><b>{user.name}</b><small>{user.email}</small></div></div><a href="#my-profile" className="profile-nav active">Overview & profile</a><a href="#orders" className="profile-nav">My orders <span>{orders.length}</span></a><a href="#wishlist" className="profile-nav">Wishlist <span>{wishlist.length}</span></a><a href="#address-book" className="profile-nav">Address book <span>{addresses.length}</span></a><a href="#account-settings" className="profile-nav">Account settings</a><button className="profile-nav logout-button" onClick={signOut}>Sign out</button><p className="profile-demo-note">{isFirebaseConfigured ? 'Firebase account · Personal details.' : 'Local demo profile · Saved only on this device.'}</p></aside><div className="profile-content"><section id="my-profile" className="profile-panel profile-personal"><div className="profile-panel-heading"><h2>My profile</h2><span className="demo-label">{isFirebaseConfigured ? 'FIREBASE' : 'LOCAL DEMO'}</span></div><div><span>Full name</span><b>{user.name}</b></div><div><span>Email address</span><b>{user.email}</b></div><div><span>Phone number</span><b>{user.phone || 'Add a phone number at checkout'}</b></div></section><section className="profile-stat-grid"><div><small>YOUR ORDERS</small><b>{orders.length}</b><span>lovely finds</span></div><div><small>SAVED PIECES</small><b>{wishlist.length}</b><span>on your wishlist</span></div><div><small>YOUR ACCOUNT</small><b>✳</b><span>{isFirebaseConfigured ? 'Firebase' : 'Local demo'}</span></div></section><section id="orders" className="profile-panel"><div className="profile-panel-heading"><h2>Your latest orders</h2><Link to="/orders">See all</Link></div>{orders.length ? orders.slice(0, 3).map((order) => <Link className="profile-order-row" key={order.id} to={`/orders/${order.id}`}><span><b>{order.id}</b><small>{new Date(order.createdAt).toLocaleDateString('en-PK')}</small></span><span className="status-pill">{order.status}</span><strong>{formatPrice(order.total)}</strong><ArrowForwardRoundedIcon /></Link>) : <div className="profile-empty">Nothing lovely in your order history yet. <Link to="/shop">Find a favorite →</Link></div>}</section><section id="wishlist" className="profile-panel"><div className="profile-panel-heading"><h2>Your saved pieces</h2><Link to="/shop">Find more</Link></div>{saved.length ? <ProductGrid products={saved} notify={notify} /> : <div className="profile-empty">A few things catch your eye? Save them here with the ♡. <Link to="/shop">Explore the collection →</Link></div>}</section><section id="address-book" className="profile-panel"><div className="profile-panel-heading"><h2>Address book</h2><Link to="/checkout">Add at checkout</Link></div>{addresses.length ? <div className="saved-addresses">{addresses.map((address) => <div key={`${address.address}-${address.postal}`}><span className="eyebrow">DELIVERY ADDRESS</span><b>{address.name}</b><span>{address.address}, {address.city}, {address.postal}</span><small>{address.phone}</small></div>)}</div> : <div className="profile-empty">Your saved delivery addresses will appear after your first checkout. <Link to="/shop">Find a favorite →</Link></div>}</section><section id="account-settings" className="profile-panel"><div className="profile-panel-heading"><h2>Account settings</h2></div><div className="setting-row"><span><b>Appearance</b><small>Choose the Maison theme that feels right.</small></span><button className="button button-outline" onClick={toggleMode}>Switch to {mode === 'light' ? 'dark' : 'light'} mode</button></div><p className="account-data-note">{isFirebaseConfigured ? 'Authentication uses your configured Firebase project. Order history and wishlist in this demo remain stored in this browser.' : 'This demo profile and its preferences are stored only in this browser. No external authentication is configured.'}</p></section></div></div></main>
}

function AdminPage({ notify }) {
  const { products, saveProduct, deleteProduct } = useCatalog()
  const orders = readOrders()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [draft, setDraft] = useState({ name: '', category: 'Electronics', price: '', compareAt: '', image: '', description: '' })
  const [allOrders, setAllOrders] = useState(orders)
  const revenue = orders.reduce((sum, order) => sum + order.total, 0)
  const customerRecords = [...new Map(orders.map((order) => [order.customer.email.toLowerCase(), order])).values()]
  const customers = customerRecords.map((order) => order.customer)
  const openNew = () => { setEditing(null); setDraft({ name: '', category: 'Electronics', price: '', compareAt: '', image: products[0]?.image || '', description: '' }); setDialogOpen(true) }
  const openEdit = (product) => { setEditing(product.id); setDraft({ ...product, price: String(product.price), compareAt: String(product.compareAt) }); setDialogOpen(true) }
  const save = (event) => {
    event.preventDefault()
    if (!draft.name.trim() || Number(draft.price) <= 0 || !draft.image.trim()) return
    const slug = draft.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    saveProduct({ ...draft, id: editing || `${slug}-${Date.now().toString().slice(-4)}`, slug: editing ? draft.slug : slug, price: Number(draft.price), compareAt: Number(draft.compareAt) || Number(draft.price), rating: draft.rating || 4.8, reviews: draft.reviews || 0, stock: draft.stock || 12, popular: draft.popular ?? false, isNew: true })
    setDialogOpen(false)
    notify(editing ? 'Product details updated on this device' : 'Product added to the local catalog')
  }
  const updateStatus = (id, status) => {
    const updated = allOrders.map((order) => order.id === id ? { ...order, status } : order)
    setAllOrders(updated)
    localStorage.setItem('maison-orders', JSON.stringify(updated))
    notify(`Order ${id} marked ${status.toLowerCase()}`)
  }

  return <main className="content-page admin-page"><div className="admin-heading"><div><span className="eyebrow">MAISON · LOCAL DEMO TOOLS</span><h1>Store overview.</h1><p>Changes are stored in this browser only. Production needs server-side roles and a real database.</p></div><span className="demo-label">DEMO ADMIN</span></div><div className="admin-stats"><div><small>CATALOG PRODUCTS</small><b>{products.length}</b><span>in this browser</span></div><div><small>DEMO ORDERS</small><b>{orders.length}</b><span>all time</span></div><div><small>DEMO REVENUE</small><b>{formatPrice(revenue)}</b><span>not real payments</span></div><div><small>CUSTOMERS</small><b>{customers.length}</b><span>unique demo buyers</span></div></div>
    <div className="admin-grid"><section className="admin-panel"><div className="profile-panel-heading"><div><span className="eyebrow">YOUR LOCAL CATALOG</span><h2>Products</h2></div><button className="button button-primary button-small" onClick={openNew}>+ Add product</button></div><div className="admin-product-list">{products.slice(0, 10).map((product) => <div className="admin-product-row" key={product.id}><img src={product.image} alt="" /><span><b>{product.name}</b><small>{product.category} · {formatPrice(product.price)}</small></span><button className="admin-edit" onClick={() => openEdit(product)}>Edit</button><button className="admin-delete" aria-label={`Delete ${product.name}`} onClick={() => { deleteProduct(product.id); notify('Product removed from the local catalog') }}>×</button></div>)}</div><Link className="text-link admin-view-all" to="/shop">Browse the catalog <ArrowForwardRoundedIcon /></Link></section>
      <section className="admin-panel"><div className="profile-panel-heading"><div><span className="eyebrow">RECENT ACTIVITY</span><h2>Demo orders</h2></div><Link to="/orders">See all</Link></div>{allOrders.length ? allOrders.slice(0, 7).map((order) => <div className="admin-order-row" key={order.id}><span><b>{order.customer.name}</b><small>{order.id} · {formatPrice(order.total)}</small></span><select aria-label={`Update status for ${order.id}`} value={order.status} onChange={(event) => updateStatus(order.id, event.target.value)}>{['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((status) => <option key={status}>{status}</option>)}</select></div>) : <div className="profile-empty">Demo orders placed on this device appear here.</div>}<div className="analytics-card"><div className="analytics-heading"><span><b>Order activity</b><small>Illustrative, based on demo orders</small></span><span>THIS MONTH</span></div><div className="bar-chart" aria-label="Illustrative order activity chart">{[23, 40, 31, 65, 50, 79, 58, 93, 62, 74, 46, Math.max(20, Math.min(100, orders.length * 12))].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div><div className="chart-months"><span>JAN</span><span>MAR</span><span>MAY</span><span>JUL</span><span>SEP</span><span>NOW</span></div></div></section></div>
    <section className="admin-panel customer-panel"><div className="profile-panel-heading"><div><span className="eyebrow">ORDER CONTACTS</span><h2>Customers</h2></div><span>{customers.length} unique</span></div>{customers.length ? <div className="customer-list">{customers.map((customer) => <div key={customer.email.toLowerCase()}><span className="review-initial">{customer.name.slice(0, 1)}</span><span><b>{customer.name}</b><small>{customer.email} · {customer.phone}</small></span><span>{customer.city}</span></div>)}</div> : <div className="profile-empty">Customer details appear after a demo checkout.</div>}</section>
    <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth><DialogContent className="admin-dialog"><button className="dialog-x" onClick={() => setDialogOpen(false)} aria-label="Close dialog">×</button><span className="eyebrow">LOCAL CATALOG</span><h2>{editing ? 'Edit this find.' : 'Add a new find.'}</h2><form onSubmit={save} className="admin-product-form"><label>Product name<input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required /></label><label>Category<select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>{categories.map((category) => <option key={category.name}>{category.name}</option>)}</select></label><div className="admin-price-fields"><label>Price (PKR)<input type="number" min="1" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} required /></label><label>Original price<input type="number" min="1" value={draft.compareAt} onChange={(event) => setDraft({ ...draft, compareAt: event.target.value })} required /></label></div><label>Image URL<input type="url" value={draft.image} onChange={(event) => setDraft({ ...draft, image: event.target.value })} required /></label><label>Description<textarea value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} rows="3" /></label><button className="button button-primary full-button" type="submit">Save to this browser</button></form></DialogContent></Dialog>
  </main>
}

function NotFoundPage() {
  return <main className="content-page not-found"><span className="eyebrow">A little detour</span><h1>That page wandered off.</h1><p>Let's find our way back to something lovely.</p><Link className="button button-primary" to="/">Back home <ArrowForwardRoundedIcon /></Link></main>
}

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
    else document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  }, [pathname, hash])
  return null
}

export default function App() {
  const { notify, toast } = useNotice()
  const { pathname } = useLocation()
  const { products } = useCatalog()
  useEffect(() => {
    const slug = pathname.split('/').filter(Boolean).pop()
    const product = pathname.startsWith('/product/') && products.find((item) => item.slug === slug)
    const titles = {
      '/': 'Maison — Thoughtful finds for everyday living',
      '/shop': 'Shop the collection — Maison',
      '/cart': 'Your bag — Maison',
      '/checkout': 'Safe demo checkout — Maison',
      '/login': 'Sign in — Maison',
      '/register': 'Create an account — Maison',
      '/profile': 'Your account — Maison',
      '/wishlist': 'Your wishlist — Maison',
      '/orders': 'Your orders — Maison',
      '/admin': 'Store overview — Maison',
    }
    document.title = product ? `${product.name} — Maison` : titles[pathname] || (pathname.startsWith('/orders/') ? 'Order details — Maison' : 'Maison — Thoughtful finds')
    const description = document.querySelector('meta[name="description"]')
    if (description) description.setAttribute('content', product ? `${product.description} Shop ${product.name} from Maison, delivered with care across Pakistan.` : 'Thoughtful finds for the way you live. Explore considered everyday pieces from Maison, delivered with care across Pakistan.')
  }, [pathname, products])
  return <div className="app-shell"><ScrollToTop /><SiteHeader /><Routes>
    <Route path="/" element={<HomePage notify={notify} />} />
    <Route path="/shop" element={<ShopPage notify={notify} />} />
    <Route path="/product/:slug" element={<ProductPage notify={notify} />} />
    <Route path="/cart" element={<CartPage notify={notify} />} />
    <Route path="/checkout" element={<CheckoutPage notify={notify} />} />
    <Route path="/login" element={<AuthPage mode="login" notify={notify} />} />
    <Route path="/register" element={<AuthPage mode="register" notify={notify} />} />
    <Route path="/profile" element={<ProfilePage notify={notify} />} />
    <Route path="/wishlist" element={<WishlistPage notify={notify} />} />
    <Route path="/orders" element={<OrdersPage />} />
    <Route path="/orders/:id" element={<OrderDetailPage />} />
    <Route path="/admin" element={<AdminPage notify={notify} />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes><SiteFooter />{toast}</div>
}
