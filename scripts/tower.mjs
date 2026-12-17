// Offline render. Only WebP files are loaded by the site.
import * as T from "./three.module.js";
const renderer = new T.WebGLRenderer({
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
});
renderer.setSize(960, 800);
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(29, 1.2, 0.1, 100);
cam.position.set(6.5, 3.35, 10.3);
cam.lookAt(0, 0, 0);
const metal = (c, r = 0.38, m = 0.42) =>
  new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
const black = metal(0x131922),
  steel = metal(0x495364),
  edge = metal(0x84959f),
  pcb = metal(0x0b171a),
  voidM = metal(0x010304),
  glass = new T.MeshPhysicalMaterial({
    color: 0xbdeeff,
    opacity: 0.105,
    transparent: true,
    metalness: 0.2,
    roughness: 0.08,
    depthWrite: false,
  });
const neon = new T.MeshBasicMaterial(),
  glow = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.18,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
const obj = (g, m, x, y, z, parent = scene) => {
  const o = new T.Mesh(g, m);
  o.position.set(x, y, z);
  parent.add(o);
  return o;
};
const box = (x, y, z, w, h, d, m, parent) =>
  obj(new T.BoxGeometry(w, h, d), m, x, y, z, parent);
const ring = (x, y, z, r, t, m, parent) =>
  obj(new T.TorusGeometry(r, t, 8, 64), m, x, y, z, parent);
const disk = (x, y, z, r, m, parent) =>
  obj(new T.CircleGeometry(r, 64), m, x, y, z, parent);
const rotors = [];
function fan(x, y, z, angle, s) {
  const group = new T.Group();
  scene.add(group);
  group.position.set(x, y, z);
  group.rotation.y = angle;
  group.scale.setScalar(s);
  box(0, 0, -0.06, 1.4, 1.4, 0.13, black, group);
  disk(0, 0, 0.01, 0.68, voidM, group);
  disk(0, 0, 0.02, 0.61, glow, group);
  const rotor = new T.Group();
  group.add(rotor);
  rotors.push(rotor);
  const path = new T.Shape();
  path.moveTo(0, 0.095);
  path.bezierCurveTo(-0.25, 0.38, -0.13, 0.61, 0.06, 0.585);
  path.quadraticCurveTo(0.19, 0.565, 0.21, 0.505);
  path.quadraticCurveTo(0.015, 0.36, 0.075, 0.11);
  const blade = new T.ExtrudeGeometry(path, {
    depth: 0.012,
    bevelSegments: 2,
    bevelSize: 0.011,
    bevelThickness: 0.01,
  });
  for (let i = 0; i < 9; i++) {
    let b = obj(blade, steel, 0, 0, 0.07, rotor);
    b.rotation.z = (i * Math.PI * 2) / 9;
    b.rotateY(0.27);
  }
  for (const r of [0.61, 0.645]) ring(0, 0, 0.16, r, 0.012, neon, group);
  ring(0, 0, 0.15, 0.62, 0.056, glow, group);
  disk(0, 0, 0.16, 0.182, black, group);
  ring(0, 0, 0.17, 0.165, 0.006, edge, group);
  disk(0, 0, 0.18, 0.064, steel, group);
  for (let i of [-0.625, 0.625])
    for (let j of [-0.625, 0.625]) disk(i, j, 0.025, 0.035, edge, group);
  return group;
}
scene.add(new T.HemisphereLight(0xd2eaff, 0x546284, 1.45));
for (const [x, y, z, color, i] of [
  [3, 8, 3, 0xc9e7ff, 3.5],
  [-4, 3, 3, 0xc8dbff, 1.8],
  [2, 0, -5, 0xa0eeff, 3],
]) {
  let l = new T.DirectionalLight(color, i);
  l.position.set(x, y, z);
  scene.add(l);
}
const light = new T.PointLight(0x00ffc8, 6, 6);
light.position.set(1, 0.2, 1);
scene.add(light);
for (const y of [-2.33, 2.33]) box(0, y, 0, 4.82, 0.14, 2.48, black);
for (const x of [-2.34, 2.34])
  for (const z of [-1.16, 1.16]) {
    box(x, 0, z, 0.125, 4.65, 0.135, steel);
    box(x * 0.88, -2.48, z * 0.82, 0.48, 0.2, 0.36, black);
  }
box(0, 0, -1.15, 4.7, 4.6, 0.13, black);
box(-2.32, 0, 0, 0.11, 4.6, 2.3, pcb);
for (let i = 0; i < 42; i++)
  box(i * 0.103 - 2.12, 2.405, 0, 0.051, 0.014, 2, voidM);
for (let j = 0; j < 3; j++)
  box(-1.8 + j * 0.3, 2.42, 1.1, 0.18, 0.02, 0.08, edge);
