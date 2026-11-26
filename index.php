<?php
// Pastikan banner OG dan logo dibuat secara otomatis
$assetsDir = __DIR__ . '/assets';
$ogBanner  = $assetsDir . '/og-banner.jpg';
if (!file_exists($ogBanner)) {
    @include_once __DIR__ . '/generate-banner.php';
}
?>
<!DOCTYPE html>
<html lang="id" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate" />
  <meta http-equiv="Pragma" content="no-cache" />
  <meta http-equiv="Expires" content="0" />
  
  <!-- primary meta -->
  <title>InvLab TKJ — Sistem Inventaris Laboratorium TKJ | Hadwa 12 TKJ 2</title>
  <meta name="title" content="InvLab TKJ — Sistem Inventaris Laboratorium TKJ" />
  <meta name="description" content="Aplikasi inventaris laboratorium TKJ: kelola komputer, router, switch, dan access point. Lengkap dengan dashboard statistik real-time, filter kondisi, dan penyimpanan LocalStorage. Proyek Akhir Web Design oleh Hadwa_Birul_Walidain (12 TKJ 2)." />
  <meta name="keywords" content="inventaris lab, tkj, laboratorium komputer, smkn, hadwa birul walidain, 12 tkj 2, mikrotik, cisco, router, switch, access point, localstorage, web design" />
  <meta name="author" content="Hadwa_Birul_Walidain | 12 TKJ 2" />
  <meta name="theme-color" content="#0C1E35" />

  <!-- open graph -->
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://tugas-akhir.compaque.my.id/inventaris-lab/" />
  <meta property="og:title" content="InvLab TKJ — Sistem Inventaris Laboratorium TKJ" />
  <meta property="og:description" content="Dashboard inventaris perangkat lab TKJ (32 unit komputer, router, switch, AP). Statistik kondisi baik & rusak, CRUD LocalStorage. Karya Hadwa_Birul_Walidain | 12 TKJ 2." />
  <meta property="og:image" content="https://tugas-akhir.compaque.my.id/inventaris-lab/og-image.php" />
  <meta property="og:image:secure_url" content="https://tugas-akhir.compaque.my.id/inventaris-lab/og-image.php" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="Preview Dashboard InvLab TKJ — Inventaris Laboratorium" />
  <meta property="og:site_name" content="InvLab TKJ" />
  <meta property="og:locale" content="id_ID" />

  <!-- square thumbnail -->
  <meta property="og:image" content="https://tugas-akhir.compaque.my.id/inventaris-lab/og-image.php?type=square" />
  <meta property="og:image:secure_url" content="https://tugas-akhir.compaque.my.id/inventaris-lab/og-image.php?type=square" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="500" />
  <meta property="og:image:height" content="500" />

  <link rel="image_src" href="https://tugas-akhir.compaque.my.id/inventaris-lab/og-image.php" />

  <!-- twitter card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:url" content="https://tugas-akhir.compaque.my.id/inventaris-lab/" />
  <meta name="twitter:title" content="InvLab TKJ — Sistem Inventaris Laboratorium TKJ" />
  <meta name="twitter:description" content="Kelola 32 unit perangkat lab TKJ dengan dashboard statistik, CRUD LocalStorage, & Jira SaaS UI. Karya Hadwa_Birul_Walidain (12 TKJ 2)." />
  <meta name="twitter:image" content="https://tugas-akhir.compaque.my.id/inventaris-lab/og-image.php" />

  <!-- favicon -->
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg" />
  <link rel="alternate icon" type="image/png" href="assets/logo.png" />
  <link rel="apple-touch-icon" href="assets/logo.png" />

  <!-- bootstrap css -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" />
  <!-- font awesome -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
  <!-- google fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <!-- custom css -->
  <link rel="stylesheet" href="inventaris.css?v=<?= time() ?>" />
