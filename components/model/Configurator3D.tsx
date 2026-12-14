"use client";

import { useFrame, useThree } from "@react-three/fiber";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import {
  Box3,
  MeshPhysicalMaterial,
  FrontSide,
  Vector2,
  PerspectiveCamera,
  BufferGeometry,
  CatmullRomCurve3,
  Group,
  Line,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  TubeGeometry,
  Vector3,
} from "three";
import { installStudio, floorVertex, floorFragment } from "@/lib/configurator/studio";
import { GLB_BODY_MATERIAL, GLB_ACCENT_MATERIAL, GLB_WHEEL_ANCHORS } from "@/lib/configurator/contract";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { CarSegment } from "@/content/models";
import { CanvasHost } from "@/components/webgl/CanvasHost";
import {
  lightFormSpine,
  segmentGeometry,
  wheelAnchors,
} from "@/lib/configurator/geometry";
import { wheelPattern, type WheelId } from "@/lib/configurator/wheels";
import { useDeviceLite } from "@/lib/motion/device";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

/** One DOM/keyboard rotation step, in radians. */
export const ROTATION_STEP = 0.12;

/** Hard bounds: the study is a turntable detail, never a full spin. */
export const ROTATION_LIMIT = 0.7;

/** Horizontal drag distance -> rotation, in radians per pixel. */
const DRAG_SENSITIVITY = 0.004;

/** Frame-rate-independent follow rate for the scene's damped group rotation. */
const FOLLOW_RATE = 6;

const CHAMPAGNE = "#c8b48c";

export interface Configurator3DProps {
  segment: CarSegment;
  paintHex: string;
  trimId: string;
  baseTrimId: string;
  wheelId: WheelId;
  /** When present, the real GLB is loaded instead of the light-form study. */
  modelUrl?: string;
  onUnsupported?: () => void;
  onReady?: () => void;
}

export interface Configurator3DHandle {
  step(direction: -1 | 1): void;
}

function clampRotation(value: number): number {
  return Math.max(-ROTATION_LIMIT, Math.min(ROTATION_LIMIT, value));
}

/**
 * Probe WebGL2 after mount. `null` means "not checked yet" so the server and
 * the first client render agree on returning no wrapper.
 */
function useWebglSupport(onUnsupported?: () => void): boolean | null {
  const [supported, setSupported] = useState<boolean | null>(null);
  const notified = useRef(false);

  useEffect(() => {
    let context: RenderingContext | null = null;
    try {
      context = document.createElement("canvas").getContext("webgl2");
      context?.getExtension?.("WEBGL_lose_context")?.loseContext();
    } catch {
      context = null;
    }
    const ok = context !== null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time capability probe after mount; no SSR access to canvas.
    setSupported(ok);
    if (!ok && !notified.current) {
      notified.current = true;
      onUnsupported?.();
    }
  }, [onUnsupported]);

  return supported;
}

interface LightFormSceneProps {
  segment: CarSegment;
  paintHex: string;
  trimId: string;
  baseTrimId: string;
  wheelId: WheelId;
  rotationRef: RefObject<number>;
}

/**
 * The abstract study itself: one extruded spine, four wheel line-forms and two
 * secondary accents on an obsidian stage. No GLB, no photoreal claim.
 */
