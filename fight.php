<?php
require __DIR__ . '/includes/functions.php';
$p1 = find_fighter((int) ($_GET['p1'] ?? 0));
$p2 = find_fighter((int) ($_GET['p2'] ?? 0));
if (!$p1 || !$p2) {
    header('Location: select.php');
    exit;
}
$stmt = db()->prepare('SELECT * FROM rivalries WHERE (fighter_a = ? AND fighter_b = ?) OR (fighter_a = ? AND fighter_b = ?) LIMIT 1');
$stmt->execute([$p1['id'], $p2['id'], $p2['id'], $p1['id']]);
$rivalry = $stmt->fetch();
$intro = [$p1['intro_line'], $p2['intro_line']];
if ($rivalry) {
    $intro = (int) $rivalry['fighter_a'] === (int) $p1['id']
        ? [$rivalry['line_a'], $rivalry['line_b']]
        : [$rivalry['line_b'], $rivalry['line_a']];
}
$stage = in_array($_GET['stage'] ?? '', ['durbar', 'himal', 'stadium'], true) ? $_GET['stage'] : 'durbar';
$config = [
    'p1' => $p1, 'p2' => $p2, 'intro' => $intro, 'stage' => $stage,
    'mode' => ($_GET['mode'] ?? '') === '2p' ? '2p' : 'cpu',
    'level' => max(1, min(3, (int) ($_GET['level'] ?? 2))),
    'player' => mb_substr(trim(is_string($_GET['player'] ?? null) ? $_GET['player'] : ''), 0, 30) ?: 'Player',
    'csrf' => csrf_token(),
];
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
<title><?= e($p1['name'] . ' vs ' . $p2['name']) ?></title>
<link rel="stylesheet" href="assets/css/style.css">
</head>
<body class="arena">
<div id="scene"></div>
<div id="hud">
  <div class="side left">
    <div class="name" id="name1"></div>
    <div class="bar hp"><i id="hp1"></i></div>
    <div class="bar meter"><i id="meter1"></i></div>
    <div class="wins" id="wins1"></div>
  </div>
  <div id="timer">60</div>
  <div class="side right">
    <div class="name" id="name2"></div>
    <div class="bar hp"><i id="hp2"></i></div>
    <div class="bar meter"><i id="meter2"></i></div>
    <div class="wins" id="wins2"></div>
  </div>
</div>
<div id="combo"></div>
<div id="announce"></div>
<div id="ultBanner"><small></small><b></b></div>
<div id="dialogue"><b></b><p></p></div>
<div id="overlay">
  <div class="box">
    <h1 id="ovTitle"><?= e($p1['name']) ?> <span>VS</span> <?= e($p2['name']) ?></h1>
    <p id="ovText">Fill the yellow bar, then press Space (Player 1) or Enter (Player 2) for your ultimate.</p>
    <button class="btn big" id="ovStart">START FIGHT</button>
    <a class="btn alt" href="select.php?mode=<?= e($config['mode']) ?>">Change fighters</a>
  </div>
</div>
<div id="touch">
  <div><button data-k="left">◀</button><button data-k="right">▶</button><button data-k="jump">▲</button><button data-k="block">🛡</button></div>
  <div><button data-k="punch">👊</button><button data-k="kick">🦵</button><button data-k="heavy">💥</button><button data-k="special">✦</button><button data-k="ult">★</button></div>
</div>
<a id="quit" href="select.php?mode=<?= e($config['mode']) ?>">✕ Quit</a>
<script>window.CONFIG = <?= json_for_js($config) ?>;</script>
<script src="assets/js/three.min.js"></script>
<script src="assets/js/fighter-model.js"></script>
<script src="assets/js/audio.js"></script>
<script src="assets/js/stage.js"></script>
<script src="assets/js/game.js"></script>
</body>
</html>
