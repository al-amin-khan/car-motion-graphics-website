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
  BufferGeometry,
  CatmullRomCurve3,
  Color,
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

/** Inertia: exponential decay, stopping below this per-frame delta. */
const INERTIA_DECAY = 0.92;
const INERTIA_MIN = 0.001;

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

interface RealModelSceneProps {
  modelUrl: string;
  paintHex: string;
  trimId: string;
  baseTrimId: string;
  wheelId: WheelId;
  rotationRef: RefObject<number>;
  onUnsupported?: () => void;
}

/**
 * Real GLB viewer. Loads the model, applies paint/accent to named materials,
 * and frames the camera. This is the "real 3D" path once an asset exists.
 */
function RealModelScene({
  modelUrl,
  paintHex,
  trimId,
  baseTrimId,
  wheelId,
  rotationRef,
  onUnsupported,
}: RealModelSceneProps) {
  const group = useRef<Group>(null);
  const camera = useThree((state) => state.camera);
  const [scene, setScene] = useState<Group | null>(null);
  const reported = useRef(false);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset stale model while a new asset loads.
    setScene(null);
    const loader = new GLTFLoader();
    loader.load(
      modelUrl,
      (gltf) => {
        if (cancelled) return;
        const root = gltf.scene.clone(true);

        // Frame the model: center it and fit camera distance.
        const box = new Box3().setFromObject(root);
        const size = box.getSize(new Vector3());
        const center = box.getCenter(new Vector3());
        root.position.sub(center);
        // Sit on ground plane (y=0).
        box.setFromObject(root);
        root.position.y -= box.min.y;

        // Normalize to a comfortable size.
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 3.2 / maxDim;
        root.scale.setScalar(scale);
        box.setFromObject(root);
        root.position.y -= box.min.y;

        // Re-center X/Z after scale.
        box.setFromObject(root);
        const centered = box.getCenter(new Vector3());
        root.position.x -= centered.x;
        root.position.z -= centered.z;

        // Clone materials once so paint changes mutate owned instances.
        root.traverse((object) => {
          const mesh = object as Mesh;
          if (!mesh.isMesh) return;
          if (Array.isArray(mesh.material)) {
            mesh.material = mesh.material.map((m) => m.clone());
          } else {
            mesh.material = mesh.material.clone();
          }
        });

        setScene(root);
      },
      undefined,
      () => {
        if (cancelled || reported.current) return;
        reported.current = true;
        onUnsupported?.();
      },
    );
    return () => {
      cancelled = true;
    };
  }, [modelUrl, onUnsupported]);

  // Frame camera once.
  useEffect(() => {
    camera.position.set(0, 1.35, 5.6);
    camera.lookAt(0, 0.62, 0);
    camera.updateProjectionMatrix();
  }, [camera]);

  // Apply paint/accent to named materials.
  useEffect(() => {
    if (!scene) return;
    const paint = new Color(paintHex);
    const accent = new Color(CHAMPAGNE);
    const accentBoost = trimId !== baseTrimId ? 0.9 : 0.35;

    scene.traverse((object) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const material of materials) {
        const cloned = material as MeshStandardMaterial & {
          name: string;
          emissive: Color;
          emissiveIntensity: number;
        };
        if (cloned.name === "veyra_body") {
          cloned.color.copy(paint);
          cloned.metalness = Math.max(cloned.metalness, 0.55);
          cloned.roughness = Math.min(cloned.roughness, 0.38);
          cloned.needsUpdate = true;
        }
        if (cloned.name === "veyra_accent") {
          cloned.color.copy(accent);
          if ("emissive" in cloned) {
            cloned.emissive.copy(accent);
            cloned.emissiveIntensity = accentBoost;
          }
          cloned.needsUpdate = true;
        }
        if (cloned.name === "Forged alloy") {
          if (wheelId === "aero") {
            cloned.color.set("#2a2d31");
            cloned.roughness = 0.22;
            cloned.metalness = 0.9;
          } else if (wheelId === "blade") {
            cloned.color.set("#3a3a36");
            cloned.roughness = 0.18;
            cloned.metalness = 0.95;
          } else {
            cloned.color.set("#1c1d20");
            cloned.roughness = 0.26;
            cloned.metalness = 0.85;
          }
          cloned.needsUpdate = true;
        }
      }
    });
  }, [scene, paintHex, trimId, baseTrimId, wheelId]);

  // Dispose owned resources when the loaded scene is replaced/unmounted.
  useEffect(() => {
    return () => {
      if (!scene) return;
      scene.traverse((object) => {
        const mesh = object as Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const material of materials) {
          (material as MeshStandardMaterial).dispose();
        }
      });
    };
  }, [scene]);

  useFrame((_, delta) => {
    const object = group.current;
    if (!object) return;
    const target = rotationRef.current;
    object.rotation.y += (target - object.rotation.y) * Math.min(1, delta * FOLLOW_RATE);
  });

  if (!scene) return null;

  return (
    <>
      <ambientLight intensity={0.45} color="#e8e3d8" />
      <directionalLight position={[4, 6, 5]} intensity={1.2} color="#f4f1ea" />
      <directionalLight position={[-5, 2, -3]} intensity={0.6} color="#c8b48c" />
      <pointLight position={[0, 1.2, 3.5]} intensity={5} distance={14} decay={2} color="#f4f1ea" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#0a0b0d" roughness={0.92} metalness={0.05} />
      </mesh>
      <group ref={group}>
        <primitive object={scene} />
      </group>
    </>
  );
}