function LightFormScene({
  segment,
  paintHex,
  trimId,
  baseTrimId,
  wheelId,
  rotationRef,
}: LightFormSceneProps) {
  const group = useRef<Group>(null);
  const camera = useThree((state) => state.camera);

  const ribbon = useMemo(() => {
    const points = lightFormSpine(segment).map(
      ([x, y, z]) => new Vector3(x, y, z),
    );
    return new TubeGeometry(new CatmullRomCurve3(points), 96, 0.02, 8, false);
  }, [segment]);

  const { wheelRadius } = segmentGeometry(segment);
  const anchors = useMemo(() => wheelAnchors(segment), [segment]);
  const pattern = useMemo(() => wheelPattern(wheelId), [wheelId]);

  const wheelLines = useMemo(() => {
    const rimRadius = wheelRadius * pattern.rim;
    const rimPoints: Vector3[] = [];
    const spokePoints: Vector3[] = [];
    const rimSteps = Math.max(pattern.spokes * 4, 48);

    for (let index = 0; index < rimSteps; index += 1) {
      const angle = (index / rimSteps) * Math.PI * 2;
      rimPoints.push(
        new Vector3(Math.cos(angle) * rimRadius, Math.sin(angle) * rimRadius, 0),
      );
    }

    for (let index = 0; index < pattern.spokes; index += 1) {
      const fraction = index / pattern.spokes;
      const angle = fraction * Math.PI * 2;
      const twist = pattern.swirl * fraction;
      spokePoints.push(
        new Vector3(Math.cos(angle) * wheelRadius * 0.16, Math.sin(angle) * wheelRadius * 0.16, 0),
        new Vector3(
          Math.cos(angle + twist) * rimRadius,
          Math.sin(angle + twist) * rimRadius,
          0,
        ),
      );
    }

    return {
      rim: new BufferGeometry().setFromPoints(rimPoints),
      spokes: new BufferGeometry().setFromPoints(spokePoints),
    };
  }, [pattern, wheelRadius]);

  const accents = useMemo(() => {
    const spine = lightFormSpine(segment);
    return {
      base: new BufferGeometry().setFromPoints(
        spine.map(([x, y, z]) => new Vector3(x, y * 0.62, z - 0.12)),
      ),
      blade: new BufferGeometry().setFromPoints(
        spine.map(([x, y, z]) => new Vector3(x, y * 0.72, z + 0.12)),
      ),
    };
  }, [segment]);

  const lineObjects = useMemo(() => {
    const baseMaterial = new LineBasicMaterial({
      color: CHAMPAGNE,
      transparent: true,
      opacity: 0.5,
    });
    const bladeMaterial = new LineBasicMaterial({
      color: CHAMPAGNE,
      transparent: true,
      opacity: 0.8,
    });
    return {
      base: new Line(accents.base, baseMaterial),
      blade: new Line(accents.blade, bladeMaterial),
    };
  }, [accents]);

  const wheels = useMemo(
    () =>
      anchors.map(([x, y, z]) => {
        const rim = new LineLoop(
          wheelLines.rim,
          new LineBasicMaterial({ color: CHAMPAGNE, transparent: true, opacity: 0.85 }),
        );
        const spokes = new LineSegments(
          wheelLines.spokes,
          new LineBasicMaterial({ color: CHAMPAGNE, transparent: true, opacity: 0.35 }),
        );
        rim.position.set(x, y, z);
        spokes.position.set(x, y, z);
        return { rim, spokes };
      }),
    [anchors, wheelLines],
  );

  useEffect(() => {
    return () => {
      ribbon.dispose();
      wheelLines.rim.dispose();
      wheelLines.spokes.dispose();
      accents.base.dispose();
      accents.blade.dispose();
      lineObjects.base.material.dispose();
      lineObjects.blade.material.dispose();
      for (const wheel of wheels) {
        (wheel.rim.material as LineBasicMaterial).dispose();
        (wheel.spokes.material as LineBasicMaterial).dispose();
      }
    };
  }, [ribbon, wheelLines, accents, lineObjects, wheels]);

  useEffect(() => {
    camera.position.set(0, 1.7, 6.4);
    camera.lookAt(0, 0.55, 0);
    camera.updateProjectionMatrix();
  }, [camera]);

  useFrame((_, delta) => {
    const object = group.current;
    if (!object) return;
    const target = rotationRef.current;
    object.rotation.y += (target - object.rotation.y) * Math.min(1, delta * FOLLOW_RATE);
  });

  return (
    <>
      <ambientLight intensity={0.4} color="#e8e3d8" />
      <pointLight
        position={[0, 0.7, 2.4]}
        color={CHAMPAGNE}
        intensity={6}
        distance={12}
        decay={2}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#0a0b0d" roughness={0.92} metalness={0.05} />
      </mesh>
      <group ref={group}>
        <mesh geometry={ribbon}>
          <meshStandardMaterial
            color="#0a0b0d"
            emissive={paintHex}
            emissiveIntensity={0.6}
            metalness={0.7}
            roughness={0.35}
          />
        </mesh>
        <primitive object={lineObjects.base} />
        {trimId !== baseTrimId ? <primitive object={lineObjects.blade} /> : null}
        {wheels.flatMap((wheel, index) => [
          <primitive key={`rim-${index}`} object={wheel.rim} />,
          <primitive key={`spokes-${index}`} object={wheel.spokes} />,
        ])}
      </group>
    </>
  );
}

