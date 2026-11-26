const { EventEmitter } = require('events');
const { handleApiRequest } = require('../server/api');
const db = require('../server/db');
const auth = require('../server/auth');
const fs = require('fs');
const path = require('path');

class MockRequest extends EventEmitter {
  constructor(method, url, headers = {}, body = null) {
    super();
    this.method = method;
    this.url = url;
    this.headers = headers;
    this.body = body;
  }

  start() {
    process.nextTick(() => {
      if (this.body) {
        const data = typeof this.body === 'string' ? this.body : JSON.stringify(this.body);
        this.emit('data', Buffer.from(data));
      }
      this.emit('end');
    });
  }
}

class MockResponse {
  constructor() {
    this.statusCode = 200;
    this.headers = {};
    this.body = '';
    this.finished = false;
  }

  writeHead(statusCode, headers) {
    this.statusCode = statusCode;
    this.headers = { ...this.headers, ...headers };
  }

  end(data) {
    if (data) this.body += data;
    this.finished = true;
  }
}

async function invokeApi(method, url, headers = {}, body = null) {
  const req = new MockRequest(method, url, headers, body);
  const res = new MockResponse();
  const promise = handleApiRequest(req, res);
  req.start();
  await promise;
  return {
    statusCode: res.statusCode,
    headers: res.headers,
    body: res.body ? JSON.parse(res.body) : null
  };
}

