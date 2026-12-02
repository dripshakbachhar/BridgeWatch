import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { getPointLoads, type BeamResponse, type BeamSample } from '../../engineering/beam';
import type { BeamResponse, BeamSample } from '../../engineering/beam';

interface BeamScene3DProps {
  response: BeamResponse | null;
  deformationScale: number;
  resetToken: number;
}

const SCENE_SPAN = 6;

function disposeGroup(group: THREE.Group): void {
  for (const child of [...group.children]) {
    group.remove(child);
    child.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        materials.forEach((material) => material.dispose());
      }
    });
  }
}

function uniqueSamples(samples: BeamSample[]): BeamSample[] {
  const byPosition = new Map<number, BeamSample>();
  for (const sample of samples) {
    byPosition.set(sample.xM, sample);
  }
  return [...byPosition.values()].sort((a, b) => a.xM - b.xM);
}

function buildBeamGeometry(
  samples: BeamSample[],
  spanM: number,
  deformationScale: number
): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  const halfWidth = 0.18;
  const halfDepth = 0.12;
  const scale = SCENE_SPAN / spanM;

  for (const sample of samples) {
    const x = -SCENE_SPAN / 2 + sample.xM * scale;
    const z = -sample.deflectionM * scale * deformationScale;
    positions.push(
      x, -halfWidth, z - halfDepth,
      x, halfWidth, z - halfDepth,
      x, halfWidth, z + halfDepth,
      x, -halfWidth, z + halfDepth
    );
  }

  for (let ring = 0; ring < samples.length - 1; ring++) {
    const first = ring * 4;
    const next = first + 4;
    for (let corner = 0; corner < 4; corner++) {
      const following = (corner + 1) % 4;
      indices.push(
        first + corner,
        next + corner,
        next + following,
        first + corner,
        next + following,
        first + following
      );
    }
  }

  const last = (samples.length - 1) * 4;
  indices.push(0, 2, 1, 0, 3, 2, last, last + 1, last + 2, last, last + 2, last + 3);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function addSupports(group: THREE.Group): void {
  const material = new THREE.MeshStandardMaterial({
    color: 0xc3d1db,
    roughness: 0.68,
    metalness: 0.08,
  });
  for (const x of [-SCENE_SPAN / 2, SCENE_SPAN / 2]) {
    const support = new THREE.Mesh(
      new THREE.ConeGeometry(0.38, 0.55, 3),
      material.clone()
    );
    support.rotation.x = Math.PI / 2;
    support.position.set(x, 0, -0.43);
    group.add(support);

    const footing = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 0.56, 0.12),
      material.clone()
    );
    footing.position.set(x, 0, -0.78);
    group.add(footing);
  }
}

