<?php
/**
 * InvLab TKJ — Direct OG Image Streamer
 * Menjamin respons HTTP 200 OK dengan Content-Type: image/jpeg
 * untuk scraper bot (WhatsApp, Facebook, Twitter, Telegram, dll.)
 */

// Pastikan generator sudah di-include jika dibutuhkan
$assetsDir = __DIR__ . '/assets';
$ogJpg     = $assetsDir . '/og-banner.jpg';
$thumbJpg  = $assetsDir . '/og-thumb.jpg';

// Cek apakah minta versi square thumbnail (untuk compact chat preview)
$isThumb = isset($_GET['thumb']) || (isset($_GET['type']) && $_GET['type'] === 'square');
$targetFile = $isThumb ? $thumbJpg : $ogJpg;

// Jika file sudah ada di disk, kirim langsung
if (file_exists($targetFile) && filesize($targetFile) > 1000) {
    header('Content-Type: image/jpeg');
    header('Content-Length: ' . filesize($targetFile));
    header('Cache-Control: public, max-age=604800, stale-while-revalidate=86400');
    header('X-Robots-Tag: noindex, nofollow');
    readfile($targetFile);
    exit;
}

// Jika belum ada, render via GD on-the-fly
require_once __DIR__ . '/generate-banner.php';

$im = $isThumb ? createSquareThumbGD() : createBannerImageGD();

if ($im) {
    header('Content-Type: image/jpeg');
    header('Cache-Control: public, max-age=604800, stale-while-revalidate=86400');
    // Simpan ke disk untuk request berikutnya
    @imagejpeg($im, $targetFile, 90);
    // Output langsung ke stream HTTP
    imagejpeg($im, null, 90);
    imagedestroy($im);
    exit;
}

// Fallback jika GD tidak ada: 1x1 transparent
header('Content-Type: image/png');
echo base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=');
exit;

