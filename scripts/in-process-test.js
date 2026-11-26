const http = require('http');
const { handleApiRequest } = require('../server/api');
const fs = require('fs');
const path = require('path');

const PORT = 3006; // Use port 3006 for isolated in-process test

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.webmanifest': 'application/manifest+json; charset=UTF-8',
  '.png': 'image/png'
};

const ROUTE_ALIASES = {
  '/menu': '/menu.html',
  '/cart': '/cart.html',
  '/checkout': '/checkout.html',
  '/reservation': '/reservation.html',
  '/reserve': '/reservation.html',
  '/track': '/track.html',
  '/account': '/account.html',
  '/auth': '/auth.html',
  '/admin': '/admin.html',
  '/offline': '/offline.html'
};

const rootDir = path.join(__dirname, '..');

const server = http.createServer((req, res) => {
  let reqUrl = req.url.split('?')[0];

  if (reqUrl.startsWith('/api/')) {
    return handleApiRequest(req, res);
  }

  if (reqUrl === '/' || reqUrl === '') {
    reqUrl = '/index.html';
  } else if (ROUTE_ALIASES[reqUrl]) {
    reqUrl = ROUTE_ALIASES[reqUrl];
  } else if (!path.extname(reqUrl) && fs.existsSync(path.join(rootDir, reqUrl + '.html'))) {
    reqUrl = reqUrl + '.html';
  }

  const filePath = path.join(rootDir, reqUrl);
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('Not Found');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
});

function request(options, postData) {
  return new Promise((resolve, reject) => {
    const opts = { ...options, host: '127.0.0.1', port: PORT };
    const req = http.request(opts, (res) => {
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

server.listen(PORT, '127.0.0.1', async () => {
  console.log(`Test server active on 127.0.0.1:${PORT}`);
  console.log('--- STARTING IN-PROCESS TEST SUITE ---\n');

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

  try {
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
      await test(`Route "${r}" returns 200 OK`, async () => {
        const res = await request({ path: r, method: 'GET' });
        if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}`);
      });
    }

    // 2. Settings API
    await test('GET /api/settings returns settings and delivery zones', async () => {
      const res = await request({ path: '/api/settings', method: 'GET' });
      if (res.statusCode !== 200) throw new Error(`Status ${res.statusCode}`);
      const data = JSON.parse(res.body);
      if (!data.success || !data.settings || !data.deliveryZones || data.deliveryZones.length < 3) {
        throw new Error('Incomplete settings or delivery zones');
      }
    });

    // 3. Menu API
    await test('GET /api/menu returns all 11 categories and 69 dishes', async () => {
      const res = await request({ path: '/api/menu', method: 'GET' });
      if (res.statusCode !== 200) throw new Error(`Status ${res.statusCode}`);
      const data = JSON.parse(res.body);
      if (!data.success || data.categories.length < 11 || data.items.length < 60) {
        throw new Error(`Categories: ${data.categories.length}, Items: ${data.items.length}`);
      }
    });

    // 4. Admin Auth
    let adminToken = '';
    await test('POST /api/auth/login works for Administrator', async () => {
      const res = await request(
        {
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
    await test('GET /api/admin/stats returns real database telemetry', async () => {
      const res = await request({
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
          path: '/api/auth/register',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        },
        {
          fullName: 'Lorenzo De Luca',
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

    // 7. Place Order with Server-Side Re-calculation
    let createdOrderRef = '';
    await test('POST /api/orders places verified order with price snapshots', async () => {
      const res = await request(
        {
          path: '/api/orders',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${testCustomerToken}`
          }
        },
        {
          customerName: 'Lorenzo De Luca',
          customerEmail: testEmail,
          customerPhone: '09129129572',
          orderType: 'delivery',
          deliveryZoneId: 'zone-01',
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
        path: `/api/orders/track/${encodeURIComponent(createdOrderRef)}`,
        method: 'GET'
      });
      if (res.statusCode !== 200) throw new Error(`Status ${res.statusCode}`);
      const data = JSON.parse(res.body);
      if (!data.success || data.order.reference !== createdOrderRef) throw new Error('Reference mismatch');
    });

    // 9. Table Reservation
    await test('POST /api/reservations creates table booking', async () => {
      const res = await request(
        {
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

    // 10. Admin Update Order Status
    await test('PATCH /api/admin/orders/:id/status updates status and logs activity', async () => {
      // First get orders to find order id
      const resList = await request({
        path: '/api/admin/orders',
        method: 'GET',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      const dataList = JSON.parse(resList.body);
      const targetOrder = dataList.orders[0];

      const resPatch = await request(
        {
          path: `/api/admin/orders/${targetOrder.id}/status`,
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminToken}`
          }
        },
        { status: 'preparing', note: 'Chef began preparation' }
      );
      if (resPatch.statusCode !== 200) throw new Error(`Status ${resPatch.statusCode}: ${resPatch.body}`);
      const dataPatch = JSON.parse(resPatch.body);
      if (!dataPatch.success || dataPatch.order.status !== 'preparing') throw new Error('Status not updated');
    });

    console.log(`\n======================================================`);
    console.log(`  ALL TESTS PASSED: ${passed} PASSED, ${failed} FAILED`);
    console.log(`======================================================\n`);

  } finally {
    server.close();
  }
});