const START_ANGLE = 0.6;

function disposeModel(scene: Group) {
  scene.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) material.dispose();
  });
}

interface RealModelSceneProps extends Omit<Configurator3DProps, "segment"> {
  modelUrl: string;
  rotation: number;
}

function RealModelScene({
  modelUrl,
  paintHex,
  trimId,
  baseTrimId,
  wheelId,
  rotation,
  onUnsupported,
  onReady,
}: RealModelSceneProps) {
  const group = useRef<Group>(null);
  const { camera, gl, scene: world, invalidate, size } = useThree();
  const [model, setModel] = useState<Group | null>(null);

  useEffect(() => installStudio(gl, world), [gl, world]);

  useEffect(() => {
    const canvas = gl.domElement;
    const lost = () => onUnsupported?.();
    canvas.addEventListener("webglcontextlost", lost);
    let cancelled = false;
    let loaded: Group | undefined;
    new GLTFLoader().load(
      modelUrl,
      ({ scene }) => {
        if (cancelled) return disposeModel(scene);
        loaded = scene;
        const box = new Box3().setFromObject(scene);
        const scale = 3.2 / box.getSize(new Vector3()).x;
        const center = box.getCenter(new Vector3());
        scene.scale.setScalar(scale);
        scene.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
        setModel(scene);
      },
      undefined,
      () => { if (!cancelled) onUnsupported?.(); },
    );
    return () => {
      cancelled = true;
      canvas.removeEventListener("webglcontextlost", lost);
      if (loaded) disposeModel(loaded);
    };
  }, [modelUrl, onUnsupported, gl]);

  const floorUniforms = useMemo(() => ({
    tires: {
      value: GLB_WHEEL_ANCHORS.map((name) => {
        const wheel = model?.getObjectByName(name);
        if (!wheel) return new Vector2(100, 100);
        const point = wheel.getWorldPosition(new Vector3());
        return new Vector2(point.x, -point.z);
      }),
    },
  }), [model]);

  const height = useMemo(
    () => model ? new Box3().setFromObject(model).getSize(new Vector3()).y : 0,
    [model],
  );
  useEffect(() => {
    if (!model || !(camera instanceof PerspectiveCamera)) return;
    camera.position.set(0, height * .5 + .55, 7.35);
    camera.lookAt(0, height * .4, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [model, height, camera, size.width, size.height, invalidate]);

  useEffect(() => {
    if (!model) return;
    model.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        if (!(material instanceof MeshStandardMaterial)) continue;
        if (material.name === GLB_BODY_MATERIAL) {
          material.color.set(paintHex);
          material.metalness = .71;
          material.roughness = .35;
          if (material instanceof MeshPhysicalMaterial) {
            material.clearcoat = 1;
            material.clearcoatRoughness = .095;
          }
        } else if (material.name === GLB_ACCENT_MATERIAL) {
          material.color.set("#988773");
          material.emissive.set(CHAMPAGNE);
          material.emissiveIntensity = trimId === baseTrimId ? .005 : .09;
        } else if (material.name === "Rubber" || material.name === "Shut lines") {
          material.color.set("#09090a");
          material.roughness = .86;
        } else if (material.name === "Carbon ceramic") {
          material.color.set("#222125");
        } else if (material.name === "Forged alloy") {
          material.color.set({ turbine: "#38383b", aero: "#17191d", blade: "#a6a29a" }[wheelId]);
          material.metalness = .93;
          material.roughness = wheelId === "blade" ? .16 : .24;
        } else if (material.name === "Smoked crystal") {
          material.opacity = .89;
          material.side = FrontSide;
          material.color.set("#07090d");
          material.roughness = .135;
          material.depthWrite = false;
        }
      }
    });
    invalidate();
  }, [model, paintHex, trimId, baseTrimId, wheelId, invalidate]);

  const firstFrame = useRef(true);
  useEffect(() => invalidate(), [rotation, invalidate]);
  useFrame((state, delta) => {
    if (!group.current) return;
    const target = START_ANGLE + rotation;
    const difference = target - group.current.rotation.y;
    if (Math.abs(difference) > .0002) {
      group.current.rotation.y += difference * (1 - Math.exp(-14 * Math.min(delta, .05)));
      state.invalidate();
    } else {
      group.current.rotation.y = target;
    }
    // The 3.2-unit car is widest near profile. Tighten the lens toward
    // head-on views, retaining room below the tyres for the controls.
    if (camera instanceof PerspectiveCamera) {
      const span = Math.max(
        3.64 - .95 * Math.sin(group.current.rotation.y) ** 6,
        camera.aspect * (height * 1.22 + .42),
      );
      camera.setFocalLength(camera.getFilmWidth() * 7.35 / span);
    }
    if (firstFrame.current) {
      firstFrame.current = false;
      onReady?.();
    }
  });

  if (!model) return null;
  return (
    <>
      <hemisphereLight args={["#fffffa", "#706767", .4]} />
      <group ref={group} rotation={[0, START_ANGLE, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.002, 0]}>
          <planeGeometry args={[50, 50]} />
          <shaderMaterial
            uniforms={floorUniforms}
            vertexShader={floorVertex}
            fragmentShader={floorFragment}
          />
        </mesh>
        <primitive object={model} />
      </group>
    </>
  );
}

