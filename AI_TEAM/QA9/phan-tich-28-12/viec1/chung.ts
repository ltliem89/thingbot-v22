import { stubDom, part, meshes, visible } from './hinhhoc';
import * as THREE from 'three';
stubDom();
export const ROOT: any = { main: 'C:/3D', share9: 'C:/3D/AI_TEAM/QA9/share9' };
export async function load(ver: string, m3 = 'original') {
  const r = ROOT[ver]; const { buildF1FullRobot } = await import(`${r}/src/scene/buildF1FullRobot.ts`); const { buildV22MechanicalRobot } = await import(`${r}/src/scene/buildV22Mechanical.ts`);
  const v22 = buildV22MechanicalRobot(); v22.setF1HostMode(true); v22.setQa76RailBridgeHoles(true); v22.setQa9FrameAndDeckCutouts(true);
  const f1 = buildF1FullRobot('610', 'B', m3); f1.robotGroup.visible = true; f1.setQa7FrontMode('qa77'); f1.setQa9Enabled(true); f1.setQa7FlagArmDeg(0);
  v22.root.updateMatrixWorld(true); f1.robotGroup.updateMatrixWorld(true);
  const name = (m: THREE.Mesh) => { let n = m.name, o: THREE.Object3D | null = m.parent; while (!n && o) { n = o.name && `${o.name}/*`; o = o.parent; } return n || '?'; };
  const all = [...meshes(v22.root), ...meshes(f1.robotGroup)].filter(m => !/toolZone|label|ball/i.test(`${m.name}${m.userData.qa7Role ?? ''}${m.userData.qa9Role ?? ''}`)).map(m => part(m, name(m)));
  return { v22, f1, all };
}