</head>
<body>

  <!-- top loading bar -->
  <div class="page-top-loader" id="pageTopLoader" aria-hidden="true">
    <div class="page-top-loader-bar"></div>
  </div>

  <!-- sidebar overlay -->
  <div class="sidebar-overlay" id="sidebarOverlay"></div>

  <!-- sidebar -->
  <aside class="sidebar" id="sidebar">

    <!-- brand -->
    <div class="sidebar-brand">
      <div class="brand-icon">
        <i class="fas fa-network-wired"></i>
      </div>
      <div class="brand-text">
        <span class="brand-name">InvLab</span>
        <span class="brand-sub">TKJ Management</span>
      </div>
    </div>

    <!-- navigation -->
    <nav class="sidebar-nav">
      <div class="nav-section-label">MENU UTAMA</div>

      <a href="#" class="nav-item active" data-page="dashboard" id="nav-dashboard">
        <i class="fas fa-gauge-high nav-icon"></i>
        <span class="nav-label">Dashboard</span>
      </a>

      <a href="#" class="nav-item" data-page="devices" id="nav-devices">
        <i class="fas fa-server nav-icon"></i>
        <span class="nav-label">Daftar Perangkat</span>
        <span class="nav-badge" id="nav-total-badge">0</span>
      </a>

      <div class="nav-section-label">PENGELOLAAN</div>

      <a href="#" class="nav-item" id="btn-nav-add">
        <i class="fas fa-plus-circle nav-icon"></i>
        <span class="nav-label">Tambah Perangkat</span>
      </a>

      <a href="#" class="nav-item" data-page="report" id="nav-report">
        <i class="fas fa-chart-pie nav-icon"></i>
        <span class="nav-label">Laporan</span>
      </a>

      <div class="nav-section-label">SISTEM</div>

      <a href="#" class="nav-item" id="btn-nav-export">
        <i class="fas fa-file-csv nav-icon"></i>
        <span class="nav-label">Export CSV</span>
      </a>

      <a href="#" class="nav-item nav-item--danger" id="btn-nav-reset">
        <i class="fas fa-rotate-left nav-icon"></i>
        <span class="nav-label">Reset Data</span>
      </a>
    </nav>

    <!-- sidebar footer -->
    <div class="sidebar-footer">
      <!-- theme toggle -->
      <div class="theme-toggle-row">
        <i class="fas fa-sun theme-icon"></i>
        <label class="toggle-switch" title="Ganti Tema">
          <input type="checkbox" id="themeToggle" />
          <span class="toggle-track">
            <span class="toggle-thumb"></span>
          </span>
        </label>
        <i class="fas fa-moon theme-icon"></i>
      </div>
      <!-- user info -->
      <div class="sidebar-user">
        <div class="user-avatar" title="Hadwa Birul Walidain - 12 TKJ 2">
          <i class="fas fa-user-graduate"></i>
        </div>
        <div class="user-info">
          <span class="user-name">Hadwa Birul Walidain</span>
          <span class="user-role">12 TKJ 2 &bull; Siswa</span>
        </div>
      </div>
    </div>
  </aside>

  <!-- main wrapper -->
  <div class="main-wrapper" id="mainWrapper">

    <!-- topbar -->
    <header class="topbar" id="topbar">
      <div class="topbar-left">
        <button class="topbar-btn sidebar-toggle" id="sidebarToggle" title="Toggle Sidebar">
          <i class="fas fa-bars"></i>
        </button>
        <nav class="breadcrumb-nav" aria-label="breadcrumb">
          <span class="bc-item">
            <i class="fas fa-network-wired me-1"></i> InvLab TKJ
          </span>
          <i class="fas fa-chevron-right bc-sep"></i>
          <span class="bc-item bc-current" id="breadcrumb-current">Dashboard</span>
        </nav>
      </div>

      <div class="topbar-center">
        <div class="global-search" id="globalSearchWrap">
          <i class="fas fa-search gs-icon"></i>
          <input type="text" id="globalSearch" placeholder="Cari perangkat, ID, merek..." autocomplete="off" />
          <kbd class="gs-shortcut">⌘K</kbd>
        </div>
      </div>

      <div class="topbar-right">
        <button class="topbar-btn" id="btnRefresh" title="Refresh Data">
          <i class="fas fa-arrows-rotate"></i>
        </button>
        <button class="topbar-btn" id="btnNotif" title="Notifikasi">
          <i class="fas fa-bell"></i>
          <span class="notif-dot" id="notifDot"></span>
        </button>
        <button class="btn-add-topbar" id="btnAddTopbar">
          <i class="fas fa-plus"></i>
          <span>Tambah</span>
        </button>
      </div>
    </header>

    <!-- page content -->
    <main class="main-content">

      <!-- page: dashboard -->
      <div class="page" id="page-dashboard">

        <div class="page-header">
          <div class="page-header-text">
            <h1 class="page-title">
              <i class="fas fa-gauge-high page-title-icon"></i>
              Dashboard Inventaris
            </h1>
            <p class="page-subtitle">Ringkasan kondisi perangkat Laboratorium TKJ</p>
          </div>
          <div class="page-header-actions">
            <button class="btn-secondary-action" id="btnExportDash">
              <i class="fas fa-download"></i> Export CSV
            </button>
          </div>
        </div>

        <!-- stat cards -->
        <div class="row g-3 mb-4" id="stat-cards-row">
          <div class="col-xl-3 col-md-6">
            <div class="stat-card stat-card--blue">
              <div class="stat-card-body">
                <div class="stat-value" id="stat-total">0</div>
                <div class="stat-label">Total Perangkat</div>
                <div class="stat-desc">Seluruh unit terdaftar</div>
              </div>
              <div class="stat-card-icon">
                <i class="fas fa-layer-group"></i>
              </div>
              <div class="stat-card-bar stat-bar--blue"></div>
            </div>
          </div>
          <div class="col-xl-3 col-md-6">
            <div class="stat-card stat-card--green">
              <div class="stat-card-body">
                <div class="stat-value" id="stat-baik">0</div>
                <div class="stat-label">Kondisi Baik</div>
                <div class="stat-desc stat-pct" id="stat-baik-pct">0% dari total</div>
              </div>
              <div class="stat-card-icon">
                <i class="fas fa-circle-check"></i>
              </div>
              <div class="stat-card-bar stat-bar--green"></div>
            </div>
          </div>
          <div class="col-xl-3 col-md-6">
            <div class="stat-card stat-card--red">
              <div class="stat-card-body">
                <div class="stat-value" id="stat-rusak">0</div>
                <div class="stat-label">Kondisi Rusak</div>
                <div class="stat-desc stat-pct" id="stat-rusak-pct">0% dari total</div>
              </div>
              <div class="stat-card-icon">
                <i class="fas fa-circle-xmark"></i>
              </div>
              <div class="stat-card-bar stat-bar--red"></div>
            </div>
          </div>
          <div class="col-xl-3 col-md-6">
            <div class="stat-card stat-card--purple">
              <div class="stat-card-body">
                <div class="stat-value" id="stat-kategori">0</div>
                <div class="stat-label">Jenis Kategori</div>
                <div class="stat-desc">Tipe perangkat aktif</div>
              </div>
              <div class="stat-card-icon">
                <i class="fas fa-tags"></i>
              </div>
              <div class="stat-card-bar stat-bar--purple"></div>
            </div>
          </div>
        </div>

        <!-- category & chart -->
        <div class="row g-3 mb-3">
          <div class="col-lg-8">
            <div class="panel">
              <div class="panel-header">
                <h3 class="panel-title">Distribusi per Kategori</h3>
                <span class="panel-badge" id="panel-total-badge">0 unit</span>
              </div>
              <div class="panel-body" id="category-breakdown">
                <div class="skeleton-wrap">
                  <div class="skeleton"></div>
                  <div class="skeleton"></div>
                  <div class="skeleton"></div>
                  <div class="skeleton"></div>
                </div>
              </div>
            </div>
          </div>
          <div class="col-lg-4">
            <div class="panel">
              <div class="panel-header">
                <h3 class="panel-title">Status Kondisi</h3>
              </div>
              <div class="panel-body" id="kondisi-chart"></div>
            </div>
          </div>
        </div>

        <!-- recent devices -->
        <div class="row g-3">
          <div class="col-12">
            <div class="panel">
              <div class="panel-header">
                <h3 class="panel-title">Perangkat Baru Ditambahkan</h3>
                <a href="#" class="panel-link" data-page="devices">
                  Lihat Semua <i class="fas fa-arrow-right ms-1"></i>
                </a>
              </div>
              <div class="panel-body p-0" id="recent-devices-table"></div>
            </div>
          </div>
        </div>

      </div>
      <!-- /page: dashboard -->

      <!-- page: devices -->
      <div class="page d-none" id="page-devices">

        <div class="page-header">
          <div class="page-header-text">
            <h1 class="page-title">
              <i class="fas fa-server page-title-icon"></i>
              Daftar Perangkat
            </h1>
            <p class="page-subtitle" id="devices-count-info">Memuat data perangkat...</p>
          </div>
          <div class="page-header-actions">
            <button class="btn-secondary-action" id="btnExport">
              <i class="fas fa-download"></i> Export CSV
            </button>
            <button class="btn-primary-action" id="btnAdd">
              <i class="fas fa-plus"></i> Tambah Perangkat
            </button>
          </div>
        </div>

        <!-- filter bar -->
        <div class="filter-bar">
          <div class="filter-search-wrap">
            <i class="fas fa-search filter-search-icon"></i>
            <input type="text" class="filter-search-input" id="searchInput" placeholder="Cari nama, merek, ID, no. seri..." autocomplete="off" />
            <button class="filter-search-clear d-none" id="btnClearSearch" title="Hapus pencarian">
              <i class="fas fa-xmark"></i>
            </button>
          </div>

          <div class="filter-selects-wrap">
            <div class="custom-select-wrapper filter-select-wrapper" data-select-id="filterKategori" data-type="kategori">
              <select class="filter-select custom-select-native" id="filterKategori" aria-label="Filter Kategori">
                <option value="">Semua Kategori</option>
                <option value="Komputer">Komputer</option>
                <option value="Router">Router</option>
                <option value="Switch">Switch</option>
                <option value="Access Point">Access Point</option>
              </select>
            </div>

            <div class="custom-select-wrapper filter-select-wrapper" data-select-id="filterKondisi" data-type="kondisi">
              <select class="filter-select custom-select-native" id="filterKondisi" aria-label="Filter Kondisi">
                <option value="">Semua Kondisi</option>
                <option value="Baik">Kondisi Baik</option>
                <option value="Rusak">Kondisi Rusak</option>
              </select>
            </div>
          </div>

          <div class="view-toggle-wrap">
            <button class="view-toggle-btn active" id="btnTableView" title="Tampilan Tabel">
              <i class="fas fa-table-list"></i>
            </button>
            <button class="view-toggle-btn" id="btnCardView" title="Tampilan Card">
              <i class="fas fa-grip"></i>
            </button>
          </div>
        </div>

        <!-- active filters -->
        <div class="active-filters" id="activeFilters"></div>

        <!-- table view -->
        <div id="table-view">
          <div class="panel p-0">
            <div class="table-responsive">
              <table class="data-table" id="devicesTable">
                <thead>
                  <tr>
                    <th class="th-sortable" data-col="id">
                      ID <i class="fas fa-sort sort-icon"></i>
                    </th>
                    <th class="th-sortable" data-col="nama">
                      Nama Perangkat <i class="fas fa-sort sort-icon"></i>
                    </th>
                    <th class="th-sortable" data-col="kategori">
                      Kategori <i class="fas fa-sort sort-icon"></i>
                    </th>
                    <th class="th-sortable" data-col="merek">
                      Merek <i class="fas fa-sort sort-icon"></i>
                    </th>
                    <th class="th-sortable" data-col="kondisi">
                      Kondisi <i class="fas fa-sort sort-icon"></i>
                    </th>
                    <th class="th-sortable th-center" data-col="jumlah">
                      Jml <i class="fas fa-sort sort-icon"></i>
                    </th>
                    <th class="th-sortable" data-col="lokasi">
                      Lokasi <i class="fas fa-sort sort-icon"></i>
                    </th>
                    <th class="th-sortable th-center" data-col="tahun">
                      Tahun <i class="fas fa-sort sort-icon"></i>
                    </th>
                    <th class="th-actions">Aksi</th>
                  </tr>
                </thead>
                <tbody id="devices-tbody">
                  <tr>
                    <td colspan="9" class="loading-row">
                      <div class="loading-spinner">
                        <i class="fas fa-circle-notch fa-spin"></i>
                        <span>Memuat data...</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- card view -->
        <div id="card-view" class="d-none">
          <div class="row g-3" id="devices-cards"></div>
        </div>

        <!-- pagination -->
        <div class="pagination-wrap" id="paginationWrap">
          <div class="pagination-info" id="pagination-info"></div>
          <div class="pagination-controls" id="pagination-controls"></div>
        </div>

      </div>
      <!-- /page: devices -->

      <!-- page: report -->
      <div class="page d-none" id="page-report">

        <div class="page-header">
          <div class="page-header-text">
            <h1 class="page-title">
              <i class="fas fa-chart-pie page-title-icon"></i>
              Laporan Inventaris
            </h1>
            <p class="page-subtitle">Analisis lengkap kondisi perangkat laboratorium TKJ</p>
          </div>
          <div class="page-header-actions">
            <button class="btn-secondary-action" id="btnExportReport">
              <i class="fas fa-download"></i> Export CSV
            </button>
          </div>
        </div>

        <div id="report-content"></div>

      </div>
      <!-- /page: report -->

    </main>

    <!-- footer -->
    <footer class="app-footer">
      <div class="footer-left">
        <i class="fas fa-network-wired text-primary me-1"></i>
        <span>&copy; 2026 <strong>InvLab TKJ</strong> &bull; Proyek Akhir Web Design</span>
      </div>
      <div class="footer-right">
        <span>by <strong class="footer-author">Hadwa_Birul_Walidain</strong></span>
        <span class="footer-badge">12 TKJ 2</span>
      </div>
    </footer>

  </div>
  <!-- /main wrapper -->

  <!-- modal: add/edit device -->
  <div class="modal fade" id="deviceModal" tabindex="-1" aria-labelledby="modalTitle" aria-modal="true">
    <div class="modal-dialog modal-lg modal-dialog-centered">
      <div class="modal-content app-modal">

        <div class="app-modal-header">
          <div class="app-modal-title-wrap">
            <div class="app-modal-icon" id="modalIcon">
              <i class="fas fa-plus"></i>
            </div>
            <div>
              <h5 class="app-modal-title" id="modalTitle">Tambah Perangkat Baru</h5>
              <p class="app-modal-sub" id="modalSubtitle">Lengkapi informasi perangkat di bawah ini</p>
            </div>
          </div>
          <button type="button" class="app-modal-close" data-bs-dismiss="modal" aria-label="Tutup">
            <i class="fas fa-xmark"></i>
          </button>
        </div>

        <div class="app-modal-body">
          <form id="deviceForm" novalidate autocomplete="off">
            <div class="form-section">
              <div class="form-section-label">
                <i class="fas fa-circle-info" style="color:var(--clr-blue)"></i>
                Informasi Dasar
              </div>
              <div class="row g-3">
                <div class="col-md-8">
                  <div class="form-field">
                    <label class="field-label" for="f-nama">
                      <i class="fas fa-desktop field-label-icon"></i>
                      Nama Perangkat <span class="required">*</span>
                    </label>
                    <input type="text" class="field-input" id="f-nama" required
                           placeholder="Contoh: PC Desktop Lenovo ThinkCentre M720q" />
                    <div class="field-error">Nama perangkat wajib diisi</div>
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="form-field">
                    <label class="field-label" for="f-merek">
                      <i class="fas fa-building field-label-icon"></i>
                      Merek <span class="required">*</span>
                    </label>
                    <input type="text" class="field-input" id="f-merek" required
                           placeholder="Lenovo, Cisco, Mikrotik..." />
                    <div class="field-error">Merek wajib diisi</div>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="form-field">
                    <label class="field-label" for="f-kategori">
                      <i class="fas fa-tags field-label-icon"></i>
                      Kategori <span class="required">*</span>
                    </label>
                    <div class="custom-select-wrapper" data-select-id="f-kategori" data-type="kategori">
                      <select class="field-input field-select custom-select-native" id="f-kategori" required>
                        <option value="">— Pilih Kategori —</option>
                        <option value="Komputer">Komputer</option>
                        <option value="Router">Router</option>
                        <option value="Switch">Switch</option>
                        <option value="Access Point">Access Point</option>
                      </select>
                    </div>
                    <div class="field-error">Kategori wajib dipilih</div>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="form-field">
                    <label class="field-label" for="f-kondisi">
                      <i class="fas fa-heart-pulse field-label-icon"></i>
                      Kondisi <span class="required">*</span>
                    </label>
                    <div class="custom-select-wrapper" data-select-id="f-kondisi" data-type="kondisi">
                      <select class="field-input field-select custom-select-native" id="f-kondisi" required>
                        <option value="">— Pilih Kondisi —</option>
                        <option value="Baik">Baik</option>
                        <option value="Rusak">Rusak</option>
                      </select>
                    </div>
                    <div class="field-error">Kondisi wajib dipilih</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="form-section">
              <div class="form-section-label">
                <i class="fas fa-sliders" style="color:var(--clr-purple)"></i>
                Detail Teknis & Spesifikasi
              </div>
              <div class="row g-3">
                <div class="col-md-4">
                  <div class="form-field">
                    <label class="field-label" for="f-jumlah">
                      <i class="fas fa-cubes field-label-icon"></i>
                      Jumlah Unit <span class="required">*</span>
                    </label>
                    <input type="number" class="field-input" id="f-jumlah" required
                           min="1" max="999" placeholder="1" />
                    <div class="field-error">Jumlah unit minimal 1</div>
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="form-field">
                    <label class="field-label" for="f-tahun">
                      <i class="fas fa-calendar-days field-label-icon"></i>
                      Tahun Pengadaan <span class="required">*</span>
                    </label>
                    <input type="number" class="field-input" id="f-tahun" required
                           min="2000" max="2030" placeholder="2024" />
                    <div class="field-error">Tahun tidak valid (2000–2030)</div>
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="form-field">
                    <label class="field-label" for="f-noSeri">
                      <i class="fas fa-barcode field-label-icon"></i>
                      Nomor Seri
                    </label>
                    <input type="text" class="field-input field-mono" id="f-noSeri"
                           placeholder="Otomatis jika kosong" />
                  </div>
                </div>
                <div class="col-12">
                  <div class="form-field">
                    <label class="field-label" for="f-lokasi">
                      <i class="fas fa-location-dot field-label-icon"></i>
                      Lokasi Laboratorium <span class="required">*</span>
                    </label>
                    <input type="text" class="field-input" id="f-lokasi" required
                           placeholder="Contoh: Lab Komputer 1 - Baris A Meja 3" />
                    <div class="field-error">Lokasi laboratorium wajib diisi</div>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>

        <div class="app-modal-footer">
          <button type="button" class="btn-modal-cancel" data-bs-dismiss="modal">
            <i class="fas fa-xmark me-1"></i> Batal
          </button>
          <button type="button" class="btn-modal-save" id="btnSaveDevice">
            <i class="fas fa-check me-1"></i> <span id="btnSaveLabel">Tambah Perangkat</span>
          </button>
        </div>

      </div>
    </div>
  </div>

  <!-- modal: delete confirm -->
  <div class="modal fade" id="deleteModal" tabindex="-1" aria-modal="true">
    <div class="modal-dialog modal-sm modal-dialog-centered">
      <div class="modal-content app-modal">
        <div class="app-modal-body text-center py-2">
          <div class="delete-icon-wrap">
            <i class="fas fa-trash-can"></i>
          </div>
          <h5 class="delete-title">Hapus Perangkat?</h5>
          <p class="delete-device-name" id="delete-device-name"></p>
          <p class="delete-warning">Tindakan ini tidak dapat dibatalkan. Data akan dihapus permanen.</p>
        </div>
        <div class="app-modal-footer">
          <button type="button" class="btn-modal-cancel" data-bs-dismiss="modal">
            Batal
          </button>
          <button type="button" class="btn-modal-danger" id="btnConfirmDelete">
            <i class="fas fa-trash me-1"></i> Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- modal: reset confirm -->
  <div class="modal fade" id="resetModal" tabindex="-1" aria-modal="true">
    <div class="modal-dialog modal-sm modal-dialog-centered">
      <div class="modal-content app-modal">
        <div class="app-modal-body text-center py-2">
          <div class="delete-icon-wrap delete-icon-wrap--warning">
            <i class="fas fa-rotate-left"></i>
          </div>
          <h5 class="delete-title">Reset Semua Data?</h5>
          <p class="delete-warning">Data localStorage akan dihapus dan diganti dengan data awal dari file JSON. Perubahan yang belum diekspor akan hilang.</p>
        </div>
        <div class="app-modal-footer">
          <button type="button" class="btn-modal-cancel" data-bs-dismiss="modal">
            Batal
          </button>
          <button type="button" class="btn-modal-warning" id="btnConfirmReset">
            <i class="fas fa-rotate-left me-1"></i> Reset Data
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- modal: device detail -->
  <div class="modal fade" id="detailModal" tabindex="-1" aria-modal="true">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content app-modal">
        <div class="app-modal-header">
          <h5 class="app-modal-title">Detail Perangkat</h5>
          <button type="button" class="app-modal-close" data-bs-dismiss="modal">
            <i class="fas fa-xmark"></i>
          </button>
        </div>
        <div class="app-modal-body" id="detail-modal-body"></div>
        <div class="app-modal-footer">
          <button type="button" class="btn-modal-cancel" data-bs-dismiss="modal">
            Tutup
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- modal: export data -->
  <div class="modal fade" id="exportModal" tabindex="-1" aria-labelledby="exportModalTitle" aria-modal="true">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content app-modal">

        <div class="app-modal-header">
          <div class="app-modal-title-wrap">
            <div class="app-modal-icon" style="background:var(--clr-green-light);color:var(--clr-green)">
              <i class="fas fa-file-export"></i>
            </div>
            <div>
              <h5 class="app-modal-title" id="exportModalTitle">Export Data Inventaris</h5>
              <p class="app-modal-sub">Pilih format ekspor data untuk Microsoft Excel atau CSV</p>
            </div>
          </div>
          <button type="button" class="app-modal-close" data-bs-dismiss="modal" aria-label="Tutup">
            <i class="fas fa-xmark"></i>
          </button>
        </div>

        <div class="app-modal-body">
          <!-- export scope -->
          <div class="export-scope-wrap mb-3">
            <label class="field-label mb-2">
              <i class="fas fa-filter field-label-icon"></i> Data yang Ingin Diekspor
            </label>
            <div class="export-scope-options">
              <label class="export-scope-radio">
                <input type="radio" name="exportScope" value="all" checked id="exportScopeAll" />
                <span class="radio-custom"></span>
                <span class="radio-text">
                  <span class="radio-title">Semua Data Perangkat</span>
                  <span class="radio-subtitle" id="exportCountAll">(32 unit)</span>
                </span>
              </label>

              <label class="export-scope-radio" id="exportScopeFilteredWrap">
                <input type="radio" name="exportScope" value="filtered" id="exportScopeFiltered" />
                <span class="radio-custom"></span>
                <span class="radio-text">
                  <span class="radio-title">Data Hasil Filter / Pencarian</span>
                  <span class="radio-subtitle" id="exportCountFiltered">(0 unit)</span>
                </span>
              </label>
            </div>
          </div>

          <!-- export formats -->
          <div class="export-formats-label mb-2">
            <label class="field-label mb-1">
              <i class="fas fa-file-lines field-label-icon"></i> Format File Unduhan
            </label>
          </div>

          <div class="export-formats">
            <!-- format: excel -->
            <div class="export-card export-card--excel" onclick="triggerExport('xlsx')">
              <div class="export-card-icon" style="background:#E3FCEF;color:#00875A">
                <i class="fas fa-file-excel"></i>
              </div>
              <div class="export-card-content">
                <div class="d-flex align-items-center gap-2">
                  <h6 class="export-card-title mb-0">Microsoft Excel (.xlsx)</h6>
                  <span class="badge-recommended">Rekomendasi</span>
                </div>
                <p class="export-card-desc mb-0">
                  Tampilan tabel rapi di Excel, otomatis terbagi kolom A–J, lebar kolom pas, kop laporan lengkap & tanpa peringatan file.
                </p>
              </div>
              <button type="button" class="btn-export-action btn-export-excel">
                <i class="fas fa-download me-1"></i> Unduh
              </button>
            </div>

            <!-- format: csv excel indonesia -->
            <div class="export-card" onclick="triggerExport('csv-semi')">
              <div class="export-card-icon" style="background:#DEEBFF;color:#0065FF">
                <i class="fas fa-file-csv"></i>
              </div>
              <div class="export-card-content">
                <div class="d-flex align-items-center gap-2">
                  <h6 class="export-card-title mb-0">CSV Excel Indonesia (Pemisah ;)</h6>
                </div>
                <p class="export-card-desc mb-0">
                  Format CSV yang langsung terpisah rapi per kolom saat di-klik dua kali di Excel komputer Indonesia (regional setting lokal).
                </p>
              </div>
              <button type="button" class="btn-export-action btn-export-csv">
                <i class="fas fa-download me-1"></i> Unduh
              </button>
            </div>

            <!-- format: csv standard -->
            <div class="export-card" onclick="triggerExport('csv-comma')">
              <div class="export-card-icon" style="background:#F4F5F7;color:#44546F">
                <i class="fas fa-table-cells"></i>
              </div>
              <div class="export-card-content">
                <h6 class="export-card-title mb-0">CSV Standar Internasional (Pemisah ,)</h6>
                <p class="export-card-desc mb-0">
                  Format CSV standar RFC 4180 dengan UTF-8 BOM dan tag instruksi <code>sep=,</code> untuk kompatibilitas global.
                </p>
              </div>
              <button type="button" class="btn-export-action btn-export-csv">
                <i class="fas fa-download me-1"></i> Unduh
              </button>
            </div>
          </div>
        </div>

        <div class="app-modal-footer">
          <button type="button" class="btn-modal-cancel" data-bs-dismiss="modal">
            <i class="fas fa-xmark me-1"></i> Tutup
          </button>
        </div>

      </div>
    </div>
  </div>

  <!-- toast container -->
  <div class="toast-container" id="toastContainer" aria-live="polite"></div>

  <!-- sheetjs -->
  <script src="assets/xlsx.full.min.js"></script>
  <!-- bootstrap bundle -->
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
  <!-- app script -->
  <script src="inventaris.js?v=<?= time() ?>"></script>
</body>
</html>

