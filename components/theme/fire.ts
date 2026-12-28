import type { Theme } from "@/lib/theme";
import { ANGLES, STEPS, type Front, type Point } from "./front";

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2D;

uniform sampler2D radii;
uniform vec2 size;
uniform vec2 origin;
uniform float scale;
uniform float opened;
uniform float time;
uniform float light;
uniform float fire;
uniform float embers;
out vec4 result;

const float TAU = 6.28318530718;

float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}

vec2 hash2(vec2 p) { return vec2(hash(p), hash(p + 71.7)); }

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1, 0)), f.x),
    mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

float fbm(vec2 p) {
  return noise(p) * 0.55 + noise(p * 2.1 + 7.3) * 0.3 + noise(p * 4.3 + 3.1) * 0.15;
}

float radiusAt(int angle, int row, float blend) {
  angle = (angle + ${ANGLES}) % ${ANGLES};
  int next = min(row + 1, ${STEPS - 1});
  return mix(
    texelFetch(radii, ivec2(angle, row), 0).r,
    texelFetch(radii, ivec2(angle, next), 0).r, blend);
}

float edge(vec2 p) {
  vec2 v = p - origin;
  float r = length(v);
  float a = fract(atan(v.y, v.x) / TAU + 1.0) * ${ANGLES}.0;
  int i = int(a);
  float s = opened * ${STEPS - 1}.0;
  int row = int(s);
  float r0 = radiusAt(i, row, fract(s));
  float r1 = radiusAt(i + 1, row, fract(s));
  float front = mix(r0, r1, fract(a));
  float before = radiusAt(i - 5, row, fract(s));
  float after = radiusAt(i + 6, row, fract(s));
  float smoothed = mix(before, after, (5.0 + fract(a)) / 11.0);
  front = mix(front, smoothed, smoothstep(6.0, 45.0, abs(r - front)));
  float slope = (after - before) / 11.0 * ${ANGLES}.0 / TAU / max(front, 20.0);
  return (r - front) / sqrt(1.0 + slope * slope);
}

void over(inout vec4 under, vec3 color, float alpha) {
  alpha = clamp(alpha, 0.0, 1.0);
  under = vec4(color * alpha, alpha) + under * (1.0 - alpha);
}

vec3 heat(float v) {
  vec3 c = mix(vec3(0.13, 0.05, 0.48), vec3(0.40, 0.22, 1.0), smoothstep(0.0, 0.4, v));
  c = mix(c, vec3(0.62, 0.70, 1.0), smoothstep(0.35, 0.65, v));
  return mix(c, vec3(1.0), smoothstep(0.6, 0.85, v));
}

vec2 blisters(vec2 p, float swell) {
  p += (noise(p * 1.3) - 0.5) * 0.5;
  vec2 cell = floor(p), f = p - cell;
  vec2 found = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(x, y);
    vec2 rnd = hash2(cell + o);
    float radius = mix(0.03, 0.8, rnd.x * rnd.x * rnd.x) * swell;
    float l = length(o + 0.2 + rnd * 0.6 - f);
    float rim = smoothstep(0.2, 0.0, abs(l - radius)) * step(0.05, radius);
    found = max(found, vec2(rim, smoothstep(radius, radius * 0.2, l)));
  }
  return found;
}

