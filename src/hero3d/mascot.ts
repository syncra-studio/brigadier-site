import {
  CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, ExtrudeGeometry, Float32BufferAttribute, Group, LatheGeometry,
  Mesh, MeshBasicMaterial, MeshPhysicalMaterial, RepeatWrapping, SphereGeometry, TorusGeometry, Vector2, Vector3,
  type BufferGeometry, type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

// The cast (variant b): lead = Starred chevron, then Anchor, Cog, Star, Crown, in the app's --color-glyph-5/7/6/1/4.
export const colors = [0xf0b135, 0xf87966, 0x4ba3f7, 0xb58bf9, 0x68cb6e];

// Each worker's glyph from the app's worker-glyphs.tsx on its 16-unit grid: [base (45% tone), mark (full tone)].
const glyphs = [
  ['M1.12 12.44L7.12 7.44L8.88 9.56L2.88 14.56ZM8.88 7.44L14.88 12.44L13.12 14.56L7.12 9.56ZM8 8.5L7.12 7.44L8 6.71L8.88 7.44Z',
    'M8 1.3L9 4.12L11.99 4.2L9.62 6.03L10.47 8.9L8 7.2L5.53 8.9L6.38 6.03L4.01 4.2L7 4.12Z'],
  ['M1.5 8.5H4.25A3.75 3.75 0 0 0 11.75 8.5H14.5A6.5 6.5 0 0 1 1.5 8.5Z',
    'M6.75 1.5L9.25 1.5L9.25 13.5L6.75 13.5ZM4 3.5L12 3.5L12 5.75L4 5.75Z'],
  ['M15.16 6.58L15.16 9.42L13.1 9.01L12.32 10.89L14.07 12.06L12.06 14.07L10.89 12.32L9.01 13.1L9.42 15.16L6.58 15.16L6.99 13.1L5.11 12.32L3.94 14.07L1.93 12.06L3.68 10.89L2.9 9.01L0.84 9.42L0.84 6.58L2.9 6.99L3.68 5.11L1.93 3.94L3.94 1.93L5.11 3.68L6.99 2.9L6.58 0.84L9.42 0.84L9.01 2.9L10.89 3.68L12.06 1.93L14.07 3.94L12.32 5.11L13.1 6.99ZM8 5.4a2.6 2.6 0 1 0 0 5.2a2.6 2.6 0 1 0 0-5.2Z',
    'M8 5.4a2.6 2.6 0 1 1 0 5.2a2.6 2.6 0 1 1 0-5.2Z'],
  ['M8 1.2L9.76 6.17L15.04 6.31L10.85 9.53L12.35 14.59L8 11.6L3.65 14.59L5.15 9.53L0.96 6.31L6.24 6.17Z',
    'M8 8.6L8 1.2L9.76 6.17ZM8 8.6L15.04 6.31L10.85 9.53ZM8 8.6L12.35 14.59L8 11.6ZM8 8.6L3.65 14.59L5.15 9.53ZM8 8.6L0.96 6.31L6.24 6.17Z'],
  ['M1.5 4L5 7.5L8 2L11 7.5L14.5 4L13.5 11H2.5Z', 'M2.5 12L13.5 12L13.5 14.5L2.5 14.5Z'],
];

// Arm poses from the cast sheet, [shoulder x, shoulder z, elbow x, elbow z] for the arm at x < 0 and at x > 0,
// z angles positive outward (fitted with a small search so each mitten lands where the cast sheet has it). Lead: clipboard; Anchor: fist raised; Cog: hands on hips; Star: salute; Crown: arms folded.
type Pose = [number, number, number, number];
const relaxed: Pose = [-.1, .45, -.3, -.05];
const poses: [Pose, Pose][] = [
  [relaxed, [-.5, .7, -1.4, -.7]],
  [[-.6, .6, -2.2, .1], relaxed],
  [[0, 1.05, 0, -2], [0, 1.05, 0, -2]],
  [[-2.3, .2, -.2, -1.3], relaxed],
  [[-1.4, -.3, -.1, -1], [-1.5, -.3, -.1, -1]],
];

export function part(parent: Group, geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

const outline = (profile: number[][], points: number) => new CatmullRomCurve3(profile.map(([r, y]) => new Vector3(r, y, 0)))
  .getPoints(points).map(p => new Vector2(Math.max(0, p.x), p.y));
const turned = (profile: number[][], points = 56) => new LatheGeometry(outline(profile, points), 64);

// The flared coat, in cast-sheet units (1 = 200 px of cast-lineup.png): hem at .52, narrowing to the kepi at 1.8.
const profile = [[0, .46], [.56, .46], [.66, .5], [.665, .56], [.64, .78], [.58, 1.08], [.49, 1.44], [.4, 1.66], [.31, 1.8], [.2, 1.86], [0, 1.88]];
// The coat's radius at a height, read off the same smooth outline the lathe turns (above the hem).
const flank = outline(profile, 400).filter(p => p.y > .56);
const radiusAt = (y: number) => {
  for (let i = 1; i < flank.length; i++) {
    const a = flank[i - 1], b = flank[i];
    if (y <= b.y) return a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y);
  }
  return 0;
};

// Felt: a fine flocked grain, as a bump map shared by every cloth part.
function feltGrain() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9000; i++) {
    const v = random() > .5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${.05 + random() * .12})`;
    ctx.beginPath();
    ctx.arc(random() * 256, random() * 256, .6 + random() * 2.2, 0, 2 * Math.PI);
    ctx.fill();
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(6, 3);
  return texture;
}

const svg = new SVGLoader();
// One flat glyph path extruded, centred, y up, front face at z = 0, bent round the coat at each height (centre at height y).
function emblem(d: string, depth: number, y: number, scale: number) {
  const shapes = svg.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap(p => SVGLoader.createShapes(p));
  const geometry = new ExtrudeGeometry(shapes, {depth, bevelEnabled: true, bevelThickness: .16, bevelSize: .12, bevelSegments: 2, curveSegments: 10});
  geometry.translate(-8, -8, 0);
  // Turned half a turn about x: y up and the extrusion behind the face, without flipping the winding.
  geometry.scale(scale, -scale, -scale);
  const pos = geometry.attributes.position, normal = geometry.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), bend = radiusAt(y + pos.getY(i));
    pos.setZ(i, pos.getZ(i) - (bend - Math.sqrt(bend * bend - x * x)));
    // Turn the flat normals with the bend, so each face stays smooth instead of breaking into facets.
    const a = Math.asin(x / bend), nx = normal.getX(i), nz = normal.getZ(i);
    normal.setXYZ(i, nx * Math.cos(a) + nz * Math.sin(a), normal.getY(i), nz * Math.cos(a) - nx * Math.sin(a));
  }
  return geometry;
}

export function makeBrigade() {
  const grain = feltGrain();
  const sphere = new SphereGeometry(1, 36, 24);
  const body = turned(profile, 400);
  const pos = body.attributes.position;
  const occlusion = [];
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const underCap = Math.exp(-((y - 1.78) ** 2) / .006);
    const underHem = Math.exp(-(y - .46) * 9);
    const shade = (1 - .55 * underCap) * (1 - .6 * underHem);
    occlusion.push(shade, shade, shade);
  }
  body.setAttribute('color', new Float32BufferAttribute(occlusion, 3));

  const hem = new TorusGeometry(.66, .026, 12, 72).rotateX(Math.PI / 2);
  const kepi = turned([[0, 0], [.35, 0], [.37, .04], [.38, .27], [.37, .32], [.32, .35], [0, .355]]);
  const crown = new TorusGeometry(.355, .022, 10, 64).rotateX(Math.PI / 2);
  const band = turned([[.36, -.01], [.385, .01], [.387, .11], [.37, .125]]);
  // The visor: a thin glossy half-disc that juts out over the eyes and dips at its edge.
  const visor = sphere.clone();
  const vp = visor.attributes.position;
  for (let i = 0; i < vp.count; i++) {
    const x = vp.getX(i), z = vp.getZ(i);
    vp.setXYZ(i, x * .37, vp.getY(i) * .02 - .06 * x * x - .07 * z, .3 + z * .14);
  }
  visor.computeVertexNormals();
  const leg = turned([[.12, 0], [.125, .14], [.115, .26]], 8);
  const upper = new CapsuleGeometry(.145, .2, 8, 20);
  const fore = new CapsuleGeometry(.135, .12, 8, 20);
  const cuff = new TorusGeometry(.135, .04, 10, 28).rotateX(Math.PI / 2);
  const mitten = new SphereGeometry(.14, 24, 16);
  const shaft = turned([[0, .08], [.16, .08], [.165, .42], [.18, .45], [.165, .48], [0, .48]], 24);
  const foot = sphere;
  const sole = new RoundedBoxGeometry(.37, .07, .54, 2, .03);
  const tab = new RoundedBoxGeometry(.24, .06, .2, 2, .026);

  const leather = new MeshPhysicalMaterial({color: 0x5a3522, roughness: .3, clearcoat: .8, clearcoatRoughness: .22});
  // The kepi's band and visor: near-black brown leather, darker than the boots.
  const strap = new MeshPhysicalMaterial({color: 0x24160f, roughness: .3, clearcoat: .8, clearcoatRoughness: .2});
  const soleBlack = new MeshPhysicalMaterial({color: 0x17100c, roughness: .6});
  const eyes = new MeshPhysicalMaterial({color: 0x1a0f0a, roughness: .12, clearcoat: 1, clearcoatRoughness: .05});
  const glint = new MeshBasicMaterial({color: 0xf2ece4});
  const brass = new MeshPhysicalMaterial({color: 0xb8925a, metalness: .8, roughness: .3});
  const board = new MeshPhysicalMaterial({color: 0x6a3f24, roughness: .5, clearcoat: .5});
  const paper = new MeshPhysicalMaterial({color: 0xeee0c4, roughness: .9});
  const nickel = new MeshPhysicalMaterial({color: 0xc9ccd2, metalness: .85, roughness: .26});

  return colors.map((color, index) => {
    const tone = new Color(color);
    // Felt: matte, flocked, with a soft sheen in the glyph's own tone.
    // The felt is a muted version of the glyph's tone (brick, denim, mustard), so the glossy emblem stands out from it.
    const muted = tone.clone().lerp(new Color().setScalar(tone.r * .3 + tone.g * .59 + tone.b * .11), .1);
    const felt = (shade: number) => new MeshPhysicalMaterial({color: muted.clone().multiplyScalar(shade), roughness: .95,
      bumpMap: grain, bumpScale: .8, sheen: .8, sheenColor: tone.clone().multiplyScalar(.9), sheenRoughness: .5});
    const cloth = felt(.55), deep = felt(.34), dark = felt(.12);
    // Mittens: a dark brown felt with a hint of the coat's tone, as on the cast sheet.
    dark.color.lerp(new Color(0x1e130d), .8);
    // The glyph's 45% tone as a deeper glossy resin under the full-tone enamel mark, both raised off the felt.
    // Base depth per character as on the cast sheet: deep red arc and navy ring, a warmer chevron and a bright crown.
    // Little environment light on them: the coat leans back, and the room's ceiling would veil them grey.
    const hsl = tone.getHSL({h: 0, s: 0, l: 0});
    const resin = new MeshPhysicalMaterial({color: new Color().setHSL(hsl.h - .02, Math.min(1, hsl.s * 1.3), hsl.l * [.5, .3, .3, .3, .62][index]),
      roughness: .42, clearcoat: .35, clearcoatRoughness: .3, emissive: tone, emissiveIntensity: .05, envMapIntensity: .2});
    const enamel = new MeshPhysicalMaterial({color: new Color().setHSL(hsl.h, Math.min(1, hsl.s * 1.1), hsl.l * .95), roughness: .34, clearcoat: .5,
      clearcoatRoughness: .18, emissive: tone, emissiveIntensity: .32, envMapIntensity: .2});
    const boots = leather.clone();
    boots.color.lerp(tone.clone().multiplyScalar(.16), .45);
    const root = new Group();
    const figure = new Group();
    root.add(figure);
    // Everything below is in cast-sheet units; this scales the toy to the tiles.
    const toy = new Group();
    toy.scale.setScalar(.74);
    figure.add(toy);

    const shell = cloth.clone();
    shell.vertexColors = true;
    part(toy, body, shell);
    part(toy, hem, dark, 0, .5, 0);
    for (const side of [-1, 1]) {
      part(toy, leg, cloth, side * .2, .3, 0);
      const boot = new Group();
      boot.position.set(side * .24, 0, .05);
      boot.rotation.y = side * .16;
      toy.add(boot);
      part(boot, shaft, boots);
      part(boot, foot, boots, 0, .14, .1).scale.set(.18, .12, .26);
      part(boot, sole, soleBlack, 0, .035, .08);
      // The epaulette, with its button, lies on the slope of the shoulder.
      const t = part(toy, tab, deep, side * .43, 1.53, .06);
      t.rotation.z = side * -.62;
      part(toy, sphere, brass, side * .35, 1.6, .12).scale.setScalar(.03);
    }

    // The glyph worn proud on the chest, bent to the coat and leaning back with its slope.
    const chest = new Group();
    // Crown wears its emblem lower, under its folded arms.
    const y = [1.06, 1.05, 1.05, 1.05, .95][index], r = radiusAt(y);
    chest.position.set(0, y, r + .045);
    chest.rotation.x = -.22;
    toy.add(chest);
    const [base, mark] = glyphs[index];
    const size = index ? 1 / 18 : 1 / 17;
    part(chest, emblem(base, .5, y, size), resin);
    part(chest, emblem(mark, .8, y, size), enamel, 0, 0, .018);

    for (const [side, pose] of [[-1, poses[index][0]], [1, poses[index][1]]] as const) {
      const shoulder = new Group();
      shoulder.position.set(side * .48, 1.46, .04);
      shoulder.rotation.set(pose[0], 0, side * pose[1]);
      toy.add(shoulder);
      part(shoulder, upper, cloth, 0, -.2, 0);
      const elbow = new Group();
      elbow.position.y = -.42;
      elbow.rotation.set(pose[2], 0, side * pose[3]);
      shoulder.add(elbow);
      part(elbow, sphere, cloth).scale.setScalar(.14);
      part(elbow, fore, cloth, 0, -.1, 0);
      part(elbow, cuff, deep, 0, -.22, 0);
      const hand = part(elbow, mitten, dark, 0, -.34, 0);
      hand.scale.set(1, 1.05, .9);
      if (index === 0 && side === 1) {
        // The lead holds its clipboard up beside it, clear of its emblem.
        // Upright and facing out, as on the cast sheet, its lower inner corner in the mitten.
        const clipboard = new Group();
        toy.updateMatrixWorld(true);
        clipboard.position.copy(toy.worldToLocal(hand.getWorldPosition(new Vector3()))).add(new Vector3(.16, .16, .02));
        clipboard.rotation.set(-.08, -.35, -.06);
        toy.add(clipboard);
        part(clipboard, new RoundedBoxGeometry(.42, .54, .035, 3, .03), board);
        part(clipboard, new RoundedBoxGeometry(.36, .46, .012, 2, .006), paper, 0, -.02, .022);
        part(clipboard, new RoundedBoxGeometry(.15, .05, .03, 3, .012), nickel, 0, .24, .034);
        part(clipboard, new TorusGeometry(.022, .009, 10, 24), nickel, 0, .275, .034);
      }
    }

    const face = new Group();
    toy.add(face);
    const lids = new Group();
    lids.position.y = 1.69;
    face.add(lids);
    const eyeZ = Math.sqrt(radiusAt(1.69) ** 2 - .12 ** 2);
    for (const side of [-1, 1]) {
      const eye = part(lids, sphere, eyes, side * .12, 0, eyeZ - .02);
      eye.scale.set(.068, .08, .045);
      eye.rotation.set(-.2, side * .3, 0);
      const dot = part(lids, sphere, glint, side * .12 + .018, .026, eyeZ + .016);
      dot.scale.set(.016, .02, .008);
    }

    const cap = new Group();
    face.add(cap);
    cap.position.set(0, 1.77, -.01);
    cap.rotation.set(-.1, 0, [.0, .06, -.05, .05, -.06][index]);
    part(cap, kepi, cloth);
    part(cap, crown, deep, 0, .325, 0);
    part(cap, band, strap);
    part(cap, visor, strap, 0, .02, .05);
    return {root, figure, face, lids};
  });
}
