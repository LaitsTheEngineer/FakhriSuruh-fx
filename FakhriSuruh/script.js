// ===================================
// FAKHRISURUH — script.js
// ===================================

'use strict';

// ---- STATE ----
let currentUser = null;
let isAdmin = false;
let cart = [];
let orders = [];
let orderType = 'delivery';
let paymentMethod = 'cash';
let currentTrackingOrder = null;
let currentCategory = 'all';

// ---- SOUND EFFECTS ----
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function initAudio() {
  if (!audioCtx) audioCtx = new AudioCtx();
}

function playSound(type) {
  try {
    initAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    if (type === 'add') {
      osc.frequency.setValueAtTime(660, audioCtx.currentTime);
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1);
    } else if (type === 'success') {
      osc.frequency.setValueAtTime(523, audioCtx.currentTime);
      osc.frequency.setValueAtTime(659, audioCtx.currentTime + 0.1);
      osc.frequency.setValueAtTime(784, audioCtx.currentTime + 0.2);
    } else if (type === 'click') {
      osc.frequency.setValueAtTime(440, audioCtx.currentTime);
    } else if (type === 'error') {
      osc.frequency.setValueAtTime(220, audioCtx.currentTime);
    }
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.4);
  } catch (e) {}
}

// ---- MENU DATA ----
const MENU_DATA = [
  // Middle East
  { id: 1, name: 'Shawarma Ayam', category: 'middle-east', emoji: '🌯', price: 20000, desc: 'Wrap ayam berbumbu rempah Timur Tengah, disajikan segar dengan saus garlic.', badge: 'Terlaris' },
  { id: 2, name: 'Kebab Daging Sapi', category: 'middle-east', emoji: '🥙', price: 25000, desc: 'Daging sapi pilihan dibalut dengan pita bread dan sayuran segar.' },
  { id: 3, name: 'Hummus + Roti Pita', category: 'middle-east', emoji: '🫓', price: 18000, desc: 'Hummus kacang chickpea lembut disajikan dengan roti pita hangat.' },
  { id: 4, name: 'Falafel Box', category: 'middle-east', emoji: '🧆', price: 22000, desc: 'Bola-bola falafel goreng renyah, disajikan dengan salad segar.' },

  // Asian Food
  { id: 5, name: 'Ramen Tonkotsu', category: 'asian', emoji: '🍜', price: 28000, desc: 'Mi ramen dengan kaldu babi creamy, telur ajitsuke, dan nori.', badge: 'Favorit' },
  { id: 6, name: 'Gyoza (6 pcs)', category: 'asian', emoji: '🥟', price: 20000, desc: 'Dumpling goreng isi ayam & sayur, disajikan dengan saus ponzu.' },
  { id: 7, name: 'Bibimbap', category: 'asian', emoji: '🍱', price: 25000, desc: 'Nasi Korea komplit dengan sayuran, telur, daging, dan gochujang.' },
  { id: 8, name: 'Pad Thai', category: 'asian', emoji: '🍝', price: 22000, desc: 'Mi Thailand tumis dengan udang, tauge, dan bumbu asam manis.' },
  { id: 9, name: 'Tom Yum Soup', category: 'asian', emoji: '🍲', price: 24000, desc: 'Sup asam pedas khas Thailand dengan seafood dan jamur.' },

  // Nusantara
  { id: 10, name: 'Nasi Padang Komplit', category: 'nusantara', emoji: '🍛', price: 20000, desc: 'Nasi putih lengkap dengan rendang, sayur nangka, dan lauk pilihan.', badge: 'Spesial' },
  { id: 11, name: 'Mie Ayam Bakso', category: 'nusantara', emoji: '🍜', price: 18000, desc: 'Mie ayam kenyal dengan bakso sapi, ceker, dan pangsit goreng.' },
  { id: 12, name: 'Gado-Gado', category: 'nusantara', emoji: '🥗', price: 16000, desc: 'Sayuran rebus segar dengan saus kacang, tempe, dan kerupuk.' },
  { id: 13, name: 'Soto Betawi', category: 'nusantara', emoji: '🥣', price: 22000, desc: 'Soto berkuah santan dengan daging sapi empuk dan emping.' },
  { id: 14, name: 'Ayam Geprek', category: 'nusantara', emoji: '🍗', price: 20000, desc: 'Ayam goreng crispy geprek sambal bawang level 1–5.' },

  // Beverages
  { id: 15, name: 'Boba Milk Tea', category: 'beverages', emoji: '🧋', price: 15000, desc: 'Teh susu dengan boba hitam kenyal, less sugar tersedia.', badge: 'Hits' },
  { id: 16, name: 'Es Kopi Susu', category: 'beverages', emoji: '☕', price: 12000, desc: 'Kopi arabika single origin dengan susu segar, dingin menyegarkan.' },
  { id: 17, name: 'Jus Alpukat Susu', category: 'beverages', emoji: '🥑', price: 14000, desc: 'Jus alpukat creamy dengan susu coklat, legendaris sejak dulu.' },
  { id: 18, name: 'Es Teh Lemon', category: 'beverages', emoji: '🍋', price: 8000, desc: 'Teh hitam segar dengan perasan lemon dan madu alami.' },
  { id: 19, name: 'Smoothie Mangga', category: 'beverages', emoji: '🥭', price: 16000, desc: 'Smoothie mangga harum blended dengan yogurt dan es batu.' },

  // Welfmart
  { id: 20, name: 'Indomie Goreng', category: 'welfmart', emoji: '🍝', price: 3500, desc: 'Indomie goreng original, snack wajib mahasiswa kelaparan.' },
  { id: 21, name: 'Roti Sari Roti', category: 'welfmart', emoji: '🍞', price: 8500, desc: 'Roti tawar/isi pilihan dari Sari Roti.' },
  { id: 22, name: 'Aqua 600ml', category: 'welfmart', emoji: '💧', price: 4000, desc: 'Air mineral segar Aqua ukuran 600ml.' },
  { id: 23, name: 'Pop Mie', category: 'welfmart', emoji: '🍜', price: 5000, desc: 'Pop Mie seduh siap makan, tersedia berbagai rasa.' },
  { id: 24, name: 'Oreo Original', category: 'welfmart', emoji: '🍪', price: 9500, desc: 'Biskuit Oreo original 133gr, cocok ditemani Boba.' },
  { id: 25, name: 'Chitato Original', category: 'welfmart', emoji: '🥔', price: 9000, desc: 'Keripik kentang Chitato rasa original atau sapi panggang.' },
];

