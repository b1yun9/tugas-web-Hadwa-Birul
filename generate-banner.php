<?php
/**
 * InvLab TKJ — OG Banner, Thumbnail & Logo Generator
 * Menghasilkan:
 *  - assets/og-banner.jpg  (1200x630, JPEG < 120KB, rasio 1.91:1)
 *  - assets/og-banner.png  (1200x630, PNG)
 *  - assets/og-thumb.jpg   (500x500, JPEG square 1:1 untuk WhatsApp preview)
 *  - assets/logo.png       (512x512, PNG)
 */

$assetsDir = __DIR__ . '/assets';
if (!is_dir($assetsDir)) {
    @mkdir($assetsDir, 0755, true);
}

$ogJpg   = $assetsDir . '/og-banner.jpg';
$ogPng   = $assetsDir . '/og-banner.png';
$thumbJpg= $assetsDir . '/og-thumb.jpg';
$logoPng = $assetsDir . '/logo.png';
$logFile = $assetsDir . '/banner_status.log';

function logStatus($msg) {
    global $logFile;
    @file_put_contents($logFile, date('[Y-m-d H:i:s] ') . $msg . "\n", FILE_APPEND);
}

/**
 * Render Banner 1200x630 menggunakan GD
 */
function createBannerImageGD() {
    $w = 1200;
    $h = 630;

    $im = imagecreatetruecolor($w, $h);
    imagealphablending($im, true);

    // Palet Warna Jira SaaS
    $cBgDark    = imagecolorallocate($im, 12, 30, 53);      // #0C1E35
    $cBgDeeper  = imagecolorallocate($im, 7, 21, 39);      // #071527
    $cBlue      = imagecolorallocate($im, 0, 101, 255);    // #0065FF
    $cBlueLight = imagecolorallocate($im, 76, 154, 255);   // #4C9AFF
    $cCyan      = imagecolorallocate($im, 56, 225, 255);   // #38E1FF
    $cGreen     = imagecolorallocate($im, 0, 135, 90);     // #00875A
    $cGreenBg   = imagecolorallocate($im, 18, 55, 38);
    $cRed       = imagecolorallocate($im, 201, 55, 44);    // #C9372C
    $cRedBg     = imagecolorallocate($im, 60, 22, 22);
    $cPurple    = imagecolorallocate($im, 82, 67, 170);    // #5243AA
    $cPurpleBg  = imagecolorallocate($im, 40, 30, 70);
    $cCardBg    = imagecolorallocate($im, 18, 38, 66);     // #122642
    $cCardHover = imagecolorallocate($im, 25, 48, 80);
    $cBorder    = imagecolorallocate($im, 35, 62, 98);     // #233E62
    $cTextWhite = imagecolorallocate($im, 255, 255, 255);
    $cTextMuted = imagecolorallocate($im, 150, 165, 185);
    $cGridLine  = imagecolorallocate($im, 16, 34, 58);

    // 1. Background Gradient Vertikal
    for ($y = 0; $y < $h; $y++) {
        $ratio = $y / $h;
        $r = (int)(12 * (1 - $ratio) + 7 * $ratio);
        $g = (int)(30 * (1 - $ratio) + 21 * $ratio);
        $b = (int)(53 * (1 - $ratio) + 39 * $ratio);
        $color = imagecolorallocate($im, $r, $g, $b);
        imageline($im, 0, $y, $w, $y, $color);
    }

    // 2. Blueprint Grid Lines
    for ($x = 40; $x < $w; $x += 40) {
        imageline($im, $x, 0, $x, $h, $cGridLine);
    }
    for ($y = 40; $y < $h; $y += 40) {
        imageline($im, 0, $y, $w, $y, $cGridLine);
    }

    // 3. Glowing Accent Circle di Kanan Atas
    for ($r = 240; $r > 0; $r -= 20) {
        $alpha = (int)(120 - ($r / 240) * 115);
        $c = imagecolorallocatealpha($im, 0, 101, 255, min(127, max(0, $alpha)));
        imagefilledellipse($im, 1080, 110, $r * 2, $r * 2, $c);
    }

    // 4. Header Bar
    // Logo Icon Box
    imagefilledrectangle($im, 50, 32, 106, 88, $cBlue);
    imagerectangle($im, 50, 32, 106, 88, $cCyan);
    imagefilledrectangle($im, 64, 46, 92, 74, $cBgDark);
    imagefilledellipse($im, 78, 55, 8, 8, $cCyan);
    imagefilledellipse($im, 70, 65, 6, 6, $cGreen);
    imagefilledellipse($im, 86, 65, 6, 6, $cBlueLight);
    imageline($im, 78, 55, 70, 65, $cCyan);
    imageline($im, 78, 55, 86, 65, $cCyan);

    // Brand Name: InvLab TKJ
    imagestring($im, 5, 122, 38, "InvLab TKJ", $cTextWhite);
    imagestring($im, 3, 122, 62, "SISTEM INVENTARIS LABORATORIUM TKJ", $cCyan);

    // Author Badge (Kanan Atas)
    imagefilledrectangle($im, 810, 38, 1150, 80, $cCardBg);
    imagerectangle($im, 810, 38, 1150, 80, $cBlue);
    imagestring($im, 4, 826, 44, "Hadwa_Birul_Walidain", $cTextWhite);
    imagestring($im, 3, 826, 62, "Kelas 12 TKJ 2 - Proyek Akhir", $cBlueLight);

    // Separator Line
    imageline($im, 50, 105, 1150, 105, $cBorder);

    // 5. Hero Title & Subtitle (Posisikan di area tengah agar aman dari crop 1:1 WhatsApp)
    imagestring($im, 5, 50, 120, "DASHBOARD PERANGKAT LABORATORIUM TKJ", $cTextWhite);
    imagestring($im, 4, 50, 145, "Komputer, Router Mikrotik, Switch Cisco & Wireless AP", $cBlueLight);

    // 6. Preview 4 Stat Cards
    $cards = [
        ['TOTAL PERANGKAT', '32 Unit', '100% Data Lab', $cBlue, $cCardBg],
        ['KONDISI BAIK',    '24 Unit', '75% Berfungsi',  $cGreen, $cGreenBg],
        ['KONDISI RUSAK',   '8 Unit',  '25% Perbaikan',  $cRed, $cRedBg],
        ['KATEGORI ALAT',   '4 Jenis', 'PC, Router, AP', $cPurple, $cPurpleBg],
    ];

    $cardW = 250;
    $cardH = 105;
    $startX = 50;
    $gap = 35;
    $cardY = 175;

    foreach ($cards as $i => $card) {
        $x1 = $startX + ($i * ($cardW + $gap));
        $x2 = $x1 + $cardW;
        $y1 = $cardY;
        $y2 = $y1 + $cardH;

        imagefilledrectangle($im, $x1, $y1, $x2, $y2, $card[4]);
        imagerectangle($im, $x1, $y1, $x2, $y2, $cBorder);
        imagefilledrectangle($im, $x1, $y1, $x2, $y1 + 4, $card[3]);

        imagestring($im, 3, $x1 + 16, $y1 + 14, $card[0], $cTextMuted);
        imagestring($im, 5, $x1 + 16, $y1 + 36, $card[1], $cTextWhite);
        imagestring($im, 3, $x1 + 16, $y1 + 64, $card[2], $card[3]);

        imagefilledrectangle($im, $x1 + 16, $y1 + 88, $x2 - 16, $y1 + 92, $cBorder);
        $pct = ($i == 0 ? 1.0 : ($i == 1 ? 0.75 : ($i == 2 ? 0.25 : 1.0)));
        imagefilledrectangle($im, $x1 + 16, $y1 + 88, (int)($x1 + 16 + (($cardW - 32) * $pct)), $y1 + 92, $card[3]);
    }

    // 7. Preview Data Table Mockup
    $tblY = 300;
    $tblH = 240;
    imagefilledrectangle($im, 50, $tblY, 1150, $tblY + $tblH, $cCardBg);
    imagerectangle($im, 50, $tblY, 1150, $tblY + $tblH, $cBorder);

    // Table Header
    imagefilledrectangle($im, 50, $tblY, 1150, $tblY + 34, $cCardHover);
    imageline($im, 50, $tblY + 34, 1150, $tblY + 34, $cBorder);

    imagestring($im, 4, 70,  $tblY + 9, "ID", $cCyan);
    imagestring($im, 4, 170, $tblY + 9, "NAMA PERANGKAT", $cCyan);
    imagestring($im, 4, 520, $tblY + 9, "KATEGORI", $cCyan);
    imagestring($im, 4, 690, $tblY + 9, "KONDISI", $cCyan);
    imagestring($im, 4, 830, $tblY + 9, "LOKASI", $cCyan);
    imagestring($im, 4, 1070, $tblY + 9, "STATUS", $cCyan);

    // Table Rows
    $rows = [
        ['DEV-001', 'PC Desktop Lenovo ThinkCentre M720q', 'Komputer',     'Baik',  'Lab Komputer 1 - Meja A1',  'Aktif', $cGreen],
        ['DEV-016', 'Router MikroTik Cloud Core CCR1009',   'Router',       'Baik',  'Server Rack Utama',         'Aktif', $cGreen],
        ['DEV-022', 'Cisco Catalyst Switch 2960-Plus',     'Switch',       'Baik',  'Switch Distribution Rack', 'Aktif', $cGreen],
        ['DEV-028', 'TP-Link Omada EAP225 Dual-Band AP',   'Access Point', 'Rusak', 'Plafon Lab Komputer 2',    'Servis', $cRed],
    ];

    foreach ($rows as $idx => $r) {
        $ry = $tblY + 44 + ($idx * 46);
        imageline($im, 50, $ry + 38, 1150, $ry + 38, $cGridLine);

        imagestring($im, 3, 70, $ry + 10, $r[0], $cBlueLight);
        imagestring($im, 3, 170, $ry + 10, $r[1], $cTextWhite);
        imagestring($im, 3, 520, $ry + 10, $r[2], $cTextMuted);

        $kCol = ($r[3] == 'Baik' ? $cGreen : $cRed);
        imagestring($im, 4, 690, $ry + 9, ($r[3] == 'Baik' ? "[OK] Baik" : "[X] Rusak"), $kCol);
        imagestring($im, 3, 830, $ry + 10, $r[4], $cTextMuted);
        imagestring($im, 3, 1070, $ry + 10, $r[5], $r[6]);
    }

    // 8. Footer Bar
    imagefilledrectangle($im, 0, 560, $w, $h, $cBgDark);
    imageline($im, 0, 560, $w, 560, $cBorder);

    imagestring($im, 4, 50, 585, "InvLab TKJ - tugas-akhir.compaque.my.id/inventaris-lab/", $cCyan);
    imagestring($im, 3, 750, 588, "Single Page App - Bootstrap 5 - Jira Design System", $cTextMuted);

    return $im;
}

