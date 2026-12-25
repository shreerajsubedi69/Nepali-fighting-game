HIMALAYAN CLASH - 3D fighting game (PHP + MySQL + Three.js)
============================================================

HOW TO RUN WITH XAMPP
1. Unzip. Copy the folder "nepal_fighters" into  C:\xampp\htdocs\
2. Open XAMPP Control Panel and start Apache and MySQL.
3. In Chrome or Edge open:  http://localhost/nepal_fighters/setup.php
   This creates the database and all fighters. Then click "Open the game".

OR import by hand in phpMyAdmin:
   http://localhost/phpmyadmin  ->  Import  ->  choose database.sql  ->  Go
   Then open http://localhost/nepal_fighters/

Do not double-click the .php files; they only work through localhost.
If MySQL has a password, edit config.php.
The game works without internet (Three.js is included).

CONTROLS            Player 1     Player 2
Move                A / D        Left / Right
Jump                W            Up
Block (hold)        S            Down
Punch               J            0
Kick                K            1
Heavy               H            2
Energy shot (25%)   T            3
ULTIMATE (100%)     Space        Enter
(Player 2 can use the number pad or the top-row numbers.)
Pause: Esc          Best of 3 rounds, 60 seconds each.

FILES
index.php        Main menu
select.php       Choose fighters, arena, difficulty
fight.php        The 3D fight
add.php          Add a new fighter (with 3D preview and your own sound)
edit.php         Edit a fighter
delete.php       Delete a fighter
manage.php       Fighter list
leaderboard.php  Match history
save_result.php  Saves match results
setup.php        Creates the database
config.php       Database settings
database.sql     The same database, for phpMyAdmin import
includes/        Shared PHP (seed.php holds the default fighters and dialogue)
assets/js/       game.js, fighter-model.js, stage.js, audio.js ...
assets/sounds/   One ultimate sound per fighter
uploads/sounds/  Sounds you upload

ULTIMATE SOUNDS AND VOICES
Each fighter has its own sound effect (WAV). The dialogue is also read aloud by
your browser's built-in voice. If Windows has a Hindi or Nepali voice it is used;
otherwise an English voice reads it, so the pronunciation will sound foreign.
For a real voice: record it (MP3, under 2 MB) and upload it on the Edit page.

NOTES
- Add/Edit/Delete only work on the computer running XAMPP (localhost).
- This is for local play. Add a login before putting it on a public server.
- Three.js is MIT licensed (see assets/js/three.LICENSE.txt).