function addLoadArrows(
  group: THREE.Group,
  response: BeamResponse,
  spanM: number
): void {
  const pointLoads = getPointLoads(response.input);
  for (const pointLoad of pointLoads) {
    const x = -SCENE_SPAN / 2 + (pointLoad.positionM / spanM) * SCENE_SPAN;
  const pointLoad = response.input.pointLoadN;
  const pointPosition = response.input.pointLoadPositionM;
  if (pointLoad > 0) {
    const x = -SCENE_SPAN / 2 + (pointPosition / spanM) * SCENE_SPAN;
    group.add(
      new THREE.ArrowHelper(
        new THREE.Vector3(0, 0, -1),
        new THREE.Vector3(x, 0, 0.9),
        0.72,
        0xfb7185,
        0.18,
        0.13
      )
    );
  }

  if (response.input.uniformLoadNPerM > 0) {
    for (let index = 0; index <= 8; index++) {
      const x = -SCENE_SPAN / 2 + (SCENE_SPAN * index) / 8;
      group.add(
        new THREE.ArrowHelper(
          new THREE.Vector3(0, 0, -1),
          new THREE.Vector3(x, 0.23, 0.68),
          0.4,
          0xfbbf24,
          0.12,
          0.09
        )
      );
    }
  }
}

export default function BeamScene3D({
  response,
  deformationScale,
  resetToken,
}: BeamScene3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const objectGroupRef = useRef<THREE.Group | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const [unavailableReason, setUnavailableReason] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch (error) {
      setUnavailableReason(
        error instanceof Error
          ? `WebGL is unavailable: ${error.message}`
          : 'WebGL is unavailable in this browser.'
      );
      return;
    }

    setUnavailableReason(null);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#09141d');
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.up.set(0, 0, 1);
    camera.position.set(6.7, -8.5, 6.3);
    camera.lookAt(0, 0, 0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor('#09141d');
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D beam model');
    renderer.domElement.setAttribute('role', 'img');
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.5));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2);
    keyLight.position.set(-4, -5, 9);
    scene.add(keyLight);

    const group = new THREE.Group();
    scene.add(group);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 4;
    controls.maxDistance = 18;
    controls.target.set(0, 0, 0);
    controls.saveState();

    sceneRef.current = scene;
    objectGroupRef.current = group;
    rendererRef.current = renderer;
    controlsRef.current = controls;

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width === 0 || height === 0) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    let animationFrame = 0;
    const renderFrame = () => {
      controls.update();
      renderer.render(scene, camera);
      animationFrame = window.requestAnimationFrame(renderFrame);
    };
    renderFrame();

    return () => {
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      controls.dispose();
      disposeGroup(group);
      renderer.dispose();
      renderer.domElement.remove();
      sceneRef.current = null;
      objectGroupRef.current = null;
      rendererRef.current = null;
      controlsRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = objectGroupRef.current;
    if (!group) return;
    disposeGroup(group);

    const spanM = response?.input.spanM ?? 20;
    const samples = response
      ? uniqueSamples(response.samples)
      : Array.from({ length: 41 }, (_, index) => ({
          xM: (spanM * index) / 40,
          deflectionM: 0,
          shearForceN: 0,
          bendingMomentNm: 0,
        }));

    const baselineGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-SCENE_SPAN / 2, 0, 0.13),
      new THREE.Vector3(SCENE_SPAN / 2, 0, 0.13),
    ]);
    const baseline = new THREE.Line(
      baselineGeometry,
      new THREE.LineDashedMaterial({
        color: '#8195a3',
        dashSize: 0.12,
        gapSize: 0.08,
        transparent: true,
        opacity: 0.75,
      })
    );
    baseline.computeLineDistances();
    group.add(baseline);

    const beam = new THREE.Mesh(
      buildBeamGeometry(samples, spanM, response ? deformationScale : 0),
      new THREE.MeshStandardMaterial({
        color: '#21b5a4',
        roughness: 0.34,
        metalness: 0.26,
        side: THREE.DoubleSide,
      })
    );
    group.add(beam);
    addSupports(group);
    if (response) addLoadArrows(group, response, spanM);
  }, [response, deformationScale]);

  useEffect(() => {
    controlsRef.current?.reset();
  }, [resetToken]);

  return (
    <div className="beam-scene-frame">
      <div className="beam-scene-overlay" aria-hidden="true">
        <span>LOADS</span>
        <span className="beam-load-legend point-load">Point loads</span>
        <span className="beam-load-legend point-load">Point load</span>
        <span className="beam-load-legend distributed-load">Uniform load</span>
      </div>
      <div className="beam-scene-canvas" ref={containerRef} />
      {unavailableReason && (
        <div className="beam-scene-unavailable" role="status">
          <strong>3D view unavailable</strong>
          <span>{unavailableReason} Numerical results remain available below.</span>
        </div>
      )}
      {!response && !unavailableReason && (
        <div className="beam-scene-unavailable" role="status">
          Correct the invalid inputs to show the calculated deformation.
        </div>
      )}
    </div>
  );
}
