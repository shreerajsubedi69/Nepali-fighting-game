<?php
require __DIR__ . '/includes/functions.php';
$fighters = all_fighters();
$messages = ['added' => 'Fighter added.', 'saved' => 'Changes saved.', 'deleted' => 'Fighter deleted.'];
$msg = $messages[$_GET['msg'] ?? ''] ?? '';
$pageTitle = 'Fighters';
require __DIR__ . '/includes/header.php';
?>
<h1>Fighters</h1>
<?php if ($msg): ?><p class="panel ok"><?= e($msg) ?></p><?php endif; ?>
<p><a class="btn" href="add.php">+ Add fighter</a></p>
<section class="panel">
<table>
  <tr><th>Name</th><th>Group</th><th>HP / Power / Speed</th><th>Ultimate</th><th>Sound</th><th>Actions</th></tr>
  <?php foreach ($fighters as $f): ?>
  <tr>
    <td><b><?= e($f['name']) ?></b><br><small><?= e($f['title']) ?></small></td>
    <td><?= e(CATEGORIES[$f['category']] ?? $f['category']) ?></td>
    <td><?= (int) $f['hp'] ?> / <?= (int) $f['power'] ?> / <?= (int) $f['speed'] ?></td>
    <td><?= e($f['ultimate_name']) ?></td>
    <td><button type="button" class="btn small alt" onclick="new Audio(this.dataset.src).play()" data-src="<?= e($f['ultimate_sound']) ?>">▶</button></td>
    <td class="nowrap">
      <a class="btn small" href="edit.php?id=<?= (int) $f['id'] ?>">Edit</a>
      <form method="post" action="delete.php" class="inline" onsubmit="return confirm('Delete this fighter?')">
        <?= csrf_field() ?><input type="hidden" name="id" value="<?= (int) $f['id'] ?>">
        <button class="btn small danger">Delete</button>
      </form>
    </td>
  </tr>
  <?php endforeach; ?>
</table>
</section>
<?php require __DIR__ . '/includes/footer.php'; ?>
