<?php
require __DIR__ . '/includes/functions.php';
require_local();
$f = default_fighter();
$errors = [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    [$f, $errors] = read_fighter_form($f);
    if (!$errors) {
        $sound = handle_sound_upload($errors);
        if ($sound) {
            $f['ultimate_sound'] = $sound;
        }
    }
    if (!$errors) {
        $columns = array_keys(default_fighter());
        $sql = 'INSERT INTO fighters (' . implode(',', $columns) . ') VALUES (' . implode(',', array_fill(0, count($columns), '?')) . ')';
        db()->prepare($sql)->execute(array_map(fn($c) => $f[$c], $columns));
        header('Location: manage.php?msg=added');
        exit;
    }
}
$pageTitle = 'Add fighter';
require __DIR__ . '/includes/header.php';
echo '<h1>Add a new fighter</h1>';
require __DIR__ . '/includes/fighter_form.php';
require __DIR__ . '/includes/footer.php';
