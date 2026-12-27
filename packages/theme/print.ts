// cspell:words highp fract webglcontextlost
// The docs margin's halftone (see starlight.css), redrawn from the scroll position and nothing else.
// PrintLoader.astro imports this only where the margin is shown.
const LEAN = 0.08;
const wide = matchMedia("screen and (min-width: 120rem)");
const still = matchMedia("(prefers-reduced-motion: reduce)");
// The GPU draws every pixel from its place and the scroll position, so a frame costs one draw call.
const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAGMENT = `precision highp float;
  uniform float height, ratio, at, width, full;
  uniform vec3 ink;
  float hash(vec2 p) {
    vec3 q = fract(mod(p, 289.).xyx * .1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f *= f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
  }
  void main() {
    vec2 p = vec2(gl_FragCoord.x / ratio, height - gl_FragCoord.y / ratio);
    // The nearest dot of a 45deg screen.
    vec2 n = floor(vec2(p.x + p.y, p.x - p.y) / 8. + .5);
    vec2 c = vec2(n.x + n.y, n.x - n.y) * 4.;
    float start = clamp((c.x - 26. * noise(vec2(7., c.y / 14.)) - 10. * hash(n)) / 22., 0., 1.);
    float fall = pow(max(0., 1. - (c.x + full - width + c.y * .08) / (full * .9)), 1.3) * start;
    // Two tones pass each other, so clumps gather and part where they are.
    float tone = fall * (.55 + 1.3 * (noise(vec2(c.x, c.y + at * .09) / 48.) - .35)
      + .7 * (noise(vec2(c.x + at * .072, c.y - at * .05) / 18.) - .5));
    float r = tone <= .04 ? 0. : sqrt(min(tone, 1.) * .6366) * 4.3;
    r += (noise(p / 2.) - .5) * 2.2;
    float a = tone <= .04 ? 0. : clamp((r - length(p - c)) * ratio + .5, 0., 1.);
    gl_FragColor = vec4(ink * a, a);
  }`;
let canvas: HTMLCanvasElement | undefined;
let gl: WebGLRenderingContext | undefined;
let place: WebGLUniformLocation | null = null;
let queued = 0;

const draw = () => {
  queued = 0;
  if (!gl) return;
  gl.uniform1f(place, scrollY);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  // Only now does the still print go.
  document.documentElement.dataset.marginPrint = "";
};

const setUp = (context: WebGLRenderingContext) => {
  const program = context.createProgram()!;
  for (const [kind, source] of [[context.VERTEX_SHADER, VERTEX], [context.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = context.createShader(kind)!;
    context.shaderSource(shader, source);
    context.compileShader(shader);
    context.attachShader(program, shader);
  }
  context.linkProgram(program);
  if (!context.getProgramParameter(program, context.LINK_STATUS)) return;
  context.useProgram(program);
  context.bindBuffer(context.ARRAY_BUFFER, context.createBuffer());
  context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), context.STATIC_DRAW);
  context.enableVertexAttribArray(0);
  context.vertexAttribPointer(0, 2, context.FLOAT, false, 0, 0);
  return (name: string) => context.getUniformLocation(program, name);
};
const ask = () => {
  queued ||= requestAnimationFrame(draw);
};

const remove = () => {
  canvas?.remove();
  canvas = gl = undefined;
  delete document.documentElement.dataset.marginPrint;
  removeEventListener("scroll", ask);
  cancelAnimationFrame(queued);
  queued = 0;
};

// One canvas and context for the life of the tab: a page change only moves it.
let made: ReturnType<typeof make>;
const make = () => {
  const next = document.createElement("canvas");
  const context = next.getContext("webgl", { preserveDrawingBuffer: true });
  const uniform = context && setUp(context);
  if (!context || !uniform) return;
  next.className = "margin-print";
  next.setAttribute("aria-hidden", "true");
  // A lost context leaves a blank canvas: go back to the still print.
  next.addEventListener("webglcontextlost", () => {
    made = undefined;
    remove();
  });
  return { next, context, uniform };
};

const mount = () => {
  remove();
  const root = document.documentElement;
  const frame = document.querySelector(".main-frame");
  if (!wide.matches || still.matches || !frame || !root.hasAttribute("data-has-sidebar") || root.dir === "rtl") return;
  // The sheet's own box, so the canvas always matches it. No sheet (the playground): no print.
  const sheet = parseFloat(getComputedStyle(frame, "::before").width);
  if (!(sheet > 0)) return;
  const width = Math.ceil(sheet);
  const height = innerHeight - (document.querySelector<HTMLElement>("header.header")?.offsetHeight ?? 58);
  const full = Math.max(width, matchMedia("(min-width: 140rem)").matches ? 320 : 176);
  made ??= make();
  if (!made) return;
  const { next, context, uniform } = made;
  const ratio = Math.min(devicePixelRatio, 2);
  next.width = width * ratio;
  next.height = height * ratio;
  next.style.width = `${width}px`;
  next.style.height = `${height}px`;
  next.style.clipPath = `polygon(0 0, 100% 0, calc(100% - ${height * LEAN}px) 100%, 0 100%)`;
  context.viewport(0, 0, next.width, next.height);
  const hex = getComputedStyle(root).getPropertyValue("--ink-3").trim().slice(1);
  const [red, green, blue] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  context.uniform3f(uniform("ink"), red!, green!, blue!);
  context.uniform1f(uniform("height"), height);
  context.uniform1f(uniform("width"), width);
  context.uniform1f(uniform("full"), full);
  context.uniform1f(uniform("ratio"), ratio);
  place = uniform("at");
  gl = context;
  canvas = next;
  frame.append(canvas);
  addEventListener("scroll", ask, { passive: true });
  ask();
};

let timer: number | undefined;
const later = () => {
  clearTimeout(timer);
  timer = window.setTimeout(mount, 100);
};
addEventListener("resize", later);
wide.addEventListener("change", mount);
still.addEventListener("change", mount);
new MutationObserver(mount).observe(document.documentElement, { attributeFilter: ["data-theme"] });
document.addEventListener("astro:after-swap", () => requestAnimationFrame(mount));
mount();

export {};
