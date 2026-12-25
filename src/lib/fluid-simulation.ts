/**
 * Small WebGL fluid simulation driven by the mouse, after Pavel Dobryakov's
 * WebGL-Fluid-Simulation (MIT). Each frame moves a velocity field forward and
 * carries coloured dye along with it.
 */

const SIM_RESOLUTION = 64;
const DYE_RESOLUTION = 512;
const DENSITY_DISSIPATION = 4;
const VELOCITY_DISSIPATION = 2.5;
const PRESSURE = 0.1;
const PRESSURE_ITERATIONS = 8;
const CURL = 3;
const SPLAT_RADIUS = 0.0002;
const SPLAT_FORCE = 6000;
const COLOR_CHANGES_PER_SECOND = 10;
/** Stop rendering once the mouse has been still for this long. */
const IDLE_PAUSE_MS = 2000;

type RGB = [number, number, number];

// Brand hue follows the active locale theme (see globals.css).
const BRAND_COLORS: Record<"en" | "pt", RGB[]> = {
  en: [
    [0.416, 0.294, 0.812], // Deep purple #6A4BCF
    [0.725, 0.655, 1], // Soft lavender #B9A7FF
  ],
  pt: [
    [0.122, 0.616, 0.333], // Forest green #1F9D55
    [0.494, 0.886, 0.659], // Mint #7EE2A8
  ],
};
const ACCENT_COLORS: RGB[] = [
  [0.855, 1, 0.051], // Lime yellow #DAFF0D
  [0.898, 1, 0.302], // Lime light #E5FF4D
  [1, 0.847, 0.353], // Warm yellow #FFD85A
  [1, 0.902, 0.6], // Yellow light #FFE699
];

function randomColor(intensity: number): RGB {
  const locale =
    document.documentElement.dataset.locale === "pt-BR" ? "pt" : "en";
  const colors = [...BRAND_COLORS[locale], ...ACCENT_COLORS];
  const [r, g, b] = colors[Math.floor(Math.random() * colors.length)];
  return [r * intensity, g * intensity, b * intensity];
}

const VERTEX_SHADER = `
  precision highp float;
  attribute vec2 aPosition;
  varying vec2 vUv, vL, vR, vT, vB;
  uniform vec2 texelSize;
  void main () {
    vUv = aPosition * 0.5 + 0.5;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }`;

