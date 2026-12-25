<?php
require __DIR__ . '/includes/db.php';

$done = false;
$error = '';
try {
    $pdo = db_connect(false);
    $pdo->exec('CREATE DATABASE IF NOT EXISTS `' . DB_NAME . '` CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci');
    $pdo->exec('USE `' . DB_NAME . '`');
    $pdo->exec("CREATE TABLE IF NOT EXISTS fighters (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(40) NOT NULL, title VARCHAR(60) NOT NULL, category VARCHAR(10) NOT NULL,
        skin CHAR(7) NOT NULL, outfit CHAR(7) NOT NULL, accent CHAR(7) NOT NULL,
        headgear VARCHAR(20) NOT NULL, weapon VARCHAR(20) NOT NULL, extra VARCHAR(20) NOT NULL,
        hair VARCHAR(10) NOT NULL, hp INT NOT NULL, power INT NOT NULL, speed INT NOT NULL,
        ultimate_name VARCHAR(60) NOT NULL, ultimate_fx VARCHAR(20) NOT NULL, ultimate_sound VARCHAR(120) NOT NULL,
        voice_pitch DECIMAL(3,2) NOT NULL, voice_rate DECIMAL(3,2) NOT NULL,
        intro_line VARCHAR(160) NOT NULL, ultimate_line VARCHAR(160) NOT NULL, win_line VARCHAR(160) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    $pdo->exec("CREATE TABLE IF NOT EXISTS rivalries (
        id INT AUTO_INCREMENT PRIMARY KEY, fighter_a INT NOT NULL, fighter_b INT NOT NULL,
        line_a VARCHAR(160) NOT NULL, line_b VARCHAR(160) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    $pdo->exec("CREATE TABLE IF NOT EXISTS matches (
        id INT AUTO_INCREMENT PRIMARY KEY, player_name VARCHAR(30) NOT NULL,
        fighter1_id INT NOT NULL, fighter2_id INT NOT NULL, winner_id INT NOT NULL,
        mode VARCHAR(3) NOT NULL, rounds_p1 INT NOT NULL, rounds_p2 INT NOT NULL,
        played_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

    if (!(int) $pdo->query('SELECT COUNT(*) FROM fighters')->fetchColumn()) {
        $insert = $pdo->prepare('INSERT INTO fighters (name,title,category,skin,outfit,accent,headgear,weapon,extra,hp,power,speed,hair,
            ultimate_name,ultimate_fx,ultimate_sound,voice_pitch,voice_rate,intro_line,ultimate_line,win_line)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
        $ids = [];
        foreach (require __DIR__ . '/includes/seed.php' as $row) {
            $row[15] = 'assets/sounds/' . $row[15] . '.wav';
            $insert->execute($row);
            $ids[$row[0]] = (int) $pdo->lastInsertId();
        }
        $rivalry = $pdo->prepare('INSERT INTO rivalries (fighter_a,fighter_b,line_a,line_b) VALUES (?,?,?,?)');
        foreach ([
            ['Captain Googly', 'Dhamaka Dai', 'Dai, film jasto sajilo chhaina! (This is not as easy as a film!)', 'Hero lai googly le rokdaina! (A googly will not stop a hero!)'],
            ['Shiva', 'Mahakali', 'Devi, aaja abhyas yuddha matra. (Today, only a practice duel.)', 'Huncha Prabhu, tara ma haar mandina. (Agreed, but I will not give in.)'],
            ['Balbhadra Kunwar', 'Bhakti Thapa', 'Dai, ek haat khelaun? (Brother, shall we spar?)', 'Aau Kanchha, sikaidinchhu. (Come, I will teach you.)'],
            ['MC Mayor Kaji', 'Bhimsen Thapa', 'Purano system, naya beat! (Old system, new beat!)', 'Sahar chalauna beat le matra pugdaina. (A city needs more than a beat.)'],
        ] as [$a, $b, $la, $lb]) {
            $rivalry->execute([$ids[$a], $ids[$b], $la, $lb]);
        }
    }
    // Upgrade from the first version: swap two fighters, keeping their ids.
    $seeds = array_column(require __DIR__ . '/includes/seed.php', null, 0);
    $columns = ['name','title','category','skin','outfit','accent','headgear','weapon','extra','hp','power','speed','hair',
        'ultimate_name','ultimate_fx','ultimate_sound','voice_pitch','voice_rate','intro_line','ultimate_line','win_line'];
    $swap = $pdo->prepare('UPDATE fighters SET ' . implode(',', array_map(fn($c) => "$c = ?", $columns)) . ' WHERE name = ?');
    foreach (['Sixer Sani' => 'Dhamaka Dai', 'Summit Maya' => 'Peak Bahadur'] as $old => $new) {
        $row = $seeds[$new];
        $row[15] = 'assets/sounds/' . $row[15] . '.wav';
        $swap->execute(array_merge($row, [$old]));
        if ($swap->rowCount()) {
            $pdo->prepare('DELETE r FROM rivalries r JOIN fighters f ON f.id IN (r.fighter_a, r.fighter_b) WHERE f.name = ?')->execute([$new]);
        }
    }
    $done = true;
} catch (PDOException $ex) {
    $error = $ex->getMessage();
}
?>
<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Setup</title><link rel="stylesheet" href="assets/css/style.css"></head>
<body><main>
<div class="panel center">
<?php if ($done): ?>
  <h1>✅ Database ready</h1>
  <p><a class="btn big" href="index.php">Open the game</a></p>
<?php else: ?>
  <h1>Could not connect to MySQL</h1>
  <p>Start <b>Apache</b> and <b>MySQL</b> in the XAMPP Control Panel. If your MySQL has a password, put it in <code>config.php</code>.</p>
  <p class="muted"><?= htmlspecialchars($error) ?></p>
<?php endif; ?>
</div>
</main></body></html>
