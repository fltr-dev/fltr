/**
 * The page's ground: one fixed WebGL canvas with a topographic terrain drawn
 * as contour lines. The camera is a function of scroll position:
 *
 *   hero    low oblique view, the peak ahead, a blue scan ring leaving it
 *   map     straight down, the terrain becomes a dim contour plan under content
 *   route   (#rota, pinned) the camera climbs a path from base camp to summit
 *   end     high oblique over the summit, behind the briefing
 *
 * Elements with [data-anchor="peak" | "camp0".."camp3"] are moved to the screen
 * position of that point. Reduced motion: no clock, the camera still follows
 * scroll but cuts instead of easing between poses.
 */
import {
  CatmullRomCurve3,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShaderMaterial,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  Color,
} from 'three';
import { fbm } from './canvas';
import { clamp } from './pin';

const PEAK = { x: 0.6, z: -2.6 };

/** Height of the (fictional) terrain at x, z. Peaks near 5.5. */
export function height(x: number, z: number) {
  const dx = x - PEAK.x;
  const dz = z - PEAK.z;
  const main = 3.6 * Math.exp(-(dx * dx + dz * dz * 0.8) / 9);
  const ridge = 1 - Math.abs(2 * fbm(x * 0.21 + 3.1, z * 0.21 + 7.7) - 1);
  const n = fbm(x * 0.34 + 11.3, z * 0.34 + 2.9);
  const side =
    1.7 * Math.exp(-((x + 5) ** 2 + (z + 0.5) ** 2) / 6) +
    1.3 * Math.exp(-((x - 5.4) ** 2 + (z - 1.2) ** 2) / 5) +
    1.1 * Math.exp(-((x + 1.5) ** 2 + (z + 8) ** 2) / 9);
  // Fine octaves make the iso-lines wander like surveyed ground, not a lathe.
  const fine = fbm(x * 1.05 + 5.2, z * 1.05 + 1.7) * 0.42 + fbm(x * 2.7 + 9.1, z * 2.7 + 4.4) * 0.09;
  return main * (0.72 + 0.55 * ridge) + side * (0.55 + 0.6 * n) + n * 1.5 + ridge * 0.9 + fine;
}

const vert = /* glsl */ `
  varying vec3 vW;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const frag = /* glsl */ `
  uniform float uDen, uScan, uOp, uGrid, uSpot;
  uniform vec3 uPeak, uMouse, uCam, uSig, uInk, uBg;
  uniform vec2 uFog;
  varying vec3 vW;

  // Anti-aliased iso-line of k at integer values, px pixels wide.
  float iso(float k, float px) {
    float d = abs(fract(k - 0.5) - 0.5) / max(fwidth(k), 1e-4);
    return 1.0 - smoothstep(px * 0.5 - 0.5, px * 0.5 + 0.6, d);
  }

  void main() {
    float k = vW.y * uDen;
    float minor = iso(k, 1.0);
    float major = iso(k / 5.0, 1.4);
    // Relief: light the slope from the upper left so the field reads as 3D.
    vec3 nrm = normalize(cross(dFdx(vW), dFdy(vW)));
    float lit = 0.25 + 0.75 * clamp(dot(nrm, normalize(vec3(-0.5, 0.75, 0.35))), 0.0, 1.0);
    float grid = max(iso(vW.x, 1.0), iso(vW.z, 1.0)) * uGrid;

    float dist = length(vW - uCam);
    float fog = 1.0 - smoothstep(uFog.x, uFog.y, dist);

    float dp = length(vW.xz - uPeak.xz);
    float fade = 1.0 - smoothstep(5.0, 11.0, uScan);
    float ring = exp(-pow((dp - uScan) * 3.0, 2.0)) * fade;
    // The scan itself: one crisp circle draped over the ground.
    float circle = (1.0 - smoothstep(0.3, 1.4, abs(dp - uScan) / max(fwidth(dp), 1e-4))) * fade * step(0.2, uScan);
    float dm = length(vW.xz - uMouse.xz);
    float spot = exp(-dm * dm * 0.4) * uSpot;

    // Where lines crowd below a pixel apart they fade out rather than break into speckle.
    float crowd = 1.0 - smoothstep(0.22, 0.55, fwidth(k));
    float lines = max(minor * (0.42 + 0.45 * spot) * crowd, major * 0.82 * (0.4 + 0.6 * crowd)) * lit;
    float a = (lines + ring * minor * 0.5 * crowd + circle * 0.9 + grid * 0.1) * fog;
    vec3 col = mix(uInk, uSig, clamp(ring * 0.9 + circle + spot * 0.55, 0.0, 1.0));
    vec3 ground = uBg + vec3(0.035, 0.04, 0.05) * lit * fog;
    gl_FragColor = vec4(mix(mix(uBg, ground, uOp), col, clamp(a, 0.0, 1.0) * uOp), 1.0);
  }
