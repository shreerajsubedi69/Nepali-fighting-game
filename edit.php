<?php
require __DIR__ . '/includes/functions.php';
require_local();
$id = (int) ($_GET['id'] ?? 0);
$f = find_fighter($id);
if (!$f) {
    header('Location: manage.php');
    exit;
}
$errors = [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $oldSound = $f['ultimate_sound'];
    [$f, $errors] = read_fighter_form($f);
    if (!$errors) {
        $sound = handle_sound_upload($errors);
        if ($sound) {
            $f['ultimate_sound'] = $sound;
        }
    }
    if (!$errors) {
        $columns = array_keys(default_fighter());
        $sql = 'UPDATE fighters SET ' . implode(',', array_map(fn($c) => "$c = ?", $columns)) . ' WHERE id = ?';
        $values = array_map(fn($c) => $f[$c], $columns);
        $values[] = $id;
        db()->prepare($sql)->execute($values);
        delete_unused_sound($oldSound);
        header('Location: manage.php?msg=saved');
        exit;
    }
}
$pageTitle = 'Edit fighter';
require __DIR__ . '/includes/header.php';
echo '<h1>Edit ' . e($f['name']) . '</h1>';
require __DIR__ . '/includes/fighter_form.php';
require __DIR__ . '/includes/footer.php';