// ---- TESTIMONI DATA ----
const TESTIMONI_DATA = [
  { name: 'Rizky Pratama', loc: 'Sorbonne, Lantai 3', avatar: '👨‍🎓', stars: 5, lang: 'Indonesia', text: '"FakhriSuruh emang juara! Pesannya gampang, datengnya cepet. Nggak perlu turun dari kamar cuma buat makan siang. Rekomen banget buat anak kost!"' },
  { name: 'Siti Nurhaliza', loc: 'Granada, Lantai 2', avatar: '👩‍🎓', stars: 5, lang: 'Jawa', text: '"Wah, FakhriSuruh iki apik banget! Pesannane gampang, makane enak-enak, murah pisan. Aku wis langganan saben dino. Matur nuwun FakhriSuruh!"' },
  { name: 'Ahmad Johnson', loc: 'Cordoba, Lantai 1', avatar: '🧑‍💼', stars: 5, lang: 'English', text: '"Honestly the best food delivery service on campus! Super fast, affordable prices, and the food always arrives hot and fresh. Highly recommended!"' },
  { name: 'Dewi Lestari', loc: 'Sorbonne, Lantai 5', avatar: '👩‍💻', stars: 4, lang: 'Indonesia', text: '"Shawarma-nya enak banget! Porsinya juga besar. Delivery cepet, bungkusnya rapi. Pokoknya worth it lah. Cuma minta tambahin promo pelajar dong!"' },
  { name: 'Mbak Yuni', loc: 'Granada', avatar: '👩‍🍳', stars: 5, lang: 'Jawa', text: '"Alhamdulillah, aku seneng banget karo layanan e FakhriSuruh. Makane seger, rasane enak, kurire ramah. Iku sing paling penting!"' },
  { name: 'Bintang Nugroho', loc: 'Cordoba, Lantai 4', avatar: '🧑‍🎤', stars: 5, lang: 'English', text: '"Used this service every day for 2 months now. The booking system is super convenient especially during peak hours. Total game changer for busy students!"' },
];

