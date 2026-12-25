(function () {
  'use strict';
  const form = document.getElementById('fighterForm');
  const holder = document.getElementById('preview');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(360, 450);
  holder.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 0.8, 0.1, 50);
  camera.position.set(0, 1.45, 5);
  camera.lookAt(0, 1.2, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x443355, 0.95));
  const sun = new THREE.DirectionalLight(0xffffff, 0.8);
  sun.position.set(2, 4, 3);
  scene.add(sun);
  let model = null;
  function rebuild() {
    const data = Object.fromEntries(new FormData(form).entries());
    const angle = model ? model.root.rotation.y : 0.5;
    if (model) scene.remove(model.root);
    model = buildFighter(data);
    applyPose(model, POSES.idle, 1);
    model.root.rotation.y = angle;
    scene.add(model.root);
  }
  form.addEventListener('input', rebuild);
  rebuild();
  (function loop() {
    model.root.rotation.y += 0.01;
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  })();
})();
