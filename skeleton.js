// Own skeleton, same joint layout learned from the skate character:
// Root > Hip > Spine1 > Spine2 > Chest > Neck > Head, arms/legs with IK
// target bones kept for compatibility. Joint Y runs along the limb.
import * as THREE from 'three';

const B = (name, x, y, z, parent) => {
  const b = new THREE.Bone(); b.name = name; b.position.set(x, y, z);
  if (parent) parent.add(b); return b;
};

export function buildSkeleton() {
  const root = B('Root', 0, 0.28, 0, null);
  const hip = B('Hip', 0, 0.58, 0, root);
  const bones = { Root: root, Hip: hip };
  for (const s of ['L', 'R']) {
    const sign = s === 'L' ? 1 : -1;
    bones[`Leg_Upper.${s}`] = B(`Leg_Upper.${s}`, sign * 0.11, -0.04, 0, hip);
    bones[`Leg_Lower.${s}`] = B(`Leg_Lower.${s}`, 0, -0.34, 0, bones[`Leg_Upper.${s}`]);
    bones[`foot.${s}`] = B(`foot.${s}`, 0, -0.34, 0, bones[`Leg_Lower.${s}`]);
    bones[`toe.${s}`] = B(`toe.${s}`, 0, -0.05, 0.14, bones[`foot.${s}`]);
    bones[`Leg_IK.${s}`] = B(`Leg_IK.${s}`, sign * 0.13, -0.7, 0, root);
    bones[`Leg_Target.${s}`] = B(`Leg_Target.${s}`, sign * 0.1, -0.1, 0.14, root);
  }
  bones.Spine1 = B('Spine1', 0, 0.12, 0, hip);
  bones.Spine2 = B('Spine2', 0, 0.14, 0, bones.Spine1);
  bones.Chest = B('Chest', 0, 0.14, 0, bones.Spine2);
  bones.Neck = B('Neck', 0, 0.16, 0, bones.Chest);
  bones.Head = B('Head', 0, 0.12, 0, bones.Neck);
  for (const s of ['L', 'R']) {
    const sign = s === 'L' ? 1 : -1;
    bones[`Arm_Upper.${s}`] = B(`Arm_Upper.${s}`, sign * 0.24, 0.08, 0, bones.Chest);
    bones[`Arm_Lower.${s}`] = B(`Arm_Lower.${s}`, sign * 0.05, -0.28, 0, bones[`Arm_Upper.${s}`]);
    bones[`Hand.${s}`] = B(`Hand.${s}`, 0, -0.26, 0, bones[`Arm_Lower.${s}`]);
    bones[`Arm_IK.${s}`] = B(`Arm_IK.${s}`, sign * 0.3, -0.1, -0.05, bones.Chest);
    bones[`Hand_IK.${s}`] = B(`Hand_IK.${s}`, sign * 0.38, -0.45, 0, bones.Chest);
  }
  bones.Board = B('Board', 0, -0.24, 0, root);
  return { root, bones };
}

// Rest pose snapshot so actions can pose from clean state every frame.
export function restPose(bones) {
  const rest = {};
  for (const [n, b] of Object.entries(bones))
    rest[n] = { p: b.position.clone(), q: b.quaternion.clone() };
  return rest;
}
export function applyRest(bones, rest) {
  for (const [n, b] of Object.entries(bones)) {
    b.position.copy(rest[n].p); b.quaternion.copy(rest[n].q);
  }
}
