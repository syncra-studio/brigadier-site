import {
  ACESFilmicToneMapping, AdditiveBlending, PCFShadowMap, CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, Group,
  HemisphereLight, LinearMipmapLinearFilter, MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial, Shape, ShapeGeometry, Vector2, Vector3, WebGLRenderer,
  type BufferGeometry, type Material, type Object3D, type Texture,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { colors, makeBrigade, part } from './mascot';
import { makeRoute } from './routes';

const stillTime = 3.28;
const tau = 2 * Math.PI;
const ease = (t: number, a: number, b: number) => MathUtils.smoothstep(t, a, b);

function disposeMeshes(root: Object3D) {
  const resources = new Set<BufferGeometry | Material | Texture>();
  root.traverse(object => {
    const mesh = object as Mesh;
    if (!mesh.isMesh) return;
    resources.add(mesh.geometry);
    resources.add(mesh.material as Material);
    const grain = (mesh.material as MeshPhysicalMaterial).bumpMap;
    if (grain) resources.add(grain);
  });
  for (const resource of resources) resource.dispose();
}

function radialTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [stop, alpha] of [[0, 1], [.14, .93], [.38, .43], [.68, .11], [1, 0]]) {
    g.addColorStop(stop, `rgba(255,255,255,${alpha})`);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new CanvasTexture(canvas);
}

function tileShape() {
  const s = new Shape();
  const x = .85, z = .69, r = .22;
  s.moveTo(-x+r, -z); s.lineTo(x-r, -z); s.quadraticCurveTo(x, -z, x, -z+r);
  s.lineTo(x, z-r); s.quadraticCurveTo(x, z, x-r, z); s.lineTo(-x+r, z);
  s.quadraticCurveTo(-x, z, -x, z-r); s.lineTo(-x, -z+r); s.quadraticCurveTo(-x,-z,-x+r,-z);
  return s;
}

function tileGeometry(shape: Shape) {
  const geometry = new ExtrudeGeometry(shape, {depth: .106, bevelThickness: .032, bevelSize: .032, bevelSegments: 4, curveSegments: 12});
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, .047, 0);
  return geometry;
}

