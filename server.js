const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'orders.json');
const STATIC_ALLOWLIST = new Set(['/index.html', '/styles.css', '/app.js']);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const VALID_STATUSES = ['masuk', 'menyiapkan', 'siap', 'selesai', 'dibatalkan'];

function createDemoOrders() {
  const now = Date.now();
  const minsAgo = (m) => new Date(now - m * 60000).toISOString();

  return [
    {
      id: 'MD-1045',
      source: 'GoFood',
      customerName: 'Budi Santoso',
      customerPhone: '0812-3456-7890',
      orderType: 'Delivery',
      items: [
        { name: 'Ayam Geprek Sambal Bawang', qty: 2, price: 18000, note: 'Level pedas sedang' },
        { name: 'Es Teh Manis', qty: 2, price: 5000, note: 'Es batu terpisah' }
      ],
      total: 46000,
      notes: 'Tolong kasih sendok plastik 2 ya mas',
      status: 'masuk',
      createdAt: minsAgo(2),
      updatedAt: minsAgo(2),
      confirmedAt: null,
      readyAt: null,
      completedAt: null,
      cancelledAt: null,
      cancelReason: '',
      completionNote: '',
      receivedBy: '',
      handledBy: ''
    },
    {
      id: 'MD-1044',
      source: 'ShopeeFood',
      customerName: 'Siti Rahmawati',
      customerPhone: '0856-9988-1122',
      orderType: 'Delivery',
      items: [
        { name: 'Nasi Goreng Spesial Mas Diky', qty: 1, price: 22000, note: 'Tanpa acar' },
        { name: 'Telur Dadar Krispi', qty: 1, price: 6000, note: '' }
      ],
      total: 28000,
      notes: '',
      status: 'masuk',
      createdAt: minsAgo(4),
      updatedAt: minsAgo(4),
      confirmedAt: null,
      readyAt: null,
      completedAt: null,
      cancelledAt: null,
      cancelReason: '',
      handledBy: ''
    },
    {
      id: 'MD-1043',
      source: 'GrabFood',
      customerName: 'Andi Wijaya',
      customerPhone: '0813-7744-5566',
      orderType: 'Delivery',
      items: [
        { name: 'Soto Ayam Lamongan', qty: 2, price: 17000, note: 'Banyakin koya' },
        { name: 'Nasi Putih', qty: 2, price: 5000, note: '' },
        { name: 'Es Jeruk Segar', qty: 1, price: 7000, note: '' }
      ],
      total: 51000,
      notes: 'Kuah dipisah ya',
      status: 'menyiapkan',
      createdAt: minsAgo(11),
      updatedAt: minsAgo(8),
      confirmedAt: minsAgo(8),
      readyAt: null,
      completedAt: null,
      cancelledAt: null,
      cancelReason: '',
      handledBy: 'Rina (Kasir)'
    },
    {
      id: 'MD-1042',
      source: 'WhatsApp',
      customerName: 'Pak Hendra',
      customerPhone: '0819-2233-4455',
      orderType: 'Ambil Sendiri',
      items: [
        { name: 'Mie Goreng Jawa', qty: 3, price: 18000, note: '1 tidak pedas untuk anak' },
        { name: 'Teh Hangat', qty: 2, price: 4000, note: '' }
      ],
      total: 62000,
      notes: 'Diambil jam 22.00 oleh Pak Hendra sendiri',
      status: 'siap',
      createdAt: minsAgo(19),
      updatedAt: minsAgo(3),
      confirmedAt: minsAgo(16),
      readyAt: minsAgo(3),
      completedAt: null,
      cancelledAt: null,
      cancelReason: '',
      handledBy: 'Dika (Dapur)'
    },
    {
      id: 'MD-1041',
      source: 'GrabFood',
      customerName: 'Dewi Lestari',
      customerPhone: '0878-1100-3344',
      orderType: 'Delivery',
      items: [
        { name: 'Lele Penyet Sambal Terasi', qty: 1, price: 16000, note: '' },
        { name: 'Es Teh Tawar', qty: 1, price: 4000, note: '' }
      ],
      total: 20000,
      notes: '',
      status: 'dibatalkan',
      createdAt: minsAgo(32),
      updatedAt: minsAgo(25),
      confirmedAt: minsAgo(30),
      readyAt: null,
      completedAt: null,
      cancelledAt: minsAgo(25),
      cancelReason: 'Pemesan menghubungi lewat chat bahwa salah alamat pengantaran dan minta dibatalkan.',
      completionNote: '',
      receivedBy: '',
      handledBy: 'Rina (Kasir)'
    },
    {
      id: 'MD-1040',
      source: 'GoFood',
      customerName: 'Taufik Hidayat',
      customerPhone: '0812-6677-8899',
      orderType: 'Delivery',
      items: [
        { name: 'Nasi Goreng Spesial Mas Diky', qty: 2, price: 22000, note: 'Pedas sedang' },
        { name: 'Es Jeruk Segar', qty: 2, price: 7000, note: '' }
      ],
      total: 58000,
      notes: '',
      status: 'selesai',
      createdAt: minsAgo(58),
      updatedAt: minsAgo(38),
      confirmedAt: minsAgo(55),
      readyAt: minsAgo(43),
      completedAt: minsAgo(38),
      cancelledAt: null,
      cancelReason: '',
      completionNote: 'Diambil oleh driver GoFood, pembayaran non-tunai.',
      receivedBy: 'Driver GoFood (Ahmad)',
      handledBy: 'Dika (Dapur)'
    },
    {
      id: 'MD-1039',
      source: 'WhatsApp',
      customerName: 'Mbak Maya',
      customerPhone: '0858-1122-3344',
      orderType: 'Ambil Sendiri',
      items: [
        { name: 'Ayam Geprek Sambal Bawang', qty: 3, price: 18000, note: '1 tanpa sambal' },
        { name: 'Es Teh Manis', qty: 3, price: 5000, note: '' }
      ],
      total: 69000,
      notes: 'Diambil langsung ke warung',
      status: 'selesai',
      createdAt: minsAgo(95),
      updatedAt: minsAgo(70),
      confirmedAt: minsAgo(92),
      readyAt: minsAgo(76),
      completedAt: minsAgo(70),
      cancelledAt: null,
      cancelReason: '',
      completionNote: 'Sudah diambil langsung & lunas QRIS.',
      receivedBy: 'Mbak Maya (Pemesan)',
      handledBy: 'Rina (Kasir)'
    }
  ];
}