/**
 * DOM-owned rotation around a lazy R3F study. The wrapper is the only
 * interactive surface; the canvas stays aria-hidden and keyboard control
 * lives in the surrounding configurator (ConfigPreview).
 */
export const Configurator3D = forwardRef<Configurator3DHandle, Configurator3DProps>(
  function Configurator3D(
    { segment, paintHex, trimId, baseTrimId, wheelId, modelUrl, onUnsupported },
    ref,
  ) {
    const reducedMotion = useReducedMotion();
    const deviceLite = useDeviceLite();
    const [rotation, setRotation] = useState(0);
    const webglSupported = useWebglSupport(onUnsupported);
    const rotationRef = useRef(0);
    const inertiaFrame = useRef<number | null>(null);
    const velocityRef = useRef(0);
    const dragRef = useRef<{
      startX: number;
      startRotation: number;
      velocity: number;
    } | null>(null);

    const setClampedRotation = useCallback((next: number) => {
      const clamped = clampRotation(next);
      rotationRef.current = clamped;
      setRotation(clamped);
      return clamped;
    }, []);

    const stopInertia = useCallback(() => {
      if (inertiaFrame.current !== null) {
        cancelAnimationFrame(inertiaFrame.current);
        inertiaFrame.current = null;
      }
      velocityRef.current = 0;
    }, []);

    const startInertia = useCallback(() => {
      if (Math.abs(velocityRef.current) < INERTIA_MIN) {
        velocityRef.current = 0;
        return;
      }
      if (inertiaFrame.current !== null) return;

      const tick = () => {
        inertiaFrame.current = null;
        velocityRef.current *= INERTIA_DECAY;
        if (Math.abs(velocityRef.current) < INERTIA_MIN) {
          velocityRef.current = 0;
          return;
        }
        const target = rotationRef.current + velocityRef.current;
        const next = setClampedRotation(target);
        if (next !== target) {
          velocityRef.current = 0;
          return;
        }
        inertiaFrame.current = requestAnimationFrame(tick);
      };

      inertiaFrame.current = requestAnimationFrame(tick);
    }, [setClampedRotation]);

    useImperativeHandle(
      ref,
      () => ({
        step(direction) {
          stopInertia();
          setClampedRotation(rotationRef.current + direction * ROTATION_STEP);
        },
      }),
      [setClampedRotation, stopInertia],
    );

    useEffect(() => stopInertia, [stopInertia]);

    const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
      stopInertia();
      dragRef.current = {
        startX: event.clientX,
        startRotation: rotationRef.current,
        velocity: 0,
      };
      if (typeof event.currentTarget.setPointerCapture === "function") {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
    };

    const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag) return;
      const previous = rotationRef.current;
      const next = setClampedRotation(
        drag.startRotation + (event.clientX - drag.startX) * DRAG_SENSITIVITY,
      );
      drag.velocity = next - previous;
    };

    const onPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag) return;
      dragRef.current = null;
      if (typeof event.currentTarget.releasePointerCapture === "function") {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      velocityRef.current = drag.velocity;
      startInertia();
    };

    if (reducedMotion || deviceLite || !webglSupported) return null;

    return (
      <div
        data-config-3d=""
        data-rotation={rotation.toFixed(3)}
        className="absolute inset-0 touch-none select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        <CanvasHost className="h-full w-full" interactive>
          {modelUrl ? (
            <RealModelScene
              modelUrl={modelUrl}
              paintHex={paintHex}
              trimId={trimId}
              baseTrimId={baseTrimId}
              wheelId={wheelId}
              rotationRef={rotationRef}
              onUnsupported={onUnsupported}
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
