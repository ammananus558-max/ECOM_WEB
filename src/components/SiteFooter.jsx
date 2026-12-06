import { useState } from 'react'
import { Link } from 'react-router-dom'
import InstagramIcon from '@mui/icons-material/Instagram'
import FacebookOutlinedIcon from '@mui/icons-material/FacebookOutlined'
import PinterestIcon from '@mui/icons-material/Pinterest'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="brand brand-light" to="/"><span className="brand-mark">m</span>maison<span className="brand-period">.</span></Link>
          <p>Thoughtful finds for the way you live. Considered design, lasting quality, delivered with care.</p>
          <div className="social-links"><a href="https://instagram.com" aria-label="Instagram"><InstagramIcon /></a><a href="https://facebook.com" aria-label="Facebook"><FacebookOutlinedIcon /></a><a href="https://pinterest.com" aria-label="Pinterest"><PinterestIcon /></a></div>
        </div>
        <div><h3>Explore</h3><Link to="/shop">Shop all</Link><Link to="/shop?sort=newest">New arrivals</Link><Link to="/shop?sort=popular">Best sellers</Link><a href="/#categories">Categories</a></div>
        <div><h3>Customer care</h3><Link to="/orders">Track an order</Link><a href="mailto:hello@maison.example">Get in touch</a><a href="mailto:hello@maison.example?subject=Shipping%20question">Shipping & returns</a><Link to="/admin">Demo admin</Link></div>
        <div id="footer-newsletter"><h3>A little something lovely</h3><p>Get considered notes, new arrivals, and 10% off your first order.</p><NewsletterForm /></div>
      </div>
      <div className="footer-bottom"><span>© 2026 Maison. Made for everyday living.</span><span>Secure demo checkout · Prices in PKR</span></div>
    </footer>
  )
}

function NewsletterForm() {
  const [done, setDone] = useState(() => Boolean(localStorage.getItem('maison-newsletter')))
  return done
    ? <p className="newsletter-confirm">Saved on this device. Email updates aren't connected in this demo.</p>
    : <form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); const email = new FormData(event.currentTarget).get('email'); localStorage.setItem('maison-newsletter', String(email)); setDone(true) }}><label className="sr-only" htmlFor="newsletter-email">Your email address</label><input id="newsletter-email" name="email" type="email" placeholder="Your email address" required /><button type="submit">Join</button></form>
}
