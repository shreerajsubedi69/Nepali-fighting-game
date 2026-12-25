<?php
require __DIR__ . '/includes/functions.php';
$fighters = all_fighters();
$mode = ($_GET['mode'] ?? '') === '2p' ? '2p' : 'cpu';
$pageTitle = 'Choose your fighter';
require __DIR__ . '/includes/header.php';
?>
<h1 class="selecttitle">SELECT YOUR FIGHTER</h1>
<?php if (!$fighters): ?>
  <p class="panel">There are no fighters yet. <a href="add.php">Add one</a>.</p>
<?php else: ?>
<div class="stand">
  <?php foreach ([1 => 'PLAYER 1', 2 => 'PLAYER 2 / CPU'] as $n => $label): ?>
    <div class="side<?= $n ?>">
      <div class="model" id="model<?= $n ?>"></div>
      <div class="info"><small><?= $label ?></small><b id="p<?= $n ?>name">-</b><span id="p<?= $n ?>title"></span><em id="p<?= $n ?>ult"></em></div>
    </div>
    <?php if ($n === 1): ?><div class="vs">VS</div><?php endif; ?>
  <?php endforeach; ?>
</div>
<form action="fight.php" method="get" id="selectForm" class="panel chooser">
  <input type="hidden" name="p1" id="p1">
  <input type="hidden" name="p2" id="p2">
  <div class="turns"><button type="button" data-turn="0">1P · PLAY AS</button><button type="button" data-turn="1">FIGHT AGAINST</button></div>
  <?php foreach (CATEGORIES as $key => $label):
      $group = array_filter($fighters, fn($f) => $f['category'] === $key);
      if (!$group) continue; ?>
    <h3><?= e($label) ?></h3>
    <div class="grid">
      <?php foreach ($group as $f): ?>
        <button type="button" class="card" data-id="<?= (int) $f['id'] ?>">
          <img alt="" data-thumb="<?= (int) $f['id'] ?>"><span><?= e($f['name']) ?></span>
        </button>
      <?php endforeach; ?>
    </div>
  <?php endforeach; ?>
  <div class="options">
    <label>Mode
      <select name="mode" id="mode">
        <option value="cpu" <?= $mode === 'cpu' ? 'selected' : '' ?>>1 Player vs Computer</option>
        <option value="2p" <?= $mode === '2p' ? 'selected' : '' ?>>2 Players</option>
      </select></label>
    <label>Difficulty
      <select name="level"><option value="1">Easy</option><option value="2" selected>Normal</option><option value="3">Hard</option></select></label>
    <label>Arena
      <select name="stage"><option value="durbar">Durbar Square</option><option value="himal">Himalaya</option><option value="stadium">Cricket Stadium</option></select></label>
    <label>Your name <input type="text" name="player" maxlength="30" placeholder="Player"></label>
  </div>
  <button class="btn big fightbtn" id="start" disabled>FIGHT!</button>
</form>
<script>window.FIGHTERS = <?= json_for_js($fighters) ?>;</script>
<script src="assets/js/three.min.js"></script>
<script src="assets/js/fighter-model.js"></script>
<script src="assets/js/select.js"></script>
<?php endif; ?>
<?php require __DIR__ . '/includes/footer.php'; ?>
