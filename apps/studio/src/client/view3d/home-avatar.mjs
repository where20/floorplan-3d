import * as THREE from "three";

export const SEAT_HEIGHTS = Object.freeze({
  chair: 0.49,
  armchair: 0.43,
  sofa: 0.43,
  officechair: 0.48,
});
export const isSeat = (f) => !!f && Object.hasOwn(SEAT_HEIGHTS, f.type);

// Match the editor's millimetres and clockwise rotation to the scene's metres.
export function seatPose(f) {
  if (!isSeat(f)) return null;
  const angle = (-(f.rot || 0) * Math.PI) / 180;
  const offset =
    f.type === "officechair"
      ? 0.05
      : f.type === "sofa" || f.type === "armchair"
        ? Math.max(0, f.d / 2000 - 0.28)
        : 0;
  return {
    x: (f.cx - 6000) / 1000 + Math.sin(angle) * offset,
    z: (f.cy - 5300) / 1000 + Math.cos(angle) * offset,
    angle,
    height: SEAT_HEIGHTS[f.type],
  };
}

/** A small, deliberately stylized resident, facing local +Z. */
export function createHomeAvatar({
  shirt = "#788b76",
  skin = "#d5a77e",
  hair = "#41352e",
  seated = true,
  height = 0.49,
} = {}) {
  const group = new THREE.Group();
  const materials = Object.fromEntries(
    Object.entries({
      shirt,
      skin,
      hair,
      trousers: "#45505d",
      shoes: "#eee8dd",
      eyes: "#302c29",
    }).map(([key, color]) => [
      key,
      new THREE.MeshStandardMaterial({ color, roughness: 0.85 }),
    ]),
  );
  function ellipsoid(x, y, z, sx, sy, sz, material) {
    const part = new THREE.Mesh(
      new THREE.SphereGeometry(1, 20, 14),
      materials[material],
    );
    part.scale.set(sx, sy, sz);
    part.position.set(x, y, z);
    part.castShadow = true;
    group.add(part);
    return part;
  }
  const hip = seated ? height + 0.08 : 0.85;
  ellipsoid(0, hip + 0.27, 0, 0.19, 0.29, 0.12, "shirt");
  ellipsoid(0, hip + 0.64, 0.015, 0.135, 0.17, 0.13, "skin");
  ellipsoid(0, hip + 0.73, -0.018, 0.141, 0.11, 0.136, "hair");
  const joints = [];
  for (const side of [-1, 1]) {
    const limbStart = group.children.length;
    ellipsoid(side * 0.047, hip + 0.66, 0.135, 0.012, 0.014, 0.008, "eyes");
    ellipsoid(side * 0.225, hip + 0.24, 0.035, 0.055, 0.21, 0.065, "shirt");
    ellipsoid(side * 0.22, hip + 0.065, 0.075, 0.048, 0.06, 0.05, "skin");
    ellipsoid(
      side * 0.095,
      seated ? hip : 0.64,
      seated ? 0.14 : 0,
      0.085,
      seated ? 0.085 : 0.23,
      seated ? 0.22 : 0.085,
      "trousers",
    );
    ellipsoid(
      side * 0.095,
      seated ? height / 2 : 0.24,
      seated ? 0.31 : 0,
      0.065,
      seated ? height / 2 : 0.23,
      0.07,
      "trousers",
    );
    ellipsoid(
      side * 0.095,
      0.055,
      seated ? 0.36 : 0.06,
      0.075,
      0.055,
      0.13,
      "shoes",
    );
    if (!seated) {
      const parts = group.children.slice(limbStart);
      for (const [indices, y, direction] of [
        [[1, 2], hip + 0.4, -side],
        [[3, 4, 5], hip, side],
      ]) {
        const joint = new THREE.Group();
        joint.position.set(side * (indices[0] === 1 ? 0.225 : 0.095), y, 0);
        group.add(joint);
        for (const index of indices) {
          const part = parts[index];
          part.position.sub(joint.position);
          joint.add(part);
        }
        joints.push({ joint, direction });
      }
    }
  }
  group.userData.walkJoints = joints;
  return group;
}

export function disposeHomeAvatar(group) {
  const materials = new Set();
  group.traverse((o) => {
    o.geometry?.dispose();
    if (o.material) materials.add(o.material);
  });
  materials.forEach((m) => m.dispose());
  group.removeFromParent();
}

export function animateHomeAvatar(group, phase, moving) {
  for (const { joint, direction } of group.userData.walkJoints || [])
    joint.rotation.x = moving ? Math.sin(phase) * 0.45 * direction : 0;
}
