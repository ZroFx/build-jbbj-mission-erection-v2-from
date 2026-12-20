import * as T from "three";

// V1 CSS-pixel clip projection and leaf taper, in one instanced draw per depth.
const vertexShader = `
 attribute vec4 pose;
 attribute vec3 motion;
 uniform vec2 viewport;
 varying vec2 p;
 varying vec3 info;
 void main(){
  p=vec2(uv.x*5.8-4.8,uv.y*4.-2.);
  info=motion;
  float c=cos(pose.z),s=sin(pose.z);
  vec2 pixel=pose.xy+mat2(c,s,-s,c)*p*pose.w;
  gl_Position=vec4(pixel/viewport*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
 }`;
const fragmentShader = `
 varying vec2 p;
 varying vec3 info;
 float tailHalfWidth(float s){return .075*pow(max(1.-s,0.),.9)+.004;}
 void main(){
  vec2 q=p/vec2(.65,.394);
  float r=length(q);
  float aa=fwidth(r)*.55;
  float head=1.-smoothstep(1.-aa,1.+aa,r);
  float s=clamp((-p.x-.32)/4.,0.,1.);
  float dy=.44*pow(s,.82)*sin(10.*s-info.x)+.69*s*s*info.y;
  float d=length(vec2(p.x+.32+4.*s,p.y-dy));
  float edge=fwidth(p.y)*.72;
  float width=tailHalfWidth(s)*1.52;
  float tail=(1.-smoothstep(max(width-edge,0.),width+edge,d))*min(1.,width/edge*1.85);
  vec3 pearl=mix(vec3(1.,.97,.94),vec3(.99,.72,.77),.65*smoothstep(.42,1.,r));
  pearl+=vec3(.16)*exp(-18.*dot(q-vec2(.14,-.32),q-vec2(.14,-.32)));
  gl_FragColor=vec4(mix(vec3(1.,.91,.89),pearl,head),max(head,tail)*info.z);
 }`;
export function painter(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false });
  if (!gl) return fallback(canvas);
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const scene = new T.Scene();
  const camera = new T.Camera();
  const viewport = new T.Vector2();
  const quad = new T.PlaneGeometry(1, 1);
  const geometry = new T.InstancedBufferGeometry();
  geometry.index = quad.index;
  geometry.setAttribute("position", quad.attributes.position);
  geometry.setAttribute("uv", quad.attributes.uv);
  const pose = new T.InstancedBufferAttribute(
    new Float32Array(800 * 4),
    4,
  ).setUsage(T.DynamicDrawUsage);
  const motion = new T.InstancedBufferAttribute(
    new Float32Array(800 * 3),
    3,
  ).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute("pose", pose);
  geometry.setAttribute("motion", motion);
  const material = new T.ShaderMaterial({
    uniforms: { viewport: { value: viewport } },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  material.side = T.BackSide;
  const mesh = new T.Mesh(geometry, material);
  mesh.frustumCulled = false;
  scene.add(mesh);
  let count = 0;
  return {
    begin(w: number, h: number) {
      count = 0;
      if (viewport.x !== w || viewport.y !== h) {
        viewport.set(w, h);
        renderer.setSize(w, h, false);
      }
    },
    add(
      x: number,
      y: number,
      a: number,
      z: number,
      wave: number,
      bend: number,
      alpha: number,
    ) {
      pose.setXYZW(count, x, y, a, z);
      motion.setXYZ(count, wave, bend, alpha);
      count++;
    },
    end() {
      geometry.instanceCount = count;
      pose.needsUpdate = true;
      motion.needsUpdate = true;
      renderer.render(scene, camera);
    },
    destroy() {
      geometry.dispose();
      quad.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
function fallback(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  return {
    begin(w: number, h: number) {
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);
    },
    add(
      x: number,
      y: number,
      a: number,
      z: number,
      wave: number,
      bend: number,
      alpha: number,
    ) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.scale(z, z);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#fff4f0";
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.65, 0.394, 0, 0, 2 * Math.PI);
      ctx.fill();
      ctx.beginPath();
      for (const side of [1, -1])
        for (let i = 0; i <= 28; i++) {
          const s = side === 1 ? i / 28 : 1 - i / 28;
          ctx.lineTo(
            -0.32 - s * 4,
            0.44 * s ** 0.82 * Math.sin(s * 10 - wave) +
              0.69 * s * s * bend +
              side * (0.115 * (1 - s) ** 0.9 + 0.006),
          );
        }
      ctx.fill();
      ctx.restore();
    },
    end() {},
    destroy() {},
  };
}
