<?php
if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}
require_once __DIR__ . '/db.php';

const CATEGORIES = ['god' => 'Gods', 'hero' => 'Historic Heroes', 'star' => 'Modern Stars', 'custom' => 'My Fighters'];
const HEADGEAR   = ['none', 'topi', 'crown', 'jata', 'peacock', 'turban', 'helmet', 'cap', 'wildhair', 'headlamp'];
const WEAPONS    = ['none', 'khukuri', 'sword', 'trident', 'mace', 'flute', 'bat', 'ball', 'mic', 'iceaxe'];
const EXTRAS     = ['none', 'tail', 'thirdeye', 'shield', 'cape', 'shades', 'backpack', 'garland'];
const HAIR       = ['short', 'long', 'mustache', 'beard'];
const EFFECTS    = ['lightning', 'fire', 'wind', 'shockwave', 'beam', 'spin'];
const MAX_SOUND_BYTES = 2 * 1024 * 1024;

function e($value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function csrf_field(): string
{
    return '<input type="hidden" name="csrf" value="' . e(csrf_token()) . '">';
}

function csrf_check(): void
{
    $sent = $_POST['csrf'] ?? '';
    if (!is_string($sent) || !hash_equals(csrf_token(), $sent)) {
        http_response_code(403);
        exit('Security check failed. Go back, reload the page and try again.');
    }
}

/** Adding, editing and deleting is only allowed from the computer running XAMPP. */
function require_local(): void
{
    if (!in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) {
        http_response_code(403);
        exit('Fighters can only be changed from the computer that runs XAMPP.');
    }
}

function all_fighters(): array
{
    return db()->query("SELECT * FROM fighters ORDER BY FIELD(category,'god','hero','star','custom'), id")->fetchAll();
}

function find_fighter(int $id): ?array
{
    $stmt = db()->prepare('SELECT * FROM fighters WHERE id = ?');
    $stmt->execute([$id]);
    return $stmt->fetch() ?: null;
}

function json_for_js($data): string
{
    return json_encode($data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE);
}

function default_fighter(): array
{
    return [
        'name' => '', 'title' => '', 'category' => 'custom',
        'skin' => '#c68a5c', 'outfit' => '#b3122e', 'accent' => '#1d4ed8',
        'headgear' => 'topi', 'weapon' => 'khukuri', 'extra' => 'none', 'hair' => 'short',
        'hp' => 100, 'power' => 100, 'speed' => 100,
        'ultimate_name' => '', 'ultimate_fx' => 'fire', 'ultimate_sound' => 'assets/sounds/default.wav',
        'voice_pitch' => '1.00', 'voice_rate' => '1.00',
        'intro_line' => '', 'ultimate_line' => '', 'win_line' => '',
    ];
}

/** Validates the add/edit form. Returns [cleanData, errors]. */
function read_fighter_form(array $current): array
{
    $data = $current;
    $errors = [];
    $limits = ['name' => 40, 'title' => 60, 'ultimate_name' => 60, 'intro_line' => 160, 'ultimate_line' => 160, 'win_line' => 160];
    foreach ($limits as $key => $max) {
        $value = trim(is_string($_POST[$key] ?? null) ? $_POST[$key] : '');
        if ($value === '') {
            $errors[] = ucfirst(str_replace('_', ' ', $key)) . ' is required.';
        }
        $data[$key] = mb_substr($value, 0, $max);
    }
    $choices = ['category' => array_keys(CATEGORIES), 'headgear' => HEADGEAR, 'weapon' => WEAPONS, 'extra' => EXTRAS, 'ultimate_fx' => EFFECTS, 'hair' => HAIR];
    foreach ($choices as $key => $allowed) {
        $value = $_POST[$key] ?? '';
        if (in_array($value, $allowed, true)) {
            $data[$key] = $value;
        } else {
            $errors[] = 'Invalid choice for ' . $key . '.';
        }
    }
    foreach (['skin', 'outfit', 'accent'] as $key) {
        $value = $_POST[$key] ?? '';
        if (is_string($value) && preg_match('/^#[0-9a-fA-F]{6}$/', $value)) {
            $data[$key] = $value;
        } else {
            $errors[] = 'Invalid colour for ' . $key . '.';
        }
    }
    foreach (['hp', 'power', 'speed'] as $key) {
        $data[$key] = max(70, min(130, (int) ($_POST[$key] ?? 100)));
    }
    foreach (['voice_pitch', 'voice_rate'] as $key) {
        $data[$key] = number_format(max(0.5, min(1.8, (float) ($_POST[$key] ?? 1))), 2, '.', '');
    }
    return [$data, $errors];
}

/** Saves an uploaded ultimate sound. Returns the new path, or null if nothing was uploaded. */
function handle_sound_upload(array &$errors): ?string
{
    $file = $_FILES['sound'] ?? null;
    if (!$file || $file['error'] === UPLOAD_ERR_NO_FILE) {
        return null;
    }
    if ($file['error'] !== UPLOAD_ERR_OK || $file['size'] > MAX_SOUND_BYTES) {
        $errors[] = 'Sound upload failed. Use a file under 2 MB.';
        return null;
    }
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $mime = class_exists('finfo') ? (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']) : '';
    $okMime = $mime === '' || preg_match('#^(audio/|video/ogg|application/ogg)#', $mime)
        || ($ext === 'mp3' && $mime === 'application/octet-stream');
    if (!in_array($ext, ['mp3', 'wav', 'ogg'], true) || !$okMime) {
        $errors[] = 'Only real MP3, WAV or OGG audio files are allowed.';
        return null;
    }
    $name = bin2hex(random_bytes(12)) . '.' . $ext;
    if (!move_uploaded_file($file['tmp_name'], __DIR__ . '/../uploads/sounds/' . $name)) {
        $errors[] = 'Could not save the sound. Check that uploads/sounds is writable.';
        return null;
    }
    return 'uploads/sounds/' . $name;
}

/** Removes an uploaded sound once no fighter uses it. Built-in sounds are never removed. */
function delete_unused_sound(string $path): void
{
    if (!preg_match('#^uploads/sounds/[a-f0-9]{24}\.(mp3|wav|ogg)$#', $path)) {
        return;
    }
    $stmt = db()->prepare('SELECT COUNT(*) FROM fighters WHERE ultimate_sound = ?');
    $stmt->execute([$path]);
    if (!$stmt->fetchColumn() && is_file(__DIR__ . '/../' . $path)) {
        unlink(__DIR__ . '/../' . $path);
    }
}
