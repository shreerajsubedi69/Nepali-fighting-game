<?php $pageTitle = $pageTitle ?? GAME_TITLE; ?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e($pageTitle) ?> | <?= e(GAME_TITLE) ?></title>
<link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
<header class="topbar">
  <a class="logo" href="index.php">🏔️ <?= e(GAME_TITLE) ?></a>
  <nav>
    <a href="select.php">Play</a>
    <a href="manage.php">Fighters</a>
    <a href="add.php">Add Fighter</a>
    <a href="leaderboard.php">Leaderboard</a>
  </nav>
</header>
<main>
