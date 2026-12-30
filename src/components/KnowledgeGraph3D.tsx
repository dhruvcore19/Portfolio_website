import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LEXGRAPH_GRAPH_NODES } from '../data/portfolio';
import type { GraphNodeInfo } from '../data/portfolio';

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();

function detectSoftwareGl(): boolean {
  const probeCanvas = document.createElement('canvas');
  const gl = probeCanvas.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function createLabelSprite(text: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  const width = 384;
  const height = 72;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, width, height);
    ctx.font = '600 22px "Space Mono", monospace';
    const textWidth = Math.min(ctx.measureText(text).width + 32, width - 16);
    const x = (width - textWidth) / 2;
    const y = 14;
    const r = 22;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.strokeStyle = 'rgba(224, 190, 193, 0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, textWidth, 44, r);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1A1C1A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, width / 2, y + 22);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(2.55, 0.48, 1);
  return sprite;
}

export function KnowledgeGraph3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNodeInfo>(
    LEXGRAPH_GRAPH_NODES[5], // Default to Neo4j AuraDB (1-2 hop center)
  );
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [fallbackMode, setFallbackMode] = useState<boolean>(false);

  const selectedIdRef = useRef<string>(selectedNode.id);
  const autoRotateRef = useRef<boolean>(autoRotate);
  const controlsRef = useRef<OrbitControls | null>(null);

  useEffect(() => {
    selectedIdRef.current = selectedNode.id;
  }, [selectedNode]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let isDisposed = false;
    let renderer: THREE.WebGLRenderer;
    try {
      const isSoftwareGl = detectSoftwareGl();
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
      );
      renderer.shadowMap.enabled = false;

      const width = container.clientWidth || 640;
      const height = container.clientHeight || 380;
      renderer.setSize(width, height);
      container.replaceChildren();
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#F3F4F0');
      scene.fog = new THREE.Fog('#F3F4F0', 10, 24);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTexture;
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
      camera.position.set(0.35, 2.35, 8.6);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.autoRotate = autoRotateRef.current && !isSoftwareGl;
      controls.autoRotateSpeed = 0.85;
      controls.minPolarAngle = Math.PI * 0.22;
      controls.maxPolarAngle = Math.PI * 0.72;
      controls.target.set(0.2, -0.05, -0.2);
      controls.update();
      controlsRef.current = controls;

      // Balanced warm/cool lighting matching Stitch palette
      const hemiLight = new THREE.HemisphereLight('#F9FAF6', '#C2ED8D', 1.15);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight('#FFF5F0', 1.65);
      keyLight.position.set(6, 8, 6);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight('#88D2B5', 0.85);
      rimLight.position.set(-6, 3, -5);
      scene.add(rimLight);

      // Subtle architectural base grid ring (grounded depth reference)
      const gridGroup = new THREE.Group();
      const baseGrid = new THREE.GridHelper(12, 16, '#E0BEC1', '#E2E3DF');
      baseGrid.position.y = -2.35;
      gridGroup.add(baseGrid);
      scene.add(gridGroup);

      // Build lookup for positions
      const nodeMap = new Map<string, GraphNodeInfo>();
      LEXGRAPH_GRAPH_NODES.forEach((n) => nodeMap.set(n.id, n));

      // Node groups (composite: core PBR sphere + metallic ring + label sprite)
      const clickableMeshes: THREE.Mesh[] = [];
      const nodeGroups = new Map<
        string,
        {
          group: THREE.Group;
          core: THREE.Mesh;
          ring: THREE.Mesh;
          baseY: number;
          baseScale: number;
        }
      >();
      const geometriesToDispose: THREE.BufferGeometry[] = [];
      const materialsToDispose: THREE.Material[] = [];
      const texturesToDispose: THREE.Texture[] = [];

      LEXGRAPH_GRAPH_NODES.forEach((node) => {
        const group = new THREE.Group();
        group.position.set(node.position[0], node.position[1], node.position[2]);

        const sphereGeo = new THREE.SphereGeometry(node.size, 28, 22);
        const coreMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(node.color),
          roughness: 0.28,
          metalness: 0.18,
          clearcoat: 0.6,
          clearcoatRoughness: 0.22,
        });
        const core = new THREE.Mesh(sphereGeo, coreMat);
        core.userData.nodeInfo = node;
        group.add(core);
        clickableMeshes.push(core);

        const ringGeo = new THREE.TorusGeometry(node.size + 0.12, 0.022, 12, 40);
        const ringMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#1A1C1A'),
          roughness: 0.35,
          metalness: 0.7,
          transparent: true,
          opacity: 0.35,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI * 0.42;
        group.add(ring);

        const sprite = createLabelSprite(node.label);
        sprite.position.set(0, node.size + 0.38, 0);
        group.add(sprite);
        if (sprite.material.map) {
          texturesToDispose.push(sprite.material.map);
        }

        scene.add(group);
        nodeGroups.set(node.id, {
          group,
          core,
          ring,
          baseY: node.position[1],
          baseScale: 1,
        });

        geometriesToDispose.push(sphereGeo, ringGeo);
        materialsToDispose.push(coreMat, ringMat, sprite.material);
      });

      // Curved Tube edges + traveling signal beads
      const pulses: Array<{
        mesh: THREE.Mesh;
        curve: THREE.QuadraticBezierCurve3;
        speed: number;
        offset: number;
      }> = [];

      const pulseGeo = new THREE.SphereGeometry(0.065, 12, 10);
      geometriesToDispose.push(pulseGeo);

      LEXGRAPH_GRAPH_NODES.forEach((sourceNode, idx) => {
        sourceNode.connections.forEach((targetId, cIdx) => {
          const targetNode = nodeMap.get(targetId);
          if (!targetNode) return;

          _vec3A.set(...sourceNode.position);
          _vec3B.set(...targetNode.position);
          const mid = _vec3A.clone().add(_vec3B).multiplyScalar(0.5);
          mid.y += (cIdx % 2 === 0 ? 0.35 : -0.25) + (idx % 3 === 0 ? 0.1 : 0);

          const curve = new THREE.QuadraticBezierCurve3(
            _vec3A.clone(),
            mid,
            _vec3B.clone(),
          );
          const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.024, 8, false);
          const isGraphEdge =
            sourceNode.id === 'neo4j' ||
            sourceNode.id === 'party' ||
            sourceNode.id === 'obligation' ||
            targetNode.id === 'neo4j';
          const tubeMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(isGraphEdge ? '#456818' : '#780026'),
            roughness: 0.45,
            metalness: 0.25,
            transparent: true,
            opacity: 0.55,
          });
          const tube = new THREE.Mesh(tubeGeo, tubeMat);
          scene.add(tube);

          geometriesToDispose.push(tubeGeo);
          materialsToDispose.push(tubeMat);

          const pulseMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(isGraphEdge ? '#456818' : '#9F1239'),
          });
          const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
          scene.add(pulseMesh);
          materialsToDispose.push(pulseMat);

          pulses.push({
            mesh: pulseMesh,
            curve,
            speed: 0.22 + ((idx + cIdx) % 3) * 0.07,
            offset: ((idx * 0.23 + cIdx * 0.37) % 1),
          });
        });
      });

      // Interaction handlers
      let currentHover: string | null = null;
      let lastRaycast = 0;

      const updatePointer = (clientX: number, clientY: number) => {
        const rect = renderer.domElement.getBoundingClientRect();
        _pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        _pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      };

      const onPointerMove = (e: PointerEvent) => {
        const now = performance.now();
        if (now - lastRaycast < 40) return;
        lastRaycast = now;

        updatePointer(e.clientX, e.clientY);
        _raycaster.setFromCamera(_pointer, camera);
        const hits = _raycaster.intersectObjects(clickableMeshes, false);
        const nextHover =
          hits.length > 0
            ? ((hits[0].object.userData.nodeInfo as GraphNodeInfo)?.id ?? null)
            : null;
        if (nextHover !== currentHover) {
          currentHover = nextHover;
          setHoveredId(nextHover);
          renderer.domElement.style.cursor = nextHover ? 'pointer' : 'grab';
        }
      };

      let pointerDownX = 0;
      let pointerDownY = 0;
      const onPointerDown = (e: PointerEvent) => {
        pointerDownX = e.clientX;
        pointerDownY = e.clientY;
      };

      const onPointerUp = (e: PointerEvent) => {
        const dx = Math.abs(e.clientX - pointerDownX);
        const dy = Math.abs(e.clientY - pointerDownY);
        if (dx > 6 || dy > 6) return;

        updatePointer(e.clientX, e.clientY);
        _raycaster.setFromCamera(_pointer, camera);
        const hits = _raycaster.intersectObjects(clickableMeshes, false);
        if (hits.length > 0) {
          const info = hits[0].object.userData.nodeInfo as GraphNodeInfo;
          if (info) {
            setSelectedNode(info);
          }
        }
      };

      const onControlStart = () => {
        renderer.domElement.style.cursor = 'grabbing';
      };

      const onControlEnd = () => {
        renderer.domElement.style.cursor = currentHover ? 'pointer' : 'grab';
      };

      renderer.domElement.style.cursor = 'grab';
      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);
      controls.addEventListener('start', onControlStart);
      controls.addEventListener('end', onControlEnd);

      const handleResize = () => {
        if (!container || isDisposed) return;
        const w = container.clientWidth || 640;
        const h = container.clientHeight || 380;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);

      const clock = new THREE.Clock();
      let frameId = 0;

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (isDisposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      const tick = () => {
        if (isDisposed) return;
        const delta = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();

        const activeId = selectedIdRef.current;
        nodeGroups.forEach((entry, id) => {
          const isSelected = id === activeId;
          const isHovered = id === currentHover;
          const targetScale = isSelected ? 1.24 : isHovered ? 1.15 : 1.0;
          entry.baseScale = THREE.MathUtils.damp(
            entry.baseScale,
            targetScale,
            7,
            delta,
          );
          entry.core.scale.setScalar(entry.baseScale);
          entry.ring.scale.setScalar(isSelected ? 1.28 : 1.0);
          entry.ring.rotation.z = elapsed * (isSelected ? 0.9 : 0.35);

          const ringMat = entry.ring.material as THREE.MeshStandardMaterial;
          ringMat.opacity = isSelected ? 0.92 : isHovered ? 0.72 : 0.3;

          const floatOffset =
            Math.sin(elapsed * 1.1 + entry.group.position.x * 0.7) * 0.07;
          entry.group.position.y = entry.baseY + floatOffset;
        });

        for (let i = 0; i < pulses.length; i += 1) {
          const p = pulses[i];
          const t = (elapsed * p.speed + p.offset) % 1;
          p.curve.getPoint(t, p.mesh.position);
        }

        if (!isSoftwareGl) {
          controls.autoRotate = autoRotateRef.current;
        }
        controls.update();
        renderer.render(scene, camera);

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = window.requestAnimationFrame(tick);
        }
      };

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      tick();

      return () => {
        isDisposed = true;
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        resizeObserver.disconnect();
        controls.dispose();
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        controls.removeEventListener('start', onControlStart);
        controls.removeEventListener('end', onControlEnd);

        geometriesToDispose.forEach((g) => g.dispose());
        materialsToDispose.forEach((m) => m.dispose());
        texturesToDispose.forEach((t) => t.dispose());
        envTexture.dispose();
        renderer.dispose();
      };
    } catch {
      setFallbackMode(true);
    }
  }, []);

  if (fallbackMode) {
    return (
      <div className="rounded-xl bg-light-surface-container border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md min-h-[360px] justify-center">
        <span className="font-mono text-mono-sm text-light-secondary">
          INTERACTIVE GRAPH FALLBACK
        </span>
        <p className="font-body text-body-md text-light-on-surface-variant">
          WebGL is unavailable in this browser context. Select a node below to
          inspect the LexGraph AI hybrid retrieval pipeline:
        </p>
        <div className="flex flex-wrap gap-gutter-sm">
          {LEXGRAPH_GRAPH_NODES.map((node) => (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelectedNode(node)}
              className={
                selectedNode.id === node.id
                  ? 'rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs font-label text-label-md cursor-pointer'
                  : 'rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md cursor-pointer'
              }
            >
              {node.label}
            </button>
          ))}
        </div>
        <div className="pt-gutter-sm border-t border-light-outline-variant/60">
          <span className="font-mono text-mono-sm text-light-secondary">
            {selectedNode.stage}
          </span>
          <h4 className="font-title text-title-md text-light-on-surface">
            {selectedNode.label} — {selectedNode.role}
          </h4>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {selectedNode.detail}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative rounded-xl overflow-hidden bg-light-surface-container-low border border-light-outline-variant/80">
      {/* Isolated WebGL mount container */}
      <div
        ref={mountRef}
        className="w-full h-[360px] md:h-[410px]"
        aria-label="Interactive 3D architectural graph of the LexGraph AI hybrid GraphRAG pipeline. Drag to rotate and click any node to inspect its role."
      />

      {/* Top-left quiet hint & auto-rotate toggle (solid rgba, zero backdrop-blur over WebGL) */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-gutter-sm pointer-events-none">
        <span className="font-mono text-mono-sm text-light-on-surface bg-light-surface-container-lowest/95 border border-light-outline-variant px-gutter-md py-1 rounded-full">
          {hoveredId ? 'CLICK NODE TO INSPECT' : 'DRAG TO ORBIT · CLICK NODES'}
        </span>
        <button
          type="button"
          onClick={() => setAutoRotate((prev) => !prev)}
          className="pointer-events-auto inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-lowest/95 border border-light-outline-variant px-gutter-md py-1 font-label text-label-md text-light-on-surface hover:bg-light-surface-container cursor-pointer"
        >
          <span
            className="material-symbols-outlined text-label-lg"
            aria-hidden="true"
          >
            {autoRotate ? 'pause' : 'play_arrow'}
          </span>
          <span>{autoRotate ? 'Pause Orbit' : 'Orbit'}</span>
        </button>
      </div>

      {/* Bottom node inspector bar (solid rgba, zero backdrop-blur over WebGL) */}
      <div className="bg-light-surface-container-lowest border-t border-light-outline-variant/70 px-gutter-md py-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-mono text-mono-sm text-light-secondary">
              {selectedNode.stage}
            </span>
            <span className="font-title text-title-md text-light-on-surface">
              {selectedNode.label}
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              · {selectedNode.role}
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {selectedNode.detail}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0 overflow-x-auto pb-0.5">
          {['pymupdf', 'qdrant', 'bm25', 'rrf', 'neo4j', 'gemini', 'citations'].map(
            (id) => {
              const node = LEXGRAPH_GRAPH_NODES.find((n) => n.id === id);
              if (!node) return null;
              const active = selectedNode.id === id;
              return (
                <button
                  key={id}
                  type="button"
                  title={node.label}
                  onClick={() => setSelectedNode(node)}
                  className={
                    active
                      ? 'w-2.5 h-2.5 rounded-full bg-light-primary ring-2 ring-light-primary/30 cursor-pointer shrink-0'
                      : 'w-2.5 h-2.5 rounded-full bg-light-outline-variant hover:bg-light-secondary cursor-pointer shrink-0'
                  }
                  aria-label={`Inspect ${node.label}`}
                />
              );
            },
          )}
        </div>
      </div>
    </div>
  );
}
