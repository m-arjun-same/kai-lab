// Human actions as procedural poses on the skeleton. Each action:
// (bones, t) sets rotations/positions for time t seconds. Loop lengths in ACTIONS.
const S = Math.sin, C = Math.cos;
const rx = (b, a) => { b.rotation.x = a; };
const rz = (b, a) => { b.rotation.z = a; };
const ry = (b, a) => { b.rotation.y = a; };

function gait(b, t, speed, amp, lean) {
  const p = t * speed;
  rx(b['Leg_Upper.L'], S(p) * amp); rx(b['Leg_Upper.R'], S(p + Math.PI) * amp);
  rx(b['Leg_Lower.L'], Math.max(0, -S(p - 0.6)) * amp * 1.5);
  rx(b['Leg_Lower.R'], Math.max(0, -S(p + Math.PI - 0.6)) * amp * 1.5);
  rx(b['foot.L'], S(p + 0.8) * amp * 0.5); rx(b['foot.R'], S(p + Math.PI + 0.8) * amp * 0.5);
  rx(b['Arm_Upper.L'], S(p + Math.PI) * amp * 0.8); rx(b['Arm_Upper.R'], S(p) * amp * 0.8);
  rx(b['Arm_Lower.L'], -0.5 - Math.max(0, S(p)) * amp * 0.6);
  rx(b['Arm_Lower.R'], -0.5 - Math.max(0, S(p + Math.PI)) * amp * 0.6);
  b.Hip.position.y += Math.abs(C(p)) * amp * 0.06;
  ry(b.Chest, S(p) * 0.12); ry(b.Hip, S(p) * -0.08);
  rx(b.Spine1, lean); rx(b.Head, -lean * 0.7);
}

