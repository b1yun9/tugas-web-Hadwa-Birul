/**
 * ================================================================
 *  INVENTARIS LAB TKJ — script.js
 *  Fitur: Dashboard, CRUD, Search/Filter, Sort, Pagination,
 *         Toggle View, Export CSV, localStorage, fetch() JSON,
 *         Toast, Dark/Light Mode, Laporan
 *  Materi JS: variabel, tipe data, operator, percabangan,
 *             perulangan, array, fungsi, objek, DOM, Math,
 *             AJAX/fetch, event, localStorage
 * ================================================================
 */

'use strict';

/* ----------------------------------------------------------------
   KONSTANTA & KONFIGURASI
---------------------------------------------------------------- */
const APP_KEY      = 'inventaris_lab_tkj_v1';  // kunci localStorage
const THEME_KEY    = 'inventaris_lab_theme';
const ITEMS_PER_PAGE = 10;                      // jumlah item per halaman

/* ----------------------------------------------------------------
   STATE APLIKASI (Objek utama penyimpan kondisi UI)
---------------------------------------------------------------- */
const STATE = {
  devices:     [],      // array semua perangkat
  filtered:    [],      // array hasil filter/sort
  currentPage: 1,       // halaman aktif pagination
  viewMode:    'table', // 'table' | 'card'
  sortCol:     null,    // kolom aktif sort
  sortDir:     'asc',   // 'asc' | 'desc'
  editId:      null,    // ID perangkat yang sedang diedit
  deleteId:    null,    // ID perangkat yang akan dihapus
  currentNav:  'dashboard',
  justAddedId: null,    // ID perangkat yang baru ditambahkan untuk highlight
  filters: {
    search:   '',
    kategori: '',
    kondisi:  '',
  },
};

/* ----------------------------------------------------------------
   UTILITAS SELEKSI DOM
---------------------------------------------------------------- */
/**
 * Shortcut querySelector
 * @param {string} sel - CSS selector
 * @param {Element} ctx - konteks (default: document)
 * @returns {Element|null}
 */
const $ = (sel, ctx = document) => ctx.querySelector(sel);

/**
 * Shortcut querySelectorAll → Array
 * @param {string} sel - CSS selector
 * @param {Element} ctx - konteks
 * @returns {Element[]}
 */
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

/* ----------------------------------------------------------------
   MANAJEMEN TEMA (Dark / Light)
---------------------------------------------------------------- */
/**
 * Membaca tema tersimpan dan menerapkannya ke <html>
 */
function initTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'light';
  applyTheme(saved);
}

/**
 * Menerapkan tema ke atribut data-theme pada <html>
 * @param {string} theme - 'light' | 'dark'
 */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);

  // Sinkronisasi toggle switch di sidebar
  const toggle = $('#themeToggle');
  if (toggle) toggle.checked = (theme === 'dark');
}

/** Toggle antara light dan dark mode */
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

/* ----------------------------------------------------------------
   MANAJEMEN DATA (localStorage + fetch)
---------------------------------------------------------------- */
/** Menyimpan STATE.devices ke localStorage */
function saveData() {
  localStorage.setItem(APP_KEY, JSON.stringify(STATE.devices));
}

/**
 * Memuat data dari localStorage, atau fetch JSON jika kosong.
 * Urutan: localStorage → fetch('./data/devices.json')
 */
async function loadData() {
  // Coba baca dari localStorage
  const saved = localStorage.getItem(APP_KEY);
  if (saved) {
    try {
      STATE.devices = JSON.parse(saved);
      console.info('[InvLab] Data dimuat dari localStorage:', STATE.devices.length, 'perangkat');
      return; // selesai, tidak perlu fetch
    } catch (err) {
      console.warn('[InvLab] localStorage rusak, fallback ke JSON:', err);
    }
  }

  // fetch dari file JSON lokal (AJAX)
  try {
    showToast('Mengambil data awal dari server...', 'info');
    const response = await fetch('./data/devices.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    STATE.devices = await response.json();
    saveData(); // simpan ke localStorage untuk sesi berikutnya
    console.info('[InvLab] Data dimuat dari JSON:', STATE.devices.length, 'perangkat');
    showToast(`Data awal berhasil dimuat — ${STATE.devices.length} perangkat`, 'success');
  } catch (err) {
    console.error('[InvLab] Gagal fetch JSON:', err);
    STATE.devices = [];
    showToast('Gagal memuat data awal. Mulai dengan inventaris kosong.', 'warning');
  }
}

/** Reset: hapus localStorage, muat ulang dari JSON */
async function resetData() {
  localStorage.removeItem(APP_KEY);
  await loadData();
  applyFilters();
  syncCustomSelects();
  renderDashboard();
  renderDevices();
  showToast('Data berhasil direset ke data awal', 'info');
}

/* ----------------------------------------------------------------
   GENERATE ID & SERIAL NUMBER
---------------------------------------------------------------- */
/**
 * Generate ID unik berikutnya: DEV-XXX
 * @returns {string}
 */
function generateId() {
  if (STATE.devices.length === 0) return 'DEV-001';
  const numbers = STATE.devices.map(d => {
    const parts = d.id.split('-');
    return parseInt(parts[1]) || 0;
  });
  const maxNum = Math.max(...numbers);
  return `DEV-${String(maxNum + 1).padStart(3, '0')}`;
}

/**
 * Generate nomor seri acak format SN-XXXXXXXX
 * Menggunakan Math.random() dan Math.floor()
 * @returns {string}
 */
function generateSerialNumber() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let sn = 'SN-';
  for (let i = 0; i < 8; i++) {
    sn += chars[Math.floor(Math.random() * chars.length)];
  }
  return sn;
}

/* ----------------------------------------------------------------
   OPERASI CRUD
---------------------------------------------------------------- */
/**
 * Menambahkan perangkat baru ke STATE.devices
 * @param {Object} data - data dari form
 */