function ensureDataFile() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(createDemoOrders(), null, 2), 'utf8');
  }
}

function readOrders() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function writeOrders(orders) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(orders, null, 2), 'utf8');
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Payload terlalu besar'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Format JSON tidak valid'));
      }
    });
    req.on('error', reject);
  });
}

function generateOrderId(existingOrders) {
  const numbers = existingOrders
    .map((o) => {
      const m = String(o.id || '').match(/(\d+)$/);
      return m ? parseInt(m[1], 10) : 0;
    })
    .filter((n) => !Number.isNaN(n));
  const nextNum = (numbers.length ? Math.max(...numbers) : 1045) + 1;
  return `MD-${nextNum}`;
}

async function handleApi(req, res, pathname) {
  if (req.method === 'GET' && pathname === '/api/orders') {
    const orders = readOrders();
    sendJson(res, 200, { warung: 'Mas Diky', orders });
    return;
  }

  if (req.method === 'POST' && pathname === '/api/orders') {
    try {
      const body = await parseJsonBody(req);
      const orders = readOrders();

      const customerName = String(body.customerName || '').trim();
      const items = Array.isArray(body.items) ? body.items : [];

      if (!customerName) {
        sendJson(res, 400, { error: 'Nama pemesan wajib diisi.' });
        return;
      }
      if (items.length === 0) {
        sendJson(res, 400, { error: 'Minimal harus ada 1 menu pesanan.' });
        return;
      }

      const normalizedItems = items.map((item) => ({
        name: String(item.name || 'Menu Warung').trim(),
        qty: Math.max(1, parseInt(item.qty, 10) || 1),
        price: Math.max(0, parseInt(item.price, 10) || 0),
        note: String(item.note || '').trim()
      }));

      const computedTotal = normalizedItems.reduce((sum, item) => sum + item.qty * item.price, 0);
      const nowIso = new Date().toISOString();

      const newOrder = {
        id: body.id ? String(body.id).trim() : generateOrderId(orders),
        source: String(body.source || 'Aplikasi Lain').trim(),
        customerName,
        customerPhone: String(body.customerPhone || '-').trim(),
        orderType: String(body.orderType || 'Delivery').trim(),
        items: normalizedItems,
        total: Number.isFinite(Number(body.total)) && Number(body.total) > 0 ? Number(body.total) : computedTotal,
        notes: String(body.notes || '').trim(),
        status: 'masuk',
        createdAt: nowIso,
        updatedAt: nowIso,
        confirmedAt: null,
        readyAt: null,
        completedAt: null,
        cancelledAt: null,
        cancelReason: '',
        completionNote: '',
        receivedBy: '',
        handledBy: ''
      };

      orders.unshift(newOrder);
      writeOrders(orders);
      sendJson(res, 201, { message: 'Pesanan masuk berhasil diterima.', order: newOrder });
    } catch (err) {
      sendJson(res, 400, { error: err.message || 'Gagal memproses pesanan masuk.' });
    }
    return;
  }

  const statusMatch = pathname.match(/^\/api\/orders\/([^/]+)\/status$/);
  if (req.method === 'PATCH' && statusMatch) {
    try {
      const orderId = decodeURIComponent(statusMatch[1]);
      const body = await parseJsonBody(req);
      const nextStatus = String(body.status || '').trim();
      const cancelReason = String(body.cancelReason || '').trim();
      const completionNote = String(body.completionNote || '').trim();
      const receivedBy = String(body.receivedBy || '').trim();
      const handledBy = String(body.handledBy || '').trim();

      if (!VALID_STATUSES.includes(nextStatus)) {
        sendJson(res, 400, { error: 'Status pesanan tidak valid.' });
        return;
      }

      if (nextStatus === 'dibatalkan' && !cancelReason) {
        sendJson(res, 400, { error: 'Alasan pembatalan wajib diisi.' });
        return;
      }

      const orders = readOrders();
      const index = orders.findIndex((o) => o.id === orderId);
      if (index === -1) {
        sendJson(res, 404, { error: 'Pesanan tidak ditemukan.' });
        return;
      }

      const nowIso = new Date().toISOString();
      const order = { ...orders[index] };
      order.status = nextStatus;
      order.updatedAt = nowIso;
      if (handledBy) {
        order.handledBy = handledBy;
      }

      if (nextStatus === 'menyiapkan' && !order.confirmedAt) {
        order.confirmedAt = nowIso;
      } else if (nextStatus === 'siap') {
        if (!order.confirmedAt) order.confirmedAt = nowIso;
        order.readyAt = nowIso;
      } else if (nextStatus === 'selesai') {
        if (!order.confirmedAt) order.confirmedAt = nowIso;
        if (!order.readyAt) order.readyAt = nowIso;
        if (!order.completedAt) order.completedAt = nowIso;
        if (body.completionNote !== undefined) order.completionNote = completionNote;
        if (body.receivedBy !== undefined) order.receivedBy = receivedBy;
      } else if (nextStatus === 'dibatalkan') {
        order.cancelledAt = nowIso;
        order.cancelReason = cancelReason;
      }

      orders[index] = order;
      writeOrders(orders);
      sendJson(res, 200, { message: 'Status pesanan diperbarui.', order });
    } catch (err) {
      sendJson(res, 400, { error: err.message || 'Gagal memperbarui status.' });
    }
    return;
  }

  if (req.method === 'POST' && pathname === '/api/orders/reset-demo') {
    const demo = createDemoOrders();
    writeOrders(demo);
    sendJson(res, 200, { message: 'Data contoh berhasil dimuat ulang.', orders: demo });
    return;
  }

  sendJson(res, 404, { error: 'Endpoint API tidak ditemukan.' });
}

function serveStatic(res, pathname) {
  const target = pathname === '/' ? '/index.html' : pathname;

  if (!STATIC_ALLOWLIST.has(target)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Halaman tidak ditemukan');
    return;
  }

  const fullPath = path.join(__dirname, target.slice(1));

  fs.readFile(fullPath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Halaman tidak ditemukan');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Terjadi kesalahan server');
      }
      return;
    }

    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream'
    });
    res.end(content);
  });
}

ensureDataFile();

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname.startsWith('/api/')) {
    handleApi(req, res, url.pathname);
  } else {
    serveStatic(res, url.pathname);
  }
});

server.listen(PORT, () => {
  console.log(`Server Warung Mas Diky berjalan di http://localhost:${PORT}`);
});
