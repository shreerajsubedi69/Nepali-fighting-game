<?php
require __DIR__ . '/includes/functions.php';
header('Content-Type: application/json');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('{"ok":false}');
}
csrf_check();
$f1 = (int) ($_POST['fighter1'] ?? 0);
$f2 = (int) ($_POST['fighter2'] ?? 0);
$winner = (int) ($_POST['winner'] ?? 0);
if (!find_fighter($f1) || !find_fighter($f2) || !in_array($winner, [$f1, $f2], true)) {
    http_response_code(400);
    exit('{"ok":false}');
}
$stmt = db()->prepare('INSERT INTO matches (player_name, fighter1_id, fighter2_id, winner_id, mode, rounds_p1, rounds_p2) VALUES (?,?,?,?,?,?,?)');
$stmt->execute([
    mb_substr(trim((string) ($_POST['player'] ?? 'Player')), 0, 30) ?: 'Player',
    $f1, $f2, $winner,
    ($_POST['mode'] ?? '') === '2p' ? '2p' : 'cpu',
    max(0, min(2, (int) ($_POST['rounds1'] ?? 0))),
    max(0, min(2, (int) ($_POST['rounds2'] ?? 0))),
]);
echo '{"ok":true}';
