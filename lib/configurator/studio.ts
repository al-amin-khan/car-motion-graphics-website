import {
  BackSide,
  Mesh,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  type WebGLRenderer,
} from "three";

// A local high dynamic range light rig. The long slits define shoulder lines,
// with a broad ceiling diffuser and black flags between the light sources.
export function installStudio(renderer: WebGLRenderer, world: Scene) {
  const room = new Scene();
  const dome = new Mesh(
    new SphereGeometry(10, 32, 16),
    new ShaderMaterial({
      side: BackSide,
      vertexShader: `
        varying vec3 ray;
        void main() {
          ray = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: `
        varying vec3 ray;
        float softbox(vec2 p, vec2 size, float feather) {
          vec2 d = abs(p) - size;
          return 1. - smoothstep(-feather, feather, max(d.x, d.y));
        }
        void main() {
          vec3 d = normalize(ray);
          vec3 cool = vec3(.79, .88, 1.);
          vec3 warm = vec3(1., .78, .54);
          vec3 light = vec3(.012) + .24 * smoothstep(.0, .5, -d.y) * cool;
          if (d.y > .0) {
            vec2 p = d.xz / d.y;
            light += 1.65 * softbox(p + vec2(.26, .2), vec2(1.6, .76), .63);
          }
          if (d.z < .0) {
            vec2 p = d.xy / -d.z;
            light += 8. * softbox(p - vec2(.1, .093), vec2(.49, .017), .015) * warm;
            light += 2.6 * softbox(p - vec2(-1.25, .54), vec2(1., .135), .13) * cool;
            light += 10. * softbox(p - vec2(.91, .35), vec2(.68, .021), .02) * warm;
          } else {
            vec2 p = d.xy / d.z;
            light += 1.1 * softbox(p - vec2(-.68, .49), vec2(.8, .18), .18) * cool;
            light += 4. * softbox(p - vec2(.24, .94), vec2(1.5, .045), .03);
          }
          vec2 wall = d.zy / max(abs(d.x), .001);
          if (d.x > .0) {
            light += 18. * softbox(wall - vec2(-.58, .48), vec2(1.2, .054), .038) * warm;
            light += .68 * softbox(wall - vec2(.21, .23), vec2(.32, .19), .19) * warm;
          } else {
            light += 2.5 * softbox(wall - vec2(.28, .32), vec2(.13, .65), .12) * cool;
            light += 8. * softbox(wall - vec2(-.33, .7), vec2(1., .061), .055);
          }
          gl_FragColor = vec4(light * .6, 1.);
        }`,
    }),
  );
  room.add(dome);
  const generator = new PMREMGenerator(renderer);
  const map = generator.fromScene(room);
  generator.dispose();
  dome.geometry.dispose();
  dome.material.dispose();
  const previous = world.environment;
  world.environment = map.texture;
  return () => {
    world.environment = previous;
    map.dispose();
  };
}

// Studio floor fades to the surrounding obsidian. World coordinates keep the
// pools of light fixed while the local chassis shadow moves with the vehicle.
export const floorVertex = `
  varying vec2 local;
  varying vec2 studio;
  void main() {
    local = position.xy;
    vec4 p = modelMatrix * vec4(position, 1.);
    studio = p.xz;
    gl_Position = projectionMatrix * viewMatrix * p;
  }`;

export const floorFragment = `
  varying vec2 local;
  varying vec2 studio;
  uniform vec2 tires[4];
  float pool(vec2 p, vec2 radius) {
    vec2 q = p / radius;
    return exp(-dot(q,q));
  }
  void main() {
    vec3 light = vec3(.34, .32, .31) * pool(studio, vec2(2.65, 1.85));
    light += vec3(.16,.18,.22) * pool(studio + vec2(1.48,.27), vec2(.54,1.8));
    light += vec3(.28,.20,.13) * pool(studio - vec2(1.12,.1), vec2(.39,1.6));
    light += vec3(.16,.12,.09) * pool(studio + vec2(.43,-.5), vec2(.23,1.62));
    float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.00584))));
    vec2 edge = max(abs(local) - vec2(1.2,.38), 0.);
    float shadow = .59 * pool(edge, vec2(.58, .44)) + .5 * pool(edge, vec2(.34,.28));
    for(int i = 0; i < 4; ++i) {
      vec2 p = local - tires[i];
      shadow += .45 * pool(p,vec2(.32,.19)) + .83 * pool(p,vec2(.16,.106));
    }
    vec3 floorColor = vec3(.039,.043,.051) + light * (.945 + .11 * grain);
    gl_FragColor = vec4(floorColor * (1. - min(1.,shadow)), 1.);
  }`;
