(function () {
  'use strict';
  const fighters = window.FIGHTERS;
  const byId = {};
  fighters.forEach((f) => (byId[f.id] = f));

  function makeScene() {
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0x443355, 0.95));
    const sun = new THREE.DirectionalLight(0xffffff, 0.8);
    sun.position.set(2, 4, 3);
    scene.add(sun);
    return scene;
  }

  // Head portraits for the grid, all drawn with one WebGL context.
  try {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setSize(160, 160);
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 2.3, 2.3);
    camera.lookAt(0, 2.27, 0);
    fighters.forEach((f) => {
      const scene = makeScene();
      const model = buildFighter(f);
      applyPose(model, POSES.idle, 1);
      model.root.rotation.y = 0.3;
      scene.add(model.root);
      renderer.render(scene, camera);
      const img = document.querySelector('img[data-thumb="' + f.id + '"]');
      if (img) img.src = renderer.domElement.toDataURL();
    });
    renderer.dispose();
    renderer.forceContextLoss();
  } catch (err) {
    console.warn('3D portraits unavailable', err);
  }

  // The two large fighters facing each other.
  const stands = [0, 1].map((i) => {
    try {
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(360, 460);
      document.getElementById('model' + (i + 1)).appendChild(renderer.domElement);
      const camera = new THREE.PerspectiveCamera(32, 360 / 460, 0.1, 50);
      camera.position.set(0, 1.65, 5.6);
      camera.lookAt(0, 1.38, 0);
      return { renderer, camera, scene: makeScene(), model: null };
    } catch (err) {
      return null;
    }
  });
  function show(i, f) {
    const s = stands[i];
    if (!s) return;
    if (s.model) s.scene.remove(s.model.root);
    s.model = buildFighter(f);
    applyPose(s.model, POSES.idle, 1);
    s.model.root.rotation.y = i ? -0.6 : 0.6;
    s.scene.add(s.model.root);
  }
  (function loop(now) {
    stands.forEach((s) => {
      if (!s || !s.model) return;
      s.model.hips.position.y = 1.0 + Math.sin(now / 320) * 0.025;
      s.renderer.render(s.scene, s.camera);
    });
    requestAnimationFrame(loop);
  })(0);

  const picked = [null, null];
  let turn = 0;
  function refresh() {
    [0, 1].forEach((i) => {
      const f = byId[picked[i]], id = 'p' + (i + 1);
      document.getElementById(id).value = picked[i] || '';
      document.getElementById(id + 'name').textContent = f ? f.name : '-';
      document.getElementById(id + 'title').textContent = f ? f.title : '';
      document.getElementById(id + 'ult').textContent = f ? '★ ' + f.ultimate_name : '';
    });
    document.querySelectorAll('.card').forEach((c) => {
      c.classList.toggle('sel1', Number(c.dataset.id) === picked[0]);
      c.classList.toggle('sel2', Number(c.dataset.id) === picked[1]);
    });
    document.querySelectorAll('.turns button').forEach((b) => b.classList.toggle('on', Number(b.dataset.turn) === turn));
    document.getElementById('start').disabled = !(picked[0] && picked[1]);
  }
  function choose(id) {
    picked[turn] = id;
    show(turn, byId[id]);
    turn = 1 - turn;
    refresh();
  }
  document.querySelectorAll('.card').forEach((c) => c.addEventListener('click', () => choose(Number(c.dataset.id))));
  document.querySelectorAll('.turns button').forEach((b) => b.addEventListener('click', () => { turn = Number(b.dataset.turn); refresh(); }));

  choose(fighters[0].id);
  choose(fighters[Math.min(1, fighters.length - 1)].id);
})();
