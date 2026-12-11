// Techwear character from Buddy's reference: white/orange jacket, cap
// helmet with goggles + blue visor, olive cargos, straps and pouches.
// Built on the Kai Lab skeleton; actions drive it.
import * as THREE from 'three';
// Drawn look from the learned engine: flat band shading (3-step toon).
const grad = new THREE.DataTexture(new Uint8Array([90, 170, 255]), 3, 1, THREE.RedFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const M = (c) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
const WHITE = M(0xf4f4f0, .65), ORANGE = M(0xf06414, .6), BLACK = M(0x1c1e22, .55),
  GREY = M(0x6d747c, .5), DARK = M(0x2c2f33, .7), OLIVE = M(0x6b6248, .9),
  VISOR = new THREE.MeshStandardMaterial({ color: 0x0b5f86, roughness: .15, emissive: 0x0a4a6e, emissiveIntensity: .7 });
function add(bone, geo, mat, x=0,y=0,z=0, sx=1,sy=1,sz=1){
  const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.scale.set(sx,sy,sz);
  m.castShadow=true; bone.add(m); return m;
}
const ball=r=>new THREE.SphereGeometry(r,40,28);
const cap=(r,l)=>new THREE.CapsuleGeometry(r,l,10,24);
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);

export function buildTechBody(bones){
  // jacket torso: lathe, white, slightly tapered
  const pts=[]; [[0.001,-0.2],[0.26,-0.19],[0.30,-0.08],[0.31,0.08],[0.29,0.3],[0.23,0.46],[0.12,0.54],[0.001,0.56]]
    .forEach(p=>pts.push(new THREE.Vector2(p[0],p[1])));
  add(bones.Hip,new THREE.LatheGeometry(pts,40),WHITE,0,0.02,0,1,1,0.76);
  // orange hem + collar + zip line
  add(bones.Hip,new THREE.TorusGeometry(0.26,0.035,12,36),ORANGE,0,-0.18,0).rotation.x=Math.PI/2;
  add(bones.Chest,new THREE.TorusGeometry(0.16,0.055,12,32),ORANGE,0,0.2,0).rotation.x=Math.PI/2.3;
  add(bones.Spine1,box(0.035,0.62,0.03),ORANGE,0.03,0.12,0.235);
  add(bones.Spine1,box(0.05,0.1,0.04),BLACK,0.03,-0.12,0.24);
  // chest logo patch + round buttons
  add(bones.Chest,box(0.13,0.07,0.02),BLACK,-0.13,0.02,0.22);
  for(const [x,y] of [[-0.17,0.14],[0.18,0.1],[0.19,-0.06]]){
    const b=add(bones.Chest,new THREE.CylinderGeometry(0.032,0.032,0.025,20),ORANGE,x,y,0.21);
    b.rotation.x=Math.PI/2;
    const c=add(bones.Chest,new THREE.CylinderGeometry(0.016,0.016,0.03,16),BLACK,x,y,0.215);
    c.rotation.x=Math.PI/2;
  }
  // diagonal chest strap + buckle pouch
  const strap=add(bones.Chest,box(0.09,0.62,0.03),ORANGE,-0.02,-0.08,0.24);
  strap.rotation.z=0.55;
  add(bones.Spine1,box(0.17,0.22,0.09),DARK,-0.2,-0.22,0.2);
  add(bones.Spine1,box(0.17,0.06,0.1),ORANGE,-0.2,-0.13,0.2);
  // shoulder pads
  for(const s of ['L','R']){
    const sign=s==='L'?1:-1;
    add(bones[`Arm_Upper.${s}`],ball(0.15),s==='L'?ORANGE:WHITE,sign*0.03,0.02,0,1.1,0.8,1);
    add(bones[`Arm_Upper.${s}`],cap(0.115,0.2),s==='L'?ORANGE:WHITE,sign*0.02,-0.16,0);
    const dot=add(bones[`Arm_Upper.${s}`],new THREE.CylinderGeometry(0.04,0.04,0.03,20),BLACK,sign*0.13,-0.14,0.05);
    dot.rotation.z=Math.PI/2;
    add(bones[`Arm_Lower.${s}`],cap(0.09,0.15),s==='L'?WHITE:DARK,0,-0.12,0);
    add(bones[`Arm_Lower.${s}`],new THREE.CylinderGeometry(0.085,0.09,0.1,24),ORANGE,0,-0.24,0);
    // glove
    add(bones[`Hand.${s}`],box(0.11,0.16,0.06),DARK,0,-0.09,0);
    add(bones[`Hand.${s}`],box(0.11,0.05,0.065),ORANGE,0,-0.02,0);
    for(let i=0;i<4;i++) add(bones[`Hand.${s}`],cap(0.015,0.08),DARK,(i-1.5)*0.028,-0.21,0.01);
  }
  // belt, hanging orange strap, side pouches
  add(bones.Hip,new THREE.CylinderGeometry(0.27,0.28,0.1,32),BLACK,0,-0.26,0);
  add(bones.Hip,box(0.09,0.42,0.025),ORANGE,0.12,-0.5,0.2);
  const ring=add(bones.Hip,new THREE.TorusGeometry(0.045,0.014,10,24),ORANGE,0.12,-0.74,0.2);
  add(bones.Hip,box(0.16,0.24,0.1),DARK,0.3,-0.4,0.05);
  add(bones.Hip,box(0.16,0.24,0.1),DARK,-0.3,-0.4,0.05);
  add(bones.Hip,box(0.05,0.12,0.04),ORANGE,0.3,-0.3,0.1);
  // olive cargo pants + patches + boots
  for(const s of ['L','R']){
    const sign=s==='L'?1:-1;
    add(bones[`Leg_Upper.${s}`],new THREE.CylinderGeometry(0.16,0.17,0.44,28),OLIVE,0,-0.2,0);
    add(bones[`Leg_Upper.${s}`],box(0.15,0.09,0.03),WHITE,sign*0.05,-0.32,0.15);
    add(bones[`Leg_Upper.${s}`],box(0.15,0.035,0.035),ORANGE,sign*0.05,-0.29,0.15);
    add(bones[`Leg_Lower.${s}`],new THREE.CylinderGeometry(0.13,0.11,0.4,28),OLIVE,0,-0.18,0);
    add(bones[`Leg_Lower.${s}`],new THREE.CylinderGeometry(0.115,0.12,0.09,24),BLACK,0,-0.36,0);
    add(bones[`foot.${s}`],box(0.16,0.13,0.34),DARK,0,-0.06,0.05);
    add(bones[`foot.${s}`],ball(0.08),DARK,0,-0.07,0.2,1,0.8,1);
    add(bones[`foot.${s}`],box(0.18,0.05,0.38),ORANGE,0,-0.14,0.05);
  }
  // head: grey face, blue visor, white cap helmet, goggles on top
  const H=bones.Head;
  add(bones.Neck,new THREE.CylinderGeometry(0.07,0.08,0.14,24),GREY,0,0.02,0);
  add(H,ball(0.2),GREY,0,0.14,0,0.95,1.05,0.98);
  add(H,ball(0.185),VISOR,0,0.15,0.07,1.02,0.78,0.85);
  add(H,box(0.16,0.1,0.08),GREY,0,-0.03,0.12);
  add(H,ball(0.225),WHITE,0,0.24,-0.02,1,0.82,1.02);
  const brim=add(H,new THREE.CylinderGeometry(0.24,0.26,0.035,32,1,false,0,Math.PI),WHITE,0,0.24,0.1);
  brim.rotation.set(0.18,Math.PI/2,0); brim.scale.set(1,1,1.25);
  add(H,box(0.3,0.05,0.2),WHITE,0,0.22,0.24).rotation.x=0.22;
  // goggles resting on cap: black frame, orange sides
  const gog=add(H,box(0.34,0.11,0.09),BLACK,0,0.4,0.1); gog.rotation.x=-0.35;
  const lens=add(H,box(0.28,0.07,0.03),GREY,0,0.415,0.15); lens.rotation.x=-0.35;
  for(const s of [-1,1]){
    const side=add(H,box(0.07,0.13,0.16),ORANGE,s*0.2,0.36,0.02); side.rotation.x=-0.3;
    const ear=add(H,new THREE.CylinderGeometry(0.09,0.09,0.06,24),GREY,s*0.2,0.12,0);
    ear.rotation.z=Math.PI/2;
    add(H,box(0.03,0.16,0.05),ORANGE,s*0.21,0.26,-0.05);
  }
  add(H,box(0.05,0.05,0.3),BLACK,0,0.44,-0.05);
  const ant=add(H,cap(0.012,0.2),BLACK,-0.16,0.48,-0.08); ant.rotation.z=0.25;
}
