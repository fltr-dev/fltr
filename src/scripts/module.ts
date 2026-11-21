/**
 * The delivery module: six line-art plates (one per delivered item) seen in
 * isometric. Scroll progress p assembles them: exploded with labels at p=0,
 * stacked into one closed unit at p=1, when the lid's ring lights up.
 */
import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineDashedMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { clamp } from './pin';

const W = 4.2;
const T = 0.34;
const GAP = 1.25;

export function mountModule(cv: HTMLCanvasElement, labels: HTMLElement[]) {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  } catch {
    return null;
  }
  const css = getComputedStyle(document.documentElement);
  const ink = new Color(css.getPropertyValue('--z10').trim());
  const dim = new Color(css.getPropertyValue('--z7').trim());
  const sig = new Color(css.getPropertyValue('--sig').trim());
  const fill = new Color(css.getPropertyValue('--z1').trim());

  const scene = new Scene();
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  cam.position.set(10, 8.6, 10);
  cam.lookAt(0, 2.2, 0);

  const lineMat = new LineBasicMaterial({ color: ink, transparent: true });
  const detailMat = new LineBasicMaterial({ color: dim, transparent: true });
  const solid = new MeshBasicMaterial({ color: fill, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });

  const edges = (g: BufferGeometry, m = lineMat) => new LineSegments(new EdgesGeometry(g, 20), m);
  const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0, m = detailMat) => {
    const e = edges(new BoxGeometry(w, h, d), m);
    e.position.set(x, y, z);
    return e;
  };
  const rect = (w: number, d: number, y: number, x = 0, z = 0, m = detailMat) => {
    const g = new BufferGeometry();
    const a = [-w / 2, 0, -d / 2, w / 2, 0, -d / 2, w / 2, 0, -d / 2, w / 2, 0, d / 2, w / 2, 0, d / 2, -w / 2, 0, d / 2, -w / 2, 0, d / 2, -w / 2, 0, -d / 2];
    g.setAttribute('position', new Float32BufferAttribute(a, 3));
    const l = new LineSegments(g, m);
    l.position.set(x, y, z);
    return l;
  };

  // One plate per delivered item, bottom to top.
  const top = T / 2 + 0.002;
  const details: ((g: Group) => void)[] = [
    // repositório: a tray with a rim and ports on the front
    (g) => {
      g.add(rect(W - 0.5, W - 0.5, top));
      [-1.2, -0.6, 0].forEach((x) => g.add(box(0.36, 0.14, 0.06, x, 0, W / 2 + 0.03)));
    },
    // demo: a screen with a status bar
    (g) => {
      g.add(rect(W - 0.9, W - 1.4, top, 0, 0.2));
      g.add(rect(W - 0.9, 0.3, top, 0, -1.55));
    },
    // testes: an array of cells
    (g) => {
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) g.add(rect(0.48, 0.48, top, -1.32 + i * 0.66, -1.32 + j * 0.66));
    },
    // deploy: two fans
    (g) => {
      [-0.95, 0.95].forEach((x) => {
        const c = edges(new CylinderGeometry(0.72, 0.72, 0.06, 40), detailMat);
        c.position.set(x, top, 0);
        g.add(c);
        g.add(rect(0.3, 0.3, top, x, 0));
      });
    },
    // docs: ruled lines
    (g) => {
      for (let k = 0; k < 7; k++) g.add(rect(W - 1 - (k % 3) * 0.6, 0.001, top, -(k % 3) * 0.3, -1.4 + k * 0.46));
    },
    // suporte: the lid, its ring lights when the unit closes
    (g) => {
      g.add(rect(W - 0.5, W - 0.5, top));
    },
  ];

  const plates = details.map((add) => {
    const g = new Group();
    const geo = new BoxGeometry(W, T, W);
    g.add(new Mesh(geo, solid));
    g.add(edges(geo));
    add(g);
    scene.add(g);
    return g;
  });

  const ringMat = new LineBasicMaterial({ color: dim, transparent: true });
  const ring = new LineSegments(new EdgesGeometry(new CylinderGeometry(1.05, 1.05, 0.08, 64), 20), ringMat);
  ring.position.y = top;
  plates[5].add(ring);
  const ring2 = new LineSegments(new EdgesGeometry(new CylinderGeometry(0.62, 0.62, 0.04, 64), 20), ringMat);
  ring2.position.y = top;
  plates[5].add(ring2);

  // Dashed guides at the four corners, visible while the stack is open.
  const guideMat = new LineDashedMaterial({ color: dim, dashSize: 0.12, gapSize: 0.1, transparent: true });
  const gg = new BufferGeometry();
  const c = W / 2 - 0.25;
  gg.setAttribute(
    'position',
    new Float32BufferAttribute([-c, 0, -c, -c, 1, -c, c, 0, -c, c, 1, -c, c, 0, c, c, 1, c, -c, 0, c, -c, 1, c], 3),
  );
  const guides = new LineSegments(gg, guideMat);
  scene.add(guides);

  const v = new Vector3();
  let p = 0;
  const size = () => {
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    const a = w / h;
    // Narrow panels: a smaller stack pushed left, leaving room for the labels.
    const half = w < 600 ? 6 : 5.2;
    const off = w < 600 ? 1.1 : 0;
    cam.left = -half * Math.max(1, a) + off;
    cam.right = half * Math.max(1, a) + off;
    cam.top = half / Math.min(1, a);
    cam.bottom = -half / Math.min(1, a);
    cam.updateProjectionMatrix();
    draw(p);
  };

  const draw = (q: number) => {
    p = q;
    // 0–0.2 open; 0.2–0.85 plates settle bottom to top; 0.85–1 closed.
    const n = plates.length;
    let active = -1;
    plates.forEach((g, i) => {
      const s = clamp((q - 0.2 - (i / n) * 0.45) / 0.2);
      const e = 1 - (s * s * (3 - 2 * s));
      g.position.y = i * T + e * i * (GAP - T) + (i ? 0 : 0);
      if (s > 0 && s < 1) active = i;
    });
    const closed = clamp((q - 0.82) / 0.12);
    ringMat.color.copy(dim).lerp(sig, closed);
    const ga = gg.attributes.position;
    for (let k = 1; k < ga.count; k += 2) ga.setY(k, plates[n - 1].position.y);
    ga.needsUpdate = true;
    guides.computeLineDistances();
    guideMat.opacity = 0.6 * (1 - closed);
    scene.rotation.y = -0.35 + q * 0.55;
    renderer.render(scene, cam);

    // Labels sit at each plate's right corner; they fade as the stack closes.
    // Labels anchor on each plate's right-most top corner, bottom plate first.
    const spots = labels.map((el, i) => {
      const g = plates[i];
      let bx = -Infinity;
      let by = 0;
      for (const [cx, cz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        v.set((cx * W) / 2, g.position.y + T / 2, (cz * W) / 2).applyMatrix4(scene.matrixWorld).project(cam);
        if (v.x > bx) {
          bx = v.x;
          by = v.y;
        }
      }
      return { x: ((bx + 1) / 2) * cv.clientWidth + 8, y: ((1 - by) / 2) * cv.clientHeight };
    });
    // Keep a minimum gap going up the stack, and every label inside the panel.
    for (let i = 1; i < spots.length; i++) spots[i].y = Math.min(spots[i].y, spots[i - 1].y - 18);
    labels.forEach((el, i) => {
      const x = Math.min(spots[i].x, cv.clientWidth - el.offsetWidth - 12);
      el.style.translate = `${x}px ${spots[i].y - 7}px`;
      el.style.opacity = String(Math.max(0, 1 - closed * 1.4));
      el.toggleAttribute('data-active', i === active);
    });
    return { active, closed };
  };

  new ResizeObserver(size).observe(cv);
  size();
  return draw;
}
