/**
 * ZEE EATERY — CORE CLIENT APPLICATION ENGINE
 * State management for Cart, Auth, Drawer, PWA & Floating Integrations
 */

(function () {
  // --------------------------------------------------------------------------
  // 1. AUTHENTICATION SERVICE
  // --------------------------------------------------------------------------
  const AUTH_TOKEN_KEY = 'zee_auth_token';
  const AUTH_USER_KEY = 'zee_auth_user';

  const ZeeAuth = {
    getToken() {
      return localStorage.getItem(AUTH_TOKEN_KEY);
    },
    getUser() {
      const u = localStorage.getItem(AUTH_USER_KEY);
      try {
        return u ? JSON.parse(u) : null;
      } catch (e) {
        return null;
      }
    },
    setSession(token, user) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
      this.updateNavbarAuth();
    },
    logout() {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      this.updateNavbarAuth();
      if (window.location.pathname.includes('account.html') || window.location.pathname.includes('admin.html')) {
        window.location.href = 'auth.html';
      }
    },
    updateNavbarAuth() {
      const user = this.getUser();
      const authBtns = document.querySelectorAll('.nav-auth-link');
      authBtns.forEach(btn => {
        if (user) {
          btn.textContent = user.role === 'admin' ? 'Admin Suite' : 'My Account';
          btn.href = user.role === 'admin' ? 'admin.html' : 'account.html';
        } else {
          btn.textContent = 'Sign In';
          btn.href = 'auth.html';
        }
      });
    }
  };
  window.ZeeAuth = ZeeAuth;

  // --------------------------------------------------------------------------
  // 2. SHOPPING CART SERVICE
  // --------------------------------------------------------------------------
  const CART_STORAGE_KEY = 'zee_cart_items';

  const ZeeCart = {
    items: [],

    init() {
      this.load();
      this.updateBadges();
      this.renderDrawer();
    },

    load() {
      try {
        const stored = localStorage.getItem(CART_STORAGE_KEY);
        this.items = stored ? JSON.parse(stored) : [];
      } catch (e) {
        this.items = [];
      }
    },

    save() {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(this.items));
      this.updateBadges();
      this.renderDrawer();
      window.dispatchEvent(new CustomEvent('zee:cart-updated', { detail: { items: this.items } }));
    },

    add(dish, options = [], quantity = 1) {
      const optionsKey = options.sort().join('|');
      const existing = this.items.find(i => i.id === dish.id && (i.options || []).sort().join('|') === optionsKey);

      if (existing) {
        existing.quantity += quantity;
      } else {
        this.items.push({
          id: dish.id,
          name: dish.name,
          price: Number(dish.price),
          image: dish.image,
          options: options,
          quantity: quantity
        });
      }

      this.save();
      this.openDrawer();
      if (window.showLuxuryToast) {
        window.showLuxuryToast('Added to Cart', `${dish.name} added to your dining order.`);
      }
    },

    updateQty(index, delta) {
      if (!this.items[index]) return;
      this.items[index].quantity += delta;
      if (this.items[index].quantity <= 0) {
        this.items.splice(index, 1);
      }
      this.save();
    },

    remove(index) {
      if (this.items[index]) {
        this.items.splice(index, 1);
        this.save();
      }
    },

    clear() {
      this.items = [];
      this.save();
    },

    getCount() {
      return this.items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    },

    getSubtotal() {
      return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },

    updateBadges() {
      const count = this.getCount();
      const badges = document.querySelectorAll('.cart-badge-count');
      badges.forEach(b => {
        b.textContent = count;
        b.style.display = count > 0 ? 'flex' : 'none';
      });
    },

    openDrawer() {
      const drawer = document.getElementById('cartDrawerOverlay');
      if (drawer) {
        this.renderDrawer();
        drawer.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    },

    closeDrawer() {
      const drawer = document.getElementById('cartDrawerOverlay');
      if (drawer) {
        drawer.classList.remove('active');
        document.body.style.overflow = '';
      }
    },

    renderDrawer() {
      const body = document.getElementById('cartDrawerBody');
      const footer = document.getElementById('cartDrawerFooter');
      if (!body) return;

      if (this.items.length === 0) {
        body.innerHTML = `
          <div class="cart-empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            <div style="font-family:'Cormorant Garamond',serif; font-size:1.4rem; color:#F3EBDD; margin-bottom:0.5rem;">Your Cart is Empty</div>
            <p style="font-size:0.85rem; line-height:1.5;">Explore our curated Italian and international menu and select your culinary favorites.</p>
            <a href="menu.html" class="btn btn-gold btn-sm" style="margin-top:1rem; display:inline-block;" onclick="ZeeCart.closeDrawer()">Explore Menu</a>
          </div>
        `;
        if (footer) footer.style.display = 'none';
        return;
      }

      let html = '';
      this.items.forEach((item, idx) => {
        const itemSub = (item.price * item.quantity).toFixed(2);
        const optionsTxt = item.options && item.options.length ? item.options.join(' • ') : '';
        html += `
          <div class="cart-item-card">
            <img src="${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.src='assets/images/home-signature-pasta.jpg'">
            <div class="cart-item-details">
              <div class="cart-item-name">${item.name}</div>
              ${optionsTxt ? `<div class="cart-item-options">${optionsTxt}</div>` : ''}
              <div class="cart-item-price-row">
                <span class="cart-item-price">€${itemSub}</span>
                <div class="cart-qty-ctrl">
                  <button class="cart-qty-btn" onclick="ZeeCart.updateQty(${idx}, -1)">−</button>
                  <span class="cart-qty-num">${item.quantity}</span>
                  <button class="cart-qty-btn" onclick="ZeeCart.updateQty(${idx}, 1)">+</button>
                </div>
              </div>
            </div>
          </div>
        `;
      });

      body.innerHTML = html;
      if (footer) {
        footer.style.display = 'block';
        const subtotal = this.getSubtotal().toFixed(2);
        const subEl = document.getElementById('cartDrawerSubtotal');
        if (subEl) subEl.textContent = `€${subtotal}`;
      }
    }
  };
  window.ZeeCart = ZeeCart;

  // --------------------------------------------------------------------------
  // 3. DISH DETAIL & CUSTOMIZATION MODAL
  // --------------------------------------------------------------------------
  window.openDishModal = async function (dishId) {
    let dish = null;
    if (window.__zeeMenuData && window.__zeeMenuData.items) {
      dish = window.__zeeMenuData.items.find(i => i.id === dishId);
    }
    if (!dish) {
      try {
        const res = await fetch(`/api/menu/${dishId}`);
        const data = await res.json();
        if (data.success) dish = data.item;
      } catch (e) {}
    }
    if (!dish) return;

    let overlay = document.getElementById('dishModalOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'dishModalOverlay';
      overlay.className = 'dish-modal-overlay';
      document.body.appendChild(overlay);
    }

    let dietaryHtml = '';
    if (dish.dietary) {
      dish.dietary.forEach(d => {
        dietaryHtml += `<span class="badge-tag ${d.includes('Chef') ? 'badge-chef' : 'badge-diet'}">${d}</span>`;
      });
    }
    if (dish.allergens) {
      dish.allergens.forEach(a => {
        dietaryHtml += `<span class="badge-tag badge-allergen">Contains ${a}</span>`;
      });
    }

    let optionsHtml = '';
    if (dish.options && dish.options.length) {
      dish.options.forEach((opt, oIdx) => {
        optionsHtml += `
          <div class="dish-option-group">
            <div class="dish-option-label">${opt.name}</div>
            <div class="dish-option-choices">
              ${opt.choices.map((choice, cIdx) => `
                <label class="dish-choice-item">
                  <input type="radio" name="opt_${oIdx}" value="${choice}" ${choice === opt.default || cIdx === 0 ? 'checked' : ''}>
                  <span>${choice}</span>
                </label>
              `).join('')}
            </div>
          </div>
        `;
      });
    }

    overlay.innerHTML = `
      <div class="dish-modal">
        <button class="dish-modal-close" onclick="closeDishModal()">&times;</button>
        <img src="${dish.image}" alt="${dish.name}" class="dish-modal-img" onerror="this.src='assets/images/home-signature-pasta.jpg'">
        <div class="dish-modal-content">
          <div class="dish-modal-title-row">
            <h2 class="dish-modal-title">${dish.name}</h2>
            <div class="dish-modal-price">€${Number(dish.price).toFixed(2)}</div>
          </div>
          <div class="dish-modal-badges">${dietaryHtml}</div>
          <p class="dish-modal-desc">${dish.description || ''}</p>
          
          <div id="dishOptionsContainer">${optionsHtml}</div>

          <div class="dish-modal-action-bar">
            <div class="cart-qty-ctrl" style="height:44px;">
              <button class="cart-qty-btn" style="width:40px;height:44px;" onclick="modalQtyDelta(-1)">−</button>
              <span class="cart-qty-num" id="modalQtyNum" style="font-size:1.1rem;padding:0 14px;">1</span>
              <button class="cart-qty-btn" style="width:40px;height:44px;" onclick="modalQtyDelta(1)">+</button>
            </div>
            <button class="btn-add-modal" onclick="confirmModalAddToCart('${dish.id}')">Add to Cart</button>
          </div>
        </div>
      </div>
    `;

    window.__activeModalDish = dish;
    window.__activeModalQty = 1;
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  window.closeDishModal = function () {
    const overlay = document.getElementById('dishModalOverlay');
    if (overlay) overlay.classList.remove('active');
    document.body.style.overflow = '';
  };

  window.modalQtyDelta = function (delta) {
    window.__activeModalQty = Math.max(1, (window.__activeModalQty || 1) + delta);
    const numEl = document.getElementById('modalQtyNum');
    if (numEl) numEl.textContent = window.__activeModalQty;
  };

  window.confirmModalAddToCart = function (dishId) {
    const dish = window.__activeModalDish;
    if (!dish) return;

    const selectedOptions = [];
    const container = document.getElementById('dishOptionsContainer');
    if (container) {
      const checked = container.querySelectorAll('input[type="radio"]:checked');
      checked.forEach(r => selectedOptions.push(r.value));
    }

    ZeeCart.add(dish, selectedOptions, window.__activeModalQty || 1);
    closeDishModal();
  };

  // --------------------------------------------------------------------------
  // 4. INJECT GLOBAL CART DRAWER & FLOATING CONTROLS
  // --------------------------------------------------------------------------
  function injectAppComponents() {
    // 1. Cart Drawer Overlay
    if (!document.getElementById('cartDrawerOverlay')) {
      const drawerHtml = `
        <div id="cartDrawerOverlay" class="cart-drawer-overlay" onclick="if(event.target===this)ZeeCart.closeDrawer()">
          <div class="cart-drawer">
            <div class="cart-drawer-header">
              <h3 class="cart-drawer-title">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D6B878" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                Your Dining Order
              </h3>
              <button class="cart-drawer-close" onclick="ZeeCart.closeDrawer()" aria-label="Close cart">&times;</button>
            </div>
            <div class="cart-drawer-body" id="cartDrawerBody"></div>
            <div class="cart-drawer-footer" id="cartDrawerFooter">
              <div class="cart-summary-line">
                <span>Items Subtotal</span>
                <span id="cartDrawerSubtotal">€0.00</span>
              </div>
              <div class="cart-summary-line" style="font-size:0.8rem; color:#C49A45;">
                <span>Taxes & delivery calculated securely at checkout</span>
              </div>
              <a href="checkout.html" class="btn-checkout-drawer">
                Proceed to Checkout
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </a>
            </div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', drawerHtml);
    }

    // 2. Global Floating Actions: WhatsApp & Floating Cart
    if (!document.getElementById('floatingActionsContainer')) {
      const floatHtml = `
        <div class="floating-actions-container" id="floatingActionsContainer">
          <!-- WhatsApp Floating Action -->
          <a href="https://wa.me/3909129129572?text=Hello%20Zee%20Eatery,%20I%20would%20like%20to%20inquire%20about%20dining." target="_blank" rel="noopener" class="whatsapp-float-btn" aria-label="Chat on WhatsApp">
            <span class="tooltip">Chat with us</span>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.043.073.043.419-.101.824z"/>
            </svg>
          </a>

          <!-- Cart Floating Action -->
          <button class="cart-float-btn" onclick="ZeeCart.openDrawer()" aria-label="Open Cart">
            <span class="cart-badge-count" style="display:none;">0</span>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
          </button>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', floatHtml);
    }

    // 3. PWA Installation Banner
    if (!document.getElementById('pwaInstallBanner')) {
      const pwaHtml = `
        <div id="pwaInstallBanner" class="pwa-install-banner" role="dialog" aria-label="Install App">
          <div class="pwa-banner-header">
            <img src="assets/icons/icon-192.png" alt="Zee Eatery" class="pwa-banner-icon">
            <div>
              <div class="pwa-banner-title">Bring Zee Eatery Closer</div>
              <div style="font-family:'Montserrat',sans-serif;font-size:0.68rem;color:#C49A45;letter-spacing:0.1em;text-transform:uppercase;">Italian Fine Dining App</div>
            </div>
          </div>
          <p class="pwa-banner-text">Install our app for a fast, seamless way to explore our menu, place orders and reserve your table anytime.</p>
          <div class="pwa-banner-actions">
            <button class="btn-pwa-install" id="btnPwaInstallAction">Install App</button>
            <button class="btn-pwa-dismiss" id="btnPwaDismissAction">Maybe Later</button>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', pwaHtml);
    }
  }

  // --------------------------------------------------------------------------
  // 5. PWA SERVICE WORKER & INSTALL PROMPT
  // --------------------------------------------------------------------------
  let deferredPrompt = null;

  function initPwa() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js')
        .then(reg => console.log('[Zee Eatery] Service Worker registered:', reg.scope))
        .catch(err => console.log('[Zee Eatery] Service Worker registration failed:', err));
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      const dismissed = sessionStorage.getItem('zee_pwa_dismissed');
      const banner = document.getElementById('pwaInstallBanner');
      if (banner && !dismissed) {
        banner.style.display = 'block';
      }
    });

    document.addEventListener('click', (e) => {
      if (e.target && e.target.id === 'btnPwaInstallAction') {
        const banner = document.getElementById('pwaInstallBanner');
        if (banner) banner.style.display = 'none';
        if (deferredPrompt) {
          deferredPrompt.prompt();
          deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
              console.log('[Zee Eatery] User accepted PWA installation');
            }
            deferredPrompt = null;
          });
        }
      }
      if (e.target && e.target.id === 'btnPwaDismissAction') {
        const banner = document.getElementById('pwaInstallBanner');
        if (banner) banner.style.display = 'none';
        sessionStorage.setItem('zee_pwa_dismissed', 'true');
      }
    });
  }

  // --------------------------------------------------------------------------
  // DOM READY INITIALIZATION
  // --------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    injectAppComponents();
    ZeeCart.init();
    ZeeAuth.updateNavbarAuth();
    initPwa();
  });

})();
