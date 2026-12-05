(() => {
  'use strict';

  const STORAGE_KEY = 'warung_mas_diky_orders_v1';
  const STAFF_STORAGE_KEY = 'warung_mas_diky_staff';
  const SOUND_STORAGE_KEY = 'warung_mas_diky_sound';

  const STATUS_META = {
    masuk: {
      label: 'Pesanan Masuk',
      stageInfo: 'Menunggu konfirmasi karyawan dari aplikasi pemesanan'
    },
    menyiapkan: {
      label: 'Menyiapkan Pesanan',
      stageInfo: 'Pesanan sementara dibuat / dimasak di dapur'
    },
    siap: {
      label: 'Pesanan Siap Diambil',
      stageInfo: 'Pesanan telah selesai dibuat dan siap diambil'
    },
    dibatalkan: {
      label: 'Pesanan Dibatalkan',
      stageInfo: 'Pesanan dibatalkan dengan keterangan alasan'
    },
    selesai: {
      label: 'Sudah Diambil',
      stageInfo: 'Pesanan telah diambil dan diselesaikan'
    }
  };

  const DEMO_MENU_POOL = [
    { name: 'Ayam Geprek Sambal Bawang', price: 18000, note: 'Level pedas sedang' },
    { name: 'Nasi Goreng Spesial Mas Diky', price: 22000, note: 'Telur mata sapi' },
    { name: 'Soto Ayam Lamongan', price: 17000, note: 'Kuah dipisah' },
    { name: 'Mie Goreng Jawa', price: 18000, note: 'Sedikit kecap' },
    { name: 'Lele Penyet Sambal Terasi', price: 16000, note: 'Lalapan lengkap' },
    { name: 'Bebek Goreng Kremes', price: 28000, note: 'Sambal ekstra' },
    { name: 'Es Teh Manis', price: 5000, note: '' },
    { name: 'Es Jeruk Segar', price: 7000, note: '' }
  ];

  const DEMO_CUSTOMERS = [
    { name: 'Fajar Nugroho', phone: '0812-8877-6655' },
    { name: 'Nadia Putri', phone: '0857-4433-2211' },
    { name: 'Rizky Ramadhan', phone: '0813-5566-7788' },
    { name: 'Ibu Ratna', phone: '0818-2211-9900' },
    { name: 'Dimas Saputra', phone: '0877-3344-5566' }
  ];

  const state = {
    orders: [],
    activeTab: 'aktif',
    searchQuery: '',
    sourceFilter: 'all',
    serverOnline: true,
    soundEnabled: localStorage.getItem(SOUND_STORAGE_KEY) !== 'false',
    activeStaff: localStorage.getItem(STAFF_STORAGE_KEY) || 'Rina (Kasir)',
    cancellingOrderId: null,
    completingOrderId: null,
    completedDateMode: 'all',
    completedDateValue: '',
    knownMasukIds: new Set(),
    initialized: false
  };

  // DOM References
  const el = {
    connectionDot: document.getElementById('connectionDot'),
    connectionText: document.getElementById('connectionText'),
    liveClock: document.getElementById('liveClock'),
    staffSelect: document.getElementById('staffSelect'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    soundIcon: document.getElementById('soundIcon'),
    soundLabel: document.getElementById('soundLabel'),
    webhookInfoBtn: document.getElementById('webhookInfoBtn'),
    simulateOrderBtn: document.getElementById('simulateOrderBtn'),
    resetDemoBtn: document.getElementById('resetDemoBtn'),
    searchInput: document.getElementById('searchInput'),
    sourceFilter: document.getElementById('sourceFilter'),
    ordersGrid: document.getElementById('ordersGrid'),
    emptyState: document.getElementById('emptyState'),
    emptyTitle: document.getElementById('emptyTitle'),
    emptyDesc: document.getElementById('emptyDesc'),
    toastContainer: document.getElementById('toastContainer'),

    countMasuk: document.getElementById('countMasuk'),
    countMenyiapkan: document.getElementById('countMenyiapkan'),
    countSiap: document.getElementById('countSiap'),
    countDibatalkan: document.getElementById('countDibatalkan'),
    countSelesai: document.getElementById('countSelesai'),
    sumSelesai: document.getElementById('sumSelesai'),

    completedLogPanel: document.getElementById('completedLogPanel'),
    completedDateMode: document.getElementById('completedDateMode'),
    completedDateInput: document.getElementById('completedDateInput'),
    exportCsvBtn: document.getElementById('exportCsvBtn'),
    printLogBtn: document.getElementById('printLogBtn'),
    logTotalOrders: document.getElementById('logTotalOrders'),
    logTotalRevenue: document.getElementById('logTotalRevenue'),
    logAvgDuration: document.getElementById('logAvgDuration'),
    logSourceBreakdown: document.getElementById('logSourceBreakdown'),
    completedTableBody: document.getElementById('completedTableBody'),

    // Complete Modal
    completeModal: document.getElementById('completeModal'),
    completeForm: document.getElementById('completeForm'),
    completeOrderCode: document.getElementById('completeOrderCode'),
    completeCustomerName: document.getElementById('completeCustomerName'),
    completeOrderSource: document.getElementById('completeOrderSource'),
    completeOrderTotal: document.getElementById('completeOrderTotal'),
    receivedByInput: document.getElementById('receivedByInput'),
    completionNoteInput: document.getElementById('completionNoteInput'),

    tabCountAktif: document.getElementById('tabCountAktif'),
    tabCountMasuk: document.getElementById('tabCountMasuk'),
    tabCountMenyiapkan: document.getElementById('tabCountMenyiapkan'),
    tabCountSiap: document.getElementById('tabCountSiap'),
    tabCountDibatalkan: document.getElementById('tabCountDibatalkan'),
    tabCountSelesai: document.getElementById('tabCountSelesai'),

    // Cancel Modal
    cancelModal: document.getElementById('cancelModal'),
    cancelForm: document.getElementById('cancelForm'),
    cancelOrderCode: document.getElementById('cancelOrderCode'),
    cancelCustomerName: document.getElementById('cancelCustomerName'),
    cancelOrderSource: document.getElementById('cancelOrderSource'),
    cancelReasonInput: document.getElementById('cancelReasonInput'),
    cancelReasonError: document.getElementById('cancelReasonError'),

    // Simulate Modal
    simulateModal: document.getElementById('simulateModal'),
    simulateForm: document.getElementById('simulateForm'),
    quickRandomOrderBtn: document.getElementById('quickRandomOrderBtn'),
    simSource: document.getElementById('simSource'),
    simOrderType: document.getElementById('simOrderType'),
    simCustomerName: document.getElementById('simCustomerName'),
    simCustomerPhone: document.getElementById('simCustomerPhone'),
    simItemsContainer: document.getElementById('simItemsContainer'),
    addSimItemBtn: document.getElementById('addSimItemBtn'),
    simNotes: document.getElementById('simNotes'),

    // Webhook Modal
    webhookModal: document.getElementById('webhookModal'),
    webhookEndpointUrl: document.getElementById('webhookEndpointUrl'),
    webhookPayloadSample: document.getElementById('webhookPayloadSample'),
    copyPayloadBtn: document.getElementById('copyPayloadBtn'),

    // Staff Modal
    staffModal: document.getElementById('staffModal'),
    staffForm: document.getElementById('staffForm'),
    customStaffInput: document.getElementById('customStaffInput')
  };

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRupiah(amount) {
    const num = Number(amount) || 0;
    return 'Rp ' + num.toLocaleString('id-ID');
  }

  function formatClock(isoString) {
    if (!isoString) return '-';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  }

  function formatRelativeTime(isoString) {
    if (!isoString) return '';
    const diffMs = Date.now() - new Date(isoString).getTime();
    const mins = Math.max(0, Math.floor(diffMs / 60000));
    if (mins < 1) return 'Baru saja';
    if (mins < 60) return `${mins} menit lalu`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} jam lalu`;
    const days = Math.floor(hours / 24);
    return `${days} hari lalu`;
  }

  function getSourceClass(source) {
    const s = String(source || '').toLowerCase();
    if (s.includes('gofood')) return 'source-gofood';
    if (s.includes('grab')) return 'source-grabfood';
    if (s.includes('shopee')) return 'source-shopeefood';
    if (s.includes('whatsapp') || s === 'wa') return 'source-whatsapp';
    return 'source-other';
  }

  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    el.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3400);
  }

  function playNotificationChime() {
    if (!state.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [659.25, 880]; // E5 -> A5 pleasant bell chime
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.13;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.14, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.36);
      });
    } catch {
      // Ignore browser autoplay restrictions
    }
  }

  function setConnectionStatus(online) {
    state.serverOnline = online;
    el.connectionDot.className = `status-dot ${online ? 'online' : 'offline'}`;
    el.connectionText.textContent = online
      ? 'Terhubung ke Server Warung Mas Diky'
      : 'Mode Offline (Penyimpanan Browser)';
  }

  function saveLocalOrders(orders) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore quota errors
    }
  }

  function loadLocalOrders() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function createOfflineDemoOrders() {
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
        id: 'MD-1043',
        source: 'GrabFood',
        customerName: 'Andi Wijaya',
        customerPhone: '0813-7744-5566',
        orderType: 'Delivery',
        items: [
          { name: 'Soto Ayam Lamongan', qty: 2, price: 17000, note: 'Banyakin koya' },
          { name: 'Nasi Putih', qty: 2, price: 5000, note: '' }
        ],
        total: 44000,
        notes: 'Kuah dipisah ya',
        status: 'menyiapkan',
        createdAt: minsAgo(11),
        updatedAt: minsAgo(8),
        confirmedAt: minsAgo(8),
        readyAt: null,
        completedAt: null,
        cancelledAt: null,
        cancelReason: '',
        completionNote: '',
        receivedBy: '',
        handledBy: 'Rina (Kasir)'
      },
      {
        id: 'MD-1042',
        source: 'WhatsApp',
        customerName: 'Pak Hendra',
        customerPhone: '0819-2233-4455',
        orderType: 'Ambil Sendiri',
        items: [
          { name: 'Mie Goreng Jawa', qty: 3, price: 18000, note: '1 tidak pedas untuk anak' }
        ],
        total: 54000,
        notes: 'Diambil sendiri oleh Pak Hendra',
        status: 'siap',
        createdAt: minsAgo(19),
        updatedAt: minsAgo(3),
        confirmedAt: minsAgo(16),
        readyAt: minsAgo(3),
        completedAt: null,
        cancelledAt: null,
        cancelReason: '',
        completionNote: '',
        receivedBy: '',
        handledBy: 'Dika (Dapur)'
      },
      {
        id: 'MD-1041',
        source: 'GrabFood',
        customerName: 'Dewi Lestari',
        customerPhone: '0878-1100-3344',
        orderType: 'Delivery',
        items: [
          { name: 'Lele Penyet Sambal Terasi', qty: 1, price: 16000, note: '' }
        ],
        total: 16000,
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
          { name: 'Nasi Goreng Spesial Mas Diky', qty: 2, price: 22000, note: 'Pedas sedang' }
        ],
        total: 44000,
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
      }
    ];
  }

  async function fetchOrders(silent = false) {
    if (window.location.protocol === 'file:') {
      setConnectionStatus(false);
      if (!state.initialized) {
        const stored = loadLocalOrders();
        const fallback = stored.length ? stored : createOfflineDemoOrders();
        saveLocalOrders(fallback);
        applyOrdersUpdate(fallback, true);
      }
      return;
    }

    try {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      if (!res.ok) throw new Error('Server error');
      const data = await res.json();
      setConnectionStatus(true);
      applyOrdersUpdate(data.orders || [], silent);
      saveLocalOrders(data.orders || []);
    } catch {
      setConnectionStatus(false);
      if (!state.initialized) {
        const stored = loadLocalOrders();
        const fallback = stored.length ? stored : createOfflineDemoOrders();
        applyOrdersUpdate(fallback, true);
      }
    }
  }

  function applyOrdersUpdate(orders, silent) {
    const incomingMasuk = orders.filter((o) => o.status === 'masuk');
    if (state.initialized) {
      const newlyArrived = incomingMasuk.filter((o) => !state.knownMasukIds.has(o.id));
      if (newlyArrived.length > 0) {
        playNotificationChime();
        if (!silent) {
          showToast(
            `🔔 ${newlyArrived.length} pesanan masuk baru (${newlyArrived[0].source} - ${newlyArrived[0].customerName})`,
            'warning'
          );
        }
      }
    }

    state.knownMasukIds = new Set(incomingMasuk.map((o) => o.id));
    state.orders = orders;
    state.initialized = true;
    render();
  }

  async function updateOrderStatus(orderId, status, extra = {}) {
    const payload = {
      status,
      cancelReason: extra.cancelReason || '',
      handledBy: state.activeStaff
    };
    if (extra.completionNote !== undefined) payload.completionNote = extra.completionNote;
    if (extra.receivedBy !== undefined) payload.receivedBy = extra.receivedBy;

    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal memperbarui status pesanan');
      }

      const idx = state.orders.findIndex((o) => o.id === orderId);
      if (idx !== -1) {
        state.orders[idx] = data.order;
      }
      saveLocalOrders(state.orders);
      render();
      return data.order;
    } catch (err) {
      if (!state.serverOnline) {
        // Offline localStorage fallback
        const idx = state.orders.findIndex((o) => o.id === orderId);
        if (idx === -1) throw err;
        const nowIso = new Date().toISOString();
        const updated = { ...state.orders[idx], status, updatedAt: nowIso, handledBy: state.activeStaff };
        if (status === 'menyiapkan' && !updated.confirmedAt) updated.confirmedAt = nowIso;
        if (status === 'siap') {
          if (!updated.confirmedAt) updated.confirmedAt = nowIso;
          updated.readyAt = nowIso;
        }
        if (status === 'selesai') {
          if (!updated.completedAt) updated.completedAt = nowIso;
          if (extra.completionNote !== undefined) updated.completionNote = extra.completionNote;
          if (extra.receivedBy !== undefined) updated.receivedBy = extra.receivedBy;
        }
        if (status === 'dibatalkan') {
          updated.cancelledAt = nowIso;
          updated.cancelReason = extra.cancelReason || '';
        }
        state.orders[idx] = updated;
        saveLocalOrders(state.orders);
        render();
        return updated;
      }
      throw err;
    }
  }

  async function createIncomingOrder(orderData) {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menambahkan pesanan');
      }
      state.orders.unshift(data.order);
      state.knownMasukIds.add(data.order.id);
      saveLocalOrders(state.orders);
      playNotificationChime();
      render();
      return data.order;
    } catch (err) {
      if (!state.serverOnline) {
        const nowIso = new Date().toISOString();
        const total = orderData.items.reduce((s, it) => s + it.qty * it.price, 0);
        const offlineOrder = {
          id: `MD-${1050 + state.orders.length}`,
          ...orderData,
          total,
          status: 'masuk',
          createdAt: nowIso,
          updatedAt: nowIso,
          confirmedAt: null,
          readyAt: null,
          completedAt: null,
          cancelledAt: null,
          cancelReason: '',
          handledBy: ''
        };
        state.orders.unshift(offlineOrder);
        state.knownMasukIds.add(offlineOrder.id);
        saveLocalOrders(state.orders);
        playNotificationChime();
        render();
        return offlineOrder;
      }
      throw err;
    }
  }

  function updateCounters() {
    const counts = {
      masuk: 0,
      menyiapkan: 0,
      siap: 0,
      dibatalkan: 0,
      selesai: 0
    };

    let completedRevenue = 0;
    state.orders.forEach((o) => {
      if (counts[o.status] !== undefined) counts[o.status] += 1;
      if (o.status === 'selesai') completedRevenue += Number(o.total) || 0;
    });

    const aktifCount = counts.masuk + counts.menyiapkan + counts.siap;

    el.countMasuk.textContent = counts.masuk;
    el.countMenyiapkan.textContent = counts.menyiapkan;
    el.countSiap.textContent = counts.siap;
    el.countDibatalkan.textContent = counts.dibatalkan;
    el.countSelesai.textContent = counts.selesai;
    el.sumSelesai.textContent = formatRupiah(completedRevenue);

    el.tabCountAktif.textContent = aktifCount;
    el.tabCountMasuk.textContent = counts.masuk;
    el.tabCountMenyiapkan.textContent = counts.menyiapkan;
    el.tabCountSiap.textContent = counts.siap;
    el.tabCountDibatalkan.textContent = counts.dibatalkan;
    el.tabCountSelesai.textContent = counts.selesai;

    document.title = counts.masuk > 0
      ? `(${counts.masuk} Masuk) Warung Mas Diky — Portal Karyawan`
      : 'Warung Mas Diky — Portal Pesanan Karyawan';
  }

  function getFilteredOrders() {
    const priority = { masuk: 0, menyiapkan: 1, siap: 2, dibatalkan: 3, selesai: 4 };
    const query = state.searchQuery.trim().toLowerCase();

    return state.orders
      .filter((order) => {
        if (state.activeTab === 'aktif') {
          if (!['masuk', 'menyiapkan', 'siap'].includes(order.status)) return false;
        } else if (order.status !== state.activeTab) {
          return false;
        }

        if (state.sourceFilter !== 'all') {
          if (state.sourceFilter === 'Aplikasi Lain') {
            const known = ['GoFood', 'GrabFood', 'ShopeeFood', 'WhatsApp'];
            if (known.includes(order.source)) return false;
          } else if (order.source !== state.sourceFilter) {
            return false;
          }
        }

        if (query) {
          const itemText = (order.items || []).map((i) => `${i.name} ${i.note || ''}`).join(' ');
          const haystack = `${order.id} ${order.customerName} ${order.source} ${itemText} ${order.cancelReason || ''}`.toLowerCase();
          if (!haystack.includes(query)) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (state.activeTab === 'aktif' && priority[a.status] !== priority[b.status]) {
          return priority[a.status] - priority[b.status];
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }

  function renderOrderCard(order) {
    const meta = STATUS_META[order.status] || STATUS_META.masuk;
    const sourceClass = getSourceClass(order.source);

    const itemsHtml = (order.items || [])
      .map((item) => {
        const linePrice = (Number(item.qty) || 1) * (Number(item.price) || 0);
        return `
          <li class="item-row">
            <div class="item-left">
              <span class="item-qty">${escapeHtml(item.qty)}x</span>
              <div>
                <span class="item-name">${escapeHtml(item.name)}</span>
                ${item.note ? `<span class="item-note">Catatan: ${escapeHtml(item.note)}</span>` : ''}
              </div>
            </div>
            <span class="item-price">${linePrice > 0 ? formatRupiah(linePrice) : '-'}</span>
          </li>
        `;
      })
      .join('');

    const orderNoteHtml = order.notes
      ? `<div class="order-note-box"><strong>Catatan Pemesan:</strong> ${escapeHtml(order.notes)}</div>`
      : '';

    const cancelReasonHtml = order.status === 'dibatalkan'
      ? `
        <div class="cancel-reason-box">
          <strong>Alasan Pembatalan (${formatClock(order.cancelledAt)}):</strong>
          <span>${escapeHtml(order.cancelReason || 'Tidak ada keterangan alasan.')}</span>
        </div>
      `
      : '';

    let footerHtml = '';
    if (order.status === 'masuk') {
      footerHtml = `
        <div class="stage-info-strip">🟠 Pesanan baru masuk dari <strong>${escapeHtml(order.source)}</strong></div>
        <button class="btn btn-primary btn-main-action" data-action="confirm" data-id="${escapeHtml(order.id)}" type="button">
          ✓ Konfirmasi Pesanan
        </button>
        <button class="btn btn-danger-outline" data-action="cancel" data-id="${escapeHtml(order.id)}" type="button">
          ✕ Batalkan
        </button>
      `;
    } else if (order.status === 'menyiapkan') {
      footerHtml = `
        <div class="stage-info-strip">🍳 Sementara dibuat di dapur (konfirmasi ${formatClock(order.confirmedAt)})</div>
        <button class="btn btn-blue btn-main-action" data-action="ready" data-id="${escapeHtml(order.id)}" type="button">
          📦 Pesanan Siap Diambil
        </button>
        <button class="btn btn-danger-outline" data-action="cancel" data-id="${escapeHtml(order.id)}" type="button">
          ✕ Batalkan
        </button>
      `;
    } else if (order.status === 'siap') {
      footerHtml = `
        <div class="stage-info-strip">✅ Selesai dibuat pukul ${formatClock(order.readyAt)} — menunggu diambil</div>
        <button class="btn btn-green btn-main-action" data-action="complete" data-id="${escapeHtml(order.id)}" type="button">
          ✓ Sudah Diambil (Selesai)
        </button>
        <button class="btn btn-danger-outline" data-action="cancel" data-id="${escapeHtml(order.id)}" type="button">
          ✕ Batalkan
        </button>
      `;
    } else if (order.status === 'dibatalkan') {
      footerHtml = `
        <button class="btn btn-subtle btn-main-action" data-action="edit-cancel-reason" data-id="${escapeHtml(order.id)}" type="button">
          ✏️ Ubah Alasan Pembatalan
        </button>
      `;
    } else if (order.status === 'selesai') {
      footerHtml = `
        <div class="stage-info-strip">🏁 Diambil &amp; selesai pukul ${formatClock(order.completedAt || order.updatedAt)}</div>
      `;
    }

    return `
      <article class="order-card status-${escapeHtml(order.status)}">
        <div class="order-card-head">
          <div class="order-id-row">
            <span class="order-id">#${escapeHtml(order.id)}</span>
            <span class="source-badge ${sourceClass}">${escapeHtml(order.source)}</span>
            <span class="type-badge">${escapeHtml(order.orderType || 'Delivery')}</span>
          </div>
          <span class="status-badge ${escapeHtml(order.status)}">${escapeHtml(meta.label)}</span>
        </div>

        <div class="order-card-body">
          <div class="customer-meta">
            <div>
              <div class="customer-name">${escapeHtml(order.customerName)}</div>
              <div class="customer-phone">${escapeHtml(order.customerPhone || '-')}</div>
            </div>
            <div class="order-time">
              <strong>${formatClock(order.createdAt)}</strong>
              <span>${formatRelativeTime(order.createdAt)}</span>
            </div>
          </div>

          <ul class="items-list">${itemsHtml}</ul>

          ${orderNoteHtml}
          ${cancelReasonHtml}

          <div class="order-summary-row">
            <span class="order-staff">
              ${order.handledBy ? `Diproses: <strong>${escapeHtml(order.handledBy)}</strong>` : 'Belum ada petugas'}
            </span>
            <span class="order-total">${formatRupiah(order.total)}</span>
          </div>
        </div>

        <div class="order-card-foot">
          ${footerHtml}
        </div>
      </article>
    `;
  }

  function formatDateYmd(isoString) {
    if (!isoString) return '';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatDateDisplay(isoString) {
    if (!isoString) return '-';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function getProcessMinutes(order) {
    const start = new Date(order.createdAt).getTime();
    const end = new Date(order.completedAt || order.updatedAt).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end < start) return null;
    return Math.round((end - start) / 60000);
  }

  function getCompletedLogOrders() {
    const todayYmd = formatDateYmd(new Date().toISOString());
    const query = state.searchQuery.trim().toLowerCase();

    return state.orders
      .filter((order) => {
        if (order.status !== 'selesai') return false;

        const targetDate = formatDateYmd(order.completedAt || order.updatedAt || order.createdAt);
        if (state.completedDateMode === 'today' && targetDate !== todayYmd) return false;
        if (state.completedDateMode === 'custom' && state.completedDateValue && targetDate !== state.completedDateValue) {
          return false;
        }

        if (state.sourceFilter !== 'all') {
          if (state.sourceFilter === 'Aplikasi Lain') {
            const known = ['GoFood', 'GrabFood', 'ShopeeFood', 'WhatsApp'];
            if (known.includes(order.source)) return false;
          } else if (order.source !== state.sourceFilter) {
            return false;
          }
        }

        if (query) {
          const itemText = (order.items || []).map((i) => `${i.name} ${i.note || ''}`).join(' ');
          const haystack = `${order.id} ${order.customerName} ${order.receivedBy || ''} ${order.source} ${itemText} ${order.completionNote || ''}`.toLowerCase();
          if (!haystack.includes(query)) return false;
        }

        return true;
      })
      .sort((a, b) => new Date(b.completedAt || b.updatedAt).getTime() - new Date(a.completedAt || a.updatedAt).getTime());
  }

  function renderCompletedLogPanel() {
    const logs = getCompletedLogOrders();
    const totalRevenue = logs.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const durations = logs.map(getProcessMinutes).filter((m) => m !== null);
    const avgDuration = durations.length
      ? `${Math.round(durations.reduce((s, m) => s + m, 0) / durations.length)} menit`
      : '-';

    const sourceCounts = {};
    logs.forEach((o) => {
      sourceCounts[o.source] = (sourceCounts[o.source] || 0) + 1;
    });
    const breakdownText = Object.entries(sourceCounts)
      .map(([src, count]) => `${src}: ${count}`)
      .join(' • ') || '-';

    el.logTotalOrders.textContent = `${logs.length} pesanan`;
    el.logTotalRevenue.textContent = formatRupiah(totalRevenue);
    el.logAvgDuration.textContent = avgDuration;
    el.logSourceBreakdown.textContent = breakdownText;

    if (logs.length === 0) {
      el.completedTableBody.innerHTML = '';
      el.emptyState.classList.remove('hidden');
      el.emptyTitle.textContent = 'Belum ada pencatatan pesanan selesai';
      el.emptyDesc.textContent = 'Pesanan yang telah ditandai Sudah Diambil (Selesai) akan tercatat otomatis di sini.';
      return;
    }

    el.emptyState.classList.add('hidden');
    el.completedTableBody.innerHTML = logs
      .map((order) => {
        const mins = getProcessMinutes(order);
        const menuListHtml = (order.items || [])
          .map((it) => `<li>${escapeHtml(it.qty)}x ${escapeHtml(it.name)}</li>`)
          .join('');
        const completedTime = order.completedAt || order.updatedAt;

        return `
          <tr>
            <td>
              <span class="log-code">#${escapeHtml(order.id)}</span>
              <span class="log-sub">${formatDateDisplay(completedTime)}</span>
              <span class="log-sub">Masuk ${formatClock(order.createdAt)} → Selesai ${formatClock(completedTime)}</span>
              ${mins !== null ? `<span class="log-sub">Durasi: ${mins} menit</span>` : ''}
            </td>
            <td>
              <span class="source-badge ${getSourceClass(order.source)}">${escapeHtml(order.source)}</span>
              <span class="log-sub">${escapeHtml(order.orderType || 'Delivery')}</span>
            </td>
            <td>
              <strong>${escapeHtml(order.customerName)}</strong>
              <span class="log-sub">${escapeHtml(order.customerPhone || '-')}</span>
              ${order.receivedBy ? `<span class="log-sub">Pengambil: <strong>${escapeHtml(order.receivedBy)}</strong></span>` : ''}
            </td>
            <td>
              <ul class="log-menu-list">${menuListHtml}</ul>
            </td>
            <td class="log-money">${formatRupiah(order.total)}</td>
            <td>
              <div>${order.handledBy ? escapeHtml(order.handledBy) : '-'}</div>
              ${order.completionNote ? `<div class="log-note-pill">${escapeHtml(order.completionNote)}</div>` : '<span class="log-sub">Tanpa catatan</span>'}
            </td>
            <td class="no-print">
              <button class="btn btn-subtle btn-sm" data-action="edit-completion" data-id="${escapeHtml(order.id)}" type="button">
                ✏️ Catatan
              </button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function exportCompletedCsv() {
    const logs = getCompletedLogOrders();
    if (logs.length === 0) {
      showToast('Tidak ada data pencatatan selesai untuk diunduh.', 'warning');
      return;
    }

    const csvEscape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Kode Pesanan',
      'Tanggal Selesai',
      'Jam Masuk',
      'Jam Selesai',
      'Durasi (Menit)',
      'Aplikasi',
      'Tipe Pesanan',
      'Nama Pemesan',
      'No HP',
      'Diambil Oleh',
      'Menu Pesanan',
      'Total (Rp)',
      'Petugas',
      'Catatan Pencatatan'
    ];

    const rows = logs.map((order) => {
      const completedAt = order.completedAt || order.updatedAt;
      const menus = (order.items || []).map((i) => `${i.qty}x ${i.name}${i.note ? ` (${i.note})` : ''}`).join('; ');
      const mins = getProcessMinutes(order);
      return [
        order.id,
        formatDateYmd(completedAt),
        formatClock(order.createdAt),
        formatClock(completedAt),
        mins !== null ? mins : '',
        order.source,
        order.orderType || 'Delivery',
        order.customerName,
        order.customerPhone || '',
        order.receivedBy || '',
        menus,
        order.total || 0,
        order.handledBy || '',
        order.completionNote || ''
      ].map(csvEscape).join(',');
    });

    const csvContent = '\uFEFF' + [headers.map(csvEscape).join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pencatatan-selesai-warung-mas-diky-${formatDateYmd(new Date().toISOString())}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Berhasil mengunduh ${logs.length} catatan pesanan selesai (CSV).`, 'success');
  }

  function render() {
    updateCounters();

    if (state.activeTab === 'selesai') {
      el.completedLogPanel.classList.remove('hidden');
      el.ordersGrid.classList.add('hidden');
      renderCompletedLogPanel();
      return;
    }

    el.completedLogPanel.classList.add('hidden');
    el.ordersGrid.classList.remove('hidden');

    const filtered = getFilteredOrders();

    if (filtered.length === 0) {
      el.ordersGrid.innerHTML = '';
      el.emptyState.classList.remove('hidden');
      if (state.searchQuery.trim() || state.sourceFilter !== 'all') {
        el.emptyTitle.textContent = 'Pesanan tidak ditemukan';
        el.emptyDesc.textContent = 'Coba hapus kata kunci pencarian atau ubah filter aplikasi.';
      } else {
        el.emptyTitle.textContent = 'Belum ada pesanan di kategori ini';
        el.emptyDesc.textContent = 'Pesanan baru dari aplikasi lain akan tampil otomatis di sini.';
      }
      return;
    }

    el.emptyState.classList.add('hidden');
    el.ordersGrid.innerHTML = filtered.map(renderOrderCard).join('');
  }

  // Modal helpers
  function openModal(modalEl) {
    modalEl.classList.remove('hidden');
  }

  function closeModal(modalEl) {
    modalEl.classList.add('hidden');
  }

  function openCancelModal(orderId, existingReason = '') {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;

    state.cancellingOrderId = orderId;
    el.cancelOrderCode.textContent = `#${order.id}`;
    el.cancelCustomerName.textContent = order.customerName;
    el.cancelOrderSource.textContent = order.source;
    el.cancelReasonInput.value = existingReason || order.cancelReason || '';
    el.cancelReasonError.classList.add('hidden');
    openModal(el.cancelModal);
    setTimeout(() => el.cancelReasonInput.focus(), 50);
  }

  function openCompleteModal(orderId) {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;

    state.completingOrderId = orderId;
    el.completeOrderCode.textContent = `#${order.id}`;
    el.completeCustomerName.textContent = order.customerName;
    el.completeOrderSource.textContent = order.source;
    el.completeOrderTotal.textContent = formatRupiah(order.total);
    el.receivedByInput.value = order.receivedBy || (order.orderType === 'Ambil Sendiri' ? `${order.customerName} (Pemesan)` : `Driver ${order.source}`);
    el.completionNoteInput.value = order.completionNote || '';
    openModal(el.completeModal);
    setTimeout(() => el.receivedByInput.focus(), 50);
  }

  function addSimItemRow(preset = { name: '', qty: 1, price: 18000, note: '' }) {
    const row = document.createElement('div');
    row.className = 'sim-item-row';
    row.innerHTML = `
      <input type="text" class="sim-item-name" placeholder="Nama menu" value="${escapeHtml(preset.name)}" required>
      <input type="number" class="sim-item-qty" min="1" value="${escapeHtml(preset.qty)}" title="Jumlah" required>
      <input type="number" class="sim-item-price" min="0" step="500" value="${escapeHtml(preset.price)}" title="Harga satuan (Rp)" required>
      <input type="text" class="sim-item-note" placeholder="Catatan (opsional)" value="${escapeHtml(preset.note)}">
      <button type="button" class="remove-item-btn" title="Hapus menu">✕</button>
    `;
    row.querySelector('.remove-item-btn').addEventListener('click', () => {
      if (el.simItemsContainer.children.length > 1) {
        row.remove();
      } else {
        showToast('Minimal harus ada 1 menu pesanan.', 'warning');
      }
    });
    el.simItemsContainer.appendChild(row);
  }

  function openSimulateModal() {
    el.simCustomerName.value = '';
    el.simCustomerPhone.value = '';
    el.simNotes.value = '';
    el.simItemsContainer.innerHTML = '';
    addSimItemRow({ name: 'Ayam Geprek Sambal Bawang', qty: 1, price: 18000, note: 'Pedas sedang' });
    addSimItemRow({ name: 'Es Teh Manis', qty: 1, price: 5000, note: '' });
    openModal(el.simulateModal);
  }

  function syncStaffSelector() {
    const options = Array.from(el.staffSelect.options).map((opt) => opt.value);
    if (!options.includes(state.activeStaff)) {
      const customOpt = document.createElement('option');
      customOpt.value = state.activeStaff;
      customOpt.textContent = state.activeStaff;
      el.staffSelect.insertBefore(customOpt, el.staffSelect.lastElementChild);
    }
    el.staffSelect.value = state.activeStaff;
  }

  function syncSoundButton() {
    el.soundIcon.textContent = state.soundEnabled ? '🔔' : '🔕';
    el.soundLabel.textContent = state.soundEnabled ? 'Suara Aktif' : 'Suara Mati';
  }

  function startClock() {
    const update = () => {
      el.liveClock.textContent = new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    };
    update();
    setInterval(update, 1000);
  }

  // Event Listeners
  function bindEvents() {
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        state.activeTab = btn.dataset.tab;
        render();
      });
    });

    // Stat cards jump to matching tab
    document.querySelectorAll('.stat-card[data-tab-jump]').forEach((card) => {
      card.addEventListener('click', () => {
        const targetTab = card.dataset.tabJump;
        const tabBtn = document.querySelector(`.tab-btn[data-tab="${targetTab}"]`);
        if (tabBtn) tabBtn.click();
      });
    });

    // Search & filter
    el.searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      render();
    });

    el.sourceFilter.addEventListener('change', (e) => {
      state.sourceFilter = e.target.value;
      render();
    });

    // Staff selector
    el.staffSelect.addEventListener('change', (e) => {
      if (e.target.value === 'custom') {
        el.customStaffInput.value = '';
        openModal(el.staffModal);
        setTimeout(() => el.customStaffInput.focus(), 50);
        return;
      }
      state.activeStaff = e.target.value;
      localStorage.setItem(STAFF_STORAGE_KEY, state.activeStaff);
      showToast(`Petugas aktif: ${state.activeStaff}`, 'info');
    });

    el.staffForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = el.customStaffInput.value.trim();
      if (!val) return;
      state.activeStaff = val;
      localStorage.setItem(STAFF_STORAGE_KEY, val);
      syncStaffSelector();
      closeModal(el.staffModal);
      showToast(`Petugas aktif diganti ke ${val}`, 'info');
    });

    // Sound toggle
    el.soundToggleBtn.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      localStorage.setItem(SOUND_STORAGE_KEY, String(state.soundEnabled));
      syncSoundButton();
      if (state.soundEnabled) playNotificationChime();
    });

    // Order card action delegation
    el.ordersGrid.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const orderId = btn.dataset.id;

      try {
        if (action === 'confirm') {
          await updateOrderStatus(orderId, 'menyiapkan');
          showToast(`Pesanan #${orderId} dikonfirmasi — status: Menyiapkan Pesanan`, 'success');
        } else if (action === 'ready') {
          await updateOrderStatus(orderId, 'siap');
          showToast(`Pesanan #${orderId} selesai dibuat — Siap Diambil!`, 'success');
        } else if (action === 'complete') {
          openCompleteModal(orderId);
        } else if (action === 'cancel' || action === 'edit-cancel-reason') {
          openCancelModal(orderId);
        }
      } catch (err) {
        showToast(err.message || 'Gagal memproses pesanan.', 'danger');
      }
    });

    // Completed Log Table actions & controls
    el.completedTableBody.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action="edit-completion"]');
      if (!btn) return;
      openCompleteModal(btn.dataset.id);
    });

    el.completedDateMode.addEventListener('change', (e) => {
      state.completedDateMode = e.target.value;
      if (state.completedDateMode === 'custom') {
        el.completedDateInput.classList.remove('hidden');
        if (!el.completedDateInput.value) {
          el.completedDateInput.value = formatDateYmd(new Date().toISOString());
        }
        state.completedDateValue = el.completedDateInput.value;
      } else {
        el.completedDateInput.classList.add('hidden');
      }
      render();
    });

    el.completedDateInput.addEventListener('change', (e) => {
      state.completedDateValue = e.target.value;
      render();
    });

    el.exportCsvBtn.addEventListener('click', exportCompletedCsv);
    el.printLogBtn.addEventListener('click', () => window.print());

    // Quick notes inside Complete Modal
    document.querySelectorAll('#quickCompletionNotes .completion-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        el.completionNoteInput.value = chip.dataset.note;
        el.completionNoteInput.focus();
      });
    });

    // Complete Form Submit
    el.completeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const orderId = state.completingOrderId;
      if (!orderId) return;

      try {
        await updateOrderStatus(orderId, 'selesai', {
          receivedBy: el.receivedByInput.value.trim(),
          completionNote: el.completionNoteInput.value.trim()
        });
        closeModal(el.completeModal);
        showToast(`Pesanan #${orderId} berhasil dicatat ke Pencatatan Selesai.`, 'success');
      } catch (err) {
        showToast(err.message || 'Gagal mencatat pesanan selesai.', 'danger');
      }
    });

    // Quick reasons inside Cancel Modal
    document.querySelectorAll('#quickReasons .reason-chip:not(.completion-chip)').forEach((chip) => {
      chip.addEventListener('click', () => {
        el.cancelReasonInput.value = chip.dataset.reason;
        el.cancelReasonError.classList.add('hidden');
        el.cancelReasonInput.focus();
      });
    });

    // Cancel Form Submit
    el.cancelForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const reason = el.cancelReasonInput.value.trim();
      if (reason.length < 3) {
        el.cancelReasonError.classList.remove('hidden');
        el.cancelReasonInput.focus();
        return;
      }

      try {
        const orderId = state.cancellingOrderId;
        await updateOrderStatus(orderId, 'dibatalkan', { cancelReason: reason });
        closeModal(el.cancelModal);
        showToast(`Pesanan #${orderId} dibatalkan dengan alasan tersimpan.`, 'danger');
      } catch (err) {
        showToast(err.message || 'Gagal membatalkan pesanan.', 'danger');
      }
    });

    // Simulate Modal
    el.simulateOrderBtn.addEventListener('click', openSimulateModal);
    el.addSimItemBtn.addEventListener('click', () => addSimItemRow());

    el.quickRandomOrderBtn.addEventListener('click', async () => {
      const sources = ['GoFood', 'GrabFood', 'ShopeeFood', 'WhatsApp'];
      const source = sources[Math.floor(Math.random() * sources.length)];
      const cust = DEMO_CUSTOMERS[Math.floor(Math.random() * DEMO_CUSTOMERS.length)];
      const menu1 = DEMO_MENU_POOL[Math.floor(Math.random() * 6)];
      const drink = DEMO_MENU_POOL[6 + Math.floor(Math.random() * 2)];

      try {
        const order = await createIncomingOrder({
          source,
          customerName: cust.name,
          customerPhone: cust.phone,
          orderType: source === 'WhatsApp' ? 'Ambil Sendiri' : 'Delivery',
          items: [
            { ...menu1, qty: 1 + Math.floor(Math.random() * 2) },
            { ...drink, qty: 1 + Math.floor(Math.random() * 2) }
          ],
          notes: 'Pesanan masuk dari simulasi aplikasi lain'
        });
        closeModal(el.simulateModal);
        showToast(`Pesanan baru #${order.id} masuk dari ${order.source}!`, 'warning');
      } catch (err) {
        showToast(err.message, 'danger');
      }
    });

    el.simulateForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const rows = Array.from(el.simItemsContainer.querySelectorAll('.sim-item-row'));
      const items = rows.map((row) => ({
        name: row.querySelector('.sim-item-name').value.trim(),
        qty: parseInt(row.querySelector('.sim-item-qty').value, 10) || 1,
        price: parseInt(row.querySelector('.sim-item-price').value, 10) || 0,
        note: row.querySelector('.sim-item-note').value.trim()
      })).filter((it) => it.name);

      if (items.length === 0) {
        showToast('Isi minimal 1 menu pesanan.', 'warning');
        return;
      }

      try {
        const order = await createIncomingOrder({
          source: el.simSource.value,
          orderType: el.simOrderType.value,
          customerName: el.simCustomerName.value.trim(),
          customerPhone: el.simCustomerPhone.value.trim() || '-',
          notes: el.simNotes.value.trim(),
          items
        });
        closeModal(el.simulateModal);
        showToast(`Pesanan #${order.id} berhasil masuk ke antrean konfirmasi!`, 'warning');
      } catch (err) {
        showToast(err.message, 'danger');
      }
    });

    // Webhook info modal
    el.webhookInfoBtn.addEventListener('click', () => {
      el.webhookEndpointUrl.textContent = `${window.location.origin}/api/orders`;
      openModal(el.webhookModal);
    });

    el.copyPayloadBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(el.webhookPayloadSample.textContent);
        showToast('Contoh payload JSON berhasil disalin.', 'success');
      } catch {
        showToast('Gagal menyalin otomatis, silakan blok teks secara manual.', 'warning');
      }
    });

    // Reset demo data
    el.resetDemoBtn.addEventListener('click', async () => {
      if (window.location.protocol === 'file:' || !state.serverOnline) {
        const demo = createOfflineDemoOrders();
        state.knownMasukIds = new Set(demo.filter((o) => o.status === 'masuk').map((o) => o.id));
        state.orders = demo;
        saveLocalOrders(demo);
        render();
        showToast('Data contoh mode offline berhasil dimuat ulang.', 'info');
        return;
      }

      try {
        const res = await fetch('/api/orders/reset-demo', { method: 'POST' });
        if (!res.ok) throw new Error('Gagal reset demo');
        const data = await res.json();
        state.knownMasukIds = new Set((data.orders || []).filter((o) => o.status === 'masuk').map((o) => o.id));
        state.orders = data.orders || [];
        saveLocalOrders(state.orders);
        render();
        showToast('Data contoh Warung Mas Diky berhasil dimuat ulang.', 'info');
      } catch {
        showToast('Tidak dapat reset demo saat offline.', 'warning');
      }
    });

    // Close modals
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modal = document.getElementById(btn.dataset.closeModal);
        if (modal) closeModal(modal);
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach(closeModal);
      }
    });
  }

  // Init
  function init() {
    syncStaffSelector();
    syncSoundButton();
    startClock();
    bindEvents();
    fetchOrders(true);

    // Poll every 4 seconds so multiple employee devices stay synced
    setInterval(() => {
      fetchOrders(false);
    }, 4000);
  }

  init();
})();
