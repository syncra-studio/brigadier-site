import {
  AdditiveBlending, CatmullRomCurve3, Group, Mesh, MeshBasicMaterial, PlaneGeometry,
  SphereGeometry, TubeGeometry, Vector3, type Color, type Texture,
} from 'three';

const segments = 96;

export function makeRoute(points: Vector3[], tint: Color, glow: Texture, trunk = false) {
  const group = new Group();
  const curve = new CatmullRomCurve3(points);
  const radius = trunk ? .021 : .016;

  // The low-current filament stays visible for the entire loop. Light travels over it.
  if (!trunk) {
    const idle = new MeshBasicMaterial({color: tint.clone().multiplyScalar(.45)});
    group.add(new Mesh(new TubeGeometry(curve, segments, radius, 8, false), idle));
  }
  const tube = new TubeGeometry(curve, segments, radius * 1.15, 8, false);
  const filament = new MeshBasicMaterial({color: tint.clone().multiplyScalar(trunk ? 4.8 : 2.55), transparent: true, depthWrite: false});
  const live = new Mesh(tube, filament);
  group.add(live);

  // A narrow pool of amber on the floor stays continuous even for subpixel filaments.
  const spill = new PlaneGeometry(1, 1, segments, 1);
  const point = new Vector3(), tangent = new Vector3();
  for (let i = 0; i <= segments; i++) {
    curve.getPointAt(i / segments, point);
    curve.getTangentAt(i / segments, tangent);
    for (let row = 0; row < 2; row++) {
      const vertex = i + row * (segments + 1);
      const offset = (row === 0 ? 1 : -1) * .105;
      spill.attributes.position.setXYZ(vertex, point.x + offset * tangent.z, .012, point.z - offset * tangent.x);
      spill.attributes.uv.setX(vertex, .5);
    }
  }
  const halo = new Mesh(spill, new MeshBasicMaterial({
    color: tint, map: glow, transparent: true, blending: AdditiveBlending, depthWrite: false,
  }));
  group.add(halo);
  const pulse = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({map: glow, color: tint, transparent: true, blending: AdditiveBlending, depthWrite: false}));
  pulse.scale.setScalar(trunk ? .61 : .43);
  const spark = new Mesh(new SphereGeometry(trunk ? .040 : .031, 16, 10),
    new MeshBasicMaterial({color: 0xffe0a3, transparent: true, depthWrite: false}));
  spark.material.color.multiplyScalar(5);
  group.add(pulse, spark);

  function draw(growth: number, light: number, travel: number) {
    const count = Math.round(growth * segments);
    live.visible = count > 0 && light > .002;
    tube.setDrawRange(0, count * 8 * 6);
    spill.setDrawRange(0, count * 6);
    halo.visible = live.visible;
    halo.material.opacity = light * .24;
    filament.opacity = light;
    pulse.visible = spark.visible = live.visible && travel > 0 && travel < 1;
    if (pulse.visible) {
      curve.getPointAt(travel, pulse.position);
      pulse.position.y += .013;
      spark.position.copy(pulse.position);
      spark.position.y += .012;
      const intensity = Math.min(1, travel * 18, (1 - travel) * 18) * light;
      pulse.material.opacity = spark.material.opacity = intensity;
    }
  }
  return {group, draw};
}