const FRAGMENT_HEADER = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv, vL, vR, vT, vB;
`;

const COPY = `
  uniform sampler2D uTexture;
  void main () { gl_FragColor = texture2D(uTexture, vUv); }`;

const FADE = `
  uniform sampler2D uTexture;
  uniform float value;
  void main () { gl_FragColor = value * texture2D(uTexture, vUv); }`;

const DISPLAY = `
  uniform sampler2D uTexture;
  void main () {
    vec3 c = texture2D(uTexture, vUv).rgb;
    gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));
  }`;

const SPLAT = `
  uniform sampler2D uTarget;
  uniform float aspectRatio, radius;
  uniform vec3 color;
  uniform vec2 point;
  void main () {
    vec2 p = vUv - point;
    p.x *= aspectRatio;
    vec3 splat = exp(-dot(p, p) / radius) * color;
    gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + splat, 1.0);
  }`;

const ADVECTION = `
  uniform sampler2D uVelocity, uSource;
  uniform vec2 texelSize, dyeTexelSize;
  uniform float dt, dissipation;
  vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
    vec2 st = uv / tsize - 0.5;
    vec2 iuv = floor(st);
    vec2 fuv = fract(st);
    vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
    vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
    vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
    vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
    return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
  }
  void main () {
    #ifdef MANUAL_FILTERING
      vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
      vec4 result = bilerp(uSource, coord, dyeTexelSize);
    #else
      vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
      vec4 result = texture2D(uSource, coord);
    #endif
    gl_FragColor = result / (1.0 + dissipation * dt);
  }`;

const DIVERGENCE = `
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uVelocity, vL).x;
    float R = texture2D(uVelocity, vR).x;
    float T = texture2D(uVelocity, vT).y;
    float B = texture2D(uVelocity, vB).y;
    vec2 C = texture2D(uVelocity, vUv).xy;
    if (vL.x < 0.0) { L = -C.x; }
    if (vR.x > 1.0) { R = -C.x; }
    if (vT.y > 1.0) { T = -C.y; }
    if (vB.y < 0.0) { B = -C.y; }
    gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
  }`;

const CURL_SHADER = `
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uVelocity, vL).y;
    float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x;
    float B = texture2D(uVelocity, vB).x;
    gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
  }`;

const VORTICITY = `
  uniform sampler2D uVelocity, uCurl;
  uniform float curl, dt;
  void main () {
    float L = texture2D(uCurl, vL).x;
    float R = texture2D(uCurl, vR).x;
    float T = texture2D(uCurl, vT).x;
    float B = texture2D(uCurl, vB).x;
    float C = texture2D(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= curl * C;
    force.y *= -1.0;
    vec2 velocity = texture2D(uVelocity, vUv).xy + force * dt;
    gl_FragColor = vec4(clamp(velocity, -1000.0, 1000.0), 0.0, 1.0);
  }`;

const PRESSURE_SHADER = `
  uniform sampler2D uPressure, uDivergence;
  void main () {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    float divergence = texture2D(uDivergence, vUv).x;
    gl_FragColor = vec4((L + R + B + T - divergence) * 0.25, 0.0, 0.0, 1.0);
  }`;

const GRADIENT_SUBTRACT = `
  uniform sampler2D uPressure, uVelocity;
  void main () {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }`;

type TextureFormat = { internalFormat: number; format: number };
type Target = {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  texelSize: [number, number];
};
/** Two targets swapped after every pass, since a shader can't read its output. */
type Buffer = { read: Target; write: Target };
type Uniform = number | number[] | Target;

/**
 * Starts the effect on `canvas` and returns a cleanup function. Does nothing
 * when WebGL is unavailable: a decorative effect must never break the page.
 */
export function startFluidSimulation(canvas: HTMLCanvasElement) {
  const options = { depth: false, stencil: false, antialias: false };
  const gl2 = canvas.getContext("webgl2", options);
  const context = gl2 ?? canvas.getContext("webgl", options);
  if (!context) return;
  const gl = context as WebGL2RenderingContext;
  resizeCanvas();

  // WebGL 1 needs extensions for half-float textures.
  let textureType: number = gl.HALF_FLOAT;
  let linearFiltering: boolean;
  if (gl2) {
    gl.getExtension("EXT_color_buffer_float");
    linearFiltering = !!gl.getExtension("OES_texture_float_linear");
  } else {
    textureType =
      gl.getExtension("OES_texture_half_float")?.HALF_FLOAT_OES ?? 0;
    linearFiltering = !!gl.getExtension("OES_texture_half_float_linear");
  }

  function createTarget(
    width: number,
    height: number,
    { internalFormat, format }: TextureFormat,
    filter: number,
  ): Target {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      internalFormat,
      width,
      height,
      0,
      format,
      textureType,
      null,
    );
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      texture,
      0,
    );
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { texture, fbo, width, height, texelSize: [1 / width, 1 / height] };
  }

  /** First format the GPU can render to, from narrowest to widest. */
  function firstSupported(formats: TextureFormat[]) {
    return formats.find((format) => {
      const target = createTarget(4, 4, format, gl.NEAREST);
      const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      gl.deleteFramebuffer(target.fbo);
      gl.deleteTexture(target.texture);
      return status === gl.FRAMEBUFFER_COMPLETE;
    });
  }

  const wide: TextureFormat[] = [
    { internalFormat: gl2 ? gl.RGBA16F : gl.RGBA, format: gl.RGBA },
  ];
  const twoChannel = gl2
    ? [{ internalFormat: gl.RG16F, format: gl.RG }, ...wide]
    : wide;
  const oneChannel = gl2
    ? [{ internalFormat: gl.R16F, format: gl.RED }, ...twoChannel]
    : wide;
  gl.clearColor(0, 0, 0, 1);
  const dyeFormat = firstSupported(wide);
  const velocityFormat = firstSupported(twoChannel);
  const scalarFormat = firstSupported(oneChannel);
  if (!dyeFormat || !velocityFormat || !scalarFormat) return;
  const filter = linearFiltering ? gl.LINEAR : gl.NEAREST;

  // One quad covering the screen is the only geometry.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);

  function compile(type: number, source: string) {
    const shader = gl.createShader(type) as WebGLShader;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  }
  const vertexShader = compile(gl.VERTEX_SHADER, VERTEX_SHADER);

  /** Builds a function that runs `source` over `target` (null = the screen). */
  function createPass(source: string) {
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(
      program,
      compile(gl.FRAGMENT_SHADER, FRAGMENT_HEADER + source),
    );
    gl.bindAttribLocation(program, 0, "aPosition");
    gl.linkProgram(program);
    const locations = new Map<string, WebGLUniformLocation | null>();

    return (target: Target | null, uniforms: Record<string, Uniform>) => {
      gl.useProgram(program);
      let textureUnit = 0;
      for (const [name, value] of Object.entries(uniforms)) {
        if (!locations.has(name)) {
          locations.set(name, gl.getUniformLocation(program, name));
        }
        const location = locations.get(name) ?? null;
        if (typeof value === "number") {
          gl.uniform1f(location, value);
        } else if (!Array.isArray(value)) {
          gl.activeTexture(gl.TEXTURE0 + textureUnit);
          gl.bindTexture(gl.TEXTURE_2D, value.texture);
          gl.uniform1i(location, textureUnit);
          textureUnit += 1;
        } else if (value.length === 2) {
          gl.uniform2fv(location, value);
        } else {
          gl.uniform3fv(location, value);
        }
      }
      gl.viewport(
        0,
        0,
        target?.width ?? gl.drawingBufferWidth,
        target?.height ?? gl.drawingBufferHeight,
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, target?.fbo ?? null);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
  }

  const copy = createPass(COPY);
  const fade = createPass(FADE);
  const display = createPass(DISPLAY);
  const splatPass = createPass(SPLAT);
  const advect = createPass(
    (linearFiltering ? "" : "#define MANUAL_FILTERING\n") + ADVECTION,
  );
  const computeDivergence = createPass(DIVERGENCE);
  const computeCurl = createPass(CURL_SHADER);
  const applyVorticity = createPass(VORTICITY);
  const solvePressure = createPass(PRESSURE_SHADER);
  const subtractGradient = createPass(GRADIENT_SUBTRACT);

  function swap(buffer: Buffer) {
    [buffer.read, buffer.write] = [buffer.write, buffer.read];
  }

  const createBuffers = () => {
    const width = gl.drawingBufferWidth;
    const height = gl.drawingBufferHeight;
    const sized = (
      resolution: number,
      format: TextureFormat,
      textureFilter: number,
    ) => {
      const long = Math.round(
        (resolution * Math.max(width, height)) / Math.min(width, height),
      );
      return width > height
        ? createTarget(long, resolution, format, textureFilter)
        : createTarget(resolution, long, format, textureFilter);
    };
    const double = (...args: Parameters<typeof sized>): Buffer => ({
      read: sized(...args),
      write: sized(...args),
    });
    gl.disable(gl.BLEND);
    return {
      dye: double(linearFiltering ? DYE_RESOLUTION : 256, dyeFormat, filter),
      velocity: double(SIM_RESOLUTION, velocityFormat, filter),
      pressure: double(SIM_RESOLUTION, scalarFormat, gl.NEAREST),
      divergence: sized(SIM_RESOLUTION, scalarFormat, gl.NEAREST),
      curl: sized(SIM_RESOLUTION, scalarFormat, gl.NEAREST),
    };
  };
  let buffers = createBuffers();

  /** On resize, keep the smoke and motion that are already on screen. */
  function resizeBuffers() {
    const old = buffers;
    buffers = createBuffers();
    copy(buffers.dye.read, { uTexture: old.dye.read });
    copy(buffers.velocity.read, { uTexture: old.velocity.read });
    const targets = Object.values(old).flatMap((buffer) =>
      "read" in buffer ? [buffer.read, buffer.write] : [buffer],
    );
    for (const { fbo, texture } of targets) {
      gl.deleteFramebuffer(fbo);
      gl.deleteTexture(texture);
    }
  }

  function splat(point: number[], force: number[], color: RGB) {
    const { velocity, dye } = buffers;
    const aspectRatio = canvas.width / canvas.height;
    const shared = {
      point,
      aspectRatio,
      radius: SPLAT_RADIUS * Math.max(aspectRatio, 1),
    };
    gl.disable(gl.BLEND);
    splatPass(velocity.write, {
      ...shared,
      uTarget: velocity.read,
      color: [...force, 0],
    });
    swap(velocity);
    splatPass(dye.write, { ...shared, uTarget: dye.read, color });
    swap(dye);
  }

  function step(dt: number) {
    const { velocity, dye, pressure, divergence, curl } = buffers;
    const { texelSize } = velocity.read;
    gl.disable(gl.BLEND);

    computeCurl(curl, { texelSize, uVelocity: velocity.read });
    applyVorticity(velocity.write, {
      texelSize,
      uVelocity: velocity.read,
      uCurl: curl,
      curl: CURL,
      dt,
    });
    swap(velocity);

    computeDivergence(divergence, { texelSize, uVelocity: velocity.read });
    fade(pressure.write, { uTexture: pressure.read, value: PRESSURE });
    swap(pressure);
    for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
      solvePressure(pressure.write, {
        texelSize,
        uDivergence: divergence,
        uPressure: pressure.read,
      });
      swap(pressure);
    }
    subtractGradient(velocity.write, {
      texelSize,
      uPressure: pressure.read,
      uVelocity: velocity.read,
    });
    swap(velocity);

    advect(velocity.write, {
      texelSize,
      dyeTexelSize: texelSize,
      uVelocity: velocity.read,
      uSource: velocity.read,
      dt,
      dissipation: VELOCITY_DISSIPATION,
    });
    swap(velocity);
    advect(dye.write, {
      texelSize,
      dyeTexelSize: dye.read.texelSize,
      uVelocity: velocity.read,
      uSource: dye.read,
      dt,
      dissipation: DENSITY_DISSIPATION,
    });
    swap(dye);
  }

  let mouse: number[] | null = null;
  let pendingForce: number[] | null = null;
  let color = randomColor(0.15);
  let colorAge = 0;
  let frameId: number | null = null;
  let lastFrame = 0;
  let lastActivity = 0;

  function render() {
    frameId = null;
    const now = Date.now();
    const dt = Math.min((now - lastFrame) / 1000, 0.033);
    lastFrame = now;

    if (resizeCanvas()) resizeBuffers();
    colorAge += dt * COLOR_CHANGES_PER_SECOND;
    if (colorAge >= 1) {
      colorAge %= 1;
      color = randomColor(0.15);
    }
    if (mouse && pendingForce) {
      splat(mouse, pendingForce, color);
      pendingForce = null;
    }
    step(dt);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.BLEND);
    display(null, { uTexture: buffers.dye.read });

    if (now - lastActivity <= IDLE_PAUSE_MS) {
      frameId = requestAnimationFrame(render);
    }
  }

  function wake() {
    lastActivity = Date.now();
    if (frameId === null) {
      lastFrame = lastActivity;
      frameId = requestAnimationFrame(render);
    }
  }

  function resizeCanvas() {
    const width = Math.floor(canvas.clientWidth * window.devicePixelRatio);
    const height = Math.floor(canvas.clientHeight * window.devicePixelRatio);
    if (canvas.width === width && canvas.height === height) return false;
    canvas.width = width;
    canvas.height = height;
    return true;
  }

  function toCanvasPoint(e: MouseEvent) {
    const scale = window.devicePixelRatio;
    return [
      Math.floor(e.clientX * scale) / canvas.width,
      1 - Math.floor(e.clientY * scale) / canvas.height,
    ];
  }

  function handleMouseMove(e: MouseEvent) {
    wake();
    const next = toCanvasPoint(e);
    const aspectRatio = canvas.width / canvas.height;
    if (mouse) {
      const dx = (next[0] - mouse[0]) * Math.min(aspectRatio, 1);
      const dy = (next[1] - mouse[1]) / Math.max(aspectRatio, 1);
      if (dx || dy) pendingForce = [dx * SPLAT_FORCE, dy * SPLAT_FORCE];
    }
    mouse = next;
  }

  function handleMouseDown(e: MouseEvent) {
    wake();
    mouse = toCanvasPoint(e);
    pendingForce = null;
    const force = [10 * (Math.random() - 0.5), 30 * (Math.random() - 0.5)];
    splat(mouse, force, randomColor(1.5));
  }

  window.addEventListener("mousemove", handleMouseMove);
  window.addEventListener("mousedown", handleMouseDown);

  return () => {
    if (frameId !== null) cancelAnimationFrame(frameId);
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mousedown", handleMouseDown);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
