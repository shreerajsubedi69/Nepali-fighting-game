<?php
require_once __DIR__ . '/../config.php';

function db_connect(bool $withDatabase = true): PDO
{
    $dsn = 'mysql:host=' . DB_HOST . ';charset=utf8mb4' . ($withDatabase ? ';dbname=' . DB_NAME : '');
    return new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
}

/** Returns a ready connection, or sends the visitor to setup.php. */
function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        try {
            $pdo = db_connect();
            $pdo->query('SELECT 1 FROM fighters LIMIT 1');
        } catch (PDOException $e) {
            header('Location: setup.php');
            exit;
        }
    }
    return $pdo;
}
