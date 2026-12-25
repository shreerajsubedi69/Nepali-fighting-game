/* Three arenas built from simple shapes. */
(function () {
  'use strict';
  const T = window.THREE;
  const mat = (c, extra) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.9, flatShading: true }, extra));
  function add(parent, geo, m, x, y, z) {
    const mesh = new T.Mesh(geo, m);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  function pagoda(scene, x, z, s) {
    const g = new T.Group();
    const brick = mat('#9a3b24'), roof = mat('#4a2313'), gold = mat('#e8b923', { metalness: 0.5 }), wood = mat('#2e1a0f');
    for (let i = 0; i < 3; i++) add(g, new T.BoxGeometry(7 - i * 1.2, 0.35, 6 - i), mat('#b8a48a'), 0, 0.18 + i * 0.35, 0);
    let y = 1.05;
    for (let i = 0; i < 3; i++) {
      const w = 3.6 - i * 0.9;
      add(g, new T.BoxGeometry(w, 1.3, w), brick, 0, y + 0.65, 0);
      add(g, new T.BoxGeometry(w * 0.28, 0.75, 0.1), wood, 0, y + 0.5, w / 2 + 0.03);
      add(g, new T.ConeGeometry(w * 1.12, 0.85, 4), roof, 0, y + 1.65, 0).rotation.y = Math.PI / 4;
      add(g, new T.BoxGeometry(w * 1.5, 0.08, w * 1.5), gold, 0, y + 1.26, 0);
      y += 1.75;
    }
    add(g, new T.ConeGeometry(0.22, 1, 8), gold, 0, y + 0.55, 0);
    g.position.set(x, 0, z);
    g.scale.setScalar(s);
    scene.add(g);
  }

  function mountain(scene, x, z, h, r) {
    add(scene, new T.ConeGeometry(r, h, 7), mat('#5b6b85'), x, h / 2 - 1, z);
    add(scene, new T.ConeGeometry(r * 0.42, h * 0.42, 7), mat('#f4f8ff'), x, h * 0.79 - 1 + 0.02, z);
  }

  function prayerFlags(scene, z, y) {
    const colors = ['#2563eb', '#f8fafc', '#dc2626', '#16a34a', '#facc15'];
    for (let i = 0; i < 44; i++) {
      const x = -13 + i * 0.6;
      const sag = y + (x / 13) * (x / 13) * 1.3;
      add(scene, new T.PlaneGeometry(0.45, 0.55), mat(colors[i % 5], { side: T.DoubleSide }), x, sag - 0.3, z);
      add(scene, new T.BoxGeometry(0.62, 0.025, 0.025), mat('#222222'), x, sag, z);
    }
  }

  window.buildStage = function (scene, name) {
    const sky = { durbar: '#f29a63', himal: '#8fc7ff', stadium: '#0d1535' }[name];
    const floor = { durbar: '#a9714f', himal: '#7f93b3', stadium: '#2f8f3e' }[name];
    scene.background = new T.Color(sky);
    scene.fog = new T.Fog(sky, 24, 70);
    scene.add(new T.HemisphereLight(0xfff4e0, 0x403550, name === 'stadium' ? 0.75 : 0.7));
    const sun = new T.DirectionalLight(name === 'durbar' ? 0xffd2a0 : 0xffffff, 0.85);
    sun.position.set(5, 10, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 8, bottom: -4 });
    scene.add(sun);

    const ground = add(scene, new T.PlaneGeometry(120, 90), mat(floor), 0, 0, 0);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;

    if (name === 'durbar') {
      for (let x = -10; x <= 10; x += 1.25) {
        for (let z = -3; z <= 2.5; z += 1.25) {
          const t = add(scene, new T.BoxGeometry(1.18, 0.02, 1.18), mat((Math.round(x / 1.25 + z / 1.25) & 1) ? '#b57a55' : '#9c6444'), x, 0.005, z);
          t.receiveShadow = true;
        }
      }
      pagoda(scene, -9.5, -11, 1.15);
      pagoda(scene, 0, -17, 1.35);
      pagoda(scene, 9.5, -10, 0.95);
      mountain(scene, -22, -45, 17, 14);
      mountain(scene, 16, -48, 20, 16);
      prayerFlags(scene, -8, 6.6);
    } else if (name === 'himal') {
      [[-24, -36, 17, 13], [-9, -44, 26, 17], [8, -38, 19, 13], [23, -42, 22, 15], [36, -34, 14, 11]].forEach((m) => mountain(scene, ...m));
      for (let i = 0; i < 24; i++) add(scene, new T.DodecahedronGeometry(0.3 + (i % 4) * 0.18), mat('#8793a8'), -14 + i * 1.25, 0.2, -5 - (i * 7) % 6);
      prayerFlags(scene, -7, 5.8);
      prayerFlags(scene, -10, 7.4);
    } else {
      add(scene, new T.BoxGeometry(3, 0.02, 11), mat('#c9a66b'), 0, 0.011, -1).rotation.y = Math.PI / 2;
      const fans = ['#dc143c', '#003893', '#f8fafc', '#dc143c', '#facc15'];
      for (let row = 0; row < 6; row++) {
        add(scene, new T.BoxGeometry(44, 0.8, 1.4), mat('#39405e'), 0, 0.4 + row * 0.8, -12 - row * 1.4);
        for (let i = 0; i < 60; i++) add(scene, new T.SphereGeometry(0.22, 6, 5), mat(fans[(i * 3 + row) % 5]), -20 + i * 0.68, 1.1 + row * 0.8, -12 - row * 1.4);
      }
      [-17, 17].forEach((x) => {
        add(scene, new T.CylinderGeometry(0.2, 0.3, 13, 8), mat('#9ca3af'), x, 6.5, -20);
        add(scene, new T.BoxGeometry(4, 2, 0.4), mat('#ffffff', { emissive: '#ffffff' }), x, 13.5, -20);
      });
      [-7.6, 7.6].forEach((x) => [-0.22, 0, 0.22].forEach((dx) => add(scene, new T.CylinderGeometry(0.04, 0.04, 1.1, 8), mat('#f5deb3'), x + dx, 0.55, -2.5)));
    }
  };
})();
