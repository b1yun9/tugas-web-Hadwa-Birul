<?php
// Pastikan banner OG selalu dibuat
$ogPath = __DIR__ . '/inventaris-lab/assets/og-banner.jpg';
if (!file_exists($ogPath)) {
    @include_once __DIR__ . '/inventaris-lab/generate-banner.php';
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>InvLab TKJ — Sistem Inventaris Laboratorium TKJ | Hadwa 12 TKJ 2</title>
  <meta name="title" content="InvLab TKJ — Sistem Inventaris Laboratorium TKJ" />
  <meta name="description" content="Aplikasi inventaris laboratorium TKJ: kelola komputer, router, switch, dan access point. Lengkap dengan dashboard statistik real-time, filter kondisi, dan penyimpanan LocalStorage. Proyek Akhir Web Design oleh Hadwa_Birul_Walidain (12 TKJ 2)." />
  <meta name="author" content="Hadwa_Birul_Walidain | 12 TKJ 2" />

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
  <meta name="twitter:title" content="InvLab TKJ — Sistem Inventaris Laboratorium TKJ" />
  <meta name="twitter:description" content="Kelola 32 unit perangkat lab TKJ dengan dashboard statistik, CRUD LocalStorage, & Jira SaaS UI. Karya Hadwa_Birul_Walidain (12 TKJ 2)." />
  <meta name="twitter:image" content="https://tugas-akhir.compaque.my.id/inventaris-lab/og-image.php" />

  <meta http-equiv="refresh" content="0;url=/inventaris-lab/" />
  <script>location.replace('/inventaris-lab/');</script>
</head>
<body>
  <p>Mengalihkan ke <a href="/inventaris-lab/">InvLab TKJ</a>...</p>
</body>
</html>
