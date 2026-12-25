<?php
require __DIR__ . '/includes/functions.php';
$top = db()->query('SELECT f.name, COUNT(*) AS wins FROM matches m JOIN fighters f ON f.id = m.winner_id GROUP BY f.id, f.name ORDER BY wins DESC, f.name LIMIT 10')->fetchAll();
$recent = db()->query('SELECT m.*, a.name AS n1, b.name AS n2, w.name AS wn FROM matches m
    LEFT JOIN fighters a ON a.id = m.fighter1_id LEFT JOIN fighters b ON b.id = m.fighter2_id
    LEFT JOIN fighters w ON w.id = m.winner_id ORDER BY m.id DESC LIMIT 20')->fetchAll();
$pageTitle = 'Leaderboard';
require __DIR__ . '/includes/header.php';
?>
<h1>Leaderboard</h1>
<section class="panel">
  <h2>Top fighters</h2>
  <?php if (!$top): ?><p>No matches yet. Go and play one!</p><?php else: ?>
  <table><tr><th>#</th><th>Fighter</th><th>Wins</th></tr>
    <?php foreach ($top as $i => $row): ?>
      <tr><td><?= $i + 1 ?></td><td><?= e($row['name']) ?></td><td><?= (int) $row['wins'] ?></td></tr>
    <?php endforeach; ?>
  </table><?php endif; ?>
</section>
<section class="panel">
  <h2>Recent matches</h2>
  <table><tr><th>Player</th><th>Match</th><th>Winner</th><th>Score</th><th>When</th></tr>
    <?php foreach ($recent as $m): ?>
      <tr><td><?= e($m['player_name']) ?></td><td><?= e(($m['n1'] ?? '(deleted)') . ' vs ' . ($m['n2'] ?? '(deleted)')) ?></td>
          <td><?= e($m['wn'] ?? '(deleted)') ?></td><td><?= (int) $m['rounds_p1'] ?> - <?= (int) $m['rounds_p2'] ?></td><td><?= e($m['played_at']) ?></td></tr>
    <?php endforeach; ?>
  </table>
</section>
<?php require __DIR__ . '/includes/footer.php'; ?>