// ---- MEMBER DISCOUNT ----
const VIP_MEMBERS = [
  'ustadz abdul somad',
  'ustadz adi hidayat',
  'ustadz hanan attaki',
  'ustadz khalid basalamah',
  'ustadz syafiq riza basalamah',
];

// ---- INIT ----
window.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  // Show loading screen
  setTimeout(() => {
    document.getElementById('loadingScreen').style.opacity = '0';
    document.getElementById('loadingScreen').style.transition = 'opacity 0.5s';
    setTimeout(() => {
      document.getElementById('loadingScreen').style.display = 'none';
      showInitialContent();
    }, 500);
  }, 2200);
});

function loadFromStorage() {
  const savedOrders = localStorage.getItem('fakhriOrders');
  if (savedOrders) orders = JSON.parse(savedOrders);
  const savedUser = localStorage.getItem('fakhriUser');
  if (savedUser) {
    const userData = JSON.parse(savedUser);
    currentUser = userData.username;
    isAdmin = userData.isAdmin;
  }
}

function showInitialContent() {
  document.getElementById('hero').scrollIntoView();
  if (currentUser) {
    showLoggedInState();
  }
}

// ---- AUTH ----
function handleLogin() {
  playSound('click');
  const username = document.getElementById('usernameInput').value.trim();
  const password = document.getElementById('passwordInput').value;
  const hint = document.getElementById('passHint');

  if (!username) {
    showToast('⚠️ Masukkan username dulu ya!', 'warning');
    return;
  }

  if (password !== '12345') {
    hint.textContent = '❌ Password salah! Coba lagi.';
    playSound('error');
    document.getElementById('passwordInput').value = '';
    return;
  }

  hint.textContent = '';

  if (username.toLowerCase() === 'admin') {
    currentUser = username;
    isAdmin = true;
  } else {
    currentUser = username;
    isAdmin = false;
  }

  localStorage.setItem('fakhriUser', JSON.stringify({ username: currentUser, isAdmin }));
  showToast(`🎉 Selamat datang, ${currentUser}!`, 'success');
  playSound('success');
  showLoggedInState();
}

function showLoggedInState() {
  // Update nav
  const badge = document.getElementById('userBadge');
  badge.textContent = isAdmin ? '👑 ' + currentUser : '👤 ' + currentUser;
  badge.classList.remove('hidden');
  document.getElementById('logoutBtn').classList.remove('hidden');

  // Hide login, show menu & history
  document.getElementById('loginSection').classList.add('hidden');
  document.getElementById('menuSection').classList.remove('hidden');
  document.getElementById('historySection').classList.remove('hidden');
  document.getElementById('testimoniSection').classList.remove('hidden');
  document.getElementById('mainFooter').classList.remove('hidden');

  // VIP discount notification
  if (isVipMember()) {
    setTimeout(() => showToast('🌟 Selamat! Kamu mendapat diskon VIP 20%!', 'success'), 500);
  }

  // Load menu with skeleton
  loadMenuWithSkeleton();
  renderTestimoni();
  renderOrderHistory();

  setTimeout(() => {
    document.getElementById('menuSection').scrollIntoView({ behavior: 'smooth' });
  }, 400);
}

function logout() {
  playSound('click');
  currentUser = null;
  isAdmin = false;
  cart = [];
  localStorage.removeItem('fakhriUser');

  document.getElementById('userBadge').classList.add('hidden');
  document.getElementById('logoutBtn').classList.add('hidden');
  document.getElementById('menuSection').classList.add('hidden');
  document.getElementById('historySection').classList.add('hidden');
  document.getElementById('testimoniSection').classList.add('hidden');
  document.getElementById('mainFooter').classList.add('hidden');
  document.getElementById('loginSection').classList.remove('hidden');

  // Clear inputs
  document.getElementById('usernameInput').value = '';
  document.getElementById('passwordInput').value = '';
  document.getElementById('passHint').textContent = '';

  updateCartUI();
  showToast('👋 Sampai jumpa! Jangan lupa makan ya.', 'info');

  setTimeout(() => {
    document.getElementById('loginSection').scrollIntoView({ behavior: 'smooth' });
  }, 300);
}

