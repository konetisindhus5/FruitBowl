import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Navbar.module.css';

const Navbar = ({ transparent = false }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); setProfileOpen(false); }, [location]);

  const navLinks = user ? [
    { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { to: '/build-bowl', label: 'Build Bowl', icon: '🥗' },
    { to: '/subscribe', label: 'Subscribe', icon: '🌟' },
    { to: '/orders', label: 'My Orders', icon: '📦' },
    { to: '/assistant', label: 'AI Assistant', icon: '🤖' },
  ] : [
    { to: '/#how-it-works', label: 'How It Works' },
    { to: '/#bowls', label: 'Our Bowls' },
    { to: '/#pricing', label: 'Pricing' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`${styles.nav} ${scrolled || !transparent ? styles.solid : styles.transparent} ${menuOpen ? styles.menuOpen : ''}`}>
      <div className={`container ${styles.navInner}`}>
        {/* Logo */}
        <Link to="/" className={styles.logo}>
          <span className={styles.logoIcon}>🥝</span>
          <span className={styles.logoText}>
            <span className={styles.logoFruity}>Fruity</span>
            <span className={styles.logoHealth}>Health</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className={styles.links}>
          {navLinks.map(link => (
            <Link key={link.to} to={link.to} className={`${styles.link} ${isActive(link.to) ? styles.active : ''}`}>
              {link.icon && <span>{link.icon}</span>}
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right Side */}
        <div className={styles.right}>
          {user ? (
            <div className={styles.profileWrap}>
              <button className={styles.profileBtn} onClick={() => setProfileOpen(!profileOpen)}>
                <div className={styles.avatar}>{user.name?.charAt(0).toUpperCase()}</div>
                <span className={styles.profileName}>{user.name?.split(' ')[0]}</span>
                <span className={styles.chevron}>{profileOpen ? '▲' : '▼'}</span>
              </button>
              {profileOpen && (
                <div className={styles.profileDropdown}>
                  <div className={styles.dropdownHeader}>
                    <div className={styles.dropdownAvatar}>{user.name?.charAt(0).toUpperCase()}</div>
                    <div>
                      <div className={styles.dropdownName}>{user.name}</div>
                      <div className={styles.dropdownEmail}>{user.email}</div>
                    </div>
                  </div>
                  <div className={styles.dropdownDivider} />
                  <Link to="/profile" className={styles.dropdownItem}>👤 My Profile</Link>
                  <Link to="/subscribe" className={styles.dropdownItem}>🌟 Subscription</Link>
                  {user.role === 'admin' && <Link to="/admin" className={styles.dropdownItem}>⚙️ Admin Panel</Link>}
                  <div className={styles.dropdownDivider} />
                  <button className={`${styles.dropdownItem} ${styles.logoutBtn}`} onClick={logout}>🚪 Sign Out</button>
                </div>
              )}
            </div>
          ) : (
            <div className={styles.authBtns}>
              <Link to="/auth" className="btn btn-secondary btn-sm">Sign In</Link>
              <Link to="/auth?mode=register" className="btn btn-primary btn-sm">Get Started</Link>
            </div>
          )}

          {/* Mobile Hamburger */}
          <button className={styles.hamburger} onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            <span className={`${styles.bar} ${menuOpen ? styles.bar1Open : ''}`} />
            <span className={`${styles.bar} ${menuOpen ? styles.barMidOpen : ''}`} />
            <span className={`${styles.bar} ${menuOpen ? styles.bar3Open : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className={styles.mobileMenu}>
          {navLinks.map(link => (
            <Link key={link.to} to={link.to} className={`${styles.mobileLink} ${isActive(link.to) ? styles.mobileLinkActive : ''}`}>
              {link.icon && <span>{link.icon}</span>}
              {link.label}
            </Link>
          ))}
          {!user && (
            <div className={styles.mobileAuth}>
              <Link to="/auth" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>Sign In</Link>
              <Link to="/auth?mode=register" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Get Started Free</Link>
            </div>
          )}
          {user && (
            <button className={`${styles.mobileLink} ${styles.mobileLogout}`} onClick={logout}>🚪 Sign Out</button>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
