<?php
require __DIR__ . '/includes/functions.php';
require_local();
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $f = find_fighter((int) ($_POST['id'] ?? 0));
    if ($f) {
        db()->prepare('DELETE FROM fighters WHERE id = ?')->execute([$f['id']]);
        db()->prepare('DELETE FROM rivalries WHERE fighter_a = ? OR fighter_b = ?')->execute([$f['id'], $f['id']]);
        delete_unused_sound($f['ultimate_sound']);
    }
}
header('Location: manage.php?msg=deleted');