function addDevice(data) {
  const device = {
    id:       generateId(),
    nama:     data.nama.trim(),
    kategori: data.kategori,
    kondisi:  data.kondisi,
    jumlah:   parseInt(data.jumlah) || 1,
    lokasi:   data.lokasi.trim(),
    merek:    data.merek.trim(),
    noSeri:   data.noSeri.trim() || generateSerialNumber(),
    tahun:    parseInt(data.tahun) || new Date().getFullYear(),
  };

  // 1. Tambah di paling awal array STATE.devices & simpan ke localStorage
  STATE.devices.unshift(device);
  saveData();

  // 2. Reset semua filter & sort agar barang baru 100% tampil paling atas di halaman 1
  STATE.filters.search = '';
  STATE.filters.kategori = '';
  STATE.filters.kondisi = '';
  STATE.sortCol = null;
  STATE.sortDir = 'asc';
  STATE.currentPage = 1;

  const si = $('#searchInput');
  const fk = $('#filterKategori');
  const fc = $('#filterKondisi');
  const gs = $('#globalSearch');
  const cb = $('#btnClearSearch');
  if (si) si.value = '';
  if (fk) fk.value = '';
  if (fc) fc.value = '';
  if (gs) gs.value = '';
  if (cb) cb.classList.add('d-none');
  syncCustomSelects();
  updateSortIcons();

  STATE.justAddedId = device.id;

  // 3. SUNTIKKAN LANGSUNG KE BARIS 1 TABEL DAFTAR PERANGKAT (0ms delay, Direct DOM Prepend)
  const tbody = $('#devices-tbody');
  if (tbody) {
    const emptyRow = tbody.querySelector('.empty-state, .loading-row');
    if (emptyRow) tbody.innerHTML = '';

    $$('.row-just-added', tbody).forEach(el => el.classList.remove('row-just-added'));

    const rowHtml = `
      <tr class="${device.kondisi === 'Rusak' ? 'row-rusak' : ''} row-just-added" data-id="${device.id}">
        <td><span class="id-badge">${device.id}</span></td>
        <td>
          <div class="device-name">${escHtml(device.nama)}</div>
          <div class="device-sn">${escHtml(device.noSeri)}</div>
        </td>
        <td>${kategoriTag(device.kategori)}</td>
        <td><strong>${escHtml(device.merek)}</strong></td>
        <td>${kondisiTag(device.kondisi)}</td>
        <td class="td-center"><span class="qty-badge">${device.jumlah}</span></td>
        <td class="text-muted-sm">${escHtml(device.lokasi)}</td>
        <td class="td-center">${device.tahun}</td>
        <td>
          <div class="action-btns">
            <button class="action-btn action-btn--view" onclick="showDetail('${device.id}')" title="Detail Perangkat">
              <i class="fas fa-eye"></i>
            </button>
            <button class="action-btn action-btn--edit" onclick="openEditModal('${device.id}')" title="Edit">
              <i class="fas fa-pen"></i>
            </button>
            <button class="action-btn action-btn--delete" onclick="openDeleteModal('${device.id}')" title="Hapus">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
    tbody.insertAdjacentHTML('afterbegin', rowHtml);

    while (tbody.children.length > ITEMS_PER_PAGE) {
      tbody.removeChild(tbody.lastElementChild);
    }
  }

  // 4. SUNTIKKAN LANGSUNG KE TABEL "Perangkat Baru Ditambahkan" DI DASHBOARD
  const recentContainer = $('#recent-devices-table');
  if (recentContainer) {
    const recentTbody = recentContainer.querySelector('tbody');
    if (recentTbody) {
      const recentRowHtml = `
        <tr class="${device.kondisi === 'Rusak' ? 'row-rusak' : ''} row-just-added" data-id="${device.id}">
          <td><span class="id-badge">${device.id}</span></td>
          <td>
            <div class="device-name">${escHtml(device.nama)}</div>
            <div class="device-sn">${escHtml(device.merek)}</div>
          </td>
          <td>${kategoriTag(device.kategori)}</td>
          <td>${kondisiTag(device.kondisi)}</td>
          <td>${device.tahun}</td>
          <td class="text-muted-sm">${escHtml(device.lokasi)}</td>
        </tr>
      `;
      recentTbody.insertAdjacentHTML('afterbegin', recentRowHtml);
      while (recentTbody.children.length > 5) {
        recentTbody.removeChild(recentTbody.lastElementChild);
      }
    }
  }

  // 5. Trigger update filter & render views secara terisolasi (try-catch aman)
  try { applyFilters(); } catch (err) { console.warn('applyFilters error:', err); }
  try { renderDashboard(); } catch (err) { console.warn('renderDashboard error:', err); }
  try { renderDevices(); } catch (err) { console.warn('renderDevices error:', err); }
  if (STATE.currentNav === 'report') {
    try { renderReport(); } catch (err) { console.warn('renderReport error:', err); }
  }

  // 6. Jika user saat ini berada di Dashboard atau Laporan, alihkan ke Daftar Perangkat agar langsung melihat barangnya
  if (STATE.currentNav !== 'devices') {
    navigateTo('devices');
  }

  // Bersihkan highlight setelah 4 detik
  setTimeout(() => {
    if (STATE.justAddedId === device.id) {
      STATE.justAddedId = null;
      $$('.row-just-added').forEach(el => el.classList.remove('row-just-added'));
    }
  }, 4000);

  return device;
}

/**
 * Memperbarui data perangkat yang sudah ada
 * @param {string} id - ID perangkat
 * @param {Object} data - data baru dari form
 */
function updateDevice(id, data) {
  const idx = STATE.devices.findIndex(d => d.id === id);
  if (idx === -1) return;

  STATE.devices[idx] = {
    id,
    nama:     data.nama.trim(),
    kategori: data.kategori,
    kondisi:  data.kondisi,
    jumlah:   parseInt(data.jumlah) || 1,
    lokasi:   data.lokasi.trim(),
    merek:    data.merek.trim(),
    noSeri:   data.noSeri.trim() || STATE.devices[idx].noSeri,
    tahun:    parseInt(data.tahun) || new Date().getFullYear(),
  };

  saveData();
  applyFilters();
  renderDashboard();
  renderDevices();
  if (STATE.currentNav === 'report') renderReport();
}

/**
 * Menghapus perangkat berdasarkan ID
 * @param {string} id - ID perangkat
 */
function deleteDevice(id) {
  const device = STATE.devices.find(d => d.id === id);
  if (!device) return device;

  STATE.devices = STATE.devices.filter(d => d.id !== id);
  saveData();
  applyFilters();
  renderDashboard();
  renderDevices();
  if (STATE.currentNav === 'report') renderReport();
  return device;
}

/* ----------------------------------------------------------------
   FILTER & SORT
---------------------------------------------------------------- */
/**
 * Menerapkan semua filter aktif ke STATE.filtered
 * Menggunakan operator && dan Array.filter()
 */
function applyFilters() {
  const { search, kategori, kondisi } = STATE.filters;
  const q = search.toLowerCase().trim();

  STATE.filtered = STATE.devices.filter(device => {
    // Percabangan: cek pencarian teks (OR antar field)
    const matchSearch = !q ||
      device.nama.toLowerCase().includes(q)    ||
      device.merek.toLowerCase().includes(q)   ||
      device.id.toLowerCase().includes(q)      ||
      device.noSeri.toLowerCase().includes(q)  ||
      device.lokasi.toLowerCase().includes(q);

    // Percabangan: filter kategori
    const matchKategori = !kategori || device.kategori === kategori;

    // Percabangan: filter kondisi
    const matchKondisi = !kondisi || device.kondisi === kondisi;

    return matchSearch && matchKategori && matchKondisi;
  });

  // Terapkan sorting jika ada
  if (STATE.sortCol) sortFiltered();

  // Reset ke halaman pertama setiap filter berubah
  STATE.currentPage = 1;
  updateActiveFiltersDisplay();
}

/** Mengurutkan STATE.filtered berdasarkan STATE.sortCol & STATE.sortDir */
function sortFiltered() {
  STATE.filtered.sort((a, b) => {
    let valA = a[STATE.sortCol];
    let valB = b[STATE.sortCol];

    // Normalisasi tipe data untuk perbandingan
    if (typeof valA === 'string') valA = valA.toLowerCase();
    if (typeof valB === 'string') valB = valB.toLowerCase();

    if (valA < valB) return STATE.sortDir === 'asc' ? -1 : 1;
    if (valA > valB) return STATE.sortDir === 'asc' ?  1 : -1;
    return 0;
  });
}

/**
 * Mengatur kolom sort; toggle arah jika kolom sama
 * @param {string} col - nama property perangkat
 */
function setSort(col) {
  if (STATE.sortCol === col) {
    STATE.sortDir = STATE.sortDir === 'asc' ? 'desc' : 'asc';
  } else {
    STATE.sortCol = col;
    STATE.sortDir = 'asc';
  }
  sortFiltered();
  renderDevices();
  updateSortIcons();
}

/** Update ikon sort pada header tabel */
function updateSortIcons() {
  $$('.th-sortable').forEach(th => {
    th.classList.remove('sort-asc', 'sort-desc');
    if (th.dataset.col === STATE.sortCol) {
      th.classList.add(STATE.sortDir === 'asc' ? 'sort-asc' : 'sort-desc');
    }
  });
}

/** Tampilkan chip filter aktif di bawah filter bar */
function updateActiveFiltersDisplay() {
  const container = $('#activeFilters');
  if (!container) return;

  const chips = [];
  if (STATE.filters.search) {
    chips.push({ label: `Pencarian: "${STATE.filters.search}"`, key: 'search' });
  }
  if (STATE.filters.kategori) {
    chips.push({ label: `Kategori: ${STATE.filters.kategori}`, key: 'kategori' });
  }
  if (STATE.filters.kondisi) {
    chips.push({ label: `Kondisi: ${STATE.filters.kondisi}`, key: 'kondisi' });
  }

  container.innerHTML = chips.map(chip => `
    <div class="active-filter-chip">
      <i class="fas fa-filter" style="font-size:9px"></i>
      ${chip.label}
      <button onclick="clearFilter('${chip.key}')" title="Hapus filter">
        <i class="fas fa-xmark"></i>
      </button>
    </div>
  `).join('');
}

/**
 * Menghapus satu filter aktif
 * @param {string} key - 'search' | 'kategori' | 'kondisi'
 */
function clearFilter(key) {
  STATE.filters[key] = '';

  if (key === 'search') {
    const si = $('#searchInput');
    const gs = $('#globalSearch');
    if (si) si.value = '';
    if (gs) gs.value = '';
  }
  if (key === 'kategori') {
    const el = $('#filterKategori');
    if (el) el.value = '';
    syncCustomSelects();
  }
  if (key === 'kondisi') {
    const el = $('#filterKondisi');
    if (el) el.value = '';
    syncCustomSelects();
  }

  applyFilters();
  renderDevices();
}

/* ----------------------------------------------------------------
   RENDER: DASHBOARD
---------------------------------------------------------------- */
/**
 * Render seluruh konten Dashboard
 * @param {boolean} animateFromZero - bila true, animasi angka counter dihitung dari 0
 */
function renderDashboard(animateFromZero = false) {
  const total    = STATE.devices.length;
  const baik     = STATE.devices.filter(d => d.kondisi === 'Baik').length;
  const rusak    = STATE.devices.filter(d => d.kondisi === 'Rusak').length;
  const katSet   = new Set(STATE.devices.map(d => d.kategori));

  // Animasi angka stat cards
  animateNumber($('#stat-total'),    total, animateFromZero);
  animateNumber($('#stat-baik'),     baik, animateFromZero);
  animateNumber($('#stat-rusak'),    rusak, animateFromZero);
  animateNumber($('#stat-kategori'), katSet.size, animateFromZero);

  // Teks persentase
  const baikPct  = total > 0 ? Math.round((baik  / total) * 100) : 0;
  const rusakPct = total > 0 ? Math.round((rusak / total) * 100) : 0;

  const baikPctEl  = $('#stat-baik-pct');
  const rusakPctEl = $('#stat-rusak-pct');
  if (baikPctEl)  baikPctEl.textContent  = `${baikPct}% dari total`;
  if (rusakPctEl) rusakPctEl.textContent = `${rusakPct}% dari total`;

  // Badge panel header
  const panelBadge = $('#panel-total-badge');
  if (panelBadge) panelBadge.textContent = `${total} unit`;

  // Nav badge
  const navBadge = $('#nav-total-badge');
  if (navBadge) navBadge.textContent = total;

  renderCategoryBreakdown();
  renderKondisiChart(baik, rusak, total);
  renderRecentDevices();
}

/**
 * Animasi counter angka dari nilai lama ke target
 * Menggunakan Math, requestAnimationFrame, dan closure
 * @param {Element} el - elemen target
 * @param {number} target - nilai tujuan
 * @param {boolean} fromZero - mulai hitung dari 0 (misal saat refresh)
 */
function animateNumber(el, target, fromZero = false) {
  if (!el) return;
  const start     = fromZero ? 0 : (parseInt(el.textContent) || 0);
  const duration  = 700;
  const startTime = performance.now();

  function update(now) {
    const elapsed  = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Easing: ease-out cubic
    const eased    = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(start + (target - start) * eased);
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

/** Render distribusi perangkat per kategori dengan progress bar */
function renderCategoryBreakdown() {
  const container = $('#category-breakdown');
  if (!container) return;

  const categories = [
    { name: 'Komputer',     icon: 'fas fa-desktop',       color: 'blue'   },
    { name: 'Router',       icon: 'fas fa-route',          color: 'green'  },
    { name: 'Switch',       icon: 'fas fa-network-wired',  color: 'orange' },
    { name: 'Access Point', icon: 'fas fa-wifi',           color: 'purple' },
  ];

  // Perulangan untuk setiap kategori
  container.innerHTML = categories.map(cat => {
    const items = STATE.devices.filter(d => d.kategori === cat.name);
    const total = items.length;
    const baik  = items.filter(d => d.kondisi === 'Baik').length;
    const rusak = total - baik;
    // Operator ternary untuk persentase
    const pct   = total > 0 ? Math.round((baik / total) * 100) : 0;

    return `
      <div class="cat-row">
        <div class="cat-icon-wrap color-${cat.color}">
          <i class="${cat.icon}"></i>
        </div>
        <div class="cat-details">
          <div class="cat-name-row">
            <span class="cat-name">${cat.name}</span>
            <span class="cat-total-badge">${total} unit</span>
          </div>
          <div class="cat-stats">
            <span class="tag tag--baik"><i class="fas fa-check"></i> ${baik} baik</span>
            ${rusak > 0
              ? `<span class="tag tag--rusak"><i class="fas fa-xmark"></i> ${rusak} rusak</span>`
              : ''
            }
          </div>
          <div class="cat-progress-bar">
            <div class="cat-progress-fill color-bg-${cat.color}" style="width: ${pct}%"></div>
          </div>
        </div>
        <div class="cat-pct-val">${pct}%</div>
      </div>
    `;
  }).join('');
}

/**
 * Render donut chart kondisi menggunakan CSS conic-gradient
 * @param {number} baik - jumlah kondisi baik
 * @param {number} rusak - jumlah kondisi rusak
 * @param {number} total - total perangkat
 */
function renderKondisiChart(baik, rusak, total) {
  const container = $('#kondisi-chart');
  if (!container) return;

  const baikPct  = total > 0 ? Math.round((baik  / total) * 100) : 0;
  const rusakPct = 100 - baikPct;
  // Konversi persen ke derajat untuk conic-gradient
  const baikDeg  = Math.round((baik / Math.max(total, 1)) * 360);

  container.innerHTML = `
    <div class="donut-chart-wrap">
      <div class="donut-chart" style="background: conic-gradient(
        var(--clr-green)  0deg ${baikDeg}deg,
        var(--clr-red) ${baikDeg}deg 360deg
      )">
        <div class="donut-hole">
          <div class="donut-val">${baikPct}%</div>
          <div class="donut-sub">Baik</div>
        </div>
      </div>
    </div>
    <div class="kondisi-legend">
      <div class="legend-item">
        <div class="legend-dot legend-dot--baik"></div>
        <div class="legend-info">
          <span class="legend-label">Kondisi Baik</span>
          <span class="legend-val">${baik} unit &nbsp;(${baikPct}%)</span>
        </div>
      </div>
      <div class="legend-item">
        <div class="legend-dot legend-dot--rusak"></div>
        <div class="legend-info">
          <span class="legend-label">Kondisi Rusak</span>
          <span class="legend-val">${rusak} unit &nbsp;(${rusakPct}%)</span>
        </div>
      </div>
    </div>
  `;
}

/** Render tabel 5 perangkat terbaru di Dashboard */
function renderRecentDevices() {
  const container = $('#recent-devices-table');
  if (!container) return;

  // Ambil 5 perangkat pertama (paling baru ditambahkan)
  const recent = STATE.devices.slice(0, 5);

  if (recent.length === 0) {
    container.innerHTML = `
      <div class="empty-state py-3">
        <i class="fas fa-inbox"></i>
        <p>Belum ada data perangkat</p>
        <span>Tambahkan perangkat pertama</span>
      </div>`;
    return;
  }

  container.innerHTML = `
    <div class="table-responsive">
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nama Perangkat</th>
            <th>Kategori</th>
            <th>Kondisi</th>
            <th>Tahun</th>
            <th>Lokasi</th>
          </tr>
        </thead>
        <tbody>
          ${recent.map(d => {
            const isNew = (d.id === STATE.justAddedId);
            return `
            <tr class="${d.kondisi === 'Rusak' ? 'row-rusak' : ''} ${isNew ? 'row-just-added' : ''}">
              <td><span class="id-badge">${d.id}</span></td>
              <td>
                <div class="device-name">${escHtml(d.nama)}</div>
                <div class="device-sn">${escHtml(d.merek)}</div>
              </td>
              <td>${kategoriTag(d.kategori)}</td>
              <td>${kondisiTag(d.kondisi)}</td>
              <td>${d.tahun}</td>
              <td class="text-muted-sm">${escHtml(d.lokasi)}</td>
            </tr>
          `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

/* ----------------------------------------------------------------
   RENDER: HALAMAN PERANGKAT
---------------------------------------------------------------- */
/** Render tampilan daftar perangkat (tabel atau card) */
function renderDevices() {
  const start    = (STATE.currentPage - 1) * ITEMS_PER_PAGE;
  const end      = start + ITEMS_PER_PAGE;
  const pageData = STATE.filtered.slice(start, end);

  updateResultsInfo();

  renderTable(pageData);
  renderCards(pageData);

  renderPagination();
}

/**
 * Render tampilan tabel
 * @param {Object[]} data - data halaman aktif
 */
function renderTable(data) {
  const tbody = $('#devices-tbody');
  if (!tbody) return;

  if (data.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="9">
          <div class="empty-state">
            <i class="fas fa-search"></i>
            <p>Tidak ada perangkat ditemukan</p>
            <span>Coba ubah atau hapus filter pencarian</span>
          </div>
        </td>
      </tr>`;
    return;
  }

  // Perulangan untuk setiap baris data
  tbody.innerHTML = data.map(d => {
    const isNew = (d.id === STATE.justAddedId);
    return `
    <tr class="${d.kondisi === 'Rusak' ? 'row-rusak' : ''} ${isNew ? 'row-just-added' : ''}" data-id="${d.id}">
      <td><span class="id-badge">${d.id}</span></td>
      <td>
        <div class="device-name">${escHtml(d.nama)}</div>
        <div class="device-sn">${escHtml(d.noSeri)}</div>
      </td>
      <td>${kategoriTag(d.kategori)}</td>
      <td><strong>${escHtml(d.merek)}</strong></td>
      <td>${kondisiTag(d.kondisi)}</td>
      <td class="td-center"><span class="qty-badge">${d.jumlah}</span></td>
      <td class="text-muted-sm">${escHtml(d.lokasi)}</td>
      <td class="td-center">${d.tahun}</td>
      <td>
        <div class="action-btns">
          <button class="action-btn action-btn--view"
                  onclick="showDetail('${d.id}')" title="Detail Perangkat">
            <i class="fas fa-eye"></i>
          </button>
          <button class="action-btn action-btn--edit"
                  onclick="openEditModal('${d.id}')" title="Edit">
            <i class="fas fa-pen"></i>
          </button>
          <button class="action-btn action-btn--delete"
                  onclick="openDeleteModal('${d.id}')" title="Hapus">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `;
  }).join('');

  updateSortIcons();
}

/**
 * Render tampilan card grid
 * @param {Object[]} data - data halaman aktif
 */
function renderCards(data) {
  const container = $('#devices-cards');
  if (!container) return;

  if (data.length === 0) {
    container.innerHTML = `
      <div class="col-12">
        <div class="empty-state">
          <i class="fas fa-search"></i>
          <p>Tidak ada perangkat ditemukan</p>
          <span>Coba ubah atau hapus filter pencarian</span>
        </div>
      </div>`;
    return;
  }

  container.innerHTML = data.map(d => `
    <div class="col-xl-4 col-md-6">
      <div class="device-card ${d.kondisi === 'Rusak' ? 'device-card--rusak' : ''}">
        <div class="device-card-header">
          <div class="device-card-icon cat-color-${getCatColor(d.kategori)}">
            <i class="${getCatIcon(d.kategori)}"></i>
          </div>
          <div class="device-card-id">
            <span class="id-badge">${d.id}</span>
            ${kondisiTag(d.kondisi)}
          </div>
        </div>
        <div class="device-card-body">
          <h4 class="device-card-name">${escHtml(d.nama)}</h4>
          <p class="device-card-meta">${escHtml(d.merek)} · ${d.tahun}</p>
          <div class="device-card-info">
            <div class="info-row">
              <i class="fas fa-tag"></i>
              <span>${d.kategori}</span>
            </div>
            <div class="info-row">
              <i class="fas fa-location-dot"></i>
              <span>${escHtml(d.lokasi)}</span>
            </div>
            <div class="info-row">
              <i class="fas fa-barcode"></i>
              <span class="mono" style="font-size:11px">${escHtml(d.noSeri)}</span>
            </div>
            <div class="info-row">
              <i class="fas fa-cubes"></i>
              <span>${d.jumlah} unit</span>
            </div>
          </div>
        </div>
        <div class="device-card-footer">
          <button class="action-btn action-btn--view"
                  onclick="showDetail('${d.id}')" title="Detail">
            <i class="fas fa-eye"></i> Detail
          </button>
          <button class="action-btn action-btn--edit"
                  onclick="openEditModal('${d.id}')" title="Edit">
            <i class="fas fa-pen"></i> Edit
          </button>
          <button class="action-btn action-btn--delete"
                  onclick="openDeleteModal('${d.id}')" title="Hapus">
            <i class="fas fa-trash"></i> Hapus
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

/** Update teks info jumlah hasil di bawah page header */
function updateResultsInfo() {
  const info = $('#devices-count-info');
  if (!info) return;
  const total  = STATE.filtered.length;
  const hasFilter = STATE.filters.search || STATE.filters.kategori || STATE.filters.kondisi;
  info.textContent = hasFilter
    ? `${total} perangkat ditemukan dari ${STATE.devices.length} total`
    : `Total ${total} perangkat tersedia`;
}

/* ----------------------------------------------------------------
   RENDER: PAGINATION
---------------------------------------------------------------- */
/** Render kontrol pagination */
function renderPagination() {
  const total      = STATE.filtered.length;
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);
  const current    = STATE.currentPage;

  const info     = $('#pagination-info');
  const controls = $('#pagination-controls');
  if (!info || !controls) return;

  const startItem = total > 0 ? (current - 1) * ITEMS_PER_PAGE + 1 : 0;
  const endItem   = Math.min(current * ITEMS_PER_PAGE, total);

  info.textContent = total > 0
    ? `Menampilkan ${startItem}–${endItem} dari ${total} perangkat`
    : 'Tidak ada data';

  if (totalPages <= 1) { controls.innerHTML = ''; return; }

  // Bangun array nomor halaman
  const pages = buildPageNumbers(current, totalPages);

  controls.innerHTML = `
    <button class="page-btn" onclick="goToPage(${current - 1})"
            ${current === 1 ? 'disabled' : ''} title="Halaman sebelumnya">
      <i class="fas fa-chevron-left"></i>
    </button>
    ${pages.map(p => p === '...'
      ? `<span class="page-dots">…</span>`
      : `<button class="page-btn ${p === current ? 'active' : ''}" onclick="goToPage(${p})">${p}</button>`
    ).join('')}
    <button class="page-btn" onclick="goToPage(${current + 1})"
            ${current === totalPages ? 'disabled' : ''} title="Halaman berikutnya">
      <i class="fas fa-chevron-right"></i>
    </button>
  `;
}

/**
 * Bangun array nomor halaman dengan ellipsis
 * @param {number} current - halaman aktif
 * @param {number} total - total halaman
 * @returns {(number|string)[]}
 */
function buildPageNumbers(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, '...', total];
  }
  if (current >= total - 3) {
    return [1, '...', total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, '...', current - 1, current, current + 1, '...', total];
}

/**
 * Navigasi ke halaman tertentu
 * @param {number} page - nomor halaman
 */
function goToPage(page) {
  const totalPages = Math.ceil(STATE.filtered.length / ITEMS_PER_PAGE);
  if (page < 1 || page > totalPages) return;
  STATE.currentPage = page;
  renderDevices();
  // Scroll ke atas halaman perangkat
  $('#page-devices')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ----------------------------------------------------------------
   RENDER: LAPORAN
---------------------------------------------------------------- */
/** Render halaman Laporan lengkap */
function renderReport() {
  const container = $('#report-content');
  if (!container) return;

  const categories  = ['Komputer', 'Router', 'Switch', 'Access Point'];
  const total       = STATE.devices.length;
  const baikAll     = STATE.devices.filter(d => d.kondisi === 'Baik').length;
  const rusakAll    = STATE.devices.filter(d => d.kondisi === 'Rusak').length;
  const rusakDevs   = STATE.devices.filter(d => d.kondisi === 'Rusak');

  // Ringkasan per kategori
  const summaryRows = categories.map(cat => {
    const items = STATE.devices.filter(d => d.kategori === cat);
    const baik  = items.filter(d => d.kondisi === 'Baik').length;
    const rusak = items.length - baik;
    const pct   = items.length > 0 ? Math.round((baik / items.length) * 100) : 0;
    return { cat, total: items.length, baik, rusak, pct };
  });

  // Distribusi per tahun
  const byYear = {};
  STATE.devices.forEach(d => {
    if (!byYear[d.tahun]) byYear[d.tahun] = { baik: 0, rusak: 0 };
    byYear[d.tahun][d.kondisi === 'Baik' ? 'baik' : 'rusak']++;
  });
  const years = Object.keys(byYear).sort();

  container.innerHTML = `
    <!-- Summary Table -->
    <div class="row g-3 mb-3">
      <div class="col-12">
        <div class="panel">
          <div class="panel-header">
            <h3 class="panel-title">
              <i class="fas fa-table-cells me-2" style="color:var(--clr-blue)"></i>
              Ringkasan Inventaris per Kategori
            </h3>
            <span class="panel-badge">${total} total unit</span>
          </div>
          <div class="panel-body p-0">
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Kategori</th>
                    <th class="th-center">Total Unit</th>
                    <th class="th-center">Kondisi Baik</th>
                    <th class="th-center">Kondisi Rusak</th>
                    <th>Persentase Baik</th>
                  </tr>
                </thead>
                <tbody>
                  ${summaryRows.map(r => `
                    <tr>
                      <td>${kategoriTag(r.cat)}</td>
                      <td class="td-center"><strong>${r.total}</strong></td>
                      <td class="td-center">
                        <span class="tag tag--baik">${r.baik}</span>
                      </td>
                      <td class="td-center">
                        ${r.rusak > 0
                          ? `<span class="tag tag--rusak">${r.rusak}</span>`
                          : '<span style="color:var(--text-muted)">—</span>'
                        }
                      </td>
                      <td>
                        <div style="display:flex;align-items:center;gap:10px">
                          <div class="mini-progress">
                            <div class="mini-progress-fill" style="width:${r.pct}%"></div>
                          </div>
                          <span style="font-size:12px;font-weight:700;min-width:36px">${r.pct}%</span>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
                <tfoot>
                  <tr class="table-footer-row">
                    <td><strong>Total Keseluruhan</strong></td>
                    <td class="td-center"><strong>${total}</strong></td>
                    <td class="td-center">
                      <strong class="text-success">${baikAll}</strong>
                    </td>
                    <td class="td-center">
                      <strong class="text-danger">${rusakAll}</strong>
                    </td>
                    <td>
                      <div style="display:flex;align-items:center;gap:10px">
                        <div class="mini-progress">
                          <div class="mini-progress-fill" style="width:${total > 0 ? Math.round((baikAll/total)*100) : 0}%"></div>
                        </div>
                        <strong style="font-size:12px;min-width:36px">${total > 0 ? Math.round((baikAll/total)*100) : 0}%</strong>
                      </div>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Rusak List + Year Chart -->
    <div class="row g-3">
      <div class="col-lg-7">
        <div class="panel">
          <div class="panel-header">
            <h3 class="panel-title">
              <i class="fas fa-triangle-exclamation me-2" style="color:var(--clr-red)"></i>
              Perangkat Rusak
              <span style="font-weight:400;color:var(--text-muted);font-size:12px;margin-left:6px">(${rusakDevs.length} unit)</span>
            </h3>
          </div>
          <div class="panel-body p-0">
            ${rusakDevs.length === 0 ? `
              <div class="empty-state py-4">
                <i class="fas fa-circle-check" style="color:var(--clr-green);font-size:32px"></i>
                <p style="margin-top:8px">Semua perangkat dalam kondisi baik!</p>
              </div>
            ` : `
              <div class="table-responsive">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nama Perangkat</th>
                      <th>Kategori</th>
                      <th>Lokasi</th>
                      <th>Tahun</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${rusakDevs.map(d => `
                      <tr class="row-rusak">
                        <td><span class="id-badge">${d.id}</span></td>
                        <td>
                          <div class="device-name">${escHtml(d.nama)}</div>
                          <div class="device-sn">${escHtml(d.merek)}</div>
                        </td>
                        <td>${kategoriTag(d.kategori)}</td>
                        <td class="text-muted-sm">${escHtml(d.lokasi)}</td>
                        <td>${d.tahun}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </div>
      </div>

      <div class="col-lg-5">
        <div class="panel">
          <div class="panel-header">
            <h3 class="panel-title">
              <i class="fas fa-calendar-days me-2" style="color:var(--clr-purple)"></i>
              Distribusi Tahun Pengadaan
            </h3>
          </div>
          <div class="panel-body">
            ${years.length === 0 ? '<p style="color:var(--text-muted);font-size:13px">Tidak ada data</p>' :
              years.map(yr => {
                const yTotal  = byYear[yr].baik + byYear[yr].rusak;
                const baikPct = Math.round((byYear[yr].baik / yTotal) * 100);
                return `
                  <div class="year-row">
                    <div class="year-label">${yr}</div>
                    <div class="year-bar">
                      <div class="year-bar-baik"  style="width:${baikPct}%"
                           title="${byYear[yr].baik} baik"></div>
                      <div class="year-bar-rusak" style="width:${100 - baikPct}%"
                           title="${byYear[yr].rusak} rusak"></div>
                    </div>
                    <div class="year-count">${yTotal}</div>
                  </div>
                `;
              }).join('')
            }
            <div style="display:flex;gap:14px;margin-top:14px;font-size:11.5px">
              <span style="display:flex;align-items:center;gap:5px">
                <span style="width:10px;height:10px;border-radius:2px;background:var(--clr-green);display:inline-block"></span>
                Baik
              </span>
              <span style="display:flex;align-items:center;gap:5px">
                <span style="width:10px;height:10px;border-radius:2px;background:var(--clr-red);display:inline-block"></span>
                Rusak
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ----------------------------------------------------------------
   HELPER: TAG & ICON
---------------------------------------------------------------- */
/**
 * Buat HTML tag kategori
 * @param {string} kat - nama kategori
 * @returns {string} HTML string
 */
function kategoriTag(kat) {
  const map = {
    'Komputer':     { icon: 'fa-desktop',       cls: 'blue'   },
    'Router':       { icon: 'fa-route',          cls: 'green'  },
    'Switch':       { icon: 'fa-network-wired',  cls: 'orange' },
    'Access Point': { icon: 'fa-wifi',           cls: 'purple' },
  };
  const m = map[kat] || { icon: 'fa-question', cls: 'blue' };
  return `<span class="tag tag--${m.cls}"><i class="fas ${m.icon}"></i> ${escHtml(kat)}</span>`;
}

/**
 * Buat HTML tag kondisi
 * @param {string} kondisi - 'Baik' | 'Rusak'
 * @returns {string} HTML string
 */
function kondisiTag(kondisi) {
  return kondisi === 'Baik'
    ? `<span class="tag tag--baik"><i class="fas fa-circle-check"></i> Baik</span>`
    : `<span class="tag tag--rusak"><i class="fas fa-circle-xmark"></i> Rusak</span>`;
}

/**
 * Dapatkan class warna kategori
 * @param {string} kat
 * @returns {string}
 */
function getCatColor(kat) {
  const map = { 'Komputer': 'blue', 'Router': 'green', 'Switch': 'orange', 'Access Point': 'purple' };
  return map[kat] || 'blue';
}

/**
 * Dapatkan ikon FontAwesome kategori
 * @param {string} kat
 * @returns {string}
 */
function getCatIcon(kat) {
  const map = {
    'Komputer':     'fas fa-desktop',
    'Router':       'fas fa-route',
    'Switch':       'fas fa-network-wired',
    'Access Point': 'fas fa-wifi',
  };
  return map[kat] || 'fas fa-server';
}

/**
 * Escape HTML untuk mencegah XSS
 * @param {string} str
 * @returns {string}
 */
function escHtml(str) {
  const el = document.createElement('div');
  el.textContent = String(str ?? '');
  return el.innerHTML;
}

/* ----------------------------------------------------------------
   MODAL OPERATIONS
---------------------------------------------------------------- */
/** Buka modal tambah perangkat */
function openAddModal() {
  STATE.editId = null;

  $('#modalTitle').textContent    = 'Tambah Perangkat Baru';
  $('#modalSubtitle').textContent = 'Lengkapi informasi perangkat di bawah ini';
  $('#modalIcon').innerHTML       = '<i class="fas fa-plus"></i>';
  $('#btnSaveLabel').textContent  = 'Tambah Perangkat';

  $('#deviceForm').reset();
  syncCustomSelects();
  clearFormErrors();

  bootstrap.Modal.getOrCreateInstance($('#deviceModal')).show();
}

/**
 * Buka modal edit, pre-fill data perangkat
 * @param {string} id - ID perangkat
 */
function openEditModal(id) {
  const device = STATE.devices.find(d => d.id === id);
  if (!device) return;

  STATE.editId = id;

  $('#modalTitle').textContent    = `Edit Perangkat`;
  $('#modalSubtitle').textContent = `ID: ${id} · ${device.nama}`;
  $('#modalIcon').innerHTML       = '<i class="fas fa-pen"></i>';
  $('#btnSaveLabel').textContent  = 'Simpan Perubahan';

  // Isi form dengan data existing
  $('#f-nama').value    = device.nama;
  $('#f-merek').value   = device.merek;
  $('#f-kategori').value = device.kategori;
  $('#f-kondisi').value = device.kondisi;
  $('#f-jumlah').value  = device.jumlah;
  $('#f-noSeri').value  = device.noSeri;
  $('#f-tahun').value   = device.tahun;
  $('#f-lokasi').value  = device.lokasi;

  syncCustomSelects();
  clearFormErrors();

  bootstrap.Modal.getOrCreateInstance($('#deviceModal')).show();
}

/**
 * Buka modal konfirmasi hapus
 * @param {string} id - ID perangkat
 */
function openDeleteModal(id) {
  const device = STATE.devices.find(d => d.id === id);
  if (!device) return;

  STATE.deleteId = id;
  $('#delete-device-name').textContent = `"${device.nama}"`;

  bootstrap.Modal.getOrCreateInstance($('#deleteModal')).show();
}

/**
 * Tampilkan modal detail perangkat (read-only)
 * @param {string} id - ID perangkat
 */
function showDetail(id) {
  const d = STATE.devices.find(dev => dev.id === id);
  if (!d) return;

  const body = $('#detail-modal-body');
  body.innerHTML = `
    <div class="detail-header">
      <div class="detail-icon cat-color-${getCatColor(d.kategori)}">
        <i class="${getCatIcon(d.kategori)}"></i>
      </div>
      <div>
        <h4 class="detail-name">${escHtml(d.nama)}</h4>
        <div class="detail-meta">
          ${escHtml(d.merek)} &middot; ${d.tahun} &middot; ${kondisiTag(d.kondisi)}
        </div>
      </div>
    </div>
    <div class="detail-grid">
      <div class="detail-item">
        <div class="detail-label">ID Perangkat</div>
        <div class="detail-value"><span class="id-badge">${d.id}</span></div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Kategori</div>
        <div class="detail-value">${kategoriTag(d.kategori)}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Merek</div>
        <div class="detail-value">${escHtml(d.merek)}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Kondisi</div>
        <div class="detail-value">${kondisiTag(d.kondisi)}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Jumlah Unit</div>
        <div class="detail-value">${d.jumlah} unit</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Tahun Pengadaan</div>
        <div class="detail-value">${d.tahun}</div>
      </div>
      <div class="detail-item detail-item--full">
        <div class="detail-label">Nomor Seri</div>
        <div class="detail-value mono">${escHtml(d.noSeri)}</div>
      </div>
      <div class="detail-item detail-item--full">
        <div class="detail-label">Lokasi</div>
        <div class="detail-value">${escHtml(d.lokasi)}</div>
      </div>
    </div>
    <div class="detail-actions">
      <button class="btn-secondary-action btn-sm"
              onclick="bootstrap.Modal.getInstance($('#detailModal')).hide(); openEditModal('${d.id}')">
        <i class="fas fa-pen me-1"></i> Edit
      </button>
      <button class="btn-secondary-action btn-sm"
              style="color:var(--clr-red);border-color:var(--clr-red-light)"
              onclick="bootstrap.Modal.getInstance($('#detailModal')).hide(); openDeleteModal('${d.id}')">
        <i class="fas fa-trash me-1"></i> Hapus
      </button>
    </div>
  `;

  bootstrap.Modal.getOrCreateInstance($('#detailModal')).show();
}

/* ----------------------------------------------------------------
   VALIDASI & SIMPAN FORM
---------------------------------------------------------------- */
/** Hapus semua highlight error pada form */
function clearFormErrors() {
  $$('#deviceForm .is-invalid').forEach(el => el.classList.remove('is-invalid'));
  $$('#deviceForm .custom-select-wrapper').forEach(w => {
    w.classList.remove('is-invalid');
    w.querySelector('.custom-select-trigger')?.classList.remove('is-invalid');
  });
}

/**
 * Validasi form sebelum simpan
 * @returns {boolean} true jika valid
 */
function validateForm() {
  const required = ['f-nama', 'f-merek', 'f-kategori', 'f-kondisi', 'f-jumlah', 'f-tahun', 'f-lokasi'];
  let isValid = true;

  required.forEach(id => {
    const el = $(`#${id}`);
    if (!el) return;
    // Percabangan: cek apakah kosong
    if (!el.value.trim()) {
      el.classList.add('is-invalid');
      const wrapper = el.closest('.custom-select-wrapper');
      if (wrapper) {
        wrapper.classList.add('is-invalid');
        wrapper.querySelector('.custom-select-trigger')?.classList.add('is-invalid');
      }
      isValid = false;
    } else {
      el.classList.remove('is-invalid');
      const wrapper = el.closest('.custom-select-wrapper');
      if (wrapper) {
        wrapper.classList.remove('is-invalid');
        wrapper.querySelector('.custom-select-trigger')?.classList.remove('is-invalid');
      }
    }
  });

  // Validasi tambahan: tahun harus dalam range
  const tahunEl = $('#f-tahun');
  if (tahunEl && tahunEl.value) {
    const yr = parseInt(tahunEl.value);
    if (yr < 2000 || yr > 2030) {
      tahunEl.classList.add('is-invalid');
      isValid = false;
    }
  }

  // Validasi jumlah: harus angka positif
  const jumlahEl = $('#f-jumlah');
  if (jumlahEl && jumlahEl.value) {
    const jml = parseInt(jumlahEl.value);
    if (isNaN(jml) || jml < 1) {
      jumlahEl.classList.add('is-invalid');
      isValid = false;
    }
  }

  return isValid;
}

/** Ambil data dari form sebagai objek */
function getFormData() {
  return {
    nama:     $('#f-nama').value,
    merek:    $('#f-merek').value,
    kategori: $('#f-kategori').value,
    kondisi:  $('#f-kondisi').value,
    jumlah:   $('#f-jumlah').value,
    noSeri:   $('#f-noSeri').value,
    tahun:    $('#f-tahun').value,
    lokasi:   $('#f-lokasi').value,
  };
}

/** Proses simpan: add atau update tergantung STATE.editId */
function saveDevice() {
  if (!validateForm()) {
    showToast('Harap lengkapi semua field yang wajib diisi', 'warning');
    return;
  }

  const data = getFormData();
  let toastMsg = '';

  if (STATE.editId) {
    updateDevice(STATE.editId, data);
    toastMsg = `Perangkat "${data.nama.trim()}" berhasil diperbarui`;
    STATE.editId = null;
  } else {
    const added = addDevice(data);
    toastMsg = `Perangkat "${added.nama}" berhasil ditambahkan di posisi paling atas`;
  }

  // Tampilkan notifikasi toast langsung
  showToast(toastMsg, 'success');

  // Tutup modal secara langsung
  try {
    const modalEl = $('#deviceModal');
    const modalInstance = bootstrap.Modal.getInstance(modalEl) || bootstrap.Modal.getOrCreateInstance(modalEl);
    if (modalInstance) modalInstance.hide();
  } catch (err) {
    console.warn('[InvLab] Tutup modal:', err);
  }

  $('#deviceForm')?.reset();
  clearFormErrors();
}

/* ----------------------------------------------------------------
   MANAJEMEN EXPORT DATA (EXCEL & CSV)
---------------------------------------------------------------- */

/**
 * Buka modal opsi export data
 */
function openExportModal() {
  const allCount = STATE.devices.length;
  const filteredCount = STATE.filtered.length;
  const hasFilter = Boolean(STATE.filters.search || STATE.filters.kategori || STATE.filters.kondisi);

  const countAllEl = $('#exportCountAll');
  const countFilteredEl = $('#exportCountFiltered');
  const filteredWrap = $('#exportScopeFilteredWrap');
  const radioAll = $('#exportScopeAll');

  if (countAllEl) countAllEl.textContent = `(${allCount} unit)`;
  if (countFilteredEl) countFilteredEl.textContent = `(${filteredCount} unit)`;

  if (filteredWrap) {
    if (hasFilter && filteredCount < allCount) {
      filteredWrap.classList.remove('d-none');
    } else {
      filteredWrap.classList.add('d-none');
      if (radioAll) radioAll.checked = true;
    }
  }

  bootstrap.Modal.getOrCreateInstance($('#exportModal')).show();
}

/**
 * Trigger proses ekspor berdasarkan format yang dipilih
 * @param {'xlsx' | 'csv-semi' | 'csv-comma'} format
 */
function triggerExport(format) {
  const scopeRadio = $('input[name="exportScope"]:checked');
  const isFiltered = scopeRadio && scopeRadio.value === 'filtered';
  const itemsToExport = isFiltered ? STATE.filtered : STATE.devices;

  if (itemsToExport.length === 0) {
    showToast('Tidak ada data yang dapat diekspor', 'warning');
    return;
  }

  if (format === 'xlsx') {
    exportToExcel(itemsToExport);
  } else if (format === 'csv-semi') {
    exportToCSV(itemsToExport, ';');
  } else if (format === 'csv-comma') {
    exportToCSV(itemsToExport, ',');
  }

  // Tutup modal export
  bootstrap.Modal.getInstance($('#exportModal'))?.hide();
}

/**
 * Export ke format resmi Microsoft Excel (.xlsx) dengan SheetJS
 * Tampilan profesional: kop laporan, lebar kolom auto-fit, tanpa peringatan data loss
 * @param {Array} items
 */
function exportToExcel(items = STATE.devices) {
  if (typeof XLSX === 'undefined') {
    console.warn('[InvLab] SheetJS belum siap, beralih ke CSV');
    exportToCSV(items, ';');
    return;
  }

  const dateStr = new Date().toISOString().slice(0, 10);
  const nowFormatted = new Date().toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric'
  });

  const total = items.length;
  const baik  = items.filter(d => d.kondisi === 'Baik').length;
  const rusak = items.filter(d => d.kondisi === 'Rusak').length;

  // Header, Metadata & Data Array
  const wsData = [
    ['SISTEM INVENTARIS LABORATORIUM TKJ (InvLab TKJ)'],
    ['Laboratorium Komputer & Jaringan — SMKN | Oleh: Hadwa Birul Walidain (12 TKJ 2)'],
    [`Tanggal Unduh: ${nowFormatted} | Total: ${total} Unit (Baik: ${baik}, Rusak: ${rusak})`],
    [], // Baris kosong
    ['No', 'ID Perangkat', 'Nama Perangkat', 'Kategori', 'Merek', 'Kondisi', 'Jumlah', 'Nomor Seri', 'Tahun', 'Lokasi Laboratorium']
  ];

  items.forEach((d, idx) => {
    wsData.push([
      idx + 1,
      d.id,
      d.nama,
      d.kategori,
      d.merek,
      d.kondisi,
      parseInt(d.jumlah) || 1,
      d.noSeri,
      parseInt(d.tahun) || '',
      d.lokasi
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Lebar kolom yang disesuaikan secara proporsional agar tidak terpotong
  ws['!cols'] = [
    { wch: 6 },  // No
    { wch: 14 }, // ID Perangkat
    { wch: 38 }, // Nama Perangkat
    { wch: 16 }, // Kategori
    { wch: 14 }, // Merek
    { wch: 12 }, // Kondisi
    { wch: 10 }, // Jumlah
    { wch: 18 }, // Nomor Seri
    { wch: 10 }, // Tahun
    { wch: 38 }  // Lokasi Laboratorium
  ];

  // Merge judul kop laporan A1:J1, A2:J2, A3:J3
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 9 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 9 } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: 9 } }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Inventaris Lab TKJ');

  const filename = `Inventaris-Lab-TKJ-${dateStr}.xlsx`;
  XLSX.writeFile(wb, filename);

  showToast(`${items.length} perangkat berhasil diekspor ke Excel (.xlsx)`, 'success');
}

/**
 * Export ke file CSV yang dioptimasi untuk Microsoft Excel
 * Menggunakan deklarasi sep= dan UTF-8 BOM sehingga langsung terbagi kolom rapi
 * @param {Array} items
 * @param {string} delimiter - ';' untuk Excel Indonesia, ',' untuk Internasional
 */
function exportToCSV(items = STATE.devices, delimiter = ';') {
  const dateStr = new Date().toISOString().slice(0, 10);
  const headers = ['No', 'ID Perangkat', 'Nama Perangkat', 'Kategori', 'Merek', 'Kondisi', 'Jumlah', 'Nomor Seri', 'Tahun', 'Lokasi Laboratorium'];

  const rows = items.map((d, idx) => [
    idx + 1,
    d.id,
    d.nama,
    d.kategori,
    d.merek,
    d.kondisi,
    d.jumlah,
    d.noSeri,
    d.tahun,
    d.lokasi
  ]);

  // Escape sel CSV dengan benar (hanya jika ada delimiter, petik dua, atau enter)
  const formatCell = val => {
    const str = String(val ?? '');
    if (str.includes(delimiter) || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerLine = headers.map(formatCell).join(delimiter);
  const dataLines = rows.map(r => r.map(formatCell).join(delimiter));

  // Tag deklarasi separator agar Excel otomatis memecah kolom tanpa menggumpal di kolom A
  const sepTag = `sep=${delimiter}\r\n`;
  const csvContent = sepTag + headerLine + '\r\n' + dataLines.join('\r\n');

  // UTF-8 BOM (\uFEFF) krusial agar Excel membaca karakter Indonesia dan encoding dengan benar
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');

  const delimLabel = delimiter === ';' ? 'excel' : 'standar';
  a.href     = url;
  a.download = `inventaris-lab-tkj-${dateStr}-${delimLabel}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast(`${items.length} perangkat berhasil diekspor ke CSV`, 'success');
}

/** Fallback fungsi bawaan tugas */
function exportCSV() {
  openExportModal();
}

/* ----------------------------------------------------------------
   NAVIGASI HALAMAN
---------------------------------------------------------------- */
const PAGE_LABELS = {
  dashboard: 'Dashboard',
  devices:   'Daftar Perangkat',
  report:    'Laporan',
};

/**
 * Navigasi ke halaman tertentu
 * @param {string} page - 'dashboard' | 'devices' | 'report'
 */
function navigateTo(page) {
  // Update nav items aktif
  $$('[data-page]').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });

  // Sembunyikan semua halaman, tampilkan yang dipilih
  $$('.page').forEach(p => p.classList.add('d-none'));
  const target = $(`#page-${page}`);
  if (target) target.classList.remove('d-none');

  // Update breadcrumb
  const bc = $('#breadcrumb-current');
  if (bc) bc.textContent = PAGE_LABELS[page] || page;

  STATE.currentNav = page;

  // Render konten halaman
  if (page === 'dashboard') {
    renderDashboard();
  } else if (page === 'devices') {
    applyFilters();
    renderDevices();
  } else if (page === 'report') {
    renderReport();
  }

  // Tutup sidebar di mobile
  if (window.innerWidth < 768) {
    document.body.classList.remove('sidebar-open');
  }

  // Scroll ke atas
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ----------------------------------------------------------------
   TOAST NOTIFICATIONS
---------------------------------------------------------------- */
const TOAST_CONFIG = {
  success: { icon: 'fas fa-circle-check',        label: 'Berhasil'   },
  danger:  { icon: 'fas fa-circle-xmark',         label: 'Dihapus'    },
  warning: { icon: 'fas fa-triangle-exclamation', label: 'Peringatan' },
  info:    { icon: 'fas fa-circle-info',           label: 'Informasi'  },
};

/**
 * Tampilkan notifikasi toast
 * @param {string} message - pesan yang ditampilkan
 * @param {string} type - 'success' | 'danger' | 'warning' | 'info'
 * @param {number} duration - durasi tampil dalam ms
 */
function showToast(message, type = 'success', duration = 4000) {
  const id     = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const config = TOAST_CONFIG[type] || TOAST_CONFIG.info;

  const el = document.createElement('div');
  el.className = `toast-item toast-${type}`;
  el.id        = id;
  el.innerHTML = `
    <div class="toast-icon"><i class="${config.icon}"></i></div>
    <div class="toast-body">
      <div class="toast-title">${config.label}</div>
      <div class="toast-msg">${escHtml(message)}</div>
    </div>
    <button class="toast-close" onclick="removeToast('${id}')" title="Tutup">
      <i class="fas fa-xmark"></i>
    </button>
    <div class="toast-bar"></div>
  `;

  const container = $('#toastContainer');
  if (container) container.appendChild(el);

  // Trigger CSS transition (show)
  requestAnimationFrame(() => el.classList.add('show'));

  // Auto-remove setelah duration
  setTimeout(() => removeToast(id), duration);
}

/**
 * Hapus toast secara animasi
 * @param {string} id - ID elemen toast
 */
function removeToast(id) {
  const el = $(`#${id}`);
  if (!el) return;
  el.classList.remove('show');
  setTimeout(() => el.remove(), 350);
}

/* ----------------------------------------------------------------
   CUSTOM SELECT DROPDOWN (FontAwesome 6 Icons & SaaS Styling)
---------------------------------------------------------------- */
const SELECT_ICON_MAP = {
  kategori: {
    '':             { icon: 'fas fa-tags',           color: 'var(--text-muted)' },
    'Komputer':     { icon: 'fas fa-desktop',       color: 'var(--clr-blue)' },
    'Router':       { icon: 'fas fa-route',          color: 'var(--clr-green)' },
    'Switch':       { icon: 'fas fa-network-wired',  color: 'var(--clr-orange)' },
    'Access Point': { icon: 'fas fa-wifi',           color: 'var(--clr-purple)' },
  },
  kondisi: {
    '':             { icon: 'fas fa-heart-pulse',    color: 'var(--text-muted)' },
    'Baik':         { icon: 'fas fa-circle-check',   color: 'var(--clr-green)' },
    'Rusak':        { icon: 'fas fa-circle-xmark',   color: 'var(--clr-red)' },
  }
};

/** Inisialisasi dropdown custom dengan ikon FontAwesome */
function initCustomSelects() {
  $$('.custom-select-wrapper').forEach(wrapper => {
    if (wrapper.querySelector('.custom-select-trigger')) return;

    const type   = wrapper.dataset.type || 'kategori';
    const select = wrapper.querySelector('select');
    if (!select) return;

    const map = SELECT_ICON_MAP[type] || {};

    // Buat Trigger Button
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'custom-select-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    // Buat Menu
    const menu = document.createElement('div');
    menu.className = 'custom-select-menu';
    menu.setAttribute('role', 'listbox');

    // Render options dari <select>
    Array.from(select.options).forEach(opt => {
      const val  = opt.value;
      const text = opt.textContent.trim();
      const info = map[val] || { icon: 'fas fa-tag', color: 'var(--text-muted)' };

      const optEl = document.createElement('div');
      optEl.className = 'custom-select-option';
      optEl.dataset.value = val;
      optEl.setAttribute('role', 'option');
      optEl.innerHTML = `
        <span class="opt-icon"><i class="${info.icon}" style="color:${info.color}"></i></span>
        <span class="opt-text">${escHtml(text)}</span>
        <i class="fas fa-check opt-check"></i>
      `;

      optEl.addEventListener('click', (e) => {
        e.stopPropagation();
        select.value = val;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        select.dispatchEvent(new Event('input', { bubbles: true }));
        wrapper.classList.remove('is-invalid');
        trigger.classList.remove('is-invalid');
        syncCustomSelect(wrapper);
        closeAllCustomSelects();
      });

      menu.appendChild(optEl);
    });

    // Toggle menu
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = wrapper.classList.contains('open');
      closeAllCustomSelects();
      if (!isOpen) {
        wrapper.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });

    wrapper.appendChild(trigger);
    wrapper.appendChild(menu);

    // Initial sync
    syncCustomSelect(wrapper);

    // Sinkronisasi otomatis saat select berubah
    select.addEventListener('change', () => syncCustomSelect(wrapper));
  });

  // Klik di luar menutup dropdown
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.custom-select-wrapper')) {
      closeAllCustomSelects();
    }
  });

  // Tombol Escape menutup dropdown
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllCustomSelects();
  });
}

function closeAllCustomSelects() {
  $$('.custom-select-wrapper.open').forEach(w => {
    w.classList.remove('open');
    const tr = w.querySelector('.custom-select-trigger');
    if (tr) tr.setAttribute('aria-expanded', 'false');
  });
}

function syncCustomSelect(wrapper) {
  const select  = wrapper.querySelector('select');
  const trigger = wrapper.querySelector('.custom-select-trigger');
  const menu    = wrapper.querySelector('.custom-select-menu');
  if (!select || !trigger) return;

  const type = wrapper.dataset.type || 'kategori';
  const map  = SELECT_ICON_MAP[type] || {};
  const currentVal = select.value;
  const selectedOpt = select.selectedOptions[0] || select.options[0];
  const text = selectedOpt ? selectedOpt.textContent.trim() : '';
  const info = map[currentVal] || { icon: 'fas fa-tag', color: 'var(--text-muted)' };

  trigger.innerHTML = `
    <span class="custom-select-icon"><i class="${info.icon}" style="color:${info.color}"></i></span>
    <span class="custom-select-label ${!currentVal ? 'custom-select-placeholder' : ''}">${escHtml(text)}</span>
    <i class="fas fa-chevron-down custom-select-chevron"></i>
  `;

  if (menu) {
    $$('.custom-select-option', menu).forEach(opt => {
      const isSelected = (opt.dataset.value === currentVal);
      opt.classList.toggle('selected', isSelected);
    });
  }
}

function syncCustomSelects() {
  $$('.custom-select-wrapper').forEach(syncCustomSelect);
}

/* ----------------------------------------------------------------
   EVENT LISTENERS SETUP
---------------------------------------------------------------- */
/** Daftarkan semua event listener */
function setupEventListeners() {

  // --- Navigasi sidebar ---
  $$('[data-page]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      navigateTo(el.dataset.page);
    });
  });

  // --- Sidebar toggle (mobile) ---
  $('#sidebarToggle')?.addEventListener('click', () => {
    document.body.classList.toggle('sidebar-open');
  });

  // --- Overlay klik → tutup sidebar ---
  $('#sidebarOverlay')?.addEventListener('click', () => {
    document.body.classList.remove('sidebar-open');
  });

  // --- Theme toggle ---
  $('#themeToggle')?.addEventListener('change', toggleTheme);

  // --- Tambah perangkat (berbagai tombol) ---
  const addHandlers = ['#btnAdd', '#btnAddTopbar', '#btn-nav-add'];
  addHandlers.forEach(sel => {
    $(sel)?.addEventListener('click', e => {
      e.preventDefault();
      openAddModal();
    });
  });

  // --- Simpan perangkat ---
  $('#btnSaveDevice')?.addEventListener('click', saveDevice);

  // --- Enter atau Submit di form → simpan ---
  $('#deviceForm')?.addEventListener('submit', e => {
    e.preventDefault();
    saveDevice();
  });

  $('#deviceForm')?.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
      e.preventDefault();
      saveDevice();
    }
  });

  // --- Hapus highlight error saat user mengetik ---
  $$('#deviceForm .field-input').forEach(el => {
    el.addEventListener('input', () => el.classList.remove('is-invalid'));
  });

  // --- Konfirmasi hapus ---
  $('#btnConfirmDelete')?.addEventListener('click', () => {
    if (!STATE.deleteId) return;

    const deleteModalEl  = $('#deleteModal');
    const deleteInstance = bootstrap.Modal.getInstance(deleteModalEl);
    const deletedDevice  = deleteDevice(STATE.deleteId);
    const deviceName     = deletedDevice?.nama || 'Perangkat';
    STATE.deleteId = null;

    showToast(`"${deviceName}" berhasil dihapus dari inventaris`, 'danger');

    if (deleteInstance) {
      deleteInstance.hide();
    }
  });

  // --- Reset data ---
  $('#btn-nav-reset')?.addEventListener('click', e => {
    e.preventDefault();
    bootstrap.Modal.getOrCreateInstance($('#resetModal')).show();
  });

  $('#btnConfirmReset')?.addEventListener('click', async () => {
    bootstrap.Modal.getInstance($('#resetModal'))?.hide();
    await resetData();
  });

  // --- Pencarian lokal (halaman devices) ---
  let searchTimer;
  $('#searchInput')?.addEventListener('input', e => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      const val = e.target.value;
      STATE.filters.search = val;
      applyFilters();
      renderDevices();
      // Sinkronisasi global search
      const gs = $('#globalSearch');
      if (gs && document.activeElement !== gs) gs.value = val;
      // Tampilkan/sembunyikan tombol clear
      const clearBtn = $('#btnClearSearch');
      if (clearBtn) clearBtn.classList.toggle('d-none', !val);
    }, 280);
  });

  // --- Clear search ---
  $('#btnClearSearch')?.addEventListener('click', () => {
    clearFilter('search');
    $('#btnClearSearch').classList.add('d-none');
  });

  // --- Global search (topbar) ---
  let globalTimer;
  $('#globalSearch')?.addEventListener('input', e => {
    clearTimeout(globalTimer);
    globalTimer = setTimeout(() => {
      const val = e.target.value;
      STATE.filters.search = val;
      applyFilters();
      if (STATE.currentNav !== 'devices') navigateTo('devices');
      else renderDevices();
      // Sinkronisasi lokal search
      const si = $('#searchInput');
      if (si) si.value = val;
    }, 280);
  });

  // Filter kategori
  $('#filterKategori')?.addEventListener('change', e => {
    STATE.filters.kategori = e.target.value;
    applyFilters();
    renderDevices();
  });

  // Filter kondisi
  $('#filterKondisi')?.addEventListener('change', e => {
    STATE.filters.kondisi = e.target.value;
    applyFilters();
    renderDevices();
  });

  // --- Toggle table / card view ---
  const btnTable  = $('#btnTableView');
  const btnCard   = $('#btnCardView');
  const tableView = $('#table-view');
  const cardView  = $('#card-view');

  btnTable?.addEventListener('click', () => {
    STATE.viewMode = 'table';
    btnTable.classList.add('active');
    btnCard?.classList.remove('active');
    tableView?.classList.remove('d-none');
    cardView?.classList.add('d-none');
    renderDevices();
  });

  btnCard?.addEventListener('click', () => {
    STATE.viewMode = 'card';
    btnCard.classList.add('active');
    btnTable?.classList.remove('active');
    cardView?.classList.remove('d-none');
    tableView?.classList.add('d-none');
    renderDevices();
  });

  // --- Sort kolom tabel ---
  $$('.th-sortable').forEach(th => {
    th.addEventListener('click', () => setSort(th.dataset.col));
  });

  // --- Export CSV ---
  ['#btnExport', '#btnExportDash', '#btnExportReport', '#btn-nav-export'].forEach(sel => {
    $(sel)?.addEventListener('click', e => {
      e.preventDefault();
      exportCSV();
    });
  });

  // --- Refresh tombol (animasi putar, top loader, pulse card, & recount) ---
  $('#btnRefresh')?.addEventListener('click', () => {
    const refreshBtn = $('#btnRefresh');
    const refreshIcon = refreshBtn?.querySelector('i');

    // 1. Animasi putar ikon refresh
    if (refreshIcon) {
      refreshIcon.classList.remove('spin-refresh');
      void refreshIcon.offsetWidth; // force reflow
      refreshIcon.classList.add('spin-refresh');
      setTimeout(() => refreshIcon.classList.remove('spin-refresh'), 750);
    }

    // 2. Animasi top loading progress bar
    triggerPageLoader();

    // 3. Efek denyut halus pada stat cards
    const dashboardCards = $$('#stat-cards-row .stat-card');
    dashboardCards.forEach((card, idx) => {
      card.classList.remove('refresh-pulse');
      void card.offsetWidth;
      card.style.animationDelay = `${idx * 0.05}s`;
      card.classList.add('refresh-pulse');
      setTimeout(() => {
        card.classList.remove('refresh-pulse');
        card.style.animationDelay = '';
      }, 700);
    });

    // 4. Render ulang data & hitung angka counter dari 0
    renderDashboard(true);
    if (STATE.currentNav === 'devices') renderDevices();
    if (STATE.currentNav === 'report')  renderReport();

    // 5. Toast notifikasi
    showToast('Data berhasil diperbarui', 'info');
  });

  // --- Keyboard shortcut: Ctrl/Cmd+K fokus search ---
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      $('#globalSearch')?.focus();
    }
    // Escape → tutup search jika aktif
    if (e.key === 'Escape') {
      const gs = $('#globalSearch');
      if (document.activeElement === gs) gs.blur();
    }
  });
}

