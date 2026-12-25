(function () {
  'use strict';
  const T = THREE, C = window.CONFIG;
  const $ = (id) => document.getElementById(id);
  const LIMIT = 6.5, STEP = 1 / 60;

  // ---------- scene ----------
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  $('scene').appendChild(renderer.domElement);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(42, 1, 0.1, 200);
  camera.position.set(0, 2.4, 8);
  function resize() {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();
  buildStage(scene, C.stage);

  // ---------- moves (times in seconds) ----------
  const MOVES = {
    punch: { start: 0.09, active: 0.08, end: 0.14, dmg: 5,  range: 1.45, push: 1.6, stun: 0.3,  pose: 'punch', pre: 'idle' },
    kick:  { start: 0.17, active: 0.1,  end: 0.22, dmg: 8,  range: 1.75, push: 3.0, stun: 0.38, pose: 'kick',  pre: 'idle' },
    heavy: { start: 0.33, active: 0.11, end: 0.32, dmg: 14, range: 1.85, push: 5.5, stun: 0.55, pose: 'heavy', pre: 'windup' },
  };

  // ---------- fighters ----------
  function createFighter(data, index) {
    const model = buildFighter(data);
    scene.add(model.root);
    return { data, index, model, x: 0, y: 0, vx: 0, vy: 0, dir: index ? -1 : 1, hp: 0, maxHp: Number(data.hp),
             meter: 0, state: 'idle', t: 0, move: null, landed: false, wins: 0, combo: 0, comboTime: 0, walk: 0 };
  }
  const fighters = [createFighter(C.p1, 0), createFighter(C.p2, 1)];
  $('name1').textContent = C.p1.name;
  $('name2').textContent = C.p2.name + (C.mode === 'cpu' ? ' (CPU)' : '');

  const projectiles = [], particles = [];
  const game = { phase: 'menu', round: 1, time: 60, paused: false, script: [], scriptT: 0, ult: null, shake: 0 };

  function resetRound() {
    fighters.forEach((f, i) => {
      Object.assign(f, { x: i ? 2.2 : -2.2, y: 0, vx: 0, vy: 0, dir: i ? -1 : 1, hp: f.maxHp, state: 'idle', t: 0, move: null, combo: 0, comboTime: 0 });
      applyPose(f.model, POSES.idle, 1);
    });
    projectiles.splice(0).forEach((p) => scene.remove(p.mesh));
    game.time = 60;
    game.ult = null;
  }

  // ---------- input ----------
  const KEYS = [
    { left: ['KeyA'], right: ['KeyD'], jump: ['KeyW'], block: ['KeyS'], punch: ['KeyJ'], kick: ['KeyK'], heavy: ['KeyH'], special: ['KeyT'], ult: ['Space'] },
    { left: ['ArrowLeft'], right: ['ArrowRight'], jump: ['ArrowUp'], block: ['ArrowDown'], punch: ['Numpad0', 'Digit0'], kick: ['Numpad1', 'Digit1'],
      heavy: ['Numpad2', 'Digit2'], special: ['Numpad3', 'Digit3'], ult: ['Enter', 'NumpadEnter'] },
  ];
  const held = [{}, {}], pressed = [{}, {}];
  function setKey(player, action, down) {
    if (down && !held[player][action]) pressed[player][action] = true;
    held[player][action] = down;
  }
  function onKey(e, down) {
    if (e.code === 'Escape' && down) { togglePause(); return; }
    KEYS.forEach((map, p) => {
      if (p === 1 && C.mode === 'cpu') return;
      Object.keys(map).forEach((a) => {
        if (map[a].includes(e.code)) {
          if (game.phase !== 'menu') e.preventDefault();   // keeps Space and Enter working on menu buttons
          setKey(p, a, down);
        }
      });
    });
  }
  addEventListener('keydown', (e) => onKey(e, true));
  addEventListener('keyup', (e) => onKey(e, false));
  addEventListener('blur', () => held.forEach((h) => Object.keys(h).forEach((k) => (h[k] = false))));
  document.querySelectorAll('#touch button').forEach((b) => {
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); setKey(0, b.dataset.k, true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => b.addEventListener(n, () => setKey(0, b.dataset.k, false)));
  });

  // ---------- computer opponent ----------
  const AI = { think: 0, hold: {} };
  function runAI(dt) {
    const me = fighters[1], foe = fighters[0], level = C.level;
    AI.think -= dt;
    if (AI.think <= 0) {
      AI.think = [0.42, 0.25, 0.13][level - 1];
      AI.hold = {};
      const dist = Math.abs(foe.x - me.x), r = Math.random();
      const toward = foe.x < me.x ? 'left' : 'right', away = toward === 'left' ? 'right' : 'left';
      const incoming = (foe.state === 'attack' && dist < 2.2) || projectiles.some((p) => p.owner === foe && Math.abs(p.mesh.position.x - me.x) < 2.5);
      if (incoming && r < [0.15, 0.4, 0.65][level - 1]) AI.hold.block = true;
      else if (me.meter >= 100 && foe.state !== 'down' && r < [0.2, 0.45, 0.8][level - 1]) pressed[1].ult = true;
      else if (dist > 3.2) {
        if (me.meter >= 25 && r < 0.08 * level) pressed[1].special = true;
        else AI.hold[toward] = true;
      } else if (dist > 1.6) {
        if (r < 0.72) AI.hold[toward] = true;
        else if (r < 0.8) pressed[1].jump = true;
        else if (r < 0.9) AI.hold[away] = true;
      } else if (r < [0.4, 0.55, 0.72][level - 1]) {
        const pick = Math.random();
        pressed[1][pick < 0.5 ? 'punch' : pick < 0.82 ? 'kick' : 'heavy'] = true;
      } else if (r < 0.85) AI.hold[away] = true;
    }
    ['left', 'right', 'block'].forEach((k) => (held[1][k] = !!AI.hold[k]));
  }

  // ---------- effects ----------
  const sparkGeo = new T.BoxGeometry(0.09, 0.09, 0.09);
  function burst(x, y, color, count, speed, z) {
    for (let i = 0; i < count; i++) {
      const m = new T.Mesh(sparkGeo, new T.MeshBasicMaterial({ color, transparent: true }));
      m.position.set(x, y, z || 0.2);
      scene.add(m);
      particles.push({ m, life: 0.3 + Math.random() * 0.4, v: new T.Vector3((Math.random() - 0.5) * speed, Math.random() * speed * 0.7, (Math.random() - 0.5) * speed * 0.5), g: 9 });
    }
  }
  function effectMesh(geo, color, x, y, z, life, update) {
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false }));
    m.position.set(x, y, z);
    scene.add(m);
    particles.push({ m, life, max: life, update });
    return m;
  }
  function ultimateEffect(fx, a, b) {
    const color = a.data.accent, x = b.x, mid = (a.x + b.x) / 2, len = Math.abs(b.x - a.x);
    if (fx === 'lightning') {
      for (let i = 0; i < 7; i++) {
        const bx = x + (Math.random() - 0.5) * 1.8;
        for (let s = 0; s < 8; s++) effectMesh(new T.BoxGeometry(0.09, 0.95, 0.09), s % 2 ? '#ffffff' : '#7dd3fc', bx + (Math.random() - 0.5) * 0.4, s * 0.8 + 0.4, (i - 3) * 0.2, 0.35 + i * 0.08).rotation.z = (Math.random() - 0.5);
      }
    } else if (fx === 'fire') {
      for (let i = 0; i < 46; i++) effectMesh(new T.ConeGeometry(0.2, 0.7, 6), ['#ff2d00', '#ff8a00', '#ffd000'][i % 3], x + (Math.random() - 0.5) * 2.4, Math.random() * 0.6, Math.random() - 0.5, 0.7 + Math.random() * 0.6,
        (p, dt) => { p.m.position.y += dt * 3; p.m.scale.multiplyScalar(0.98); });
    } else if (fx === 'wind') {
      for (let i = 0; i < 40; i++) effectMesh(new T.BoxGeometry(0.9, 0.05, 0.05), i % 3 ? '#e0f2fe' : color, a.x - a.dir * Math.random() * 3, 0.2 + Math.random() * 2.4, Math.random() - 0.5, 0.9,
        (p, dt) => { p.m.position.x += a.dir * dt * (9 + (i % 5) * 2); });
    } else if (fx === 'shockwave') {
      for (let i = 0; i < 5; i++) effectMesh(new T.TorusGeometry(0.4, 0.09, 8, 36), i % 2 ? '#fbbf24' : color, x, 0.15 + i * 0.12, 0, 0.5 + i * 0.12,
        (p, dt) => { p.m.scale.addScalar(dt * 9); }).rotation.x = Math.PI / 2;
      burst(x, 0.2, '#a8825a', 40, 7);
    } else if (fx === 'beam') {
      [[0.55, color], [0.3, '#ffffff']].forEach(([r, c]) => effectMesh(new T.CylinderGeometry(r, r, len, 20), c, mid, 1.45, 0, 0.8,
        (p) => { p.m.scale.x = p.m.scale.z = 0.8 + Math.random() * 0.4; }).rotation.z = Math.PI / 2);
    } else {
      for (let i = 0; i < 6; i++) effectMesh(new T.TorusGeometry(0.55 + (i % 2) * 0.25, 0.06, 8, 30), i % 2 ? '#fde047' : color, x, 0.3 + i * 0.36, 0, 1,
        (p, dt) => { p.m.rotation.z += dt * 14; }).rotation.x = Math.PI / 2 + (i - 3) * 0.1;
    }
    burst(x, 1.3, '#ffffff', 30, 9);
    game.shake = 0.6;
  }

  // ---------- combat ----------
  const busy = (f) => f.state === 'attack' || f.state === 'hit' || f.state === 'down' || f.state === 'ko' || f.state === 'cast';

  function damage(attacker, target, amount, push, stun, heavy) {
    if (target.state === 'ko' || target.state === 'down') return false;
    const facing = (attacker.x - target.x) * target.dir > 0;
    const blocked = target.state === 'block' && facing;
    let dmg = amount * Number(attacker.data.power) / 100;
    if (blocked) dmg *= 0.15;
    target.hp = Math.max(0, target.hp - dmg);
    attacker.meter = Math.min(100, attacker.meter + dmg * (blocked ? 1.5 : 2.2));
    target.meter = Math.min(100, target.meter + dmg * 1.3);
    target.vx = attacker.dir * push * (blocked ? 0.5 : 1);
    if (blocked) { SFX.block(); burst(target.x + target.dir * 0.4, 1.5, '#93c5fd', 8, 3); return true; }
    SFX.hit(heavy);
    burst(target.x, 1.45 + target.y, heavy ? '#ff5722' : '#fde047', heavy ? 24 : 10, heavy ? 6 : 4);
    if (heavy) game.shake = 0.25;
    attacker.combo = attacker.comboTime > 0 ? attacker.combo + 1 : 1;
    attacker.comboTime = 1;
    target.combo = 0;
    target.state = 'hit';
    target.t = stun;
    target.move = null;
    if (target.hp <= 0) { target.state = 'ko'; target.vy = 3.5; target.vx = attacker.dir * 4; }
    return true;
  }

  function startAttack(f, name) {
    f.state = 'attack';
    f.move = MOVES[name];
    f.t = 0;
    f.landed = false;
    SFX.swing();
  }

  function shoot(f) {
    f.meter -= 25;
    f.state = 'cast';
    f.t = 0.42;
    const mesh = new T.Mesh(new T.SphereGeometry(0.22, 14, 10), new T.MeshBasicMaterial({ color: f.data.accent }));
    mesh.add(new T.Mesh(new T.SphereGeometry(0.34, 14, 10), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35 })));
    mesh.position.set(f.x + f.dir * 0.8, 1.45, 0);
    scene.add(mesh);
    projectiles.push({ mesh, owner: f, dir: f.dir });
    SFX.special();
  }

  function startUltimate(f) {
    const foe = fighters[1 - f.index];
    if (foe.state === 'ko' || foe.state === 'down') return;
    f.meter = 0;
    f.state = 'ultimate';
    f.y = f.vy = f.vx = 0;
    f.move = null;
    projectiles.splice(0).forEach((p) => scene.remove(p.mesh));
    game.ult = { f, foe, t: 0, fired: false, blocked: foe.state === 'block' };
    const b = $('ultBanner');
    b.querySelector('small').textContent = f.data.name + ' · ULTIMATE';
    b.querySelector('b').textContent = f.data.ultimate_name;
    b.style.display = 'block';
    showLine(f, f.data.ultimate_line);
    SFX.ultimate(f.data.ultimate_sound);
    // an uploaded recording is the player's own voice, so the computer voice stays quiet
    if (!f.data.ultimate_sound.startsWith('uploads/')) SFX.say(f.data.ultimate_line, f.data.voice_pitch, f.data.voice_rate);
    else SFX.hush();
  }

  function updateUltimate(dt) {
    const u = game.ult, f = u.f, foe = u.foe;
    u.t += dt;
    applyPose(f.model, u.t < 1.5 ? POSES.charge : POSES.cast, 0.18);
    if (u.t < 1.5 && Math.random() < 0.7) burst(f.x, 0.3 + Math.random() * 1.8, f.data.accent, 1, 2);
    if (!u.fired && u.t >= 1.6) {
      u.fired = true;
      ultimateEffect(f.data.ultimate_fx, f, foe);
      foe.state = u.blocked ? 'block' : 'idle';
      foe.y = 0;
      f.combo = f.comboTime = 0;
      damage(f, foe, u.blocked ? 120 : 34, 7, 0.9, true);   // block multiplier brings 120 down to 18
      f.meter = 0;
      if (!u.blocked && foe.state !== 'ko') { foe.state = 'down'; foe.t = 1.2; foe.vy = 5; }
    }
    if (u.t >= 2.7) {
      game.ult = null;
      f.state = 'idle';
      $('ultBanner').style.display = 'none';
      hideLine();
    }
  }

  function updateFighter(f, dt) {
    const foe = fighters[1 - f.index], input = held[f.index], tap = pressed[f.index];
    const speed = 3.3 * Number(f.data.speed) / 100;
    f.comboTime = Math.max(0, f.comboTime - dt);
    if (!busy(f) && f.y === 0) f.dir = foe.x >= f.x ? 1 : -1;

    if (game.phase === 'fight' && !busy(f)) {
      if (f.y === 0) {
        f.state = 'idle';
        f.vx = 0;
        if (input.block) f.state = 'block';
        else {
          if (input.left) f.vx -= speed;
          if (input.right) f.vx += speed;
          if (f.vx) f.state = 'walk';
          if (tap.jump) { f.vy = 8; f.state = 'jump'; SFX.jump(); }
        }
      }
      if (tap.ult && f.meter >= 100) startUltimate(f);
      else if (tap.special && f.meter >= 25 && f.y === 0 && !projectiles.some((p) => p.owner === f)) shoot(f);
      else if (tap.punch) startAttack(f, 'punch');
      else if (tap.kick) startAttack(f, 'kick');
      else if (tap.heavy && f.y === 0) startAttack(f, 'heavy');
    }
    if (game.ult) return;

    let pose = POSES.idle, k = 0.25;
    if (f.state === 'attack') {
      const m = f.move;
      f.t += dt * Number(f.data.speed) / 100;
      if (f.y === 0) f.vx = 0;
      if (f.t < m.start) pose = POSES[m.pre];
      else {
        pose = POSES[f.y > 0 && m === MOVES.kick ? 'airkick' : m.pose];
        k = 0.55;
        if (!f.landed && f.t <= m.start + m.active) {
          const ahead = (foe.x - f.x) * f.dir;
          if (ahead > -0.3 && ahead < m.range && Math.abs(foe.y - f.y) < 1.3) {
            f.landed = damage(f, foe, m.dmg, m.push, m.stun, m === MOVES.heavy);
          }
        }
        if (f.t > m.start + m.active) pose = POSES.idle, k = 0.18;
      }
      if (f.t >= m.start + m.active + m.end) { f.state = f.y > 0 ? 'jump' : 'idle'; f.move = null; }
    } else if (f.state === 'hit' || f.state === 'cast' || f.state === 'down') {
      f.t -= dt;
      pose = POSES[f.state];
      k = f.state === 'down' ? 0.16 : 0.4;
      if (f.t <= 0) f.state = 'idle';
    } else if (f.state === 'ko') { pose = POSES.down; k = 0.12; }
    else if (f.state === 'win') pose = POSES.win;
    else if (f.y > 0) pose = POSES.jump;
    else if (f.state === 'block') { pose = POSES.block; k = 0.45; }
    else if (f.state === 'walk') {
      f.walk += dt * 10;
      const s = Math.sin(f.walk);
      pose = Object.assign({}, POSES.idle, { l0: -0.1 + s * 0.6, l1: -0.1 - s * 0.6, s0: 0.35 + Math.max(0, -s) * 0.6, s1: 0.35 + Math.max(0, s) * 0.6, hipsY: 1.0 + Math.abs(s) * 0.04 });
    } else {
      f.walk += dt * 3;
      pose = Object.assign({}, POSES.idle, { hipsY: 1.0 + Math.sin(f.walk) * 0.025 });
    }

    // physics
    f.x += f.vx * dt;
    if (f.y > 0 || f.vy > 0) {
      f.vy -= 22 * dt;
      f.y += f.vy * dt;
      if (f.y <= 0) { f.y = 0; f.vy = 0; f.vx = 0; }
    } else if (f.state === 'hit' || f.state === 'down' || f.state === 'ko' || f.state === 'block') f.vx *= 0.88;
    else if (f.state !== 'walk') f.vx = 0;
    f.x = Math.max(-LIMIT, Math.min(LIMIT, f.x));
    applyPose(f.model, pose, k);
  }

  function separate() {
    const [a, b] = fighters;
    if (Math.abs(a.y - b.y) > 1 || a.state === 'ko' || b.state === 'ko') return;
    const gap = b.x - a.x, min = 0.9;
    if (Math.abs(gap) >= min) return;
    const sign = gap >= 0 ? 1 : -1, push = (min - Math.abs(gap)) / 2;
    a.x = Math.max(-LIMIT, Math.min(LIMIT, a.x - sign * push));
    b.x = Math.max(-LIMIT, Math.min(LIMIT, b.x + sign * push));
    if (Math.abs(b.x - a.x) < min - 0.05) {
      if (Math.abs(a.x) >= LIMIT) b.x = a.x + sign * min; else a.x = b.x - sign * min;
    }
  }

  // ---------- dialogue and match flow ----------
  function showLine(f, text) {
    $('dialogue').querySelector('b').textContent = f.data.name;
    $('dialogue').querySelector('p').textContent = text;
    $('dialogue').style.display = 'block';
  }
  const hideLine = () => ($('dialogue').style.display = 'none');
  const announce = (text) => ($('announce').textContent = text);

  // A script is a list of [seconds, action] steps played one after another.
  function play(phase, steps, then) {
    game.phase = phase;
    game.script = steps.concat([[0, then]]);
    game.scriptT = 0;
    nextStep();
  }
  function nextStep() {
    while (game.script.length) {
      const [dur, fn] = game.script.shift();
      game.scriptT = dur;
      fn();
      if (dur > 0) return;
    }
  }

  function startMatch() {
    fighters.forEach((f) => { f.wins = 0; f.meter = 0; });
    game.round = 1;
    resetRound();
    const [a, b] = fighters;
    play('intro', [
      [3, () => { showLine(a, C.intro[0]); SFX.say(C.intro[0], a.data.voice_pitch, a.data.voice_rate); }],
      [3, () => { showLine(b, C.intro[1]); SFX.say(C.intro[1], b.data.voice_pitch, b.data.voice_rate); }],
    ], startRound);
  }

  function startRound() {
    resetRound();
    hideLine();
    play('ready', [
      [1.2, () => announce('ROUND ' + game.round)],
      [0.6, () => { announce('FIGHT!'); SFX.bell(); }],
    ], () => { announce(''); game.phase = 'fight'; });
  }

  function endRound(winner, reason) {
    fighters.forEach((f) => { if (f.state === 'block' || f.state === 'walk') f.state = 'idle'; f.vx = f.state === 'ko' ? f.vx : 0; });
    if (winner) winner.wins++;
    const steps = [[1.6, () => announce(reason)]];
    steps.push([1.8, () => {
      if (winner) {
        if (winner.y === 0) winner.state = 'win';
        announce(winner.wins >= 2 ? '' : winner.data.name.split(' ').pop().toUpperCase() + ' WINS');
      } else announce('DRAW');
    }]);
    if (winner && winner.wins >= 2) {
      steps.push([3.5, () => { winner.state = 'win'; showLine(winner, winner.data.win_line); SFX.say(winner.data.win_line, winner.data.voice_pitch, winner.data.voice_rate); }]);
      play('over', steps, () => finishMatch(winner));
    } else {
      play('over', steps, () => { game.round++; announce(''); startRound(); });
    }
  }

  function finishMatch(winner) {
    game.phase = 'menu';
    announce('');
    hideLine();
    $('ovTitle').textContent = winner.data.name + ' is the champion! 🏆';
    $('ovText').textContent = winner.data.win_line;
    $('ovStart').textContent = 'REMATCH';
    $('overlay').style.display = 'flex';
    const body = new URLSearchParams({
      csrf: C.csrf, player: C.player, mode: C.mode, fighter1: C.p1.id, fighter2: C.p2.id,
      winner: winner.data.id, rounds1: fighters[0].wins, rounds2: fighters[1].wins,
    });
    fetch('save_result.php', { method: 'POST', body }).catch(() => {});
  }

  function togglePause() {
    if (game.phase === 'menu') return;
    game.paused = !game.paused;
    announce(game.paused ? 'PAUSED' : '');
    if (game.paused) SFX.hush();
  }

  $('ovStart').addEventListener('click', (e) => {
    e.currentTarget.blur();
    SFX.unlock([C.p1.ultimate_sound, C.p2.ultimate_sound]);
    $('overlay').style.display = 'none';
    startMatch();
  });

  // ---------- main loop ----------
  function step(dt) {
    if (game.script.length || game.scriptT > 0) {
      game.scriptT -= dt;
      if (game.scriptT <= 0) nextStep();
    }
    if (game.phase === 'fight' && !game.ult) {
      game.time = Math.max(0, game.time - dt);
      if (C.mode === 'cpu') runAI(dt);
    }
    if (game.ult) updateUltimate(dt);
    fighters.forEach((f) => { if (!game.ult || f !== game.ult.f) updateFighter(f, dt); });
    pressed.forEach((p) => Object.keys(p).forEach((key) => delete p[key]));
    if (!game.ult) separate();

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i], foe = fighters[1 - p.owner.index];
      p.mesh.position.x += p.dir * 9 * dt;
      p.mesh.rotation.y += dt * 8;
      const hit = Math.abs(p.mesh.position.x - foe.x) < 0.5 && foe.y < 1.1 && damage(p.owner, foe, 9, 2.5, 0.35, false);
      if (hit || Math.abs(p.mesh.position.x) > LIMIT + 2) { scene.remove(p.mesh); projectiles.splice(i, 1); }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.v) { p.v.y -= p.g * dt; p.m.position.addScaledVector(p.v, dt); }
      if (p.update) p.update(p, dt);
      p.m.material.opacity = Math.max(0, Math.min(1, p.life * 3));
      if (p.life <= 0) {
        scene.remove(p.m);
        p.m.material.dispose();
        if (p.m.geometry !== sparkGeo) p.m.geometry.dispose();
        particles.splice(i, 1);
      }
    }

    if (game.phase === 'fight' && !game.ult) {
      const [a, b] = fighters;
      if (a.hp <= 0 || b.hp <= 0) endRound(a.hp > 0 ? a : b.hp > 0 ? b : null, 'K.O.!');
      else if (game.time <= 0) {
        const ra = a.hp / a.maxHp, rb = b.hp / b.maxHp;
        endRound(ra > rb ? a : rb > ra ? b : null, 'TIME UP');
      }
    }
    game.shake = Math.max(0, game.shake - dt);
  }

  function render() {
    fighters.forEach((f) => {
      f.model.root.position.set(f.x, f.y, 0);
      // turn slightly toward the camera so faces stay visible
      const target = f.dir > 0 ? 1.25 : -1.25;
      f.model.root.rotation.y += (target - f.model.root.rotation.y) * 0.3;
      if (f.model.tail) f.model.tail.rotation.y = Math.sin(performance.now() / 350) * 0.4;
    });
    const [a, b] = fighters;
    let cx = (a.x + b.x) / 2, cy = 2.1, look = 1.35;
    const span = Math.abs(a.x - b.x) + 2.6;
    let cz = Math.max(5.4, span / (2 * Math.tan(T.MathUtils.degToRad(21)) * camera.aspect));
    cz = Math.min(cz, 22);
    if (game.ult && game.ult.t < 1.4) { cx = game.ult.f.x + game.ult.f.dir * 0.4; cz = 4.2; cy = 1.7; look = 1.4; }
    camera.position.x += (cx - camera.position.x) * 0.1;
    camera.position.y += (cy - camera.position.y) * 0.1;
    camera.position.z += (cz - camera.position.z) * 0.1;
    camera.lookAt(camera.position.x, look, 0);
    const ox = camera.position.x, oy = camera.position.y;
    if (game.shake > 0) {
      camera.position.x += (Math.random() - 0.5) * game.shake * 0.4;
      camera.position.y += (Math.random() - 0.5) * game.shake * 0.4;
    }
    renderer.render(scene, camera);
    camera.position.x = ox;
    camera.position.y = oy;

    fighters.forEach((f, i) => {
      const n = i + 1, ratio = f.hp / f.maxHp;
      $('hp' + n).style.width = ratio * 100 + '%';
      $('hp' + n).classList.toggle('low', ratio < 0.3);
      $('meter' + n).style.width = f.meter + '%';
      $('meter' + n).classList.toggle('full', f.meter >= 100);
      $('wins' + n).textContent = '★'.repeat(f.wins);
    });
    $('timer').textContent = Math.ceil(game.time);
    const combo = fighters.find((f) => f.combo > 1 && f.comboTime > 0);
    $('combo').textContent = combo ? combo.data.name + ': ' + combo.combo + ' HIT COMBO!' : '';
  }

  resetRound();
  let last = performance.now(), acc = 0;
  function loop(now) {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (acc >= STEP) {
      if (!game.paused) step(STEP);
      acc -= STEP;
    }
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  window.GAME = { game, fighters, setKey };   // handy for debugging in the browser console
})();
