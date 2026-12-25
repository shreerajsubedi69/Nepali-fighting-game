<?php /* Shared by add.php and edit.php. Needs $f (fighter data) and $errors. */ ?>
<?php if ($errors): ?>
  <div class="panel error"><?php foreach ($errors as $err): ?><p><?= e($err) ?></p><?php endforeach; ?></div>
<?php endif; ?>
<div class="formwrap">
<form method="post" enctype="multipart/form-data" class="panel" id="fighterForm">
  <?= csrf_field() ?>
  <label>Name <input name="name" maxlength="40" required value="<?= e($f['name']) ?>"></label>
  <label>Title <input name="title" maxlength="60" required value="<?= e($f['title']) ?>"></label>
  <label>Group <select name="category">
    <?php foreach (CATEGORIES as $k => $v): ?><option value="<?= e($k) ?>" <?= $f['category'] === $k ? 'selected' : '' ?>><?= e($v) ?></option><?php endforeach; ?>
  </select></label>
  <div class="row">
    <label>Skin <input type="color" name="skin" value="<?= e($f['skin']) ?>"></label>
    <label>Outfit <input type="color" name="outfit" value="<?= e($f['outfit']) ?>"></label>
    <label>Accent <input type="color" name="accent" value="<?= e($f['accent']) ?>"></label>
  </div>
  <div class="row">
    <?php foreach (['headgear' => HEADGEAR, 'weapon' => WEAPONS, 'extra' => EXTRAS, 'hair' => HAIR] as $field => $opts): ?>
      <label><?= ucfirst($field) ?> <select name="<?= $field ?>">
        <?php foreach ($opts as $o): ?><option <?= $f[$field] === $o ? 'selected' : '' ?>><?= e($o) ?></option><?php endforeach; ?>
      </select></label>
    <?php endforeach; ?>
  </div>
  <div class="row">
    <?php foreach (['hp' => 'Health', 'power' => 'Power', 'speed' => 'Speed'] as $field => $label): ?>
      <label><?= $label ?> (70-130) <input type="number" name="<?= $field ?>" min="70" max="130" value="<?= (int) $f[$field] ?>"></label>
    <?php endforeach; ?>
  </div>
  <label>Ultimate move name <input name="ultimate_name" maxlength="60" required value="<?= e($f['ultimate_name']) ?>"></label>
  <label>Ultimate effect <select name="ultimate_fx">
    <?php foreach (EFFECTS as $o): ?><option <?= $f['ultimate_fx'] === $o ? 'selected' : '' ?>><?= e($o) ?></option><?php endforeach; ?>
  </select></label>
  <label>Ultimate sound (MP3, WAV or OGG, max 2 MB. Leave empty to keep the current one)
    <input type="file" name="sound" accept=".mp3,.wav,.ogg"></label>
  <audio controls preload="none" src="<?= e($f['ultimate_sound']) ?>"></audio>
  <div class="row">
    <label>Voice pitch (0.5-1.8) <input type="number" step="0.05" min="0.5" max="1.8" name="voice_pitch" value="<?= e($f['voice_pitch']) ?>"></label>
    <label>Voice speed (0.5-1.8) <input type="number" step="0.05" min="0.5" max="1.8" name="voice_rate" value="<?= e($f['voice_rate']) ?>"></label>
  </div>
  <label>Intro dialogue <input name="intro_line" maxlength="160" required value="<?= e($f['intro_line']) ?>"></label>
  <label>Ultimate dialogue <input name="ultimate_line" maxlength="160" required value="<?= e($f['ultimate_line']) ?>"></label>
  <label>Winning dialogue <input name="win_line" maxlength="160" required value="<?= e($f['win_line']) ?>"></label>
  <button class="btn big">Save fighter</button>
</form>
<div class="panel preview"><h3>3D preview</h3><div id="preview"></div></div>
</div>
<script src="assets/js/three.min.js"></script>
<script src="assets/js/fighter-model.js"></script>
<script src="assets/js/preview.js"></script>
