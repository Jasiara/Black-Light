import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          {/* Brand Section */}
          <div className="footer-section">
            <h3 className="footer-brand">Black Light</h3>
            <p className="footer-tagline">Discover and support Black-owned businesses in your community.</p>
            <div className="social-links">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="social-icon">
                <span>f</span>
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter" className="social-icon">
                <span>𝕏</span>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="social-icon">
                <span>📷</span>
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="social-icon">
                <span>in</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/search">Explore</Link></li>
              <li><Link to="/favorites">Saved</Link></li>
              <li><Link to="/login">Sign in</Link></li>
            </ul>
          </div>

          {/* For Business Owners */}
          <div className="footer-section">
            <h4>For Business Owners</h4>
            <ul>
              <li><Link to="/login?mode=business">Add Your Business</Link></li>
              <li><Link to="/business-dashboard">Business Dashboard</Link></li>
              <li><Link to="/business-dashboard">Manage Promotions</Link></li>
              <li><Link to="/business-dashboard">View Reviews</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div className="footer-section">
            <h4>Company</h4>
            <ul>
              <li><Link to="/about">About Us</Link></li>
              <li><a href="#contact">Contact</a></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms of Service</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="footer-section">
            <h4>Contact Us</h4>
            <p className="contact-info">
              <span>📧 gttechrepair@gmail.com</span>
            </p>
            <p className="contact-info">
              <span>📱 (252) 676-3956</span>
            </p>
            <p className="contact-info">
              <span>📍 Greensboro, NC</span>
            </p>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <p>&copy; {currentYear} Black Light. All rights reserved. Empowering Black-owned businesses.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