export const ACTIONS = {
  Idle: (b, t) => {
    const br = S(t * 1.6) * 0.03;
    rx(b.Chest, br); b.Hip.position.y += br * 0.3;
    rz(b['Arm_Upper.L'], 0.08 + br); rz(b['Arm_Upper.R'], -0.08 - br);
    rx(b['Arm_Lower.L'], -0.15); rx(b['Arm_Lower.R'], -0.15);
    ry(b.Head, S(t * 0.5) * 0.25);
  },
  Walk: (b, t) => gait(b, t, 5.2, 0.55, 0.06),
  Run: (b, t) => gait(b, t, 9.5, 0.95, 0.28),
  Jump: (b, t) => {
    const p = (t % 1.2) / 1.2, air = S(p * Math.PI);
    const crouch = p < 0.2 ? S(p / 0.2 * Math.PI * 0.5) : Math.max(0, 1 - (p - 0.2) * 4);
    b.Root.position.y += air * 0.55 - crouch * 0.18;
    rx(b['Leg_Upper.L'], -crouch * 0.9 + air * 0.3); rx(b['Leg_Upper.R'], -crouch * 0.9 - air * 0.2);
    rx(b['Leg_Lower.L'], crouch * 1.4 + air * 0.5); rx(b['Leg_Lower.R'], crouch * 1.4 + air * 0.3);
    rz(b['Arm_Upper.L'], air * 2.4); rz(b['Arm_Upper.R'], -air * 2.4);
    rx(b.Spine1, crouch * 0.35 - air * 0.1);
  },
  Kick: (b, t) => {
    const p = (t % 1.1) / 1.1;
    const wind = p < 0.3 ? S(p / 0.3 * Math.PI * 0.5) : 0;
    const hit = p >= 0.3 && p < 0.55 ? S((p - 0.3) / 0.25 * Math.PI * 0.5) : Math.max(0, 1 - (p - 0.55) * 2.5);
    rx(b['Leg_Upper.R'], wind * 0.5 - hit * 1.9);
    rx(b['Leg_Lower.R'], wind * 1.2 + hit * 0.1);
    rx(b['Leg_Upper.L'], -0.1); rx(b['Leg_Lower.L'], 0.15);
    ry(b.Hip, -hit * 0.5); rx(b.Spine1, -hit * 0.25);
    rz(b['Arm_Upper.L'], 0.7 + hit * 0.6); rz(b['Arm_Upper.R'], -0.7 - hit * 0.4);
    b.Root.position.y += hit * 0.06;
  },
  Punch: (b, t) => {
    const p = (t % 0.9) / 0.9;
    const hit = p < 0.35 ? S(p / 0.35 * Math.PI * 0.5) : Math.max(0, 1 - (p - 0.35) * 2);
    const side = Math.floor(t / 0.9) % 2 === 0;
    const arm = side ? 'R' : 'L', other = side ? 'L' : 'R';
    rx(b[`Arm_Upper.${arm}`], -hit * 1.55); rx(b[`Arm_Lower.${arm}`], -1.9 + hit * 1.9);
    rx(b[`Arm_Upper.${other}`], -0.4); rx(b[`Arm_Lower.${other}`], -2.0);
    ry(b.Chest, (side ? -1 : 1) * hit * 0.55); ry(b.Hip, (side ? -1 : 1) * hit * 0.25);
    rx(b['Leg_Upper.L'], -0.35); rx(b['Leg_Upper.R'], 0.3);
    rx(b['Leg_Lower.L'], 0.45); rx(b['Leg_Lower.R'], 0.4);
    b.Hip.position.y -= 0.08; rx(b.Head, 0.15);
  },
  Fight: (b, t) => {
    const bounce = Math.abs(S(t * 6)) * 0.05;
    b.Hip.position.y += bounce - 0.06;
    rx(b['Arm_Upper.L'], -0.7); rx(b['Arm_Upper.R'], -0.7);
    rx(b['Arm_Lower.L'], -2.1); rx(b['Arm_Lower.R'], -2.1);
    ry(b.Chest, S(t * 3) * 0.3);
    const jab = Math.max(0, S(t * 3)) ** 3;
    rx(b['Arm_Upper.R'], -0.7 - jab * 0.9); rx(b['Arm_Lower.R'], -2.1 + jab * 2.0);
    rx(b['Leg_Upper.L'], -0.3); rx(b['Leg_Upper.R'], 0.25);
    rx(b['Leg_Lower.L'], 0.4); rx(b['Leg_Lower.R'], 0.35);
    ry(b.Head, S(t * 3) * -0.15);
  },
  Dance: (b, t) => {
    const p = t * 4.4;
    b.Hip.position.y += Math.abs(S(p)) * 0.09 - 0.04;
    rz(b.Hip, S(p) * 0.18); ry(b.Hip, S(p * 0.5) * 0.4);
    rz(b.Chest, S(p + 0.6) * 0.22); ry(b.Chest, S(p * 0.5 + 0.4) * -0.35);
    rz(b['Arm_Upper.L'], 2.4 + S(p) * 0.7); rz(b['Arm_Upper.R'], -2.4 + S(p + Math.PI) * 0.7);
    rx(b['Arm_Lower.L'], -0.6 + C(p) * 0.6); rx(b['Arm_Lower.R'], -0.6 + C(p + Math.PI) * 0.6);
    rx(b['Leg_Upper.L'], Math.max(0, S(p)) * 0.5); rx(b['Leg_Upper.R'], Math.max(0, S(p + Math.PI)) * 0.5);
    rx(b['Leg_Lower.L'], Math.max(0, S(p)) * 0.7); rx(b['Leg_Lower.R'], Math.max(0, S(p + Math.PI)) * 0.7);
    rz(b.Head, S(p) * 0.2);
  },
  Wave: (b, t) => {
    rz(b['Arm_Upper.R'], -2.7); rz(b['Arm_Lower.R'], S(t * 7) * 0.55);
    rz(b['Arm_Upper.L'], 0.1); rx(b.Head, -0.08); ry(b.Head, 0.15);
    b.Hip.position.y += Math.abs(S(t * 3.5)) * 0.02;
  },
  Sit: (b, t) => {
    b.Hip.position.y -= 0.42;
    rx(b['Leg_Upper.L'], -1.5); rx(b['Leg_Upper.R'], -1.5);
    rx(b['Leg_Lower.L'], 1.45); rx(b['Leg_Lower.R'], 1.45);
    rx(b.Spine1, 0.12 + S(t * 1.4) * 0.02);
    rx(b['Arm_Upper.L'], -0.5); rx(b['Arm_Upper.R'], -0.5);
    rx(b['Arm_Lower.L'], -0.4); rx(b['Arm_Lower.R'], -0.4);
  },
  Bow: (b, t) => {
    const p = S(Math.min(1, (t % 2.4) / 1.2) * Math.PI * 0.5) * (t % 2.4 > 1.6 ? Math.max(0, 1 - (t % 2.4 - 1.6) * 1.4) : 1);
    rx(b.Spine1, p * 0.55); rx(b.Spine2, p * 0.4); rx(b.Chest, p * 0.3); rx(b.Head, p * 0.3);
    rz(b['Arm_Upper.L'], 0.15); rz(b['Arm_Upper.R'], -0.15);
  },
};
