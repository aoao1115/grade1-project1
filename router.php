<?php
declare(strict_types=1);

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

if ($path === '/api/health') {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => true, 'app' => 'kinen-puzzle']);
    exit;
}

$distDirectory = realpath(__DIR__ . '/dist');
$requestedFile = $distDirectory === false
    ? false
    : realpath($distDirectory . DIRECTORY_SEPARATOR . ltrim(rawurldecode($path), '/'));

if (
    $distDirectory !== false
    && $requestedFile !== false
    && str_starts_with($requestedFile, $distDirectory . DIRECTORY_SEPARATOR)
    && is_file($requestedFile)
) {
    $contentTypes = [
        'css' => 'text/css; charset=utf-8',
        'js' => 'text/javascript; charset=utf-8',
        'json' => 'application/json; charset=utf-8',
        'svg' => 'image/svg+xml',
        'png' => 'image/png',
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'webp' => 'image/webp',
        'woff' => 'font/woff',
        'woff2' => 'font/woff2',
    ];
    $extension = strtolower(pathinfo($requestedFile, PATHINFO_EXTENSION));
    header('Content-Type: ' . ($contentTypes[$extension] ?? 'application/octet-stream'));
    header('Content-Length: ' . filesize($requestedFile));
    readfile($requestedFile);
    exit;
}

require __DIR__ . '/index.php';
