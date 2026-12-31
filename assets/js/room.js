(async () => {
  if (!window.THREE) { location.replace('classic.html'); return; }
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { location.replace('classic.html'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  document.body.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x000000, 10, 26);
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  const narrow = innerWidth < innerHeight;
  const ambient = new THREE.AmbientLight(0xffffff, 0.12);
  const torch = new THREE.SpotLight(0xf3f1ec, 1.8, 30, 0.42, 0.55, 1);
  scene.add(ambient, torch, torch.target);
  const loader = new THREE.TextureLoader();
  const clickable = [];

  function panel(map, w, h, x, y, z, extra = {}) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshPhongMaterial({ map, emissiveMap: map, emissive: 0x222222, ...extra }));
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  }
  function text(lines, w, h) {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = Math.round(1024 * h / w);
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => {
      let size = c.height / lines.length * 0.9;
      g.font = `${size}px Anton, Impact, sans-serif`;
      size *= Math.min(1, 980 / g.measureText(l).width);
      g.font = `${size}px Anton, Impact, sans-serif`;
      g.fillText(l, 512, c.height / lines.length * (i + 0.5));
    });
    return new THREE.CanvasTexture(c);
  }

  await document.fonts.load('100px Anton').catch(() => {});
  const doc = new DOMParser().parseFromString(await (await fetch('classic.html')).text(), 'text/html');
  const projects = Array.from(doc.querySelectorAll('.rail .pcard')).map(a => ({
    url: a.getAttribute('href'), name: a.querySelector('h3').textContent.trim(), img: a.querySelector('img').getAttribute('src')
  }));

  /* entrance: photo and name behind a door */
  panel(text(['ALI', 'FATHY'], 3, 3), 3, 3, narrow ? 0 : -1.6, narrow ? 1.3 : 0, -2.5, { transparent: true });
  panel(loader.load('assets/img/ali-cut.png'), 2.2, 3.6, narrow ? 0 : 1.7, narrow ? -1.2 : -0.2, -2, { transparent: true });
  /* red curtain */
  const red = new THREE.MeshPhongMaterial({ color: 0xc4101c, emissive: 0x2a0004, side: THREE.DoubleSide, shininess: 25 });
  const curtains = [-1, 1].map(side => {
    const geo = new THREE.PlaneGeometry(7, 10, 90, 1);
    const v = geo.attributes.position;
    for (let n = 0; n < v.count; n++) v.setZ(n, Math.sin(v.getX(n) * 7) * 0.22);
    geo.computeVertexNormals();
    geo.translate(-side * 3.5, 0, 0);
    const m = new THREE.Mesh(geo, red);
    m.position.set(side * 7, 0, 3);
    scene.add(m);
    return m;
  });

  /* our own cartoon guide: sits on a stool, watches and points at the pointer */
  const ball = (color, r, x, y, z, parent, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), new THREE.MeshPhongMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(0.35) }));
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m;
  };
  const guy = new THREE.Group();
  const limb = (color, r, a, b, parent = guy) => {
    const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b), dir = to.clone().sub(from);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, dir.length(), 16),
      new THREE.MeshPhongMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(0.35) }));
    m.position.copy(from).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    parent.add(m);
    ball(color, r, ...a, parent); ball(color, r * 0.85, ...b, parent);
  };
  const skin = 0xf0b58a, shirt = 0x2f7bff, jeans = 0x2b3550, wood = 0x9a6a3a, hair = 0x2a1a12;
  /* chair */
  limb(wood, 0.09, [-0.45, -0.55, -0.3], [-0.45, 0.45, -0.38]);
  limb(wood, 0.09, [0.45, -0.55, -0.3], [0.45, 0.45, -0.38]);
  limb(wood, 0.12, [-0.45, 0.45, -0.38], [0.45, 0.45, -0.38]);
  ball(wood, 0.6, 0, -0.55, -0.05, guy, 1, 0.18, 0.85);
  [-0.42, 0.42].forEach(x => limb(wood, 0.07, [x, -0.6, -0.2], [x, -1.55, -0.25]));
  /* body and legs */
  limb(shirt, 0.36, [0, -0.3, 0], [0, 0.42, 0.02]);
  ball(jeans, 0.36, 0, -0.35, 0, guy, 1.05, 0.7, 0.9);
  [-1, 1].forEach(x => {
    limb(jeans, 0.17, [x * 0.2, -0.4, 0.05], [x * 0.32, -0.45, 0.62]);
    limb(jeans, 0.14, [x * 0.32, -0.45, 0.62], [x * 0.34, -1.38, 0.68]);
    ball(0xffffff, 0.17, x * 0.34, -1.5, 0.8, guy, 1, 0.7, 1.6);
    ball(0xc4101c, 0.172, x * 0.34, -1.55, 0.8, guy, 1.02, 0.3, 1.62);
  });
  /* resting arm */
  limb(shirt, 0.14, [0.38, 0.36, 0], [0.62, -0.02, 0.1]);
  limb(skin, 0.1, [0.62, -0.02, 0.1], [0.4, -0.34, 0.45]);
  ball(skin, 0.13, 0.38, -0.36, 0.48, guy);
  /* head */
  limb(skin, 0.12, [0, 0.45, 0.02], [0, 0.66, 0.04]);
  const head = new THREE.Group(); head.position.y = 1.08; guy.add(head);
  ball(skin, 0.48, 0, 0, 0, head, 1, 1.05, 0.95);
  ball(hair, 0.5, 0, 0.19, -0.07, head, 1.03, 0.82, 1);
  [[-0.24, 0.5, 0.2], [0, 0.57, 0.22], [0.24, 0.51, 0.18]].forEach(c => ball(hair, 0.2, ...c, head));
  [-1, 1].forEach(x => {
    ball(skin, 0.11, x * 0.49, -0.02, 0, head, 0.6, 1, 0.8);
    ball(0xffffff, 0.11, x * 0.17, 0.03, 0.41, head);
    ball(0x3a2414, 0.062, x * 0.17, 0.03, 0.51, head);
    ball(0xffffff, 0.018, x * 0.17 + 0.025, 0.06, 0.575, head);
    limb(hair, 0.028, [x * 0.07, 0.19, 0.48], [x * 0.28, 0.2, 0.44], head);
  });
  ball(0xe39a70, 0.075, 0, -0.09, 0.48, head);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.028, 10, 24, Math.PI), new THREE.MeshBasicMaterial({ color: 0x7a2420 }));
  smile.position.set(0, -0.19, 0.45); smile.rotation.z = Math.PI; head.add(smile);
  /* pointing arm follows the pointer */
  const arm = new THREE.Group(); arm.position.set(-0.38, 0.36, 0.05); guy.add(arm);
  limb(shirt, 0.14, [0, 0, 0], [0, -0.05, 0.45], arm);
  limb(skin, 0.1, [0, -0.05, 0.45], [0, 0, 0.88], arm);
  ball(skin, 0.13, 0, 0, 0.96, arm);
  limb(skin, 0.042, [0, 0.03, 1.02], [0, 0.04, 1.24], arm);
  guy.position.set(narrow ? 0.55 : 2.9, narrow ? -0.95 : -0.42, 4.2);
  guy.scale.setScalar(narrow ? 0.65 : 1);
  scene.add(guy);
  const guyLight = new THREE.PointLight(0xffffff, 0.5, 4);
  guyLight.position.set(guy.position.x, 0.5, 6);
  scene.add(guyLight);

  /* red carpet that unrolls */
  const long = 70;
  const carpetGeo = new THREE.PlaneGeometry(narrow ? 1.8 : 3, long, 1, 140);
  carpetGeo.rotateX(-Math.PI / 2); carpetGeo.translate(0, 0, -long / 2);
  const carpet = new THREE.Mesh(carpetGeo, new THREE.MeshPhongMaterial({ color: 0xb30f1a, emissive: 0x3a0308 }));
  carpet.position.set(0, -3.1, 6);
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, narrow ? 1.8 : 3, 20), red);
  roll.rotation.z = Math.PI / 2;
  scene.add(carpet, roll);

  /* flying confetti and shapes */
  const bits = Array.from({ length: 160 }, (_, n) => {
    const color = [0xffd35c, 0xff3b4a, 0x55a0ff, 0xffffff, 0x45e0b0][n % 5];
    const shape = n % 9 ? new THREE.PlaneGeometry(0.09, 0.16) : new THREE.OctahedronGeometry(0.13);
    const m = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    const side = n % 2 ? 1 : -1;
    m.position.set(side * (1.6 + Math.random() * 4), Math.random() * 7 - 3, 6 - Math.random() * 60);
    scene.add(m);
    return m;
  });
  renderer.domElement.addEventListener('click', () => { if (scrollY < innerHeight * 0.5) scrollTo({ top: innerHeight, behavior: 'smooth' }); });

  /* floating project screens, left and right */
  const screens = projects.map((p, i) => {
    const side = i % 2 ? 1 : -1;
    const k = narrow ? 0.65 : 1;
    const m = panel(loader.load(p.img), 3.6 * k, 2.25 * k, side * (narrow ? 0.6 : 2.5), 0, -9 - i * 5.5);
    m.rotation.y = -side * 0.35;
    m.userData.url = p.url;
    const label = new THREE.Mesh(new THREE.PlaneGeometry(3 * k, 0.5 * k),
      new THREE.MeshBasicMaterial({ map: text([p.name.toUpperCase()], 3, 0.5), transparent: true }));
    label.position.y = -1.5 * k;
    m.add(label);
    clickable.push(m);
    return m;
  });

  /* Madarek at the end of the corridor */
  const endZ = -9 - projects.length * 5.5 - 4;
  const w = narrow ? 3.4 : 7;
  const mad = panel(loader.load('assets/img/madarek.jpg'), w, w * 0.6, 0, -0.2, endZ);
  mad.userData.url = doc.querySelector('.card-hero').getAttribute('href');
  clickable.push(mad);
  panel(text(['MADAREK'], 4, 1), narrow ? 3 : 4, narrow ? 0.75 : 1, 0, w * 0.3 + 0.6, endZ, { transparent: true });

  /* floor and ceiling */
  [-3.2, 4.2].forEach(y => {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(14, 110, 60, 200), new THREE.MeshPhongMaterial({ color: 0x1b1b20 }));
    f.rotation.x = y < 0 ? -Math.PI / 2 : Math.PI / 2;
    f.position.set(0, y, -45);
    scene.add(f);
  });

  /* colour buttons */
  const bar = document.getElementById('bar');
  ['#ff2430', '#2f7bff', '#f3f1ec'].forEach((c, i) => {
    const b = document.createElement('button');
    b.style.setProperty('--b', c);
    b.setAttribute('aria-label', ['Red', 'Blue', 'White'][i]);
    b.onclick = () => { torch.color.set(c); document.documentElement.style.setProperty('--c', c); };
    bar.appendChild(b);
  });
  let lit = false;
  document.getElementById('lights').onclick = e => { lit = !lit; e.target.textContent = lit ? 'Lights off' : 'Lights on'; };

  const pointer = new THREE.Vector2(0, 0);
  const ray = new THREE.Raycaster();
  const aim = e => pointer.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
  const hit = () => { ray.setFromCamera(pointer, camera); return ray.intersectObjects(clickable)[0]; };
  addEventListener('pointermove', aim);
  renderer.domElement.addEventListener('click', e => { aim(e); const h = hit(); if (h) location.href = h.object.userData.url; });
  const resize = () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  addEventListener('resize', resize);
  resize();

  let z = 9;
  renderer.setAnimationLoop(t => {
    const p = Math.min(1, scrollY / Math.max(1, document.body.scrollHeight - innerHeight));
    z += (9 + (endZ + (narrow ? 7 : 6) - 9) * p - z) * 0.08;
    camera.position.z = z;
    const open = Math.min(1, p / 0.1);
    curtains.forEach((c, n) => { c.scale.x = 1 - open * 0.82; c.position.x = (n ? 1 : -1) * (7 + open * 1.5); });
    carpet.scale.z = Math.max(0.01, Math.min(1, (p - 0.04) / 0.3));
    roll.position.set(0, -2.9, 6 - long * carpet.scale.z);
    roll.visible = carpet.scale.z < 1;
    head.rotation.set(-pointer.y * 0.4, pointer.x * 0.7 - 0.2, 0);
    arm.lookAt(pointer.x * 6, pointer.y * 3.5, 6);
    guy.position.y = (narrow ? -0.95 : -0.42) + Math.sin(t / 500) * 0.05;
    bits.forEach((m, n) => {
      m.rotation.x = t / 700 + n; m.rotation.y = t / 900 + n;
      m.position.y -= 0.008 + (n % 4) * 0.003;
      if (m.position.y < -3) m.position.y = 4;
    });
    torch.position.set(0, 0.4, z);
    torch.target.position.set(pointer.x * 4 * Math.max(0.5, camera.aspect / 1.6), pointer.y * 3, z - 6);
    const h = hit();
    renderer.domElement.style.cursor = h ? 'pointer' : 'default';
    screens.forEach((m, i) => {
      m.position.y = Math.sin(t / 900 + i) * 0.18;
      m.material.emissive.setScalar(h && h.object === m ? 0.6 : 0.13);
    });
    ambient.intensity += ((lit ? 0.9 : 0.12) - ambient.intensity) * 0.06;
    document.getElementById('end').style.display = p > 0.93 ? 'flex' : 'none';
    document.getElementById('hint').style.opacity = p > 0.03 ? 0 : 0.7;
    renderer.render(scene, camera);
  });
})().catch(() => location.replace('classic.html'));
