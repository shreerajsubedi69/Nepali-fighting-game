/* Builds a jointed 3D humanoid from a fighter database row. The model faces +Z. */
(function () {
  'use strict';
  const T = window.THREE;

  function mat(color, extra) {
    return new T.MeshStandardMaterial(Object.assign({ color: new T.Color(color), roughness: 0.65, metalness: 0.05 }, extra));
  }
  function add(parent, geo, material, x, y, z) {
    const m = new T.Mesh(geo, material);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true;
    parent.add(m);
    return m;
  }
  function group(parent, x, y, z) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);
  const ball = (r) => new T.SphereGeometry(r, 18, 14);
  const cyl = (a, b, h, s) => new T.CylinderGeometry(a, b, h, s || 14);
  const limb = (r, len) => new T.CapsuleGeometry(r, len, 4, 10);

  window.buildFighter = function (d) {
    const skin = mat(d.skin), outfit = mat(d.outfit), accent = mat(d.accent);
    const dark = mat('#17120f'), white = mat('#f8fafc'), wood = mat('#8b5a2b');
    const gold = mat('#e8b923', { metalness: 0.6, roughness: 0.3 });
    const steel = mat('#cbd5e1', { metalness: 0.75, roughness: 0.25 });

    const root = new T.Group();
    const body = group(root, 0, 0, 0);          // tilted for hits and knockdown
    const hips = group(body, 0, 1.02, 0);
    add(hips, box(0.46, 0.22, 0.28), accent);
    const torso = group(hips, 0, 0.08, 0);
    add(torso, cyl(0.34, 0.24, 0.66), outfit, 0, 0.36).scale.z = 0.65;
    add(torso, cyl(0.255, 0.255, 0.09), accent, 0, 0.07).scale.z = 0.7;
    add(torso, cyl(0.09, 0.1, 0.12), skin, 0, 0.73);

    const head = group(torso, 0, 1.03, 0);
    head.scale.setScalar(1.35);
    add(head, ball(0.19), skin);
    [-0.07, 0.07].forEach((x) => {
      add(head, ball(0.034), white, x, 0.02, 0.165);
      add(head, ball(0.018), dark, x, 0.02, 0.196);
      add(head, box(0.09, 0.022, 0.02), dark, x, 0.075, 0.178);
    });
    add(head, box(0.04, 0.07, 0.05), skin, 0, -0.03, 0.19);
    add(head, box(0.09, 0.018, 0.02), mat('#7f1d1d'), 0, -0.095, 0.166);
    const hair = () => add(head, new T.SphereGeometry(0.2, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), dark, 0, 0.012, -0.012).rotation.x = -0.25;

    switch (d.headgear) {
      case 'topi': { hair(); const t = add(head, cyl(0.13, 0.18, 0.2, 6), accent, 0, 0.23); t.rotation.z = 0.12; add(head, cyl(0.183, 0.185, 0.05, 6), outfit, 0, 0.15); break; }
      case 'crown': hair(); add(head, cyl(0.18, 0.16, 0.09), gold, 0, 0.17); add(head, new T.ConeGeometry(0.13, 0.26, 8), gold, 0, 0.34); add(head, ball(0.04), accent, 0, 0.18, 0.17); break;
      case 'jata': { hair(); add(head, ball(0.11), dark, 0, 0.24); add(head, ball(0.07), dark, 0, 0.34);
        const moon = add(head, new T.TorusGeometry(0.07, 0.016, 8, 20, Math.PI * 1.1), white, 0.1, 0.24, 0.09); moon.rotation.z = -2;
        [-0.17, 0.17].forEach((x) => add(head, limb(0.04, 0.22), dark, x, -0.08, -0.08)); break; }
      case 'peacock': { hair(); add(head, cyl(0.192, 0.192, 0.05), gold, 0, 0.11); const f = add(head, ball(0.08), mat('#0f9d58'), 0.05, 0.34, 0.02); f.scale.set(0.7, 1.5, 0.2); add(head, ball(0.035), mat('#1e40af'), 0.05, 0.37, 0.04); break; }
      case 'turban': add(head, ball(0.2), accent, 0, 0.12, -0.01).scale.set(1.08, 0.62, 1.08); add(head, ball(0.035), gold, 0, 0.15, 0.21); add(head, new T.ConeGeometry(0.035, 0.18, 8), white, 0, 0.28, 0.14); break;
      case 'helmet': add(head, new T.SphereGeometry(0.215, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), accent, 0, 0.03); add(head, box(0.26, 0.025, 0.12), accent, 0, 0.1, 0.19); break;
      case 'cap': add(head, new T.SphereGeometry(0.205, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), outfit, 0, 0.035); add(head, box(0.2, 0.025, 0.17), outfit, 0, 0.12, 0.22); break;
      case 'wildhair': add(head, ball(0.23), dark, 0, 0.05, -0.08); break;
      case 'headlamp': add(head, ball(0.2), accent, 0, 0.1, -0.02).scale.set(1.05, 0.7, 1.05); add(head, box(0.1, 0.06, 0.05), mat('#fff7b0', { emissive: '#ffe066' }), 0, 0.14, 0.2); break;
      default: hair();
    }

    if (d.hair === 'long') {
      add(head, limb(0.15, 0.26), dark, 0, -0.14, -0.13).scale.z = 0.55;
    } else if (d.hair === 'mustache' || d.hair === 'beard') {
      [-1, 1].forEach((s) => add(head, box(0.085, 0.028, 0.03), dark, s * 0.045, -0.068, 0.188).rotation.z = s * -0.3);
      if (d.hair === 'beard') add(head, ball(0.1), dark, 0, -0.15, 0.1).scale.set(1.15, 0.85, 0.8);
    }
    const flap = add(hips, new T.CylinderGeometry(0.245, 0.33, 0.3, 14, 1, true), mat(d.outfit, { side: T.DoubleSide }), 0, -0.1);
    flap.scale.z = 0.72;

    const arms = [], forearms = [], legs = [], shins = [], hands = [];
    [1, -1].forEach((side, i) => {             // index 0 = lead (left) side
      const shoulder = group(torso, side * 0.4, 0.62, 0);
      add(shoulder, ball(0.13), outfit);
      add(shoulder, limb(0.09, 0.24), skin, 0, -0.2);
      const elbow = group(shoulder, 0, -0.4, 0);
      add(elbow, limb(0.078, 0.22), skin, 0, -0.17);
      add(elbow, cyl(0.092, 0.092, 0.1), accent, 0, -0.26);
      const hand = group(elbow, 0, -0.38, 0);
      add(hand, ball(0.095), skin);
      arms[i] = shoulder; forearms[i] = elbow; hands[i] = hand;

      const hip = group(hips, side * 0.17, -0.05, 0);
      add(hip, limb(0.12, 0.28), outfit, 0, -0.22);
      const knee = group(hip, 0, -0.47, 0);
      add(knee, limb(0.095, 0.3), outfit, 0, -0.2);
      add(knee, box(0.19, 0.12, 0.34), dark, 0, -0.44, 0.07);
      legs[i] = hip; shins[i] = knee;
    });

    // weapon sits in the rear (right) hand and points forward
    const w = group(hands[1], 0, 0, 0);
    switch (d.weapon) {
      case 'khukuri': { add(w, cyl(0.035, 0.035, 0.18), wood, 0, 0, 0.02).rotation.x = Math.PI / 2;
        add(w, box(0.025, 0.09, 0.26), steel, 0, 0, 0.23); const tip = add(w, box(0.025, 0.12, 0.26), steel, 0, -0.07, 0.44); tip.rotation.x = 0.5; break; }
      case 'sword': add(w, box(0.22, 0.04, 0.05), gold, 0, 0, 0.1); add(w, box(0.025, 0.085, 0.78), steel, 0, 0, 0.5); break;
      case 'trident': add(w, cyl(0.026, 0.026, 1.7), gold).rotation.x = Math.PI / 2; add(w, box(0.34, 0.04, 0.04), gold, 0, 0, 0.82);
        [-0.16, 0, 0.16].forEach((x) => add(w, new T.ConeGeometry(0.045, 0.3, 8), steel, x, 0, x ? 0.96 : 1.02).rotation.x = Math.PI / 2); break;
      case 'mace': add(w, cyl(0.035, 0.035, 0.6), gold, 0, 0, 0.25).rotation.x = Math.PI / 2; add(w, ball(0.19), gold, 0, 0, 0.66); add(w, new T.ConeGeometry(0.06, 0.16, 8), gold, 0, 0, 0.9).rotation.x = Math.PI / 2; break;
      case 'flute': add(w, cyl(0.022, 0.022, 0.65), wood, 0, 0, 0.18).rotation.x = Math.PI / 2; break;
      case 'bat': add(w, cyl(0.03, 0.03, 0.24), dark, 0, 0, 0.08).rotation.x = Math.PI / 2; add(w, box(0.07, 0.15, 0.62), mat('#d9b382'), 0, 0, 0.5); break;
      case 'ball': add(w, ball(0.09), mat('#b91c1c'), 0, -0.02, 0.11); break;
      case 'mic': add(w, cyl(0.03, 0.022, 0.2), dark, 0, 0, 0.1).rotation.x = Math.PI / 2; add(w, ball(0.065), steel, 0, 0, 0.23); break;
      case 'iceaxe': add(w, cyl(0.026, 0.026, 0.65), accent, 0, 0, 0.24).rotation.x = Math.PI / 2; add(w, box(0.035, 0.36, 0.07), steel, 0, 0, 0.56); break;
    }

    let tail = null;
    switch (d.extra) {
      case 'tail': { tail = group(hips, 0, 0, -0.16); let p = tail;
        for (let i = 0; i < 7; i++) { const s = group(p, 0, i ? 0.02 : 0, i ? -0.14 : 0); s.rotation.x = 0.27; add(s, limb(0.055 - i * 0.004, 0.11), skin, 0, 0, -0.07).rotation.x = Math.PI / 2; p = s; }
        add(p, ball(0.075), dark, 0, 0, -0.16); break; }
      case 'thirdeye': add(head, ball(0.026), mat('#ff5a1f', { emissive: '#ff3300' }), 0, 0.12, 0.162).scale.y = 1.7;
        add(torso, new T.TorusGeometry(0.15, 0.022, 8, 24), mat('#3f6212'), 0, 0.66, 0.06).rotation.x = 1.25; break;
      case 'shield': { const s = add(forearms[0], cyl(0.27, 0.27, 0.05, 24), accent, 0.11, -0.2); s.rotation.z = Math.PI / 2; add(forearms[0], ball(0.07), gold, 0.15, -0.2); break; }
      case 'cape': add(torso, box(0.6, 1.15, 0.035), accent, 0, 0.1, -0.27).rotation.x = 0.16; break;
      case 'shades': add(head, box(0.31, 0.075, 0.03), mat('#05070d', { metalness: 0.8, roughness: 0.15 }), 0, 0.022, 0.2); break;
      case 'backpack': add(torso, box(0.42, 0.52, 0.22), accent, 0, 0.4, -0.3); add(torso, cyl(0.09, 0.09, 0.48), dark, 0, 0.72, -0.3).rotation.z = Math.PI / 2; break;
      case 'garland': { const g = add(torso, new T.TorusGeometry(0.21, 0.045, 8, 28), mat('#f97316'), 0, 0.47, 0.17); g.scale.y = 1.35; g.rotation.x = -0.25; break; }
    }

    return { root, body, hips, torso, head, arms, forearms, legs, shins, hands, tail };
  };

  /* Pose = joint angles. Negative X swings a limb forward. */
  window.POSES = {
    idle:    { hipsY: 1.0,  torso: [0.08, -0.35], head: [0, 0.3], a0: [-0.75, 0.12], e0: -1.55, a1: [-0.35, -0.14], e1: -1.95, l0: -0.35, s0: 0.45, l1: 0.2, s1: 0.3, lean: 0 },
    block:   { hipsY: 0.9,  torso: [0.2, -0.1],   head: [0.15, 0.05], a0: [-1.25, -0.25], e0: -2.1, a1: [-1.25, 0.25], e1: -2.1, l0: -0.5, s0: 0.8, l1: 0.15, s1: 0.6, lean: -0.05 },
    punch:   { hipsY: 0.98, torso: [0.15, -0.75], head: [0, 0.65], a0: [-1.58, 0.05], e0: -0.03, a1: [-0.3, -0.14], e1: -2.1, l0: -0.55, s0: 0.55, l1: 0.35, s1: 0.2, lean: 0.08 },
    kick:    { hipsY: 1.02, torso: [-0.3, 0.2],   head: [0.2, -0.1], a0: [-0.6, 0.5], e0: -1.2, a1: [0.3, -0.6], e1: -0.9, l0: 0.1, s0: 0.2, l1: -1.75, s1: 0.1, lean: -0.12 },
    windup:  { hipsY: 0.95, torso: [-0.15, -0.9], head: [0, 0.7], a0: [-1.0, 0.2], e0: -1.2, a1: [0.9, -0.4], e1: -1.6, l0: -0.4, s0: 0.5, l1: 0.3, s1: 0.45, lean: -0.1 },
    heavy:   { hipsY: 0.9,  torso: [0.35, 0.65],  head: [-0.1, -0.5], a0: [0.2, 0.4], e0: -1.4, a1: [-1.65, 0.05], e1: -0.1, l0: -0.75, s0: 0.85, l1: 0.55, s1: 0.2, lean: 0.18 },
    cast:    { hipsY: 0.9,  torso: [0.15, 0],     head: [-0.1, 0], a0: [-1.55, -0.3], e0: -0.15, a1: [-1.55, 0.3], e1: -0.15, l0: -0.55, s0: 0.65, l1: 0.45, s1: 0.3, lean: 0.05 },
    charge:  { hipsY: 0.93, torso: [-0.2, 0],     head: [-0.25, 0], a0: [-2.7, 0.5], e0: -0.5, a1: [-2.7, -0.5], e1: -0.5, l0: -0.35, s0: 0.55, l1: 0.3, s1: 0.45, lean: -0.08 },
    jump:    { hipsY: 1.02, torso: [0.2, -0.2],   head: [0, 0.2], a0: [-1.0, 0.4], e0: -1.4, a1: [-0.5, -0.4], e1: -1.4, l0: -1.3, s0: 1.7, l1: -0.6, s1: 1.4, lean: 0 },
    airkick: { hipsY: 1.02, torso: [-0.25, 0.1],  head: [0.2, 0], a0: [-0.5, 0.7], e0: -0.8, a1: [0.5, -0.7], e1: -0.8, l0: -0.4, s0: 1.6, l1: -1.45, s1: 0.05, lean: -0.1 },
    hit:     { hipsY: 0.98, torso: [-0.45, 0.1],  head: [-0.4, 0.2], a0: [-0.2, 0.5], e0: -0.7, a1: [0.1, -0.5], e1: -0.7, l0: -0.1, s0: 0.3, l1: 0.35, s1: 0.35, lean: -0.22 },
    down:    { hipsY: 0.95, torso: [-0.15, 0],    head: [-0.1, 0], a0: [-2.6, 0.8], e0: -0.3, a1: [-2.6, -0.8], e1: -0.3, l0: -0.3, s0: 0.2, l1: -0.05, s1: 0.1, lean: -1.52 },
    win:     { hipsY: 1.04, torso: [-0.08, 0],    head: [-0.15, 0], a0: [-0.2, 0.25], e0: -1.9, a1: [-2.9, -0.15], e1: -0.1, l0: -0.05, s0: 0.05, l1: 0.05, s1: 0.05, lean: 0 },
  };

  window.applyPose = function (m, p, k) {
    const to = (obj, axis, value) => { obj.rotation[axis] += (value - obj.rotation[axis]) * k; };
    m.hips.position.y += (p.hipsY - m.hips.position.y) * k;
    to(m.torso, 'x', p.torso[0]); to(m.torso, 'y', p.torso[1]);
    to(m.head, 'x', p.head[0]); to(m.head, 'y', p.head[1]);
    [0, 1].forEach((i) => {
      to(m.arms[i], 'x', p['a' + i][0]); to(m.arms[i], 'z', p['a' + i][1]);
      to(m.forearms[i], 'x', p['e' + i]);
      to(m.legs[i], 'x', p['l' + i]); to(m.shins[i], 'x', p['s' + i]);
    });
    to(m.body, 'x', p.lean);
  };
})();