/* ----------------------------------------------------------------
   ANIMASI TOP LOADER (PAGE LAUNCH & REFRESH)
---------------------------------------------------------------- */
/**
 * Jalankan animasi top loading progress bar
 * Memberi feedback visual modern saat halaman pertama dibuka atau saat refresh
 */
function triggerPageLoader() {
  const loader = $('#pageTopLoader');
  if (!loader) return;
  const bar = loader.querySelector('.page-top-loader-bar');

  loader.classList.remove('active', 'running', 'done');
  if (bar) bar.style.width = '0%';

  // Force reflow agar CSS animation dapat di-trigger ulang
  void loader.offsetWidth;

  loader.classList.add('active', 'running');

  setTimeout(() => {
    loader.classList.add('done');
    setTimeout(() => {
      loader.classList.remove('active', 'running', 'done');
      if (bar) bar.style.width = '0%';
    }, 350);
  }, 650);
}

/* ----------------------------------------------------------------
   INISIALISASI APLIKASI
---------------------------------------------------------------- */
/**
 * Fungsi utama inisialisasi — dipanggil saat DOM siap
 * Urutan: tema → page loader → data → filter → render → events
 */
async function init() {
  // 1. Terapkan tema (sebelum render apapun)
  initTheme();

  // 2. Jalankan animasi halus loading bar saat buka web / refresh browser
  triggerPageLoader();

  // 3. Muat data (localStorage atau fetch JSON)
  await loadData();

  // 4. Terapkan filter default (tanpa filter)
  applyFilters();

  // 5. Render halaman awal
  renderDashboard();
  renderDevices();

  // 6. Daftarkan semua event listener
  setupEventListeners();

  // 7. Inisialisasi custom select dengan ikon FontAwesome
  initCustomSelects();

  console.info('[InvLab] Aplikasi berhasil diinisialisasi');
}

// Expose fungsi ke window untuk akses event handler inline
window.openExportModal = openExportModal;
window.triggerExport   = triggerExport;
window.exportToExcel   = exportToExcel;
window.exportToCSV     = exportToCSV;
window.exportCSV       = exportCSV;

// Jalankan saat DOM selesai dimuat
document.addEventListener('DOMContentLoaded', init);
