<?php
require __DIR__ . '/includes/functions.php';
$count = (int) db()->query('SELECT COUNT(*) FROM fighters')->fetchColumn();
$pageTitle = 'Home';
require __DIR__ . '/includes/header.php';
?>
<section class="hero">
  <h1>HIMALAYAN CLASH</h1>
  <p>हिमाली भिडन्त · A 3D fighting game from Nepal</p>
  <div class="actions">
    <a class="btn big" href="select.php?mode=cpu">1 Player vs Computer</a>
    <a class="btn big alt" href="select.php?mode=2p">2 Players</a>
  </div>
  <p class="muted"><?= $count ?> fighters ready</p>
</section>
<section class="panel">
  <h2>Controls</h2>
  <table>
    <tr><th>Action</th><th>Player 1</th><th>Player 2</th></tr>
    <tr><td>Move</td><td>A / D</td><td>← / →</td></tr>
    <tr><td>Jump</td><td>W</td><td>↑</td></tr>
    <tr><td>Block (hold)</td><td>S</td><td>↓</td></tr>
    <tr><td>Punch</td><td>J</td><td>0</td></tr>
    <tr><td>Kick</td><td>K</td><td>1</td></tr>
    <tr><td>Heavy attack</td><td>H</td><td>2</td></tr>
    <tr><td>Energy shot (25% power)</td><td>T</td><td>3</td></tr>
    <tr><td><b>Ultimate (100% power)</b></td><td><b>Space</b></td><td><b>Enter</b></td></tr>
  </table>
  <p class="muted">Press Esc to pause. On phones and tablets, Player 1 gets on-screen buttons.</p>
</section>
<?php require __DIR__ . '/includes/footer.php'; ?>