/**
 * Render Thumbnail 500x500 (Square 1:1 Khusus WhatsApp Chat Preview)
 */
function createSquareThumbGD() {
    $s = 500;
    $im = imagecreatetruecolor($s, $s);

    $cBgDark    = imagecolorallocate($im, 12, 30, 53);      // #0C1E35
    $cBgDeeper  = imagecolorallocate($im, 7, 21, 39);      // #071527
    $cBlue      = imagecolorallocate($im, 0, 101, 255);    // #0065FF
    $cBlueLight = imagecolorallocate($im, 76, 154, 255);   // #4C9AFF
    $cCyan      = imagecolorallocate($im, 56, 225, 255);   // #38E1FF
    $cGreen     = imagecolorallocate($im, 0, 135, 90);     // #00875A
    $cCardBg    = imagecolorallocate($im, 18, 38, 66);     // #122642
    $cBorder    = imagecolorallocate($im, 35, 62, 98);     // #233E62
    $cTextWhite = imagecolorallocate($im, 255, 255, 255);
    $cTextMuted = imagecolorallocate($im, 150, 165, 185);

    // Background Gradient
    for ($y = 0; $y < $s; $y++) {
        $ratio = $y / $s;
        $r = (int)(12 * (1 - $ratio) + 7 * $ratio);
        $g = (int)(30 * (1 - $ratio) + 21 * $ratio);
        $b = (int)(53 * (1 - $ratio) + 39 * $ratio);
        $color = imagecolorallocate($im, $r, $g, $b);
        imageline($im, 0, $y, $s, $y, $color);
    }

    // Border Frame
    imagerectangle($im, 10, 10, 489, 489, $cBlue);
    imagerectangle($im, 12, 12, 487, 487, $cBorder);

    // Logo Box di Tengah
    imagefilledrectangle($im, 200, 60, 300, 160, $cBlue);
    imagerectangle($im, 200, 60, 300, 160, $cCyan);
    imagefilledrectangle($im, 218, 78, 282, 142, $cBgDark);
    imagefilledellipse($im, 250, 96, 16, 16, $cCyan);
    imagefilledellipse($im, 234, 122, 12, 12, $cGreen);
    imagefilledellipse($im, 266, 122, 12, 12, $cBlueLight);
    imageline($im, 250, 96, 234, 122, $cCyan);
    imageline($im, 250, 96, 266, 122, $cCyan);

    // Judul Besar
    imagestring($im, 5, 185, 185, "InvLab TKJ", $cTextWhite);
    imagestring($im, 4, 120, 215, "INVENTARIS LABORATORIUM", $cCyan);
    imagestring($im, 3, 135, 240, "SMK Negeri - Kelas 12 TKJ 2", $cBlueLight);

    // 2 Kotak Ringkasan
    imagefilledrectangle($im, 60, 280, 230, 360, $cCardBg);
    imagerectangle($im, 60, 280, 230, 360, $cBlue);
    imagestring($im, 3, 80, 295, "TOTAL PERANGKAT", $cTextMuted);
    imagestring($im, 5, 110, 322, "32 Unit", $cTextWhite);

    imagefilledrectangle($im, 270, 280, 440, 360, $cCardBg);
    imagerectangle($im, 270, 280, 440, 360, $cGreen);
    imagestring($im, 3, 305, 295, "KONDISI BAIK", $cGreen);
    imagestring($im, 5, 320, 322, "24 Unit", $cTextWhite);

    // Footer Info
    imagefilledrectangle($im, 40, 395, 460, 450, $cCardBg);
    imagerectangle($im, 40, 395, 460, 450, $cBorder);
    imagestring($im, 3, 75, 410, "Karya: Hadwa_Birul_Walidain", $cTextWhite);
    imagestring($im, 3, 80, 428, "tugas-akhir.compaque.my.id", $cCyan);

    return $im;
}

