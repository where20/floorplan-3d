import test from "node:test";
import assert from "node:assert/strict";
import { registerThreeResolver } from '@floorplan/view3d-kit/three-resolver';
registerThreeResolver();
const { seatPose, createHomeAvatar, disposeHomeAvatar, animateHomeAvatar } =
  await import("../src/client/view3d/home-avatar.mjs");

test("resident seat uses the same origin and clockwise rotation as furniture", () => {
  for (const rotation of [0, 90, 180, 270, 45]) {
    const pose = seatPose({ type: "chair", cx: 7200, cy: 6600, rot: rotation });
    assert.equal(pose.x, 1.2);
    assert.equal(pose.z, 1.3);
    assert.equal(pose.angle, (-rotation * Math.PI) / 180);
    const office = seatPose({
      type: "officechair",
      cx: 6000,
      cy: 5300,
      rot: rotation,
    });
    assert.ok(Math.abs(office.x - Math.sin(pose.angle) * 0.05) < 1e-12);
    assert.ok(Math.abs(office.z - Math.cos(pose.angle) * 0.05) < 1e-12);
  }
  assert.equal(seatPose({ type: "table" }), null);
});

test("standing and seated residents have finite geometry and release their materials", () => {
  for (const seated of [true, false]) {
    const resident = createHomeAvatar({ seated });
    const materials = new Set();
    resident.traverse((part) => {
      if (!part.isMesh) return;
      for (const value of part.matrix.elements)
        assert.ok(Number.isFinite(value));
      materials.add(part.material);
    });
    let disposed = 0;
    materials.forEach((material) =>
      material.addEventListener("dispose", () => disposed++),
    );
    disposeHomeAvatar(resident);
    assert.equal(disposed, materials.size);
    assert.equal(resident.parent, null);
  }
});

test("walking swings opposite limbs and returns them to neutral when stopped", () => {
  const resident = createHomeAvatar({ seated: false });
  animateHomeAvatar(resident, Math.PI / 2, true);
  const angles = resident.userData.walkJoints.map(
    ({ joint }) => joint.rotation.x,
  );
  assert.ok(angles.some((a) => a > 0));
  assert.ok(angles.some((a) => a < 0));
  animateHomeAvatar(resident, Math.PI / 2, false);
  assert.ok(
    resident.userData.walkJoints.every(({ joint }) => joint.rotation.x === 0),
  );
  disposeHomeAvatar(resident);
});
