const url = require('url');
const auth = require('./auth');
const db = require('./db');

// Helper to parse JSON body
function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 5 * 1024 * 1024) { // 5MB limit
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!body.trim()) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error('Invalid JSON format'));
      }
    });
    req.on('error', reject);
  });
}

// Helper to send JSON responses
function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=UTF-8',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
}

// Authentication middleware helper
function authenticateRequest(req) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  const payload = auth.verifyToken(token);
  if (!payload || !payload.userId) return null;
  const user = db.findUserById(payload.userId);
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    role: user.role
  };
}

async function handleApiRequest(req, res) {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method.toUpperCase();

  // Handle CORS Pre-flight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }

  try {
    // ------------------------------------------------------------------------
    // 1. AUTHENTICATION ROUTES
    // ------------------------------------------------------------------------
    if (pathname === '/api/auth/register' && method === 'POST') {
      const body = await parseJsonBody(req);
      if (!body.email || !body.password || !body.fullName) {
        return sendJson(res, 400, { success: false, error: 'Name, email, and password are required.' });
      }
      if (body.password.length < 6) {
        return sendJson(res, 400, { success: false, error: 'Password must be at least 6 characters.' });
      }
      const existing = db.findUserByEmail(body.email);
      if (existing) {
        return sendJson(res, 409, { success: false, error: 'An account with this email already exists.' });
      }

      const salt = auth.generateSalt();
      const passwordHash = auth.hashPassword(body.password, salt);
      const user = db.createUser({
        email: body.email,
        fullName: body.fullName,
        phone: body.phone || '',
        role: 'customer',
        passwordHash,
        salt
      });

      const token = auth.generateToken({ userId: user.id, role: user.role, email: user.email });
      return sendJson(res, 201, {
        success: true,
        token,
        user: { id: user.id, email: user.email, fullName: user.fullName, phone: user.phone, role: user.role }
      });
    }

    if (pathname === '/api/auth/login' && method === 'POST') {
      const body = await parseJsonBody(req);
      if (!body.email || !body.password) {
        return sendJson(res, 400, { success: false, error: 'Email and password are required.' });
      }

      const user = db.findUserByEmail(body.email);
      if (!user) {
        return sendJson(res, 401, { success: false, error: 'Invalid email or password.' });
      }

      const isValid = auth.verifyPassword(body.password, user.passwordHash, user.salt);
      if (!isValid) {
        return sendJson(res, 401, { success: false, error: 'Invalid email or password.' });
      }

      const token = auth.generateToken({ userId: user.id, role: user.role, email: user.email });
      return sendJson(res, 200, {
        success: true,
        token,
        user: { id: user.id, email: user.email, fullName: user.fullName, phone: user.phone, role: user.role }
      });
    }

    if (pathname === '/api/auth/me' && method === 'GET') {
      const user = authenticateRequest(req);
      if (!user) {
        return sendJson(res, 401, { success: false, error: 'Unauthorized. Please sign in.' });
      }
      const fullProfile = db.findUserById(user.id);
      return sendJson(res, 200, {
        success: true,
        user: {
          id: fullProfile.id,
          email: fullProfile.email,
          fullName: fullProfile.fullName,
          phone: fullProfile.phone,
          role: fullProfile.role,
          addresses: fullProfile.addresses || []
        }
      });
    }

    if (pathname === '/api/auth/profile' && method === 'PUT') {
      const user = authenticateRequest(req);
      if (!user) return sendJson(res, 401, { success: false, error: 'Unauthorized.' });
      const body = await parseJsonBody(req);

      const updates = {};
      if (body.fullName) updates.fullName = body.fullName.trim();
      if (body.phone !== undefined) updates.phone = body.phone.trim();
      if (body.addresses) updates.addresses = body.addresses;

      const updated = db.updateUser(user.id, updates);
      return sendJson(res, 200, {
        success: true,
        user: {
          id: updated.id,
          email: updated.email,
          fullName: updated.fullName,
          phone: updated.phone,
          role: updated.role,
          addresses: updated.addresses
        }
      });
    }

    if (pathname === '/api/auth/change-password' && method === 'POST') {
      const user = authenticateRequest(req);
      if (!user) return sendJson(res, 401, { success: false, error: 'Unauthorized.' });
      const body = await parseJsonBody(req);

      const fullUser = db.findUserById(user.id);
      if (!auth.verifyPassword(body.currentPassword, fullUser.passwordHash, fullUser.salt)) {
        return sendJson(res, 400, { success: false, error: 'Incorrect current password.' });
      }
      if (!body.newPassword || body.newPassword.length < 6) {
        return sendJson(res, 400, { success: false, error: 'New password must be at least 6 characters.' });
      }

      const newSalt = auth.generateSalt();
      const newHash = auth.hashPassword(body.newPassword, newSalt);
      db.updateUser(user.id, { salt: newSalt, passwordHash: newHash });

      return sendJson(res, 200, { success: true, message: 'Password updated successfully.' });
    }

    if (pathname === '/api/auth/forgot-password' && method === 'POST') {
      const body = await parseJsonBody(req);
      return sendJson(res, 200, {
        success: true,
        message: 'If an account exists with this email, password recovery instructions have been dispatched.'
      });
    }

    // ------------------------------------------------------------------------
    // 2. PUBLIC RESTAURANT SETTINGS & MENU
    // ------------------------------------------------------------------------
    if (pathname === '/api/settings' && method === 'GET') {
      const settings = db.getSettings();
      const zones = db.getDeliveryZones();
      return sendJson(res, 200, {
        success: true,
        settings,
        deliveryZones: zones.filter(z => z.isActive)
      });
    }

    if (pathname === '/api/menu' && method === 'GET') {
      const categories = db.getCategories().filter(c => c.isActive);
      const items = db.getMenuItems(false);
      return sendJson(res, 200, {
        success: true,
        categories,
        items
      });
    }

    if (pathname.startsWith('/api/menu/') && method === 'GET') {
      const id = pathname.replace('/api/menu/', '');
      const item = db.getMenuItemById(id);
      if (!item) return sendJson(res, 404, { success: false, error: 'Dish not found.' });
      return sendJson(res, 200, { success: true, item });
    }

    // ------------------------------------------------------------------------
    // 3. ORDERS & TRACKING
    // ------------------------------------------------------------------------
    if (pathname === '/api/orders' && method === 'POST') {
      const body = await parseJsonBody(req);
      const user = authenticateRequest(req); // Optional for guest checkout

      if (!body.customerName || !body.customerEmail || !body.customerPhone) {
        return sendJson(res, 400, { success: false, error: 'Full name, email, and phone are required.' });
      }
      if (!body.items || !body.items.length) {
        return sendJson(res, 400, { success: false, error: 'Your cart is empty.' });
      }

      if (user) {
        body.customerId = user.id;
      }

      try {
        const order = db.createOrder(body);
        return sendJson(res, 201, {
          success: true,
          message: 'Order received successfully.',
          order
        });
      } catch (err) {
        return sendJson(res, 400, { success: false, error: err.message });
      }
    }

    if (pathname.startsWith('/api/orders/track/') && method === 'GET') {
      const refOrId = decodeURIComponent(pathname.replace('/api/orders/track/', '')).trim();
      const order = db.getOrderByIdOrRef(refOrId);
      if (!order) {
        return sendJson(res, 404, { success: false, error: 'Order reference not found.' });
      }
      return sendJson(res, 200, { success: true, order });
    }

    if (pathname === '/api/customer/orders' && method === 'GET') {
      const user = authenticateRequest(req);
      if (!user) return sendJson(res, 401, { success: false, error: 'Unauthorized.' });
      const orders = db.getOrders({ customerId: user.id });
      return sendJson(res, 200, { success: true, orders });
    }

    // Reorder: returns verified current dishes and options for cart insertion
    if (pathname.startsWith('/api/customer/orders/') && pathname.endsWith('/reorder') && method === 'POST') {
      const user = authenticateRequest(req);
      if (!user) return sendJson(res, 401, { success: false, error: 'Unauthorized.' });
      const orderId = pathname.split('/')[4];
      const order = db.getOrderByIdOrRef(orderId);
      if (!order || order.customerId !== user.id) {
        return sendJson(res, 404, { success: false, error: 'Order not found.' });
      }

      // Revalidate items against current menu items
      const cartItems = [];
      const unavailable = [];
      for (const item of order.items) {
        const currentDish = db.getMenuItemById(item.menuItemId);
        if (currentDish && currentDish.isAvailable) {
          cartItems.push({
            id: currentDish.id,
            name: currentDish.name,
            price: currentDish.price,
            image: currentDish.image,
            quantity: item.quantity,
            options: item.options || []
          });
        } else {
          unavailable.push(item.name);
        }
      }

      return sendJson(res, 200, {
        success: true,
        cartItems,
        unavailableNotice: unavailable.length ? `Some previous items are currently unavailable: ${unavailable.join(', ')}` : null
      });
    }

    // ------------------------------------------------------------------------
    // 4. RESERVATIONS
    // ------------------------------------------------------------------------
    if (pathname === '/api/reservations' && method === 'POST') {
      const body = await parseJsonBody(req);
      const user = authenticateRequest(req);

      if (!body.fullName || !body.email || !body.phone || !body.date || !body.time) {
        return sendJson(res, 400, { success: false, error: 'Name, email, phone, date, and time are required.' });
      }

      if (user) {
        body.customerId = user.id;
      }

      try {
        const resv = db.createReservation(body);
        return sendJson(res, 201, {
          success: true,
          message: 'Table reservation request received.',
          reservation: resv
        });
      } catch (err) {
        return sendJson(res, 400, { success: false, error: err.message });
      }
    }

    if (pathname === '/api/customer/reservations' && method === 'GET') {
      const user = authenticateRequest(req);
      if (!user) return sendJson(res, 401, { success: false, error: 'Unauthorized.' });
      const list = db.getReservations({ customerId: user.id });
      return sendJson(res, 200, { success: true, reservations: list });
    }

    if (pathname.startsWith('/api/customer/reservations/') && pathname.endsWith('/cancel') && method === 'POST') {
      const user = authenticateRequest(req);
      if (!user) return sendJson(res, 401, { success: false, error: 'Unauthorized.' });
      const resId = pathname.split('/')[4];
      const updated = db.updateReservationStatus(resId, 'cancelled', 'Cancelled by customer', user.email);
      if (!updated) return sendJson(res, 404, { success: false, error: 'Reservation not found.' });
      return sendJson(res, 200, { success: true, reservation: updated });
    }

    // ------------------------------------------------------------------------
    // 5. PAYMENT PROCESSING SIMULATION & CONFIRMATION
    // ------------------------------------------------------------------------
    if (pathname === '/api/payments/confirm' && method === 'POST') {
      const body = await parseJsonBody(req);
      if (!body.orderId) {
        return sendJson(res, 400, { success: false, error: 'Order ID required.' });
      }
      const order = db.getOrderByIdOrRef(body.orderId);
      if (!order) return sendJson(res, 404, { success: false, error: 'Order not found.' });

      // Mark order paid
      db.updateOrderPayment(order.id, 'paid');
      return sendJson(res, 200, {
        success: true,
        message: 'Payment confirmed successfully.',
        paymentStatus: 'paid'
      });
    }

    // ------------------------------------------------------------------------
    // 6. ADMIN DASHBOARD (STRICT ADMIN ACCESS REQUIRED)
    // ------------------------------------------------------------------------
    if (pathname.startsWith('/api/admin/')) {
      const user = authenticateRequest(req);
      if (!user || user.role !== 'admin') {
        return sendJson(res, 403, { success: false, error: 'Access forbidden. Administrator credentials required.' });
      }

      // 6.1 Stats
      if (pathname === '/api/admin/stats' && method === 'GET') {
        const stats = db.getAdminStats();
        return sendJson(res, 200, { success: true, stats });
      }

      // 6.2 Orders
      if (pathname === '/api/admin/orders' && method === 'GET') {
        const orders = db.getOrders(parsedUrl.query);
        return sendJson(res, 200, { success: true, orders });
      }

      if (pathname.match(/^\/api\/admin\/orders\/[^/]+\/status$/) && method === 'PATCH') {
        const id = pathname.split('/')[4];
        const body = await parseJsonBody(req);
        if (!body.status) return sendJson(res, 400, { success: false, error: 'Status is required.' });
        const updated = db.updateOrderStatus(id, body.status, body.note || '', user.email);
        if (!updated) return sendJson(res, 404, { success: false, error: 'Order not found.' });
        return sendJson(res, 200, { success: true, order: updated });
      }

      if (pathname.match(/^\/api\/admin\/orders\/[^/]+\/notes$/) && method === 'PATCH') {
        const id = pathname.split('/')[4];
        const body = await parseJsonBody(req);
        const updated = db.updateOrderNotes(id, body.internalNotes || '');
        if (!updated) return sendJson(res, 404, { success: false, error: 'Order not found.' });
        return sendJson(res, 200, { success: true, order: updated });
      }

      if (pathname.match(/^\/api\/admin\/orders\/[^/]+\/payment$/) && method === 'PATCH') {
        const id = pathname.split('/')[4];
        const body = await parseJsonBody(req);
        const updated = db.updateOrderPayment(id, body.paymentStatus);
        if (!updated) return sendJson(res, 404, { success: false, error: 'Order not found.' });
        return sendJson(res, 200, { success: true, order: updated });
      }

      // 6.3 Reservations
      if (pathname === '/api/admin/reservations' && method === 'GET') {
        const reservations = db.getReservations(parsedUrl.query);
        return sendJson(res, 200, { success: true, reservations });
      }

      if (pathname.match(/^\/api\/admin\/reservations\/[^/]+\/status$/) && method === 'PATCH') {
        const id = pathname.split('/')[4];
        const body = await parseJsonBody(req);
        if (!body.status) return sendJson(res, 400, { success: false, error: 'Status is required.' });
        const updated = db.updateReservationStatus(id, body.status, body.internalNotes || '', user.email);
        if (!updated) return sendJson(res, 404, { success: false, error: 'Reservation not found.' });
        return sendJson(res, 200, { success: true, reservation: updated });
      }

      // 6.4 Menu Management
      if (pathname === '/api/admin/menu' && method === 'POST') {
        const body = await parseJsonBody(req);
        if (!body.name || !body.categoryId || body.price === undefined) {
          return sendJson(res, 400, { success: false, error: 'Dish name, category, and price are required.' });
        }
        const item = db.addMenuItem(body);
        return sendJson(res, 201, { success: true, item });
      }

      if (pathname.startsWith('/api/admin/menu/') && method === 'PUT') {
        const id = pathname.replace('/api/admin/menu/', '');
        const body = await parseJsonBody(req);
        const updated = db.updateMenuItem(id, body);
        if (!updated) return sendJson(res, 404, { success: false, error: 'Dish not found.' });
        return sendJson(res, 200, { success: true, item: updated });
      }

      if (pathname.startsWith('/api/admin/menu/') && method === 'DELETE') {
        const id = pathname.replace('/api/admin/menu/', '');
        const deleted = db.deleteMenuItem(id);
        if (!deleted) return sendJson(res, 404, { success: false, error: 'Dish not found.' });
        return sendJson(res, 200, { success: true, message: 'Dish deleted.' });
      }

      // 6.5 Categories Management
      if (pathname === '/api/admin/categories' && method === 'POST') {
        const body = await parseJsonBody(req);
        if (!body.name) return sendJson(res, 400, { success: false, error: 'Category name required.' });
        const cat = db.addCategory(body);
        return sendJson(res, 201, { success: true, category: cat });
      }

      if (pathname.startsWith('/api/admin/categories/') && method === 'PUT') {
        const id = pathname.replace('/api/admin/categories/', '');
        const body = await parseJsonBody(req);
        const updated = db.updateCategory(id, body);
        if (!updated) return sendJson(res, 404, { success: false, error: 'Category not found.' });
        return sendJson(res, 200, { success: true, category: updated });
      }

      if (pathname.startsWith('/api/admin/categories/') && method === 'DELETE') {
        const id = pathname.replace('/api/admin/categories/', '');
        const deleted = db.deleteCategory(id);
        if (!deleted) return sendJson(res, 404, { success: false, error: 'Category not found.' });
        return sendJson(res, 200, { success: true, message: 'Category deleted.' });
      }

      // 6.6 Delivery Zones
      if (pathname === '/api/admin/delivery-zones' && method === 'GET') {
        return sendJson(res, 200, { success: true, zones: db.getDeliveryZones() });
      }

      if (pathname.startsWith('/api/admin/delivery-zones/') && method === 'PUT') {
        const id = pathname.replace('/api/admin/delivery-zones/', '');
        const body = await parseJsonBody(req);
        const updated = db.updateDeliveryZone(id, body);
        if (!updated) return sendJson(res, 404, { success: false, error: 'Zone not found.' });
        return sendJson(res, 200, { success: true, zone: updated });
      }

      if (pathname === '/api/admin/delivery-zones' && method === 'POST') {
        const body = await parseJsonBody(req);
        const zone = db.addDeliveryZone(body);
        return sendJson(res, 201, { success: true, zone });
      }

      // 6.7 Settings
      if (pathname === '/api/admin/settings' && method === 'GET') {
        return sendJson(res, 200, { success: true, settings: db.getSettings() });
      }

      if (pathname === '/api/admin/settings' && method === 'PUT') {
        const body = await parseJsonBody(req);
        const updated = db.updateSettings(body);
        return sendJson(res, 200, { success: true, settings: updated });
      }

      // 6.8 Customers
      if (pathname === '/api/admin/customers' && method === 'GET') {
        const customers = db.getAllCustomers();
        return sendJson(res, 200, { success: true, customers });
      }
    }

    // Unmatched API Route
    return sendJson(res, 404, { success: false, error: `API route not found: ${method} ${pathname}` });

  } catch (err) {
    console.error('Unhandled API exception:', err);
    return sendJson(res, 500, { success: false, error: 'Internal server error: ' + err.message });
  }
}

module.exports = {
  handleApiRequest
};
