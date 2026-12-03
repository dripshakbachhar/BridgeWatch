import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { getPointLoads, type BeamResponse, type BeamSample } from '../../engineering/beam';
import { inspectBeamResponse } from '../../engineering/beamInspection';

export type BeamViewMode = 'perspective' | 'side' | 'undeformed' | 'deformed' | 'response';
export type BeamResponseKind = 'shear' | 'moment' | 'deflection';

interface BeamScene3DProps {
  response: BeamResponse | null;
  deformationScale: number;
  resetToken: number;
  mode: BeamViewMode;
  responseKind: BeamResponseKind;
  inspectionPositionM: number | null;
  showLoads: boolean;
  showSupports: boolean;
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
  deformationScale: number,
  halfWidth: number,
  halfDepth: number,
  zOffset: number,
  responseKind: BeamResponseKind | null,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  const colors: number[] = [];
  const scale = SCENE_SPAN / spanM;
  const responseKey: keyof BeamSample =
    responseKind === 'shear'
      ? 'shearForceN'
      : responseKind === 'moment'
        ? 'bendingMomentNm'
        : 'deflectionM';
  const responseMaximum =
    responseKind === null
      ? 0
      : Math.max(0, ...samples.map((sample) => Math.abs(Number(sample[responseKey]))));

  for (const sample of samples) {
    const x = -SCENE_SPAN / 2 + sample.xM * scale;
    const z = -sample.deflectionM * scale * deformationScale + zOffset;
    positions.push(
      x, -halfWidth, z - halfDepth,
      x, halfWidth, z - halfDepth,
      x, halfWidth, z + halfDepth,
      x, -halfWidth, z + halfDepth
    );
    if (responseKind !== null) {
      const ratio = responseMaximum === 0
        ? 0
        : Math.abs(Number(sample[responseKey])) / responseMaximum;
      const color = new THREE.Color().setHSL(0.62 - ratio * 0.62, 0.78, 0.52);
      for (let corner = 0; corner < 4; corner++) {
        colors.push(color.r, color.g, color.b);
      }
    }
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
  if (responseKind !== null) {
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  }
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
  mode,
  responseKind,
  inspectionPositionM,
  showLoads,
  showSupports,
}: BeamScene3DProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const objectGroupRef = useRef<THREE.Group | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const [unavailableReason, setUnavailableReason] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState<string | null>(null);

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
    cameraRef.current = camera;
    controlsRef.current = controls;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setUnavailableReason('The browser lost the WebGL context. Numerical results remain available below.');
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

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
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.dispose();
      renderer.domElement.remove();
      sceneRef.current = null;
      objectGroupRef.current = null;
      rendererRef.current = null;
      cameraRef.current = null;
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
    const deformation = response && mode !== 'undeformed' ? deformationScale : 0;
    const heatmapKind = mode === 'response' ? responseKind : null;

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
    if (mode !== 'undeformed') group.add(baseline);

    const beam = new THREE.Mesh(
      buildBeamGeometry(samples, spanM, deformation, 0.2, 0.16, 0, heatmapKind),
      new THREE.MeshStandardMaterial({
        color: heatmapKind ? '#ffffff' : '#21b5a4',
        vertexColors: heatmapKind !== null,
        roughness: 0.34,
        metalness: 0.26,
        side: THREE.DoubleSide,
      })
    );
    group.add(beam);
    const deck = new THREE.Mesh(
      buildBeamGeometry(samples, spanM, deformation, 0.46, 0.07, 0.23, heatmapKind),
      new THREE.MeshStandardMaterial({
        color: heatmapKind ? '#ffffff' : '#587186',
        vertexColors: heatmapKind !== null,
        roughness: 0.58,
        metalness: 0.08,
        side: THREE.DoubleSide,
      }),
    );
    group.add(deck);
    if (showSupports) addSupports(group);
    if (response && showLoads) addLoadArrows(group, response, spanM);
    if (response && inspectionPositionM !== null) {
      const inspected = inspectBeamResponse(response, inspectionPositionM);
      const x = -SCENE_SPAN / 2 + (inspected.positionM / spanM) * SCENE_SPAN;
      const z = -inspected.deflectionM * (SCENE_SPAN / spanM) * deformation + 0.3;
      const cursorMaterial = new THREE.LineBasicMaterial({ color: '#f8fafc' });
      const cursor = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(x, 0, -0.55),
          new THREE.Vector3(x, 0, z),
        ]),
        cursorMaterial,
      );
      group.add(cursor);
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 16, 12),
        new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#6b4c00' }),
      );
      marker.position.set(x, 0, z);
      group.add(marker);
    }
  }, [
    response,
    deformationScale,
    mode,
    responseKind,
    inspectionPositionM,
    showLoads,
    showSupports,
  ]);

  useEffect(() => {
    const controls = controlsRef.current;
    const camera = cameraRef.current;
    if (!controls || !camera) return;
    controls.reset();
    if (mode === 'side') {
      camera.position.set(0, -10, 0.22);
      camera.up.set(0, 0, 1);
      controls.target.set(0, 0, 0);
      controls.update();
    }
  }, [resetToken, mode]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === frameRef.current);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  async function toggleFullscreen(): Promise<void> {
    const frame = frameRef.current;
    if (!frame) return;
    setFullscreenError(null);
    try {
      if (document.fullscreenElement === frame) {
        await document.exitFullscreen();
      } else {
        await frame.requestFullscreen();
      }
    } catch (error) {
      setFullscreenError(
        error instanceof Error ? error.message : 'Fullscreen mode could not be changed.',
      );
    }
  }

  const fallbackPath = response
    ? uniqueSamples(response.samples)
        .map((sample, index) => {
          const x = 24 + (sample.xM / response.input.spanM) * 552;
          const maxDeflection = Math.max(response.maximumAbsoluteDeflectionM, 1e-12);
          const y = 66 + (sample.deflectionM / maxDeflection) * 38;
          return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
        })
        .join(' ')
    : '';

  return (
    <div className="beam-scene-frame" ref={frameRef}>
      {showLoads && response && (
        <div className="beam-scene-overlay" aria-hidden="true">
          <span>LOADS</span>
          <span className="beam-load-legend point-load">Point loads</span>
          <span className="beam-load-legend distributed-load">Uniform load</span>
        </div>
      )}
      <button
        type="button"
        className="beam-scene-fullscreen"
        onClick={() => void toggleFullscreen()}
      >
        {isFullscreen ? 'Exit full screen' : 'Full screen'}
      </button>
      <div className="beam-scene-canvas" ref={containerRef} />
      {unavailableReason && response && (
        <svg
          className="beam-scene-fallback"
          viewBox="0 0 600 140"
          role="img"
          aria-label="Schematic side profile fallback. The numeric response diagrams are authoritative."
        >
          <line x1="24" y1="66" x2="576" y2="66" className="beam-fallback-reference" />
          <path d={fallbackPath} className="beam-fallback-profile" />
          <path d="M 28 116 L 20 130 L 36 130 Z M 564 116 L 556 130 L 572 130 Z" className="beam-fallback-support" />
          <text x="300" y="24" textAnchor="middle">Schematic profile · see numeric results below</text>
        </svg>
      )}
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
      {fullscreenError && <p className="beam-fullscreen-error" role="alert">{fullscreenError}</p>}
    </div>
  );
}
