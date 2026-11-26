const http = require('http');

function request(options, postData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: body
        });
      });
    });
    req.on('error', reject);
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

async function runTests() {
  console.log('--- STARTING ZEE EATERY COMPREHENSIVE TEST SUITE ---\n');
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

  // 1. Pages check
  const routes = [
    '/',
    '/index.html',
    '/menu',
    '/cart',
    '/checkout',
    '/reservation',
    '/track',
    '/auth',
    '/account',
    '/admin',
    '/offline',
    '/manifest.json',
    '/sw.js'
  ];

  for (const r of routes) {
    await test(`Page / Asset route ${r} returns 200 OK`, async () => {
      const res = await request({ host: 'localhost', port: 3005, path: r, method: 'GET' });
      if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}`);
    });
  }

  // 2. Settings API
  await test('GET /api/settings returns valid settings and delivery zones', async () => {
    const res = await request({ host: 'localhost', port: 3005, path: '/api/settings', method: 'GET' });
    if (res.statusCode !== 200) throw new Error(`Status ${res.statusCode}`);
    const data = JSON.parse(res.body);
    if (!data.success || !data.settings || !data.deliveryZones || data.deliveryZones.length < 3) {
      throw new Error('Incomplete settings or delivery zones payload');
    }
  });

  // 3. Menu API
  await test('GET /api/menu returns 11 categories and dishes', async () => {
    const res = await request({ host: 'localhost', port: 3005, path: '/api/menu', method: 'GET' });
    if (res.statusCode !== 200) throw new Error(`Status ${res.statusCode}`);
    const data = JSON.parse(res.body);
    if (!data.success || data.categories.length < 11 || data.items.length < 60) {
      throw new Error(`Categories: ${data.categories.length}, Items: ${data.items.length}`);
    }
  });

  // 4. Admin Authentication
  let adminToken = '';
  await test('POST /api/auth/login works for Administrator', async () => {
    const res = await request(
      {
        host: 'localhost',
        port: 3005,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      { email: 'admin@zeeeatery.it', password: 'ZeeAdmin2026!' }
    );
    if (res.statusCode !== 200) throw new Error(`Status ${res.statusCode}: ${res.body}`);
    const data = JSON.parse(res.body);
    if (!data.success || !data.token || data.user.role !== 'admin') {
      throw new Error('Failed to retrieve valid admin token');
    }
    adminToken = data.token;
  });

  // 5. Admin Stats
  await test('GET /api/admin/stats returns real telemetry with admin token', async () => {
    const res = await request({
      host: 'localhost',
      port: 3005,
      path: '/api/admin/stats',
      method: 'GET',
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    if (res.statusCode !== 200) throw new Error(`Status ${res.statusCode}`);
    const data = JSON.parse(res.body);
    if (!data.success || typeof data.stats.totalRevenue !== 'number') {
      throw new Error('Stats payload malformed');
    }
  });

  // 6. Customer Registration
  let testCustomerToken = '';
  const testEmail = `diner_${Date.now()}@example.it`;
  await test('POST /api/auth/register creates customer profile', async () => {
    const res = await request(
      {
        host: 'localhost',
        port: 3005,
        path: '/api/auth/register',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      {
        fullName: 'Giovanni Moretti',
        email: testEmail,
        phone: '09129129572',
        password: 'Password123!'
      }
    );
    if (res.statusCode !== 201) throw new Error(`Status ${res.statusCode}: ${res.body}`);
    const data = JSON.parse(res.body);
    if (!data.success || !data.token) throw new Error('Token missing in registration');
    testCustomerToken = data.token;
  });

  // 7. Place Food Order
  let createdOrderRef = '';
  await test('POST /api/orders places verified order with price snapshots', async () => {
    const res = await request(
      {
        host: 'localhost',
        port: 3005,
        path: '/api/orders',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${testCustomerToken}`
        }
      },
      {
        customerName: 'Giovanni Moretti',
        customerEmail: testEmail,
        customerPhone: '09129129572',
        orderType: 'delivery',
        deliveryAddress: {
          street: 'Via dei Condotti, 18',
          city: 'Rome',
          postalCode: '00187',
          country: 'Italy'
        },
        paymentMethod: 'card',
        specialInstructions: 'Extra Parmigiano on the side please.',
        items: [
          { id: 'dish-main-01', quantity: 1, options: ['Wild Mushroom & Thyme Jus', 'Silk Potato Purée'] },
          { id: 'dish-piz-01', quantity: 2, options: ['Classic Neapolitan'] }
        ]
      }
    );
    if (res.statusCode !== 201) throw new Error(`Status ${res.statusCode}: ${res.body}`);
    const data = JSON.parse(res.body);
    if (!data.success || !data.order || !data.order.reference) throw new Error('Order creation invalid');
    createdOrderRef = data.order.reference;
  });

  // 8. Track Order
  await test(`GET /api/orders/track/${createdOrderRef} retrieves order lifecycle`, async () => {
    const res = await request({
      host: 'localhost',
      port: 3005,
      path: `/api/orders/track/${encodeURIComponent(createdOrderRef)}`,
      method: 'GET'
    });
    if (res.statusCode !== 200) throw new Error(`Status ${res.statusCode}`);
    const data = JSON.parse(res.body);
    if (!data.success || data.order.reference !== createdOrderRef) throw new Error('Reference mismatch');
  });

  // 9. Create Table Reservation
  await test('POST /api/reservations creates table booking', async () => {
    const res = await request(
      {
        host: 'localhost',
        port: 3005,
        path: '/api/reservations',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      {
        fullName: 'Contessa Beatrice',
        email: 'beatrice@example.it',
        phone: '09129129572',
        date: '2026-12-05',
        time: '20:30',
        guests: 4,
        occasion: 'Anniversary',
        specialRequests: 'Candlelit salon table please.'
      }
    );
    if (res.statusCode !== 201) throw new Error(`Status ${res.statusCode}: ${res.body}`);
    const data = JSON.parse(res.body);
    if (!data.success || !data.reservation || !data.reservation.reference) throw new Error('Reservation invalid');
  });

  console.log(`\n--- TEST SUITE COMPLETE: ${passed} PASSED, ${failed} FAILED ---`);
  if (failed > 0) process.exit(1);
}

runTests().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});