`;

type Pose = { pos: Vector3; look: Vector3; fov: number };
const sm = (t: number) => t * t * (3 - 2 * t);

export function mountTerrain(cv: HTMLCanvasElement) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = innerWidth < 900;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
  } catch {
    cv.remove();
    return;
  }
  const css = getComputedStyle(document.documentElement);
  const bg = new Color(css.getPropertyValue('--z0').trim());
  renderer.setClearColor(bg);

  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.1, 60);

  // Terrain mesh, displaced once on the CPU so JS and GPU agree on heights.
  const seg = small ? [150, 170] : [280, 330];
  const geo = new PlaneGeometry(26, 32, seg[0], seg[1]);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, -5);
  const pa = geo.attributes.position;
  let peak = new Vector3(PEAK.x, 0, PEAK.z);
  for (let i = 0; i < pa.count; i++) {
    const y = height(pa.getX(i), pa.getZ(i));
    pa.setY(i, y);
    if (y > peak.y) peak = new Vector3(pa.getX(i), y, pa.getZ(i));
  }
  geo.computeBoundingSphere();

  const uni = {
    uDen: { value: 9 },
    uScan: { value: 0 },
    uOp: { value: 1 },
    uGrid: { value: 0 },
    uSpot: { value: 0 },
    uPeak: { value: peak },
    uMouse: { value: new Vector3(99, 0, 99) },
    uCam: { value: new Vector3() },
    uSig: { value: new Color(css.getPropertyValue('--sig-hi').trim()) },
    uInk: { value: new Color(css.getPropertyValue('--z9').trim()) },
    uBg: { value: bg },
    uFog: { value: new Vector2(8, 22) },
  };
  scene.add(new Mesh(geo, new ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: uni })));

  // The route: base camp to summit, laid on the surface.
  const way = [
    [-6.2, 7.2],
    [-4.4, 5.2],
    [-1.6, 4.6],
    [-2.6, 2.2],
    [-1.0, 0.6],
    [-0.9, -1.2],
    [peak.x, peak.z],
  ].map(([x, z]) => new Vector3(x, height(x, z) + 0.04, z));
  const curve = new CatmullRomCurve3(way, false, 'centripetal');
  // Re-seat every sample on the terrain so the tube never sinks into a slope.
  const pts = curve.getSpacedPoints(240).map((p) => new Vector3(p.x, height(p.x, p.z) + 0.05, p.z));
  const path = new CatmullRomCurve3(pts);
  const tubeGeo = new TubeGeometry(path, 480, 0.016, 5, false);
  const tubeMat = new MeshBasicMaterial({ color: uni.uSig.value, transparent: true, opacity: 0 });
  const tube = new Mesh(tubeGeo, tubeMat);
  scene.add(tube);
  const tubeCount = tubeGeo.index!.count;

  const camps = [0, 0.36, 0.7, 1].map((u) => path.getPointAt(u));
  const anchors: Record<string, Vector3> = { peak: peak.clone().add(new Vector3(0, 0.15, 0)) };
  camps.forEach((c, i) => (anchors[`camp${i}`] = c));
  const anchorEls = [...document.querySelectorAll<HTMLElement>('[data-anchor]')];
  const field = document.querySelector<HTMLElement>('[data-field]');

  // ── Poses ──
  // Phones look down on the peak from closer, so it and the scan ring sit in the upper frame.
  const HERO = (mx: number, my: number): Pose =>
    small
      ? { pos: new Vector3(peak.x, 9.5, peak.z + 7.5), look: new Vector3(peak.x, 0.2, peak.z + 1.6), fov: 62 }
      : {
          pos: new Vector3(-1.2 + mx * 0.8, 7.6 - my * 0.5, 10.4),
          look: new Vector3(peak.x - 2.6 + mx * 0.3, 1.6, peak.z - 0.6),
          fov: 42,
        };
  const MAP = (t: number): Pose => {
    const z = 5 - t * 9;
    return { pos: new Vector3(1.5, 15, z + 4), look: new Vector3(1.5, 0, z), fov: small ? 60 : 44 };
  };
  const ROUTE = (u: number): Pose => {
    const p = path.getPointAt(clamp(u));
    const tan = path.getTangentAt(clamp(u)).setY(0).normalize();
    const side = new Vector3(-tan.z, 0, tan.x);
    return {
      pos: p.clone().addScaledVector(tan, -1.2).addScaledVector(side, 3.4).add(new Vector3(0, 6.4, 0)),
      look: p.clone().addScaledVector(tan, 1.6),
      fov: small ? 62 : 46,
    };
  };
  const END: Pose = {
    pos: new Vector3(peak.x + 6, peak.y + 5.5, peak.z + 7),
    look: new Vector3(peak.x, peak.y * 0.5, peak.z),
    fov: small ? 58 : 40,
  };
  const mix = (a: Pose, b: Pose, t: number): Pose => {
    const s = reduce ? Math.round(t) : sm(clamp(t));
    return { pos: a.pos.clone().lerp(b.pos, s), look: a.look.clone().lerp(b.look, s), fov: a.fov + (b.fov - a.fov) * s };
  };

  // Scroll keys, measured from the sections on resize.
  const hero = document.getElementById('topo');
  const rota = document.getElementById('rota');
  const cont = document.getElementById('contato');
  let K = { h: 1, r0: 2, r1: 3, c: 4 };
  const measure = () => {
    const top = (el: HTMLElement | null, f = 0) => (el ? el.getBoundingClientRect().top + scrollY + f : 1e9);
    K = {
      h: hero ? hero.offsetHeight * 0.85 : innerHeight,
      r0: top(rota),
      r1: rota ? top(rota) + rota.offsetHeight - innerHeight : 1e9,
      c: top(cont) - innerHeight,
    };
  };

  let mx = 0;
  let my = 0;
  let sx = 0;
  let sy = 0;
  let routeU = 0;
  const poseAt = (y: number): { pose: Pose; op: number; route: number; grid: number; tube?: number } => {
    const vh = innerHeight;
    const h = HERO(sx, sy);
    if (y < K.h) {
      const t = y / K.h;
      return { pose: mix(h, MAP(0), t), op: 1 - 0.78 * sm(t), route: 0, grid: 0.6 * sm(t) };
    }
    const lead = vh * 0.9; // camera dives from the plan to base camp over this distance
    if (y < K.r0 - lead) {
      const t = (y - K.h) / Math.max(1, K.r0 - lead - K.h);
      return { pose: MAP(t), op: 0.22, route: 0, grid: 0.6 };
    }
    if (y < K.r0) {
      const t = (y - (K.r0 - lead)) / lead;
      return { pose: mix(MAP(1), ROUTE(0), t), op: 0.22 + 0.68 * sm(t), route: 0, grid: 0.6 * (1 - sm(t)) };
    }
    if (y < K.r1) {
      const u = (y - K.r0) / Math.max(1, K.r1 - K.r0);
      return { pose: ROUTE(u), op: 1, route: u, grid: 0 };
    }
    if (y < K.r1 + vh) {
      const t = (y - K.r1) / vh;
      return { pose: mix(ROUTE(1), END, t), op: 1 - 0.6 * sm(t), route: 1, grid: 0, tube: 1 - sm(t) };
    }
    const t = clamp((y - K.c) / vh);
    return { pose: END, op: 0.4 + 0.45 * sm(t), route: 1, grid: 0, tube: 0 };
  };

  // Pointer: parallax in the hero, a spotlight where the ray meets the ground.
  const ray = new Raycaster();
  const ground = new Plane(new Vector3(0, 1, 0), -1.6);
  const hit = new Vector3();
  let ndc: Vector2 | null = null;
  if (!small) {
    addEventListener('pointermove', (e) => {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
      ndc = new Vector2(mx * 2, -my * 2);
    }, { passive: true });
  }

  const size = () => {
    const w = innerWidth;
    const h = innerHeight;
    renderer.setPixelRatio(Math.min(small ? 1.5 : 1.25, devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    measure();
  };
  size();
  addEventListener('resize', size);
  new ResizeObserver(measure).observe(document.body);

  const v = new Vector3();
  const place = () => {
    const show = routeU > 0 && routeU < 1 ? 1 : 0;
    const fr = field?.getBoundingClientRect();
    for (const el of anchorEls) {
      const name = el.dataset.anchor!;
      const p = anchors[name];
      if (!p) continue;
      v.copy(p).project(camera);
      const sx = ((v.x + 1) / 2) * innerWidth;
      const sy = ((1 - v.y) / 2) * innerHeight;
      // Camp markers only inside the open field, never over the title, cards or nav.
      const inField = name === 'peak' || (fr && sy > fr.top + 8 && sy < fr.bottom - 28 && sx > 24 && sx < innerWidth - 120);
      const on = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 && inField;
      el.style.translate = `${sx}px ${sy}px`;
      el.style.opacity = String(on ? (name === 'peak' ? +(scrollY < K.h * 0.45) : show) : 0);
    }
  };
  const readout = document.querySelector<HTMLElement>('[data-readout]');
  const f2 = (n: number) => (n < 0 ? '−' : '+') + Math.abs(n).toFixed(2).padStart(5, '0');

  let t0 = performance.now();
  let raf = 0;
  const frame = (now: number) => {
    raf = 0;
    const t = reduce ? 0 : (now - t0) / 1000;
    sx += (mx - sx) * 0.05;
    sy += (my - sy) * 0.05;
    const s = poseAt(scrollY);
    routeU = s.route;
    camera.position.copy(s.pose.pos);
    camera.lookAt(s.pose.look);
    if (camera.fov !== s.pose.fov) {
      camera.fov = s.pose.fov;
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    uni.uOp.value = s.op;
    uni.uGrid.value = s.grid;
    uni.uCam.value.copy(camera.position);
    // Fog scales with how far the camera stands from what it looks at.
    const d = s.pose.pos.distanceTo(s.pose.look);
    uni.uFog.value.set(Math.max(d * 0.8, 6), Math.max(d * 2.4, 18));
    uni.uScan.value = reduce ? 3 : (1.5 + t * 1.4) % 12;
    if (ndc && s.op > 0.9) {
      ray.setFromCamera(ndc, camera);
      if (ray.ray.intersectPlane(ground, hit)) {
        uni.uMouse.value.copy(hit);
        if (readout) readout.textContent = `X ${f2(hit.x)}  Z ${f2(hit.z)}  H ${f2(height(hit.x, hit.z))}`;
      }
      uni.uSpot.value += (1 - uni.uSpot.value) * 0.08;
    } else uni.uSpot.value *= 0.9;

    // The route draws itself as the visitor climbs.
    tubeMat.opacity = s.route > 0 ? Math.min(1, s.op) * (s.tube ?? 1) : 0;
    tubeGeo.setDrawRange(0, Math.floor((tubeCount * clamp(s.route)) / 3) * 3);

    renderer.render(scene, camera);
    place();
    document.documentElement.style.setProperty('--route', s.route.toFixed(4));
    if (!reduce) raf = requestAnimationFrame(frame);
  };
  const ask = () => !raf && (raf = requestAnimationFrame(frame));
  if (reduce) {
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else {
      t0 = performance.now() - 2000;
      ask();
    }
  });
  ask();
  cv.dataset.on = '';
}