/**
 * Eksekusi Pembuatan Gambar
 */
function generateAllImages() {
    global $ogJpg, $ogPng, $thumbJpg, $logoPng;

    if (!function_exists('imagecreatetruecolor')) {
        logStatus('GD extension NOT installed');
        return false;
    }

    try {
        // 1. Buat Banner 1200x630
        $imBanner = createBannerImageGD();
        if ($imBanner) {
            // Simpan sebagai JPEG (kualitas 90, ukuran ~80KB sangat optimal untuk WhatsApp)
            imagejpeg($imBanner, $ogJpg, 90);
            // Simpan sebagai PNG juga
            imagepng($imBanner, $ogPng, 8);
            imagedestroy($imBanner);
            logStatus('Banner generated: ' . $ogJpg . ' (' . @filesize($ogJpg) . ' bytes)');
        }

        // 2. Buat Thumbnail 500x500 Square
        $imThumb = createSquareThumbGD();
        if ($imThumb) {
            imagejpeg($imThumb, $thumbJpg, 90);
            imagedestroy($imThumb);
            logStatus('Thumbnail generated: ' . $thumbJpg . ' (' . @filesize($thumbJpg) . ' bytes)');
        }

        return true;
    } catch (Throwable $e) {
        logStatus('Error generating images: ' . $e->getMessage());
        return false;
    }
}

// Jalankan generator
generateAllImages();

// Jika diakses langsung via browser (misal https://.../generate-banner.php)
if (php_sapi_name() !== 'cli' && basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'generate-banner.php') {
    $target = file_exists($ogJpg) ? $ogJpg : (file_exists($ogPng) ? $ogPng : null);
    if ($target) {
        $mime = str_ends_with($target, '.jpg') ? 'image/jpeg' : 'image/png';
        header('Content-Type: ' . $mime);
        header('Content-Length: ' . filesize($target));
        header('Cache-Control: public, max-age=86400');
        readfile($target);
        exit;
    }
}