vec2 flakes(vec2 p, float cell, float speed, float seed) {
  float travelled = min(1.0, length(p - origin) / length(size));
  p.y += time * speed;
  p.x += sin(p.y * 0.012 + seed + time * 1.3) * 16.0;
  vec2 id = floor(p / cell);
  vec2 rnd = hash2(id + seed);
  vec2 at = p - (id + 0.2 + rnd * 0.6) * cell;
  float turn = time * (rnd.x - 0.5) * 9.0 + rnd.y * TAU;
  at = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * at;
  at.y *= 1.0 + rnd.x * 1.6;
  float radius = mix(0.5, 3.4, pow(hash(id + seed + 9.0), 4.0));
  float leaves = 0.72 * mix(hash(id + seed + 53.0), travelled, 0.3);
  float life = 1.0 - smoothstep(leaves, leaves + 0.28, 1.0 - embers);
  radius *= life;
  radius *= 0.75 + 0.5 * noise(at * 1.3 + rnd * 40.0);
  float shown = step(0.42, hash(id + seed + 31.0));
  return vec2(smoothstep(0.6, -0.6, length(at) - radius) * shown * smoothstep(0.0, 0.35, life), rnd.y);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * scale - gl_FragCoord.y) / scale;
  vec4 color = vec4(0.0);
  float d = edge(p);
  float inside = step(d, 0.0);
  float onLight = abs(light - (1.0 - inside));
  float reach = 140.0 * min(1.0, 0.25 + opened * 6.0);

  if (fire > 0.0) {
    float drift = fbm(p / 260.0 + vec2(time * 0.35, -time * 0.2));
    float leak = exp(-abs(d) / (60.0 + 190.0 * drift)) * smoothstep(0.2, 0.75, drift);
    leak *= smoothstep(0.0, 0.08, opened) * (0.92 + 0.08 * sin(time * 9.0));
    leak *= 0.82 + 0.36 * hash(floor(p * 0.9) + floor(time * 24.0) * 7.0);
    vec3 tint = mix(vec3(0.20, 0.34, 1.0), vec3(0.62, 0.22, 0.98), smoothstep(0.35, 0.65, noise(p / 210.0 - time * 0.3)));
    over(color, tint, leak * mix(0.62, 0.42, onLight) * fire);
  }

  if (fire > 0.0 && abs(d) < max(reach, 150.0) * 1.2) {
    float grain = fbm(p / 26.0);
    float depth = abs(d);
    float stain = exp(-depth * (0.6 + grain) / mix(9.0, 30.0, light)) * onLight;
    vec3 paper = mix(vec3(0.56, 0.48, 0.95), vec3(0.07, 0.03, 0.17), smoothstep(0.25, 0.7, stain));
    over(color, paper, smoothstep(0.02, 0.6, stain) * fire);

    float onDark = 1.0 - onLight;
    over(color, vec3(0.17, 0.08, 0.50), exp(-depth / 15.0) * 0.75 * onDark * fire);

    float upward = smoothstep(0.3, -0.8, normalize(p - origin + 0.001).y);
    float haze = exp(-depth / mix(20.0, 30.0, upward)) * onDark;
    over(color, vec3(0.30, 0.28, 0.98), haze * mix(0.45, 0.9, upward) * fire);

    if (depth < 48.0) {
      vec2 blister = blisters(p / 24.0, smoothstep(48.0, 4.0, depth));
      float close = smoothstep(48.0, 4.0, depth) * smoothstep(0.38, 0.62, noise(p / 75.0 + 40.0));
      over(color, mix(vec3(0.10, 0.05, 0.32), vec3(0.30, 0.22, 0.85), grain), blister.y * close * 0.7 * fire);
      over(color, mix(vec3(0.45, 0.32, 1.0), vec3(0.86, 0.90, 1.0), close), blister.x * close * 0.4 * fire);
    }

    float climb = reach;
    float before = d;
    float stride = reach / 14.0;
    for (int i = 1; i <= 14; i++) {
      float s = float(i) * stride;
      float here = edge(p + vec2(0.0, s));
      if ((here > 0.0) != (before > 0.0)) {
        climb = s - stride * abs(here) / (abs(here) + abs(before) + 0.001);
        break;
      }
      before = here;
    }
    float h = climb / reach;
    vec2 sway = vec2(noise(vec2(p.x / 60.0, p.y / 80.0 + time * 1.6)) - 0.5, 0.0) * 46.0 * h;
    float tongue = fbm((p + sway) / vec2(58.0, 110.0) + vec2(0.0, time * 1.9));
    float flame = (tongue * 2.5 - 0.42 - h * 1.15) * smoothstep(1.0, 0.75, h);
    flame *= mix(0.62, 1.0, inside);
    over(color, heat(flame), smoothstep(0.02, 0.32, flame) * fire);

    float width = mix(1.6, 5.0, smoothstep(0.35, 0.75, noise(p / 34.0 + time * 0.8)));
    over(color, vec3(0.42, 0.26, 1.0), exp(-abs(d) / (width * 2.4)) * 0.75 * fire);
    over(color, vec3(0.96, 0.97, 1.0), smoothstep(width + 1.0, width - 1.0, abs(d)) * fire);
  }

  float near = inside > 0.5
    ? 0.3 + 0.7 * exp(d / 200.0)
    : exp(-d / 70.0) * smoothstep(0.4, -0.5, normalize(p - origin + 0.001).y);
  for (int i = 0; i < 3; i++) {
    float layer = float(i);
    vec2 flake = flakes(p, 20.0 + layer * 13.0, 55.0 + layer * 45.0, layer * 17.0);
    float hidden = step(near, 0.04 + noise(p / 70.0 + layer * 5.0 + 90.0) * 0.75);
    float amount = flake.x * (1.0 - hidden);
    vec3 spark = mix(vec3(0.55, 0.42, 1.0), vec3(0.78, 0.88, 1.0), step(0.45, flake.y));
    over(color, mix(spark, vec3(0.16, 0.10, 0.36), onLight), amount * 0.92);
  }

  result = color;
}`;

export type Fire = {
  canvas: HTMLCanvasElement;
  setFront: (front: Front, origin: Point, to: Theme) => void;
  draw: (frame: {
    opened: number;
    time: number;
    fire: number;
    embers: number;
  }) => void;
};

const MAX_PIXELS = 2_200_000;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

export function createFire(): Fire | null {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { antialias: false, depth: false });
  if (!gl) return null;

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (process.env.NODE_ENV === "development") {
      for (const shader of gl.getAttachedShaders(program) ?? [])
        console.error(gl.getShaderInfoLog(shader));
    }
    return null;
  }
  gl.useProgram(program);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    size: uniform("size"),
    origin: uniform("origin"),
    scale: uniform("scale"),
    opened: uniform("opened"),
    time: uniform("time"),
    light: uniform("light"),
    fire: uniform("fire"),
    embers: uniform("embers"),
  };

  return {
    canvas,
    setFront({ radii }, origin, to) {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const scale = Math.min(
        window.devicePixelRatio,
        1.5,
        Math.sqrt(MAX_PIXELS / (width * height)),
      );
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.R32F,
        ANGLES,
        STEPS,
        0,
        gl.RED,
        gl.FLOAT,
        radii,
      );
      gl.uniform2f(at.size, width, height);
      gl.uniform2f(at.origin, origin.x, origin.y);
      gl.uniform1f(at.scale, scale);
      gl.uniform1f(at.light, to === "light" ? 1 : 0);
    },
    draw({ opened, time, fire, embers }) {
      gl.uniform1f(at.opened, opened);
      gl.uniform1f(at.time, time);
      gl.uniform1f(at.fire, fire);
      gl.uniform1f(at.embers, embers);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