export function mountHero(container: HTMLElement): () => void {
  const canvas = document.createElement('canvas');
  let renderer: WebGLRenderer;
  try {
    const context = canvas.getContext('webgl2', {alpha: false, antialias: true, powerPreference: 'low-power'});
    if (!context || context.isContextLost()) return () => {};
    renderer = new WebGLRenderer({canvas, context});
  } catch {
    return () => {};
  }
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none';
  const scene = new Scene();
  scene.background = new Color(0x0b0b0c);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = .89;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const room = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(room, .04);
  room.dispose();
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = .14;
  const camera = new PerspectiveCamera(26, 1, .1, 100);
  scene.add(new HemisphereLight(0xe0ebff, 0xae7442, .24));
  const key = new DirectionalLight(0xffdab0, 2.6);
  key.position.set(5.1, 4.3, 2.65);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  Object.assign(key.shadow.camera, {left: -5.8, right: 5.8, top: 5, bottom: -5, near: .5, far: 24});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -.00025;
  key.shadow.normalBias = .012;
  key.shadow.radius = 3;
  key.shadow.intensity = .67;
  const rim = new DirectionalLight(0xc1e7ff, 2.2);
  rim.position.set(-3.8, 1.8, -4.9);
  const fill = new DirectionalLight(0xffdec0, .56);
  fill.position.set(-4.3, 2.1, 3.2);
  scene.add(key, rim, fill);

  const composer = renderer.extensions.has('EXT_color_buffer_float') ? new EffectComposer(renderer) : null;
  const bloom = composer && new UnrealBloomPass(new Vector2(1, 1), .18, .14, 1.18);
  const output = composer && new OutputPass();
  if (composer && bloom && output) {
    output.needsSwap = false;
    composer.readBuffer.samples = Math.min(4, renderer.capabilities.maxSamples);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(bloom);
    composer.addPass(output);
  }

  const floor = new Mesh(new PlaneGeometry(140, 140), new ShaderMaterial({
    uniforms: {base: {value: composer ? new Color(0x1e1e1f) : scene.background}},
    vertexShader: `varying vec2 p; void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `varying vec2 p; uniform vec3 base;
      void main(){vec2 a=(p-vec2(-1.,.3))/vec2(4.,3.);vec2 b=(p-vec2(2.,-1.))/vec2(3.2,2.6);
      gl_FragColor=vec4(base+vec3(.003,.002,.001)*exp(-dot(a,a))+vec3(.001,.002,.003)*exp(-dot(b,b)),1.);
      #include <colorspace_fragment>
      }`,
  }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const glow = radialTexture();
  const leadSize = 1.19, leadTile = 1.31;
  const brigade = makeBrigade();
  const outline = tileShape();
  const deck = tileGeometry(outline);
  const edging = new ExtrudeGeometry(outline, {depth: .011, bevelEnabled: true, bevelThickness: .003, bevelSize: .003, bevelSegments: 2, curveSegments: 12});
  edging.rotateX(-Math.PI / 2);
  edging.scale(1.039, 1, 1.049);
  const glass = new MeshPhysicalMaterial({color: 0x302b27, metalness: .42, roughness: .32,
    clearcoat: .78, clearcoatRoughness: .28});
  const plane = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const shade = new MeshBasicMaterial({color: 0x000000, map: glow, transparent: true, opacity: .88, depthWrite: false});
  const amber = new Color(0xff921e);
  const lamps = brigade.map(({root, figure}, i) => {
    scene.add(root);
    part(root, deck, glass).receiveShadow = true;
    const color = i ? colors[i] : amber;
    const edge = new MeshPhysicalMaterial({color, metalness: .72, roughness: .2, emissive: color, emissiveIntensity: .85});
    part(root, edging, edge, 0, .148);
    const lowerEdge = edge.clone();
    lowerEdge.emissiveIntensity = .15;
    part(root, edging, lowerEdge, 0, .048);
    const port = new MeshBasicMaterial({color: amber, map: glow, blending: AdditiveBlending, transparent: true, opacity: .37, depthWrite: false});
    const socket = part(root, plane, port, 0, .131, .726);
    socket.rotation.x = Math.PI / 2;
    socket.scale.set(.42, 1, .095);
    figure.traverse(object => {
      if ((object as Mesh).isMesh) object.castShadow = object.receiveShadow = true;
    });
    part(root, plane, shade, .03, .009, .04).scale.set(2.54, 1, 2.13);
    const contact = part(root, plane, shade, 0, .189, .006);
    contact.scale.set(1.55, 1, 1.13);
    contact.renderOrder = 2;
    figure.position.y = .184;
    return edge;
  });
  // All five glass tops share one low-resolution planar reflection.
  const reflection = composer && new Reflector(new ShapeGeometry(outline), {
    color: 0x60524a, textureWidth: 512, textureHeight: 320, multisample: 0,
  });
  if (reflection) {
    reflection.rotation.x = -Math.PI / 2;
    reflection.position.y = .187;
    const surface = reflection.material as ShaderMaterial;
    const reflected = reflection.getRenderTarget().texture;
    reflected.generateMipmaps = true;
    reflected.minFilter = LinearMipmapLinearFilter;
    surface.fragmentShader = surface.fragmentShader.replace('texture2DProj( tDiffuse, vUv )',
      'textureLod(tDiffuse, vUv.xy / vUv.w, 1.35)');
    surface.transparent = true;
    surface.depthWrite = false;
    surface.blending = AdditiveBlending;
    reflection.renderOrder = 1;
    scene.add(reflection);
  }
  const routes: ReturnType<typeof makeRoute>[] = [];
  const at = (x: number, z: number) => new Vector3(x, .032, z);
  let compact: boolean | undefined;
  function layout(portrait: boolean) {
    compact = portrait;
    const leadZ = portrait ? 3.25 : 2.84;
    // Orange and mint sit wide. Blue and lilac share the back row.
    const outerX = portrait ? 2.12 : 3.67;
    const innerX = portrait ? .99 : 1.39;
    const xs = [0, -outerX, -innerX, innerX, outerX];
    const zs = [leadZ, -.38, -2.19, -2.19, -.38];
    for (const route of routes) { scene.remove(route.group); disposeMeshes(route.group); }
    routes.length = 0;
    for (let i = 0; i < brigade.length; i++) {
      const {root} = brigade[i];
      const scale = i === 0 ? leadTile : 1;
      root.position.set(xs[i], 0, zs[i]);
      root.scale.set(scale, 1, scale);
      if (!i) continue;
      const side = Math.sign(xs[i]);
      const outer = i === 1 || i === 4;
      const x = xs[i];
      const startZ = leadZ - (outer ? .13 : .67);
      const points = [new Vector3(side * leadTile * .88, .09, startZ)];
      if (outer) {
        const bend = portrait ? 1.55 : 1.05;
        points.push(at(side * 1.32, startZ - .27), at(side * (portrait ? 1.62 : 1.84), bend + .17),
          at(side * (outerX - .38), bend), at(x, bend - .25));
      } else {
        points.push(at(side * 1.19, startZ - .48), at(x, .55), at(x, -.8));
      }
      points.push(new Vector3(x, .088, zs[i] + .721));
      routes.push(makeRoute(points, amber, glow));
    }
    if (reflection) {
      const tops = brigade.map(({root}) => new Shape(outline.getPoints(12).map(p =>
        new Vector2(root.position.x + p.x * root.scale.x, -root.position.z + p.y * root.scale.z))));
      reflection.geometry.dispose();
      reflection.geometry = new ShapeGeometry(tops);
    }
    const start = leadZ + leadTile * .721;
    routes.push(makeRoute([new Vector3(0, .09, start), at(0, start + .35),
      at(.085, start + .76), at(.085, start + 1.35)], amber, glow, true));
    for (const route of routes) scene.add(route.group);
  }

  let width = 0, height = 0, distance = 12, pitch = .45, aimZ = 0;
  let px = 0, py = 0, driftX = 0, driftY = 0;
  let visible = false, disposed = false, frame = 0, previous = 0, time = 0;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const frozen = () => motion.matches || document.documentElement.classList.contains('paused');

  function draw(t: number) {
    const phase = t * tau / 12;
    let turn = 0;
    for (let i = 0; i < brigade.length; i++) {
      const {figure, face, lids} = brigade[i];
      const breathe = Math.sin(phase * 3 + i * 1.28) * .009;
      const width = (1 - breathe * .42) * (i === 0 ? leadSize / leadTile : 1);
      figure.scale.set(width, (1.055 + breathe) * (i === 0 ? leadSize : 1), width);
      const blinkT = (t + i * 2.35) % 6;
      lids.scale.y = 1 - .96 * Math.exp(-((blinkT - 1.4) ** 2) / .0026);
      const x = brigade[i].root.position.x;
      figure.rotation.y = i ? -Math.sign(x) * .17 : .10;
      figure.rotation.z = Math.sin(phase * 2 + i) * .009;
      if (i === 0) continue;
      const start = .55 + (i-1)*.31;
      const arrived = start + 2.86;
      const outbound = ease(t, start+.26, arrived);
      const returning = ease(t, 6.18 + (4-i)*.16, 8.45);
      const extent = ease(t, start, start + 1.84) * (1 - returning);
      routes[i-1].draw(extent, 1, returning > 0 ? 1 - returning : outbound);
      const hop = Math.sin(Math.PI * MathUtils.clamp((t-arrived)/.67, 0, 1));
      figure.position.y = .184 + .115 * hop * hop;
      face.rotation.z = Math.sign(x) * .04 * hop;
      lamps[i].emissiveIntensity = .85 + 1.4 * hop;
      turn += Math.sign(x) * (ease(t, arrived-.66, arrived-.19) - ease(t, arrived+.04, arrived+.5));
    }
    brigade[0].face.rotation.y = turn * .12;
    const merged = ease(t, 8.4, 9.8);
    routes[4].draw(merged, 1-ease(t, 9.88, 11.35), ease(t, 8.52, 10.14));
    camera.position.set(driftX * .28, .77 + Math.sin(pitch)*distance + driftY*.14,
      aimZ + Math.cos(pitch)*distance);
    camera.lookAt(0, .77, aimZ);
    if (composer) composer.render(0);
    else renderer.render(scene, camera);
  }

  function tick(now: number) {
    const dt = previous ? (now - previous) / 1000 : 0;
    previous = now;
    time = (time + dt) % 12;
    const follow = 1-Math.exp(-dt*4);
    driftX += (px-driftX)*follow;
    driftY += (py-driftY)*follow;
    draw(time);
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (disposed || !visible || document.hidden || !width || !height) return;
    if (frozen()) {
      driftX = driftY = 0;
      draw(stillTime);
    } else frame = requestAnimationFrame(tick);
  }
  function resize() {
    width = container.clientWidth;
    height = container.clientHeight;
    if (width && height) {
      const aspect = width / height;
      const portrait = aspect < 1.23;
      if (compact !== portrait) layout(portrait);
      pitch = Math.PI * (portrait ? 24 : 20) / 180;
      aimZ = portrait ? .60 : .63;
      const frameHeight = portrait ? Math.max(6.7 / aspect, 7.2) : Math.max(11.5 / aspect, 5.4);
      distance = frameHeight / (2 * Math.tan(camera.fov * Math.PI / 360));
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 760 ? 1.5 : 2));
      renderer.setSize(width, height, false);
      const buffer = renderer.getDrawingBufferSize(new Vector2());
      composer?.setSize(buffer.x, buffer.y);
      bloom?.setSize(buffer.x * .80, buffer.y * .80);
    }
    sync();
  }
  function pointer(e: PointerEvent) {
    if (e.pointerType === 'touch') return;
    const rect = container.getBoundingClientRect();
    px = (e.clientX-rect.left) / rect.width * 2-1;
    py = 1-(e.clientY-rect.top) / rect.height * 2;
  }
  function leave() { px = py = 0; }
  const ro = new ResizeObserver(resize);
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  ro.observe(container);
  io.observe(container);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('demos:pause', sync);
  motion.addEventListener('change', sync);
  container.addEventListener('pointermove', pointer);
  container.addEventListener('pointerleave', leave);

  function cleanup() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener('visibilitychange', sync);
    document.removeEventListener('demos:pause', sync);
    motion.removeEventListener('change', sync);
    container.removeEventListener('pointermove', pointer);
    container.removeEventListener('pointerleave', leave);
    canvas.removeEventListener('webglcontextlost', cleanup);
    canvas.remove();
    if (reflection) {
      scene.remove(reflection);
      reflection.geometry.dispose();
      reflection.dispose();
    }
    disposeMeshes(scene);
    key.shadow.dispose();
    bloom?.dispose();
    output?.dispose();
    composer?.dispose();
    glow.dispose();
    environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  canvas.addEventListener('webglcontextlost', cleanup);
  container.appendChild(canvas);
  resize();
  return cleanup;
}