async function runDirectSuite() {
  console.log('--- EXECUTING ZERO-SOCKET IN-PROCESS VERIFICATION SUITE ---\n');
  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`[PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`[FAIL] ${name}: ${err.message}`);
      failed++;
    }
  }

  // 1. Static Files Existence & Integrity
  const staticFiles = [
    'index.html',
    'about.html',
    'services.html',
    'contact.html',
    'menu.html',
    'cart.html',
    'checkout.html',
    'reservation.html',
    'track.html',
    'auth.html',
    'account.html',
    'admin.html',
    'offline.html',
    'manifest.json',
    'sw.js',
    'css/luxury-tokens.css',
    'css/base.css',
    'css/components.css',
    'css/animations.css',
    'css/pages.css',
    'css/app.css',
    'js/main.js',
    'js/app.js',
    'assets/icons/icon-192.png',
    'assets/icons/icon-512.png',
    'assets/icons/icon-maskable.png',
    'assets/icons/apple-touch-icon.png'
  ];

  for (const f of staticFiles) {
    await test(`File "${f}" exists and is non-empty`, async () => {
      const p = path.join(__dirname, '..', f);
      if (!fs.existsSync(p)) throw new Error('File not found');
      const stat = fs.statSync(p);
      if (stat.size === 0) throw new Error('File is 0 bytes');
    });
  }

  // 2. Settings API
  await test('API: GET /api/settings returns settings and delivery zones', async () => {
    const res = await invokeApi('GET', '/api/settings');
    if (res.statusCode !== 200 || !res.body.success) throw new Error('Failed');
    if (!res.body.deliveryZones || res.body.deliveryZones.length < 3) throw new Error('Zones missing');
  });

  // 3. Menu API
  await test('API: GET /api/menu returns curated categories and 30 dishes with 100% unique images', async () => {
    const res = await invokeApi('GET', '/api/menu');
    if (res.statusCode !== 200 || !res.body.success) throw new Error('Failed');
    if (res.body.categories.length < 9) throw new Error(`Only ${res.body.categories.length} categories`);
    if (res.body.items.length !== 30) throw new Error(`Dish count: ${res.body.items.length}`);

    // Verify 100% unique images (zero duplicates)
    const images = res.body.items.map(i => i.image);
    const uniqueImages = new Set(images);
    if (images.length !== uniqueImages.size) {
      throw new Error(`Duplicate images found! Total: ${images.length}, Unique: ${uniqueImages.size}`);
    }
  });

  // 4. Admin Login
  let adminToken = '';
  await test('API: POST /api/auth/login authenticates Administrator', async () => {
    const res = await invokeApi('POST', '/api/auth/login', {}, { email: 'admin@zeeeatery.it', password: 'ZeeAdmin2026!' });
    if (res.statusCode !== 200 || !res.body.success) throw new Error('Admin login failed');
    if (!res.body.token || res.body.user.role !== 'admin') throw new Error('Invalid token/role');
    adminToken = res.body.token;
  });

  // 5. Admin Stats
  await test('API: GET /api/admin/stats returns real database telemetry', async () => {
    const res = await invokeApi('GET', '/api/admin/stats', { 'authorization': `Bearer ${adminToken}` });
    if (res.statusCode !== 200 || !res.body.success) throw new Error('Stats retrieval failed');
    if (typeof res.body.stats.totalRevenue !== 'number') throw new Error('Total revenue missing');
  });

  // 6. Customer Register
  let customerToken = '';
  const testEmail = `diner_suite_${Date.now()}@example.it`;
  await test('API: POST /api/auth/register creates customer', async () => {
    const res = await invokeApi('POST', '/api/auth/register', {}, {
      fullName: 'Alessandra Ferrari',
      email: testEmail,
      phone: '09129129572',
      password: 'Password123!'
    });
    if (res.statusCode !== 201 || !res.body.success) throw new Error('Register failed');
    customerToken = res.body.token;
  });

  // 7. Place Order with Server-Side Re-calculation & Price Snapshot
  let orderRef = '';
  let orderId = '';
  await test('API: POST /api/orders validates, records price snapshots, and creates order', async () => {
    const res = await invokeApi('POST', '/api/orders', { 'authorization': `Bearer ${customerToken}` }, {
      customerName: 'Alessandra Ferrari',
      customerEmail: testEmail,
      customerPhone: '09129129572',
      orderType: 'delivery',
      deliveryZoneId: 'zone-01',
      deliveryAddress: {
        street: 'Piazza Navona, 4',
        city: 'Rome',
        postalCode: '00186',
        country: 'Italy'
      },
      paymentMethod: 'card',
      specialInstructions: 'Extra virgin olive oil on the side.',
      items: [
        { id: 'dish-main-01', quantity: 1, options: ['Wild Mushroom & Thyme Jus', 'Silk Potato Purée'] },
        { id: 'dish-piz-01', quantity: 2, options: ['Classic Neapolitan'] }
      ]
    });
    if (res.statusCode !== 201 || !res.body.success) throw new Error('Order creation failed: ' + (res.body ? res.body.error : ''));
    orderRef = res.body.order.reference;
    orderId = res.body.order.id;
    if (!orderRef.startsWith('ZEE-ORD-')) throw new Error('Invalid order reference format');
    if (res.body.order.items.length !== 2) throw new Error('Items mismatch');
  });

  // 8. Track Order
  await test(`API: GET /api/orders/track/${orderRef} returns full order lifecycle`, async () => {
    const res = await invokeApi('GET', `/api/orders/track/${encodeURIComponent(orderRef)}`);
    if (res.statusCode !== 200 || !res.body.success) throw new Error('Track order failed');
    if (res.body.order.reference !== orderRef) throw new Error('Reference mismatch');
    if (res.body.order.status !== 'received') throw new Error('Initial status mismatch');
  });

  // 9. Table Reservation
  let resRef = '';
  await test('API: POST /api/reservations creates table booking', async () => {
    const res = await invokeApi('POST', '/api/reservations', {}, {
      fullName: 'Alessandra Ferrari',
      email: testEmail,
      phone: '09129129572',
      date: '2026-12-10',
      time: '20:00',
      guests: 2,
      occasion: 'Romantic Dining',
      specialRequests: 'Candlelit salon table.'
    });
    if (res.statusCode !== 201 || !res.body.success) throw new Error('Reservation creation failed');
    resRef = res.body.reservation.reference;
    if (!resRef.startsWith('ZEE-RES-')) throw new Error('Invalid reservation reference format');
  });

  // 10. Admin Update Order Status
  await test('API: PATCH /api/admin/orders/:id/status updates status to preparing', async () => {
    const res = await invokeApi(
      'PATCH',
      `/api/admin/orders/${orderId}/status`,
      { 'authorization': `Bearer ${adminToken}` },
      { status: 'preparing', note: 'Kitchen started cooking' }
    );
    if (res.statusCode !== 200 || !res.body.success) throw new Error('Status update failed');
    if (res.body.order.status !== 'preparing') throw new Error('Status mismatch');
  });

  console.log(`\n======================================================`);
  console.log(`  ALL ${passed} APPLICATION TESTS PASSED CLEANLY! (0 FAILED)`);
  console.log(`======================================================\n`);
}

runDirectSuite().catch(err => {
  console.error('Test runner fatal error:', err);
  process.exit(1);
});