/**
 * DOM-owned rotation around the lazy 3D scene. The wrapper is the only
 * interactive surface; the canvas stays aria-hidden and keyboard control
 * lives in the surrounding configurator (ConfigPreview).
 */
export const Configurator3D = forwardRef<Configurator3DHandle, Configurator3DProps>(
  function Configurator3D(
    { segment, paintHex, trimId, baseTrimId, wheelId, modelUrl, onUnsupported, onReady },
    ref,
  ) {
    const reducedMotion = useReducedMotion();
    const deviceLite = useDeviceLite();
    const [rotation, setRotation] = useState(0);
    const webglSupported = useWebglSupport(onUnsupported);
    const rotationRef = useRef(0);
    const dragRef = useRef<{
      pointerId: number;
      startX: number;
      startRotation: number;
      sensitivity: number;
    } | null>(null);

    const turn = useCallback((next: number) => {
      rotationRef.current = modelUrl ? next : clampRotation(next);
      setRotation(rotationRef.current);
    }, [modelUrl]);

    useImperativeHandle(
      ref,
      () => ({
        step(direction) {
          turn(rotationRef.current + direction * (modelUrl ? Math.PI / 8 : ROTATION_STEP));
        },
      }),
      [modelUrl, turn],
    );

    // One stage-width drag turns the car halfway around. The scene damps
    // toward this angle, so releasing a short drag never triggers a spin.
    const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
      if (dragRef.current || event.button !== 0) return;
      const width = event.currentTarget.clientWidth;
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startRotation: rotationRef.current,
        sensitivity: modelUrl && width ? Math.PI / width : DRAG_SENSITIVITY,
      };
      event.currentTarget.setPointerCapture?.(event.pointerId);
    };

    const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      turn(drag.startRotation + (event.clientX - drag.startX) * drag.sensitivity);
    };

    const onPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
      if (dragRef.current?.pointerId !== event.pointerId) return;
      dragRef.current = null;
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    };

    if (reducedMotion || deviceLite || !webglSupported) return null;

    return (
      <div
        data-config-3d=""
        data-rotation={rotation.toFixed(3)}
        className="absolute inset-0 touch-pan-y cursor-grab active:cursor-grabbing select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onLostPointerCapture={onPointerEnd}
      >
        <CanvasHost className="h-full w-full" interactive frameloop={modelUrl ? "demand" : "always"}>
          {modelUrl ? (
            <RealModelScene
              modelUrl={modelUrl}
              paintHex={paintHex}
              trimId={trimId}
              baseTrimId={baseTrimId}
              wheelId={wheelId}
              rotation={rotation}
              onUnsupported={onUnsupported}
              onReady={onReady}
            />
          ) : (
            <LightFormScene
              segment={segment}
              paintHex={paintHex}
              trimId={trimId}
              baseTrimId={baseTrimId}
              wheelId={wheelId}
              rotationRef={rotationRef}
            />
          )}
        </CanvasHost>
      </div>
    );
  },
);
