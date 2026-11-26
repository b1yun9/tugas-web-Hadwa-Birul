<?php
header('Content-Type: text/plain');
echo "PHP Version: " . phpversion() . "\n";
echo "User: " . get_current_user() . " (uid=" . getmyuid() . ", gid=" . getmygid() . ")\n";
echo "Whoami: " . exec('whoami') . "\n";
echo "GD enabled: " . (function_exists('imagecreatetruecolor') ? 'YES' : 'NO') . "\n";
echo "Assets dir exists: " . (is_dir(__DIR__ . '/assets') ? 'YES' : 'NO') . "\n";
echo "Assets writable: " . (is_writable(__DIR__ . '/assets') ? 'YES' : 'NO') . "\n";
echo "og-banner.png exists: " . (file_exists(__DIR__ . '/assets/og-banner.png') ? 'YES' : 'NO') . "\n";
