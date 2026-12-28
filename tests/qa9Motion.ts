import fs from 'node:fs';
import * as THREE from 'three';
import { buildV22MechanicalRobot } from '../src/scene/buildV22Mechanical';
import { buildF1FullRobot } from '../src/scene/buildF1FullRobot';
import { evalPaddlePoseForVariant } from '../src/domain/f1FullKinematics';
import { F1_SPEC } from '../src/domain/f1Kinematics';

if (typeof (globalThis as any).document === 'undefined') {
  (globalThis as any).document = {
    createElement: (tag: string) => {
      if (tag === 'canvas') {
        const ctx = new Proxy({}, { get: () => () => ({}), set: () => true });
        return { width: 256, height: 256, getContext: () => ctx };
      }
      return {};
    },
  };
}

let failures = 0;
const check = (cond: boolean, msg: string) => {
  if (!cond) {
    failures++;
    console.error('  FAIL:', msg);
  }
};

const v22 = buildV22MechanicalRobot();
v22.setF1HostMode(true);
v22.setQa76RailBridgeHoles(true);
const f1 = buildF1FullRobot('610', 'B');
f1.robotGroup.visible = true;
f1.setQa9Enabled(true);

v22.root.updateMatrixWorld(true);
f1.robotGroup.updateMatrixWorld(true);

const q9 = f1.qa9Group;
const q9Meshes: THREE.Mesh[] = [];
q9.traverse((o) => {
  if (o instanceof THREE.Mesh && o.userData.qa9Role !== 'label') q9Meshes.push(o);
});

// Real runtime animated positions sampling full belt and checking P1 bridge vs paddles
console.log('Sampling full belt motion against P1 bridge and all paddles...');

let minBridgePaddleClearance = 999;
let worstPair = '—';

// Simulate belt movement (e.g. updating paddle positions or stepping through belt animation)
const paddles = f1.movingGroups.paddles;
check(paddles.length > 0, 'Phải có các cánh đai (paddles)');

// Sample multiple belt travel steps
for (let step=0; step<6100; step++){ const pose=evalPaddlePoseForVariant(step/10,'610'); for(const p of paddles){ p.position.set(F1_SPEC.laneX,pose.y,pose.z); p.rotation.x=Math.atan2(pose.nz,pose.ny)-Math.PI/2; }
  // Rotate or translate paddles / belt if applicable, or evaluate current world boxes
  f1.robotGroup.updateMatrixWorld(true);
  
  for(const bridgeChord of q9Meshes.filter(m=>m.name.startsWith('qa9_p1_'))){
  const bridgeBox = new THREE.Box3().setFromObject(bridgeChord!);
  for (const pad of paddles) {
    const padBox = new THREE.Box3().setFromObject(pad);
    // signed box gap
    const dx = Math.max(0, bridgeBox.min.x - padBox.max.x, padBox.min.x - bridgeBox.max.x);
    const dy = Math.max(0, bridgeBox.min.y - padBox.max.y, padBox.min.y - bridgeBox.max.y);
    const dz = Math.max(0, bridgeBox.min.z - padBox.max.z, padBox.min.z - bridgeBox.max.z);
    let dist = Math.hypot(dx, dy, dz);
    if (bridgeBox.intersectsBox(padBox)) {
      dist = -Math.min(
        bridgeBox.max.x - padBox.min.x, padBox.max.x - bridgeBox.min.x,
        bridgeBox.max.y - padBox.min.y, padBox.max.y - bridgeBox.min.y,
        bridgeBox.max.z - padBox.min.z, padBox.max.z - bridgeBox.min.z
      );
    }
    if (dist < minBridgePaddleClearance) {
      minBridgePaddleClearance = dist;
      worstPair = `${bridgeChord!.name} ↔ ${pad.name}`;
    }
  }
}
}

console.log(`Motion test results: min clearance = ${minBridgePaddleClearance.toFixed(2)} mm between ${worstPair}`);
check(minBridgePaddleClearance >= 1.0, `Khe hở P1 bridge với mọi paddle phải >= 1.0 mm (đang có ${minBridgePaddleClearance.toFixed(2)} mm)`);

if (failures > 0) {
  console.error(`FAIL qa9Motion: ${failures} check(s) failed`);
  process.exit(1);
}
console.log('PASS qa9Motion: Real runtime animated belt sampling verified >= 1 mm clearance.');
