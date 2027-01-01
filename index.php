<?php
declare(strict_types=1);

$appFile = __DIR__ . '/dist/index.html';

if (!is_file($appFile)) {
    http_response_code(503);
    header('Content-Type: text/plain; charset=utf-8');
    echo "App build is missing. Run `npm run build` first.\n";
    exit;
}

header('Content-Type: text/html; charset=utf-8');
readfile($appFile);
