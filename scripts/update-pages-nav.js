const fs = require('fs');
const path = require('path');

const pages = [
  { file: 'index.html', active: 'home' },
  { file: 'about.html', active: 'about' },
  { file: 'services.html', active: 'services' },
  { file: 'gallery.html', active: 'gallery' },
  { file: 'contact.html', active: 'contact' }
];

pages.forEach(({ file, active }) => {
  const filePath = path.join(__dirname, '..', file);
  if (!fs.existsSync(filePath)) return;

  let html = fs.readFileSync(filePath, 'utf8');

  // 1. Ensure Manifest and app.css in <head>
  if (!html.includes('manifest.json')) {
    html = html.replace('</head>', '  <link rel="manifest" href="manifest.json">\n  <link rel="stylesheet" href="css/app.css">\n</head>');
  } else if (!html.includes('css/app.css')) {
    html = html.replace('</head>', '  <link rel="stylesheet" href="css/app.css">\n</head>');
  }

  // 2. Desktop Navigation Menu
  const desktopNavRegex = /<nav class="nav-menu"[^>]*>[\s\S]*?<\/nav>/;
  const desktopNavHtml = `
      <nav class="nav-menu" role="navigation" aria-label="Main Navigation">
        <a href="index.html" class="nav-link ${active === 'home' ? 'active' : ''}">Home</a>
        <a href="about.html" class="nav-link ${active === 'about' ? 'active' : ''}">About Us</a>
        <a href="services.html" class="nav-link ${active === 'services' ? 'active' : ''}">Our Services</a>
        <a href="menu.html" class="nav-link ${active === 'menu' ? 'active' : ''}">Our Menu</a>
        <a href="gallery.html" class="nav-link ${active === 'gallery' ? 'active' : ''}">Gallery</a>
        <a href="contact.html" class="nav-link ${active === 'contact' ? 'active' : ''}">Contact Us</a>
      </nav>`;
  html = html.replace(desktopNavRegex, desktopNavHtml);

  // 3. Desktop Nav Actions
  const navActionsRegex = /<div class="nav-actions">[\s\S]*?<\/div>\s*<\/div>\s*<\/header>/;
  const navActionsHtml = `<div class="nav-actions">
        <button class="nav-cart-trigger" onclick="ZeeCart.openDrawer()" aria-label="Shopping Cart">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <span class="cart-badge-count" style="display:none;">0</span>
        </button>
        <a href="auth.html" class="nav-auth-btn nav-auth-link">Sign In</a>
        <a href="reservation.html" class="btn btn-gold btn-sm">Reserve a Table</a>
        <button class="nav-toggle" id="navToggle" aria-label="Toggle navigation menu" aria-expanded="false">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
  </header>`;
  html = html.replace(navActionsRegex, navActionsHtml);

  // 4. Mobile Drawer Menu
  const mobileMenuRegex = /<div class="mobile-menu"[\s\S]*?<\/div>\s*(?=<main|<section)/;
  const mobileMenuHtml = `<div class="mobile-menu" id="mobileMenu" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
    <nav class="mobile-nav-links">
      <a href="index.html" class="mobile-nav-link ${active === 'home' ? 'active' : ''}">Home</a>
      <a href="menu.html" class="mobile-nav-link">Our Menu / Order Food</a>
      <a href="about.html" class="mobile-nav-link ${active === 'about' ? 'active' : ''}">About Us</a>
      <a href="services.html" class="mobile-nav-link ${active === 'services' ? 'active' : ''}">Our Services</a>
      <a href="gallery.html" class="mobile-nav-link ${active === 'gallery' ? 'active' : ''}">Gallery</a>
      <a href="contact.html" class="mobile-nav-link ${active === 'contact' ? 'active' : ''}">Contact Us</a>
      <a href="cart.html" class="mobile-nav-link">Cart</a>
      <a href="track.html" class="mobile-nav-link">Track Order</a>
      <a href="auth.html" class="mobile-nav-link nav-auth-link">Sign In / My Account</a>
    </nav>
    <a href="reservation.html" class="btn btn-gold btn-lg">Reserve a Table</a>
    <div class="mobile-menu-info">
      <div>Fine Dining Destination &bull; Italy</div>
      <a href="tel:+3909129129572">Tel: 09129129572</a>
    </div>
  </div>\n\n`;
  html = html.replace(mobileMenuRegex, mobileMenuHtml);

  // 5. Update Menu and Reservation Button Targets on Homepage
  if (file === 'index.html') {
    html = html.replace('<a href="gallery.html" class="btn btn-gold">Discover Our Menu</a>', '<a href="menu.html" class="btn btn-gold">Discover Our Menu</a>');
    html = html.replace('<a href="contact.html#reservation" class="btn btn-outline-gold">Reserve a Table</a>', '<a href="reservation.html" class="btn btn-outline-gold">Reserve a Table</a>');
    html = html.replace('<a href="gallery.html" class="btn btn-gold btn-lg">Discover Our Menu</a>', '<a href="menu.html" class="btn btn-gold btn-lg">Discover Our Menu</a>');
    html = html.replace('<a href="contact.html#reservation" class="btn btn-gold btn-lg">Reserve Your Table</a>', '<a href="reservation.html" class="btn btn-gold btn-lg">Reserve Your Table</a>');
  }

  // 6. Ensure js/app.js is included before </body>
  if (!html.includes('js/app.js')) {
    html = html.replace('</body>', '  <script src="js/app.js"></script>\n</body>');
  }

  fs.writeFileSync(filePath, html, 'utf8');
  console.log(`Updated navigation & integrations in: ${file}`);
});