for (let i = -1; i <= 1; i++) fan(2.125, i * 1.475, 0, Math.PI / 2, 1.045);
fan(-1.53, 1.22, -0.56, 0, 0.92);
box(-0.35, -1.91, 0, 3.94, 0.7, 2.29, black);
for (let i = 0; i < 49; i++)
  box(-2.15 + 0.051 * i, -1.91, 1.151, 0.024, 0.44, 0.012, voidM);
box(-0.33, -1.57, 1.15, 3.88, 0.016, 0.02, neon);
box(-0.36, 0.25, -0.96, 3.52, 3.82, 0.12, pcb);
for (let i = 0; i < 17; i++) {
  box(-0.4, 1.83 - i * 0.17, -0.884, 3.28, 0.015, 0.018, steel);
  box(1.25, 1.83 - i * 0.17, -0.821, 0.12, 0.09, 0.08, black);
}
for (let i = 0; i < 20; i++)
  box(-1.03 + i * 0.055, 1.74, -0.76, 0.035, 0.45, 0.25, steel);
for (let i = 0; i < 4; i++) {
  box(0.63 + i * 0.136, 0.97, -0.61, 0.101, 1.53, 0.43, black);
  box(0.63 + i * 0.136, 0.98, -0.375, 0.052, 1.41, 0.028, i % 2 ? neon : edge);
}
box(-0.22, 0.91, -0.57, 0.99, 0.99, 0.7, black);
disk(-0.22, 0.91, -0.208, 0.49, steel);
disk(-0.22, 0.91, -0.197, 0.425, voidM);
ring(-0.22, 0.91, -0.18, 0.417, 0.021, neon);
function textPanel(str, w, h, x, y, z) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.font = "900 87px Arial";
  ctx.fillText(str, 256, 97);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  obj(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true }),
    x,
    y,
    z,
  );
}
textPanel("NX.", 0.97, 0.35, -0.22, 0.91, -0.16);
for (let i = 0; i < 2; i++) {
  const curve = new T.CatmullRomCurve3(
    [
      [-0.5 + i * 0.18, 1.24, -0.3],
      [-0.95 + i * 0.15, 1.46, 0.37],
      [-0.8 + i * 0.17, 1.96, 0.64],
      [0.36 + i * 0.17, 2.1, 0.51],
      [1.28 + i * 0.19, 2.16, 0.26],
    ].map((v) => new T.Vector3(...v)),
  );
  obj(new T.TubeGeometry(curve, 52, 0.065, 10), black, 0, 0, 0);
}
const gpu = new T.Group();
scene.add(gpu);
box(-0.32, -0.48, -0.07, 3.72, 0.64, 1.87, black, gpu);
box(-0.32, -0.14, -0.07, 3.75, 0.043, 1.9, steel, gpu);
for (let i = 0; i < 72; i++)
  box(-2.1 + i * 0.049, -0.416, 0.88, 0.021, 0.315, 0.036, steel, gpu);
box(-0.32, -0.68, 0.909, 3.71, 0.22, 0.06, black, gpu);
box(-0.32, -0.77, 0.96, 3.66, 0.023, 0.025, neon, gpu);
for (let i = 0; i < 4; i++)
  box(0.73 + 0.09 * i, -1.16, 0.985, 0.055, 0.82, 0.07, steel);
box(0, 0, 1.238, 4.6, 4.55, 0.008, glass);
box(2.409, 0, 0, 0.01, 4.58, 2.34, glass);
for (const x of [-2.31, 2.31])
  for (const y of [-2.22, 2.22]) disk(x, y, 1.25, 0.044, edge);
for (let i = 0; i < 10; i++)
  box(-1.65 + i * 0.23, -1.3, -0.69, 0.14, 0.17, 0.45, steel);
const reflection = new T.MeshBasicMaterial({
  color: 0xc4f6ff,
  transparent: true,
  opacity: 0.045,
  depthWrite: false,
});
const pane = new T.Shape();
pane.moveTo(-2.25, 2.25);
pane.lineTo(0.4, 2.25);
pane.lineTo(-1.6, -2.25);
pane.lineTo(-2.25, -2.25);
obj(new T.ShapeGeometry(pane), reflection, 0, 0, 1.25);
window.renderTower = (tier, t) => {
  const color = [0x55bcff, 0x48ffd1, 0xbc94ff][tier];
  neon.color.setHex(color);
  glow.color.setHex(color);
  light.color.setHex(color);
  gpu.scale.x = 0.88 + 0.052 * tier;
  gpu.position.x = (gpu.scale.x - 1) * 2.1;
  rotors.forEach((r, i) => (r.rotation.z = (t * Math.PI * 2) / 9 + i * 0.43));
  renderer.render(scene, cam);
  return renderer.domElement.toDataURL();
};