function togglePass() {
  const inp = document.getElementById('passwordInput');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

function isVipMember() {
  return VIP_MEMBERS.includes(currentUser.toLowerCase());
}

// ---- MENU ----
function loadMenuWithSkeleton() {
  const skeletonGrid = document.getElementById('skeletonGrid');
  const menuGrid = document.getElementById('menuGrid');

  skeletonGrid.classList.remove('hidden');
  menuGrid.classList.add('hidden');

  setTimeout(() => {
    skeletonGrid.classList.add('hidden');
    menuGrid.classList.remove('hidden');
    renderMenu(currentCategory);
  }, 1500);
}

function renderMenu(category = 'all') {
  const menuGrid = document.getElementById('menuGrid');
  const filtered = category === 'all' ? MENU_DATA : MENU_DATA.filter(m => m.category === category);

  menuGrid.innerHTML = filtered.map((item, i) => {
    const bgColors = {
      'middle-east': 'linear-gradient(135deg, #1a0a00, #3d1a00)',
      'asian': 'linear-gradient(135deg, #001a0a, #003d1a)',
      'nusantara': 'linear-gradient(135deg, #1a0000, #3d0000)',
      'beverages': 'linear-gradient(135deg, #000a1a, #001a3d)',
      'welfmart': 'linear-gradient(135deg, #0a001a, #1a003d)',
    };
    const bg = bgColors[item.category] || 'linear-gradient(135deg, #1a1a2e, #16213e)';

    return `
      <div class="menu-card" style="animation-delay: ${i * 0.07}s" onclick="playSound('click')">
        <div class="menu-card-img" style="background: ${bg}">
          <span>${item.emoji}</span>
          ${item.badge ? `<div class="menu-card-badge">${item.badge}</div>` : ''}
        </div>
        <div class="menu-card-body">
          <div class="menu-card-cat">${getCatLabel(item.category)}</div>
          <div class="menu-card-name">${item.name}</div>
          <div class="menu-card-desc">${item.desc}</div>
          <div class="menu-card-footer">
            <div class="menu-card-price">Rp ${item.price.toLocaleString('id-ID')}</div>
            <button class="add-to-cart-btn" onclick="addToCart(${item.id}); event.stopPropagation()">+</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function getCatLabel(cat) {
  const labels = {
    'middle-east': '🌯 Middle East',
    'asian': '🍜 Asian Food',
    'nusantara': '🍛 Nusantara',
    'beverages': '🧋 Beverages',
    'welfmart': '🛒 Welfmart',
  };
  return labels[cat] || cat;
}

function filterCategory(cat, btn) {
  playSound('click');
  currentCategory = cat;
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  const menuGrid = document.getElementById('menuGrid');
  const skeletonGrid = document.getElementById('skeletonGrid');

  menuGrid.classList.add('hidden');
  skeletonGrid.classList.remove('hidden');

  setTimeout(() => {
    skeletonGrid.classList.add('hidden');
    menuGrid.classList.remove('hidden');
    renderMenu(cat);
  }, 600);
}

// ---- CART ----
function addToCart(itemId) {
  if (!currentUser) {
    showToast('⚠️ Login dulu ya bos!', 'warning');
    return;
  }

  playSound('add');
  const item = MENU_DATA.find(m => m.id === itemId);
  if (!item) return;

  const existing = cart.find(c => c.id === itemId);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...item, qty: 1 });
  }

  updateCartUI();
  showToast(`🛒 ${item.name} ditambahkan ke keranjang!`, 'success');

  // Bounce animation on cart icon
  const cartBtn = document.querySelector('.cart-btn');
  cartBtn.style.transform = 'scale(1.3)';
  setTimeout(() => cartBtn.style.transform = '', 300);
}

function removeFromCart(itemId) {
  playSound('click');
  const idx = cart.findIndex(c => c.id === itemId);
  if (idx === -1) return;
  if (cart[idx].qty > 1) {
    cart[idx].qty--;
  } else {
    cart.splice(idx, 1);
  }
  updateCartUI();
}

function updateCartUI() {
  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const totalQty = cart.reduce((s, c) => s + c.qty, 0);

  document.getElementById('cartCount').textContent = totalQty;

  const cartItems = document.getElementById('cartItems');
  if (cart.length === 0) {
    cartItems.innerHTML = `<div class="empty-cart"><span>🛒</span><p>Keranjangmu kosong nih!</p><p style="font-size:0.8rem;margin-top:0.5rem">Yuk order dulu 😋</p></div>`;
    document.getElementById('cartFooter').style.display = 'none';
  } else {
    document.getElementById('cartFooter').style.display = 'block';
    cartItems.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-emoji">${item.emoji}</div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">Rp ${(item.price * item.qty).toLocaleString('id-ID')}</div>
        </div>
        <div class="qty-control">
          <button class="qty-btn" onclick="removeFromCart(${item.id})">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="addToCart(${item.id})">+</button>
        </div>
      </div>
    `).join('');
  }

  // Calculate with discount
  const discount = isVipMember() && currentUser ? total * 0.2 : 0;
  const finalTotal = total - discount;

  document.getElementById('subtotalDisplay').textContent = 'Rp ' + total.toLocaleString('id-ID');

  if (discount > 0) {
    document.getElementById('discountLine').style.display = 'flex';
    document.getElementById('discountDisplay').textContent = '-Rp ' + discount.toLocaleString('id-ID');
  } else {
    document.getElementById('discountLine').style.display = 'none';
  }

  document.getElementById('totalDisplay').textContent = 'Rp ' + finalTotal.toLocaleString('id-ID');
}

function toggleCart() {
  playSound('click');
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
  const isOpen = sidebar.classList.contains('open');

  if (isOpen) {
    sidebar.classList.remove('open');
    overlay.classList.add('hidden');
  } else {
    sidebar.classList.add('open');
    overlay.classList.remove('hidden');
    updateCartUI();
  }
}

// ---- CHECKOUT ----
function openCheckout() {
  if (cart.length === 0) {
    showToast('🛒 Keranjang masih kosong!', 'warning');
    return;
  }
  playSound('click');
  toggleCart();
  updateCheckoutSummary();

  if (isVipMember()) {
    const mb = document.createElement('div');
    mb.className = 'discount-badge';
    mb.innerHTML = '🌟 Diskon VIP 20% aktif untuk kamu!';
    const body = document.querySelector('.modal-body');
    if (body && !body.querySelector('.discount-badge')) {
      body.insertBefore(mb, body.firstChild);
    }
  }

  document.getElementById('checkoutModal').classList.remove('hidden');
}

function closeCheckout() {
  playSound('click');
  document.getElementById('checkoutModal').classList.add('hidden');
  // Remove discount badge
  const mb = document.querySelector('.modal-body .discount-badge');
  if (mb) mb.remove();
}

function setOrderType(type, btn) {
  playSound('click');
  orderType = type;
  document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  updateCheckoutSummary();
}

function setPayment(method, btn) {
  playSound('click');
  paymentMethod = method;
  document.querySelectorAll('.pay-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function updateTotal() { updateCheckoutSummary(); }

function updateCheckoutSummary() {
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const totalQty = cart.reduce((s, c) => s + c.qty, 0);

  const discount = isVipMember() && currentUser ? Math.round(subtotal * 0.2) : 0;
  const afterDiscount = subtotal - discount;

  // Ongkir
  const building = document.getElementById('buildingSelect').value;
  const ongkirPerItem = { sorbonne: 5000, granada: 10000, cordoba: 15000 };
  const ongkir = orderType === 'delivery' ? ongkirPerItem[building] * totalQty : 0;

  // Booking fee
  const time = document.getElementById('timeInput').value;
  const peakRanges = [['09:00','09:40'], ['09:40','10:20'], ['12:10','12:40']];
  const isPeak = orderType === 'booking' && isInPeakHours(time, peakRanges);
  const bookingFee = isPeak ? 2000 : 0;

  const peakNote = document.getElementById('peakNote');
  if (isPeak) {
    peakNote.textContent = '⚠️ Jam padat! Booking fee +Rp 2.000 ditambahkan.';
  } else if (orderType === 'booking') {
    peakNote.textContent = '✅ Bukan jam padat. Tidak ada booking fee.';
  } else {
    peakNote.textContent = '';
  }

  const grandTotal = afterDiscount + ongkir + bookingFee;

  document.getElementById('chkSubtotal').textContent = 'Rp ' + subtotal.toLocaleString('id-ID');

  if (discount > 0) {
    document.getElementById('chkDiscountLine').style.display = 'flex';
    document.getElementById('chkDiscount').textContent = '-Rp ' + discount.toLocaleString('id-ID');
  } else {
    document.getElementById('chkDiscountLine').style.display = 'none';
  }

  if (orderType === 'delivery') {
    document.getElementById('chkOngkirLine').style.display = 'flex';
    document.getElementById('chkOngkir').textContent = 'Rp ' + ongkir.toLocaleString('id-ID');
  } else {
    document.getElementById('chkOngkirLine').style.display = 'none';
  }

  if (orderType === 'booking' && bookingFee > 0) {
    document.getElementById('chkBookingLine').style.display = 'flex';
  } else {
    document.getElementById('chkBookingLine').style.display = 'none';
  }

  document.getElementById('chkTotal').textContent = 'Rp ' + grandTotal.toLocaleString('id-ID');
}

function isInPeakHours(time, ranges) {
  const toMins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const t = toMins(time);
  return ranges.some(([s, e]) => t >= toMins(s) && t <= toMins(e));
}

function placeOrder() {
  if (cart.length === 0) return;
  playSound('success');

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const totalQty = cart.reduce((s, c) => s + c.qty, 0);
  const discount = isVipMember() && currentUser ? Math.round(subtotal * 0.2) : 0;
  const afterDiscount = subtotal - discount;

  const building = document.getElementById('buildingSelect').value;
  const ongkirPerItem = { sorbonne: 5000, granada: 10000, cordoba: 15000 };
  const ongkir = orderType === 'delivery' ? ongkirPerItem[building] * totalQty : 0;

  const time = document.getElementById('timeInput').value;
  const peakRanges = [['09:00','09:40'], ['09:40','10:20'], ['12:10','12:40']];
  const isPeak = orderType === 'booking' && isInPeakHours(time, peakRanges);
  const bookingFee = isPeak ? 2000 : 0;

  const grandTotal = afterDiscount + ongkir + bookingFee;

  const order = {
    id: 'FS-' + Date.now().toString().slice(-6),
    user: currentUser,
    items: [...cart],
    orderType,
    building: building.charAt(0).toUpperCase() + building.slice(1),
    time,
    paymentMethod,
    subtotal,
    discount,
    ongkir,
    bookingFee,
    total: grandTotal,
    status: 'diproses',
    createdAt: new Date().toLocaleString('id-ID'),
  };

  orders.unshift(order);
  localStorage.setItem('fakhriOrders', JSON.stringify(orders));

  cart = [];
  updateCartUI();
  closeCheckout();
  renderOrderHistory();

  showToast(`✅ Order ${order.id} berhasil dibuat! Total: Rp ${grandTotal.toLocaleString('id-ID')}`, 'success');

  setTimeout(() => {
    document.getElementById('historySection').scrollIntoView({ behavior: 'smooth' });
  }, 500);

  // Auto-progress status: diproses → dikirim (1 menit) → sampai (2 menit)
  startOrderTimer(order.id);
}

function startOrderTimer(orderId) {
  // After 1 minute: diproses → dikirim
  setTimeout(() => {
    const order = orders.find(o => o.id === orderId);
    if (!order || order.status !== 'diproses') return;
    order.status = 'dikirim';
    localStorage.setItem('fakhriOrders', JSON.stringify(orders));
    renderOrderHistory();
    showToast(`🛵 Order ${orderId} sedang dalam perjalanan!`, 'info');
    playSound('add');

    // Update tracking modal if open for this order
    if (currentTrackingOrder && currentTrackingOrder.id === orderId) {
      currentTrackingOrder.status = 'dikirim';
      updateTrackingUI('dikirim');
    }

    // After another 1 minute: dikirim → sampai
    setTimeout(() => {
      const o = orders.find(o => o.id === orderId);
      if (!o || o.status !== 'dikirim') return;
      o.status = 'sampai';
      localStorage.setItem('fakhriOrders', JSON.stringify(orders));
      renderOrderHistory();

      // Show arrival notification
      showArrivalNotification(orderId);
      playSound('success');

      // Update tracking modal if open
      if (currentTrackingOrder && currentTrackingOrder.id === orderId) {
        currentTrackingOrder.status = 'sampai';
        updateTrackingUI('sampai');
      }
    }, 60000); // 1 menit lagi
  }, 60000); // 1 menit
}

function showArrivalNotification(orderId) {
  // Big special toast for arrival
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast success toast-arrival';
  toast.innerHTML = `
    <div style="text-align:center;width:100%">
      <div style="font-size:2rem;margin-bottom:0.4rem">🎉</div>
      <div style="font-weight:700;font-size:1rem;margin-bottom:0.2rem">Pesanan Sudah Sampai!</div>
      <div style="font-size:0.85rem;opacity:0.8">Order <strong>${orderId}</strong> telah tiba. Selamat makan! 😋</div>
    </div>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastOut 0.4s ease forwards';
    setTimeout(() => toast.remove(), 400);
  }, 6000);
}

// ---- ORDER HISTORY ----
function renderOrderHistory() {
  const list = document.getElementById('orderHistoryList');
  const userOrders = isAdmin ? orders : orders.filter(o => o.user === currentUser);

  if (userOrders.length === 0) {
    list.innerHTML = `<div class="empty-history"><span>📭</span><p>Belum ada order nih!</p><p style="font-size:0.8rem;margin-top:0.5rem">Yuk order makanan pertamamu 🍜</p></div>`;
    return;
  }

  list.innerHTML = userOrders.map(order => {
    const statusClass = {
      'diproses': 'status-diproses',
      'dikirim': 'status-dikirim',
      'sampai': 'status-sampai',
    }[order.status] || 'status-diproses';

    const statusLabel = { 'diproses': '📋 Diproses', 'dikirim': '🛵 Dikirim', 'sampai': '✅ Sampai' }[order.status];
    const itemsText = order.items.map(i => `${i.emoji} ${i.name} x${i.qty}`).join(', ');

    return `
      <div class="order-card" id="orderCard-${order.id}">
        <div class="order-card-header">
          <div>
            <div class="order-id">${order.id}</div>
            <div class="order-date">🕐 ${order.createdAt} · ${order.user}</div>
            <div class="order-date">📦 ${order.orderType.charAt(0).toUpperCase() + order.orderType.slice(1)} · 🏢 ${order.building} · 💳 ${order.paymentMethod}</div>
          </div>
          <div class="order-status-badge ${statusClass}">${statusLabel}</div>
        </div>
        <div class="order-items-list">${itemsText}</div>
        <div class="order-total">Total: Rp ${order.total.toLocaleString('id-ID')}</div>
        <div class="order-actions">
          <button class="btn-sm btn-track" onclick="openTracking('${order.id}')">📍 Tracking</button>
          <button class="btn-sm btn-reorder" onclick="reorder('${order.id}')">🔄 Reorder</button>
          ${order.status === 'diproses' ? `<button class="btn-sm btn-cancel" onclick="cancelOrder('${order.id}')">✕ Cancel</button>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function cancelOrder(orderId) {
  playSound('click');
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  if (order.status !== 'diproses') {
    showToast('❌ Order sudah diproses, tidak bisa di-cancel!', 'error');
    return;
  }
  orders = orders.filter(o => o.id !== orderId);
  localStorage.setItem('fakhriOrders', JSON.stringify(orders));
  renderOrderHistory();
  showToast(`🗑️ Order ${orderId} dibatalkan.`, 'info');
}

function reorder(orderId) {
  playSound('click');
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  order.items.forEach(item => {
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
      existing.qty += item.qty;
    } else {
      cart.push({ ...item });
    }
  });
  updateCartUI();
  showToast('🔄 Item ditambahkan ke keranjang!', 'success');
  toggleCart();
}

// ---- TRACKING ----
function openTracking(orderId) {
  playSound('click');
  currentTrackingOrder = orders.find(o => o.id === orderId);
  if (!currentTrackingOrder) return;

  const info = document.getElementById('trackingOrderInfo');
  info.innerHTML = `
    <strong>${currentTrackingOrder.id}</strong><br>
    📦 ${currentTrackingOrder.orderType} · 🏢 ${currentTrackingOrder.building}<br>
    🕐 Jam: ${currentTrackingOrder.time}
  `;

  // Admin controls
  const adminDiv = document.getElementById('adminStatusUpdate');
  if (isAdmin) {
    adminDiv.classList.remove('hidden');
  } else {
    adminDiv.classList.add('hidden');
  }

  updateTrackingUI(currentTrackingOrder.status);
  document.getElementById('trackingModal').classList.remove('hidden');
}

function closeTracking() {
  playSound('click');
  document.getElementById('trackingModal').classList.add('hidden');
  currentTrackingOrder = null;
}

function updateTrackingUI(status) {
  const steps = ['diproses', 'dikirim', 'sampai'];
  const stepIdx = steps.indexOf(status);

  steps.forEach((s, i) => {
    const el = document.getElementById(`step${i + 1}`);
    el.classList.remove('active', 'done');
    if (i < stepIdx) {
      el.classList.add('done');
    } else if (i === stepIdx) {
      el.classList.add('active');
    }
  });
}

function updateOrderStatus(newStatus) {
  if (!isAdmin || !currentTrackingOrder) return;
  playSound('success');

  const order = orders.find(o => o.id === currentTrackingOrder.id);
  if (order) {
    order.status = newStatus;
    currentTrackingOrder.status = newStatus;
    localStorage.setItem('fakhriOrders', JSON.stringify(orders));
    updateTrackingUI(newStatus);
    renderOrderHistory();
    showToast(`✅ Status order ${order.id} diupdate ke "${newStatus}"`, 'success');
  }
}

// ---- TESTIMONI ----
function renderTestimoni() {
  const grid = document.getElementById('testiGrid');
  grid.innerHTML = TESTIMONI_DATA.map((t, i) => `
    <div class="testi-card" style="animation-delay: ${i * 0.1}s">
      <div class="testi-header">
        <div class="testi-avatar">${t.avatar}</div>
        <div>
          <div class="testi-name">${t.name}</div>
          <div class="testi-loc">📍 ${t.loc}</div>
        </div>
      </div>
      <div class="testi-stars">${'★'.repeat(t.stars)}${'☆'.repeat(5 - t.stars)}</div>
      <div class="testi-text">${t.text}</div>
      <span class="testi-lang-badge">🌐 ${t.lang}</span>
    </div>
  `).join('');
}

// ---- TOAST ----
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastOut 0.4s ease forwards';
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

// ---- THEME ----
function toggleTheme() {
  playSound('click');
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  html.setAttribute('data-theme', isDark ? 'light' : 'dark');
  document.getElementById('themeToggle').textContent = isDark ? '☀️' : '🌙';
}

// ---- SCROLL ----
function scrollToSection(id) {
  playSound('click');
  const el = document.getElementById(id);
  if (el) {
    if (el.classList.contains('hidden') && id === 'loginSection') {
      el.classList.remove('hidden');
    }
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// Scroll handler for active nav
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (window.scrollY > 60) {
    navbar.style.background = 'rgba(10,10,15,0.95)';
  } else {
    navbar.style.background = '';
  }
});

// Keyboard shortcut: Enter on login
document.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const modal = document.getElementById('checkoutModal');
    const loginSection = document.getElementById('loginSection');
    if (!modal.classList.contains('hidden')) {
      placeOrder();
    } else if (!loginSection.classList.contains('hidden')) {
      handleLogin();
    }
  }
});

// Click outside checkout modal to close
document.getElementById('checkoutModal').addEventListener('click', function(e) {
  if (e.target === this) closeCheckout();
});

document.getElementById('trackingModal').addEventListener('click', function(e) {
  if (e.target === this) closeTracking();
});