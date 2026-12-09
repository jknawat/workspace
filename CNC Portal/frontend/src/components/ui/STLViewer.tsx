import { useEffect, useRef } from "react";
import * as THREE from "three";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { MaterialGroup, SurfaceFinish } from "../../lib/types";

type Look = { color: number; roughness: number; metalness: number };

const BASE_LOOK: Record<MaterialGroup, Look> = {
  aluminum: { color: 0xc9ced4, roughness: 0.35, metalness: 0.85 },
  steel: { color: 0x8c9096, roughness: 0.4, metalness: 0.85 },
  stainless: { color: 0xb8bcc1, roughness: 0.3, metalness: 0.9 },
  copper: { color: 0xc9a65a, roughness: 0.3, metalness: 0.9 },
  titanium: { color: 0x9c9ca2, roughness: 0.4, metalness: 0.8 },
  plastic: { color: 0xe6e2d8, roughness: 0.55, metalness: 0.02 },
};

/** Rough visual approximation of the chosen material + finish. */
export function viewerLook(group: MaterialGroup, finish: SurfaceFinish): Look {
  const base = BASE_LOOK[group];
  switch (finish) {
    case "bead-blast":
      return { ...base, roughness: 0.8 };
    case "anodize-clear":
      return { ...base, roughness: 0.5, metalness: 0.6 };
    case "anodize-black":
      return { color: 0x1f2124, roughness: 0.45, metalness: 0.5 };
    case "black-oxide":
      return { color: 0x26272a, roughness: 0.4, metalness: 0.7 };
    case "powder-coat":
      return { color: 0x2d2f33, roughness: 0.7, metalness: 0.05 };
    case "polish":
      return { ...base, roughness: 0.08 };
    default:
      return base;
  }
}

export function STLViewer({
  file,
  group,
  finish,
}: {
  file: File;
  group: MaterialGroup;
  finish: SurfaceFinish;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
  const lookRef = useRef(viewerLook(group, finish));
  lookRef.current = viewerLook(group, finish);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 10000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // Metals are mostly reflection — without an environment map they render near-black.
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envMap;

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(1, 1.5, 1);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.5);
    fill.position.set(-1, -0.5, -1);
    scene.add(fill);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2.2;

    let frameId: number;
    let disposed = false;

    const reader = new FileReader();
    reader.onload = () => {
      if (disposed || !(reader.result instanceof ArrayBuffer)) return;
      const geometry = new STLLoader().parse(reader.result);
      geometry.computeVertexNormals();
      geometry.center();

      const box = new THREE.Box3().setFromObject(new THREE.Mesh(geometry));
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = 3.2 / maxDim;
      geometry.scale(scale, scale, scale);

      const material = new THREE.MeshStandardMaterial({
        ...lookRef.current,
      });
      const mesh = new THREE.Mesh(geometry, material);
      meshRef.current = mesh;
      scene.add(mesh);

      camera.position.set(3, 2.4, 4);
      controls.update();

      const animate = () => {
        controls.update();
        renderer.render(scene, camera);
        frameId = requestAnimationFrame(animate);
      };
      animate();
    };
    reader.readAsArrayBuffer(file);

    function handleResize() {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener("resize", handleResize);

    return () => {
      disposed = true;
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(frameId);
      controls.dispose();
      envMap.dispose();
      pmrem.dispose();
      renderer.dispose();
      meshRef.current?.geometry.dispose();
      (meshRef.current?.material as THREE.Material | undefined)?.dispose();
      container.removeChild(renderer.domElement);
    };
  }, [file]);

  // Update material live when material/finish change, without re-loading the mesh.
  useEffect(() => {
    const material = meshRef.current?.material as THREE.MeshStandardMaterial | undefined;
    if (!material) return;
    const look = viewerLook(group, finish);
    material.color.setHex(look.color);
    material.roughness = look.roughness;
    material.metalness = look.metalness;
  }, [group, finish]);

  return (
    <div
      ref={containerRef}
      className="h-64 w-full overflow-hidden rounded-lg border border-border bg-surface-raised sm:h-80"
    />
  );
}
