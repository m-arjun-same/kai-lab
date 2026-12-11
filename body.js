// Body built on the skeleton: smooth lathe/capsule forms per bone,
// screenshot-outfit colours (cream helmet, purple hoodie, blue shorts,
// orange runners). Meshes ride their bone; skeleton drives everything.
import * as THREE from 'three';
const M = (c, r = 0.75) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const CREAM = M(0xd8cdb2, .5), BLACK = M(0x14161a, .4), TEAL = M(0x0a7a72, .45),
  PURPLE = M(0x5b21b6, .85), PURPLE_D = M(0x3b1278, .85), BLUE = M(0x2456c8, .85),
  ORANGE = M(0xe85d10, .55), WHITE = M(0xf2f2ee, .6), GREY = M(0x8a939e, .4),
  VISOR = new THREE.MeshStandardMaterial({ color: 0x02140c, roughness: .25, emissive: 0x063d1e, emissiveIntensity: .5 }),
  GLOW = new THREE.MeshStandardMaterial({ color: 0x9dffb0, emissive: 0x39ff6a, emissiveIntensity: 2.2 });

function add(bone, geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz);
  m.castShadow = true; bone.add(m); return m;
}
const ball = (r) => new THREE.SphereGeometry(r, 40, 28);
const capsule = (r, l) => new THREE.CapsuleGeometry(r, l, 10, 24);

export function buildBody(bones) {
  // torso hoodie: lathe profile, baggy
  const pts = [];
  [[0.001,-0.34],[0.24,-0.32],[0.30,-0.18],[0.32,0.05],[0.30,0.28],[0.24,0.44],[0.13,0.52],[0.001,0.54]]
    .forEach(p => pts.push(new THREE.Vector2(p[0], p[1])));
  add(bones.Hip, new THREE.LatheGeometry(pts, 40), PURPLE, 0, 0.02, 0, 1, 1, 0.78);
  add(bones.Hip, new THREE.TorusGeometry(0.27, 0.045, 14, 36), PURPLE_D, 0, -0.3, 0).rotation.x = Math.PI / 2;
  // orange pocket graphic
  add(bones.Spine1, new THREE.BoxGeometry(0.3, 0.17, 0.05), ORANGE, 0, -0.08, 0.235);
  add(bones.Spine1, new THREE.BoxGeometry(0.2, 0.07, 0.02), BLACK, 0, -0.06, 0.265);
  // hood + strings
  add(bones.Chest, ball(0.2), PURPLE, 0, 0.14, -0.16, 1.15, 0.85, 0.8);
  for (const s of [-1, 1]) {
    const str = add(bones.Chest, capsule(0.014, 0.16), WHITE, s * 0.07, -0.02, 0.24);
    str.rotation.x = 0.12;
  }
  // arms: baggy sleeves, white cuffs, robot hands
  for (const s of ['L', 'R']) {
    add(bones[`Arm_Upper.${s}`], capsule(0.115, 0.2), PURPLE, (s === 'L' ? 1 : -1) * 0.02, -0.14, 0);
    add(bones[`Arm_Lower.${s}`], capsule(0.095, 0.16), PURPLE, 0, -0.12, 0);
    add(bones[`Arm_Lower.${s}`], new THREE.CylinderGeometry(0.085, 0.09, 0.09, 28), WHITE, 0, -0.25, 0);
    add(bones[`Hand.${s}`], new THREE.BoxGeometry(0.1, 0.14, 0.05), GREY, 0, -0.08, 0);
    for (let i = 0; i < 4; i++)
      add(bones[`Hand.${s}`], capsule(0.013, 0.07), GREY, (i - 1.5) * 0.026, -0.19, 0.01);
  }
  // shorts: baggy legs + white panels, robot shins, socks, chunky runners
  for (const s of ['L', 'R']) {
    const sign = s === 'L' ? 1 : -1;
    add(bones[`Leg_Upper.${s}`], new THREE.CylinderGeometry(0.155, 0.185, 0.42, 32), BLUE, 0, -0.2, 0);
    add(bones[`Leg_Upper.${s}`], new THREE.BoxGeometry(0.09, 0.32, 0.04), WHITE, sign * 0.15, -0.2, 0.06);
    add(bones[`Leg_Lower.${s}`], capsule(0.055, 0.2), GREY, 0, -0.16, 0);
    add(bones[`Leg_Lower.${s}`], new THREE.CylinderGeometry(0.07, 0.075, 0.1, 24), WHITE, 0, -0.3, 0);
    const shoe = add(bones[`foot.${s}`], new THREE.BoxGeometry(0.17, 0.15, 0.34), ORANGE, 0, -0.06, 0.05);
    add(bones[`foot.${s}`], ball(0.085), ORANGE, 0, -0.07, 0.2, 1, 0.85, 1);
    add(bones[`foot.${s}`], new THREE.BoxGeometry(0.19, 0.06, 0.38), WHITE, 0, -0.15, 0.05);
    add(bones[`foot.${s}`], new THREE.BoxGeometry(0.18, 0.05, 0.16), TEAL, 0, 0.03, 0.02);
    for (let i = 0; i < 4; i++) {
      const lace = add(bones[`foot.${s}`], capsule(0.012, 0.09), WHITE, 0, 0.045 - i * 0.012, 0.13 - i * 0.045);
      lace.rotation.z = Math.PI / 2;
    }
  }
  // neck + helmet: cream shell, fins, ear discs, visor, glowing eyes
  add(bones.Neck, new THREE.CylinderGeometry(0.07, 0.08, 0.14, 24), GREY, 0, 0.02, 0);
  const H = bones.Head;
  add(H, ball(0.24), CREAM, 0, 0.16, -0.02, 1, 1.08, 1.02);
  add(H, ball(0.2), BLACK, 0, 0.18, -0.1, 1, 1, 0.9);
  add(H, ball(0.215), CREAM, 0, 0.19, 0.01, 1, 1.05, 0.98);
  add(H, ball(0.19), VISOR, 0, 0.13, 0.1, 1.08, 1.05, 0.82);
  add(H, new THREE.BoxGeometry(0.11, 0.026, 0.02), GLOW, -0.075, 0.17, 0.245);
  add(H, new THREE.BoxGeometry(0.04, 0.026, 0.02), GLOW, 0.085, 0.17, 0.24);
  add(H, new THREE.BoxGeometry(0.2, 0.09, 0.1), CREAM, 0, -0.06, 0.13);
  for (const s of [-1, 1]) {
    const fin = add(H, new THREE.ConeGeometry(0.13, 0.62, 24), s < 0 ? CREAM : BLACK, s * 0.3, 0.42, -0.14, 1, 1, 0.36);
    fin.rotation.set(-0.75, 0, s * -0.85);
    const ear = add(H, new THREE.CylinderGeometry(0.09, 0.09, 0.06, 28), GREY, s * 0.23, 0.13, 0);
    ear.rotation.z = Math.PI / 2;
    const ring = add(H, new THREE.TorusGeometry(0.062, 0.016, 12, 32), TEAL, s * 0.265, 0.13, 0);
    ring.rotation.y = Math.PI / 2;
  }
  add(H, new THREE.BoxGeometry(0.07, 0.04, 0.3), TEAL, 0, 0.42, -0.04);
}
