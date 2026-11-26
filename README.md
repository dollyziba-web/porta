# ZEE EATERY — Full-Stack Restaurant Web Application & PWA

**Zee Eatery** is a production-ready, full-stack luxury restaurant web application and installable Progressive Web App (PWA) set in **Italy**. It blends the timeless elegance of Italian fine dining with a modern digital restaurant platform, featuring an online food ordering system, table reservation engine, customer authentication & account dashboard, and a protected restaurant administration suite.

---

## 🌟 Key Application Capabilities

1. **Preserved Luxury Identity & 5 Original Public Pages**:
   - **Home (`index.html`)**: Features the full-viewport cinematic background photograph of the woman dining on the right, left-aligned typography with letter-by-letter rising and continuous floating animations, signature dishes, Sommelier experience, and reservation CTAs.
   - **About Us (`about.html`)**: The founder's story, brand persona, and core dining principles.
   - **Our Services (`services.html`)**: Fine Dining, Private Dining, Weddings & Celebrations, Corporate Events, Catering, and Takeaway.
   - **Gallery (`gallery.html`)**: Interactive category-filtered gallery with a modal lightbox.
   - **Contact Us (`contact.html`)**: Inquiries, interactive location details, and direct contact.

2. **Complete Online Food Ordering System (`/menu`)**:
   - 11 Food Categories: Appetizers, Soups, Salads, Main Courses, Biryani and Rice, Seafood, Pizza, Pasta, Desserts, Beverages, Hot Beverages.
   - 69 curated Italian and international dishes with realistic EUR (€) pricing and high-resolution food photography.
   - Interactive search, category tabs, and dietary filter tags (Chef's Special, Vegetarian, Halal, Gluten-Free).
   - Dish detail modal with portion options, sauce choices, preparation requests, allergen information, and live price calculation.

3. **Global Luxury Shopping Cart & Drawer (`/cart`)**:
   - Slide-over drawer accessible from any page via navigation or floating cart button.
   - Dedicated full-page review at `/cart`.
   - Real-time quantity adjustments, item removal, and persistent storage across pages.
   - Client-side subtotal calculation with strict server-side price re-validation.

4. **Dedicated Checkout System (`/checkout`)**:
   - **Fulfillment**: Gourmet Delivery vs. Restaurant Collection (Pickup).
   - **Italian Delivery Zones**: Integrated zone selector (e.g. Centro Storico, North Sector, South Sector, Panoramic Villas) with dynamic minimum order values and delivery fee calculations.
   - **Pickup**: Operating hours time slot selection.
   - **Customer Information**: Full name, email, telephone, address, and special preparation requests.
   - **Payment Architecture**:
     - Online Card Payment (Stripe simulator / Card credentials handling).
     - Pay at Restaurant upon collection.
     - Cash on Delivery (COD).

5. **Real-Time Order Tracking (`/track`)**:
   - Search by unique order reference (`ZEE-ORD-...`).
   - Visual progress timeline matching order lifecycle:
     - **Takeaway**: Received &rarr; Confirmed &rarr; In Kitchen &rarr; Ready for Collection &rarr; Collected.
     - **Delivery**: Received &rarr; Confirmed &rarr; In Kitchen &rarr; Out for Delivery &rarr; Delivered.
   - Complete itemized breakdown, payment status, and timestamp history.

6. **Table Reservation System (`/reservation`)**:
   - Dedicated booking interface with date picker (validated against restaurant opening days), time slot selector, guest count (1 to 30), occasion selection, and dietary/seating preferences.
   - Generates unique reservation reference (`ZEE-RES-...`).
   - Integrated with admin approval/management workflow.

7. **Customer Accounts & Dashboard (`/account`)**:
   - **Overview**: Personal welcome, order metrics, reservation summary.
   - **My Orders**: Complete order history, live status badges, reorder functionality (re-adds items to cart at current menu prices).
   - **My Reservations**: Scheduled bookings with self-service cancellation.
   - **Saved Addresses**: Delivery destinations for 1-click checkout.
   - **Profile Settings**: Contact details and secure password changes.

8. **Restaurant Administrator Operations Suite (`/admin`)**:
   - Protected by server-side role-based access control (RBAC).
   - **Executive Dashboard**: Real database metrics (Total Revenue, Orders count, New/Preparing Orders, Table Reservations, Customer Registrations, Activity Logs).
   - **Orders Management**: Live search, filtering by status/type/payment, order detail inspector, status updater, internal notes.
   - **Reservations Management**: Approve, confirm, reschedule, or cancel bookings.
   - **Menu & Price Management**: Add dishes, edit descriptions, adjust prices in EUR, toggle availability, feature dishes.
   - **Category Management**: Add, reorder, and activate/deactivate categories.
   - **Delivery Management**: Configure Italian delivery zones, minimum order amounts, and delivery fees.
   - **Customer Management**: View registered patrons and their dining history.
   - **Restaurant Settings**: Manage operating hours, telephone (`09129129572`), email (`dollyziba@gmail.com`), location (`Italy`), tax rates, and delivery/pickup toggles.

9. **Progressive Web App (PWA) & Offline Resilience**:
   - Web App Manifest (`manifest.json`) with luxury theme colors (`#100A07`), standalone display, and home-screen shortcuts.
   - Service Worker (`sw.js`) pre-caching the application shell and static assets.
   - Custom luxury gold monogram icons: 192&times;192, 512&times;512, maskable, apple-touch-icon, and SVG.
   - Branded offline fallback page (`offline.html`) when network connectivity is lost.
   - Subtle install banner ("Bring Zee Eatery Closer") for desktop and mobile browsers.

10. **Floating WhatsApp Concierge**:
    - Persistent floating button on the bottom-right linking directly to `09129129572` (`https://wa.me/3909129129572`) with "Chat with us" tooltip.

---

## 🔒 Security & Data Architecture

- **Password Security**: Salted `PBKDF2` password hashing (`crypto.pbkdf2Sync`) with 10,000 iterations and unique per-user cryptographically random salts.
- **Authentication**: Stateless HMAC-SHA256 JWT tokens.
- **Data Integrity**: Price snapshots stored at time of order creation in `data/zee_eatery.json` with automatic backup and atomic disk writes (`write-temp -> rename`).
- **Authorization**: Strict separation between `customer` and `admin` roles.

---

## 🛠️ Initial Credentials & Configuration

### Administrator Account
- **URL**: `http://localhost:3005/admin` or `/auth`
- **Email**: `admin@zeeeatery.it`
- **Password**: `ZeeAdmin2026!`
*(Administrators can update this password at any time via the admin portal).*

### Test Customer Account
- **URL**: `http://localhost:3005/auth`
- **Email**: `dollyziba@gmail.com`
- **Password**: `Customer123!`

---

## 🚀 Running the Application

### 1. Start Local Server
```bash
node server.js
```
The server will start on port `3005`:
- Public Website & Ordering: **http://localhost:3005**
- Menu & Food Ordering: **http://localhost:3005/menu**
- Table Reservations: **http://localhost:3005/reservation**
- Customer Dashboard: **http://localhost:3005/account**
- Restaurant Admin Suite: **http://localhost:3005/admin**

### 2. Run Verification Test Suite
```bash
node scripts/direct-test.js
```
Runs the 37-point automated verification suite verifying all routes, database persistence, authentication, order creation, price snapshots, and admin workflows.

---

## 📂 Directory Structure

```
port/
├── data/
│   └── zee_eatery.json         # Persistent JSON database (Profiles, Orders, Dishes, etc.)
├── server/
│   ├── auth.js                 # PBKDF2 hashing, JWT signing, reference generator
│   ├── db.js                   # Database models, CRUD, seeding, atomic file writer
│   └── api.js                  # REST API handlers (/api/auth, /api/orders, /api/admin, etc.)
├── css/
│   ├── luxury-tokens.css       # Core color & spacing design tokens
│   ├── base.css                # Base styling & typography
│   ├── components.css          # Buttons, forms, modals, cards
│   ├── animations.css          # Hero letter-level rise & scroll reveals
│   ├── pages.css               # Homepage & existing editorial layouts
│   └── app.css                 # Web App, Drawer, Modal & PWA extensions
├── js/
│   ├── main.js                 # Header scroll, mobile drawer, toast engine
│   ├── hero-anim.js            # Hero letter-by-letter stagger & continuous float
│   ├── gallery.js              # Gallery category filters & lightbox
│   ├── forms.js                # Contact form validation
│   └── app.js                  # Cart engine, Auth state, Modal controller, PWA install
├── assets/
│   ├── icons/                  # 192px, 512px, maskable, apple-touch-icon, svg
│   └── images/                 # Curated Italian fine dining dish & atmosphere photos
├── scripts/
│   ├── generate-icons.js       # Pure Node.js PNG icon generator
│   ├── update-pages-nav.js     # Navigation injector across original 5 pages
│   └── direct-test.js          # In-process test suite
├── index.html                  # Preserved Homepage with exact full-screen hero
├── about.html                  # Preserved About Us page
├── services.html               # Preserved Our Services page
├── gallery.html                # Preserved Gallery page
├── contact.html                # Preserved Contact Us page
├── menu.html                   # Food Menu & Online Ordering (/menu)
├── cart.html                   # Dedicated Shopping Cart (/cart)
├── checkout.html               # Gourmet Checkout & Payment (/checkout)
├── track.html                  # Real-Time Order Tracking (/track)
├── reservation.html            # Table Reservation System (/reservation)
├── auth.html                   # Customer Sign In & Registration (/auth)
├── account.html                # Customer Dashboard (/account)
├── admin.html                  # Protected Restaurant Admin Suite (/admin)
├── offline.html                # PWA Branded Offline Fallback (/offline)
├── manifest.json               # Web App Manifest
├── sw.js                       # Service Worker for PWA & Offline Caching
├── server.js                   # Node.js Full-Stack HTTP Server & Router
└── package.json
```
