import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Pre-allocated math helpers outside render loop (zero GC churn)
const _targetPos = new THREE.Vector3(0, 4.6, 15.5);
const _targetLook = new THREE.Vector3(0, 3.8, 0);

export const HologramSeal3D = ({
  lightingPreset,
  cameraPreset,
  explodedVal,
  campusInfo,
  studentName = 'Mohammed Riyaz',
  registrationNo = '12405607',
}) => {
  const mountRef = useRef(null);

  const sceneRef = useRef(null);
  const keyLightRef = useRef(null);
  const hemiLightRef = useRef(null);
  const explodedRef = useRef(explodedVal);
  const isTransitioningRef = useRef(false);
  const plaqueMatRef = useRef(null);
  const basePlateMatRef = useRef(null);
  const rendererRef = useRef(null);
  const [sceneReady, setSceneReady] = React.useState(false);

  useEffect(() => {
    explodedRef.current = explodedVal;
  }, [explodedVal]);

  // Camera presets
  useEffect(() => {
    isTransitioningRef.current = true;
    if (cameraPreset === 'seal') {
      _targetPos.set(0, 4.5, 15.5);
      _targetLook.set(0, 3.8, 0);
    } else if (cameraPreset === 'oblique') {
      _targetPos.set(11.5, 8.2, 11.5);
      _targetLook.set(0, 3.6, 0);
    } else if (cameraPreset === 'zenith') {
      _targetPos.set(0.1, 16.5, 2.5);
      _targetLook.set(0, 3.2, 0);
    }
  }, [cameraPreset]);

  // Lighting preset synchronization
  useEffect(() => {
    if (!keyLightRef.current || !hemiLightRef.current || !sceneRef.current) return;
    if (lightingPreset === 'day') {
      keyLightRef.current.color.setHex(0xfffbeb);
      keyLightRef.current.intensity = 2.4;
      hemiLightRef.current.color.setHex(0xe0f2fe);
      hemiLightRef.current.groundColor.setHex(0x1e293b);
      hemiLightRef.current.intensity = 0.9;
      sceneRef.current.background = new THREE.Color(0x0f172a);
      sceneRef.current.fog = new THREE.FogExp2(0x0f172a, 0.015);
    } else if (lightingPreset === 'golden') {
      keyLightRef.current.color.setHex(0xfbbf24);
      keyLightRef.current.intensity = 3.0;
      hemiLightRef.current.color.setHex(0xfef3c7);
      hemiLightRef.current.groundColor.setHex(0x1e1b4b);
      hemiLightRef.current.intensity = 0.8;
      sceneRef.current.background = new THREE.Color(0x0b1020);
      sceneRef.current.fog = new THREE.FogExp2(0x0b1020, 0.016);
    } else {
      keyLightRef.current.color.setHex(0x38bdf8);
      keyLightRef.current.intensity = 2.1;
      hemiLightRef.current.color.setHex(0x0ea5e9);
      hemiLightRef.current.groundColor.setHex(0x020617);
      hemiLightRef.current.intensity = 0.65;
      sceneRef.current.background = new THREE.Color(0x030712);
      sceneRef.current.fog = new THREE.FogExp2(0x030712, 0.018);
    }
  }, [lightingPreset]);

  // Update dynamic procedural plaque & coordinate disc when live Google Place or Student changes
  useEffect(() => {
    if (!plaqueMatRef.current || !basePlateMatRef.current || !rendererRef.current) return;
    const maxAniso = rendererRef.current.capabilities.getMaxAnisotropy();

    // Update front verification plaque
    const plaqueCanvas = document.createElement('canvas');
    plaqueCanvas.width = 1024;
    plaqueCanvas.height = 256;
    const pctx = plaqueCanvas.getContext('2d');
    pctx.fillStyle = '#0f172a';
    pctx.fillRect(0, 0, 1024, 256);
    pctx.strokeStyle = '#f59e0b';
    pctx.lineWidth = 8;
    pctx.strokeRect(12, 12, 1000, 232);
    pctx.fillStyle = '#fbbf24';
    pctx.font = 'bold 34px sans-serif';
    pctx.textAlign = 'center';
    pctx.fillText('LPU MERIT360 · CRYPTOGRAPHIC SEAL', 512, 68);
    pctx.fillStyle = '#e2e8f0';
    pctx.font = 'bold 28px monospace';
    pctx.fillText(`CANDIDATE: ${studentName.toUpperCase()} · ID ${registrationNo}`, 512, 124);
    pctx.fillStyle = '#38bdf8';
    pctx.font = '24px monospace';
    const campusLabel = campusInfo
      ? `GOOGLE PLACE VERIFIED: ${campusInfo.lat.toFixed(5)}°N, ${campusInfo.lng.toFixed(5)}°E`
      : 'LOVELY PROFESSIONAL UNIVERSITY · PHAGWARA CAMPUS';
    pctx.fillText(campusLabel, 512, 178);
    pctx.fillStyle = '#94a3b8';
    pctx.font = '19px monospace';
    pctx.fillText(
      campusInfo?.placeId ? `PLACE_ID: ${campusInfo.placeId}` : 'PKI NAD & GEMINI 3.8 FLASH VERIFICATION',
      512,
      218
    );

    const newPlaqueTex = new THREE.CanvasTexture(plaqueCanvas);
    newPlaqueTex.colorSpace = THREE.SRGBColorSpace;
    newPlaqueTex.anisotropy = maxAniso;
    const oldMap = plaqueMatRef.current.map;
    plaqueMatRef.current.map = newPlaqueTex;
    plaqueMatRef.current.needsUpdate = true;
    oldMap?.dispose();

    // Update radial campus coordinate projection disc
    const discCanvas = document.createElement('canvas');
    discCanvas.width = 1024;
    discCanvas.height = 1024;
    const dctx = discCanvas.getContext('2d');
    dctx.fillStyle = '#090f1d';
    dctx.fillRect(0, 0, 1024, 1024);

    // Polar holographic grid
    dctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    dctx.lineWidth = 2;
    [160, 260, 360, 440, 485].forEach((r) => {
      dctx.beginPath();
      dctx.arc(512, 512, r, 0, Math.PI * 2);
      dctx.stroke();
    });
    for (let a = 0; a < 12; a++) {
      const rad = (a * Math.PI) / 6;
      dctx.beginPath();
      dctx.moveTo(512 + Math.cos(rad) * 140, 512 + Math.sin(rad) * 140);
      dctx.lineTo(512 + Math.cos(rad) * 485, 512 + Math.sin(rad) * 485);
      dctx.stroke();
    }
    dctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
    dctx.lineWidth = 4;
    dctx.setLineDash([14, 10]);
    dctx.beginPath();
    dctx.arc(512, 512, 410, 0, Math.PI * 2);
    dctx.stroke();
    dctx.setLineDash([]);

    dctx.fillStyle = '#7dd3fc';
    dctx.font = 'bold 22px monospace';
    dctx.textAlign = 'center';
    dctx.fillText(
      campusInfo ? campusInfo.displayName.toUpperCase() : 'LOVELY PROFESSIONAL UNIVERSITY',
      512,
      820
    );
    dctx.fillStyle = '#fbbf24';
    dctx.font = '18px monospace';
    dctx.fillText(
      campusInfo
        ? `ANCHOR ${campusInfo.lat.toFixed(4)}° N · ${campusInfo.lng.toFixed(4)}° E`
        : 'CAMPUS GEODETIC SEAL',
      512,
      852
    );

    const newDiscTex = new THREE.CanvasTexture(discCanvas);
    newDiscTex.colorSpace = THREE.SRGBColorSpace;
    newDiscTex.anisotropy = maxAniso;
    const oldDiscMap = basePlateMatRef.current.map;
    basePlateMatRef.current.map = newDiscTex;
    basePlateMatRef.current.needsUpdate = true;
    oldDiscMap?.dispose();
  }, [sceneReady, campusInfo, studentName, registrationNo]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 620;

    // Software WebGL probe
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x0b1020);
    scene.fog = new THREE.FogExp2(0x0b1020, 0.016);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 220);
    camera.position.set(0, 4.5, 15.5);

    let renderer = null;
    let fallbackCleanup = null;

    const start2DFallback = () => {
      if (renderer) {
        try {
          if (container.contains(renderer.domElement)) {
            container.removeChild(renderer.domElement);
          }
          renderer.dispose();
        } catch {
          // ignore cleanup failure
        }
        renderer = null;
        rendererRef.current = null;
      }

      const fallbackCanvas = document.createElement('canvas');
      fallbackCanvas.width = width;
      fallbackCanvas.height = height;
      fallbackCanvas.style.display = 'block';
      fallbackCanvas.style.width = '100%';
      fallbackCanvas.style.height = '100%';
      container.appendChild(fallbackCanvas);
      const ctx = fallbackCanvas.getContext('2d');
      let anim = 0;
      const start = performance.now();
      const draw2D = (now) => {
        if (!ctx) return;
        const t = (now - start) * 0.001;
        const w = fallbackCanvas.width;
        const h = fallbackCanvas.height;
        ctx.fillStyle = '#070b18';
        ctx.fillRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;
        const exp = explodedRef.current;

        // Concentric holographic rings
        ctx.save();
        ctx.translate(cx, cy - 20);
        for (let r = 0; r < 3; r++) {
          ctx.beginPath();
          ctx.strokeStyle = r === 1 ? '#fbbf24' : '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.setLineDash(r === 0 ? [10, 6] : []);
          ctx.arc(0, 0, (95 + r * 32) * (1 + exp * 0.35), t * (r % 2 ? -0.6 : 0.4), t * (r % 2 ? -0.6 : 0.4) + Math.PI * 1.75);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.beginPath();
        ctx.moveTo(0, -64);
        ctx.lineTo(54, 0);
        ctx.lineTo(0, 64);
        ctx.lineTo(-54, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('LPU MERIT360 · CRYPTOGRAPHIC HOLOGRAM SEAL', cx, cy + 145);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '13px monospace';
        ctx.fillText(`${studentName.toUpperCase()} · ID ${registrationNo}`, cx, cy + 170);
        if (campusInfo) {
          ctx.fillStyle = '#38bdf8';
          ctx.font = '12px monospace';
          ctx.fillText(`${campusInfo.lat.toFixed(5)}°N, ${campusInfo.lng.toFixed(5)}°E · ${campusInfo.placeId}`, cx, cy + 194);
        }
        anim = requestAnimationFrame(draw2D);
      };
      anim = requestAnimationFrame(draw2D);
      const ro = new ResizeObserver(() => {
        if (!mountRef.current) return;
        fallbackCanvas.width = mountRef.current.clientWidth || 800;
        fallbackCanvas.height = mountRef.current.clientHeight || 620;
      });
      ro.observe(container);
      fallbackCleanup = () => {
        cancelAnimationFrame(anim);
        ro.disconnect();
        if (container.contains(fallbackCanvas)) container.removeChild(fallbackCanvas);
      };
    };

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      rendererRef.current = renderer;
      container.appendChild(renderer.domElement);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envScene = new RoomEnvironment();
      scene.environment = pmremGenerator.fromScene(envScene, 0.04).texture;
      envScene.dispose();
      pmremGenerator.dispose();
    } catch {
      start2DFallback();
      return () => {
        fallbackCleanup?.();
      };
    }

    const activeRenderer = renderer;
    const controls = new OrbitControls(camera, activeRenderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minDistance = 6;
    controls.maxDistance = 32;
    controls.target.set(0, 3.8, 0);
    controls.addEventListener('start', () => {
      isTransitioningRef.current = false;
    });

    // Balanced 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xfef3c7, 0x1e1b4b, 0.8);
    hemiLight.position.set(0, 30, 0);
    scene.add(hemiLight);
    hemiLightRef.current = hemiLight;

    const keyLight = new THREE.DirectionalLight(0xfbbf24, 3.0);
    keyLight.position.set(14, 22, 16);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 60;
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);
    keyLightRef.current = keyLight;

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
    rimLight.position.set(-14, 12, -16);
    scene.add(rimLight);

    // -------------------------------------------------------------
    // Composite 10-Part Holographic Verification Assembly (THREE.Group)
    // -------------------------------------------------------------
    const assemblyGroup = new THREE.Group();
    scene.add(assemblyGroup);

    // Part 1: Grounded Basalt Platform Base (roughness 0.85)
    const plinthGeo = new THREE.CylinderGeometry(6.8, 7.4, 0.7, 48);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.85,
      metalness: 0.15,
    });
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.position.y = 0.35;
    plinthMesh.receiveShadow = true;
    assemblyGroup.add(plinthMesh);

    // Part 2: Anodized Brass Trim Collar (roughness 0.22, metalness 0.9)
    const trimGeo = new THREE.TorusGeometry(6.9, 0.12, 16, 64);
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.22,
      metalness: 0.92,
    });
    const trimMesh = new THREE.Mesh(trimGeo, brassMat);
    trimMesh.rotation.x = Math.PI / 2;
    trimMesh.position.y = 0.72;
    assemblyGroup.add(trimMesh);

    // Part 3: Geodetic Campus Coordinate Projection Disc (offset +0.03 to prevent Z-fighting)
    const discGeo = new THREE.CylinderGeometry(6.4, 6.4, 0.06, 48);
    const basePlateMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.45,
      metalness: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    basePlateMatRef.current = basePlateMat;
    const discMesh = new THREE.Mesh(discGeo, basePlateMat);
    discMesh.position.y = 0.75;
    discMesh.receiveShadow = true;
    assemblyGroup.add(discMesh);

    // Part 4: Contact Shadow Plane directly under hologram core
    const contactCanvas = document.createElement('canvas');
    contactCanvas.width = 128;
    contactCanvas.height = 128;
    const cctx = contactCanvas.getContext('2d');
    const grad = cctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.65)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    cctx.fillStyle = grad;
    cctx.fillRect(0, 0, 128, 128);
    const contactTex = new THREE.CanvasTexture(contactCanvas);
    const contactGeo = new THREE.PlaneGeometry(7.5, 7.5);
    const contactMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
    });
    const contactMesh = new THREE.Mesh(contactGeo, contactMat);
    contactMesh.rotation.x = -Math.PI / 2;
    contactMesh.position.y = 0.8;
    assemblyGroup.add(contactMesh);

    // Part 5: 4 Emitter Pylons anchored around pedestal (InstancedMesh)
    const pylonGeo = new THREE.CylinderGeometry(0.18, 0.32, 1.4, 8);
    const pylonMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.35,
      metalness: 0.78,
    });
    const pylonInst = new THREE.InstancedMesh(pylonGeo, pylonMat, 4);
    const _dummy = new THREE.Object3D();
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2 + Math.PI / 4;
      _dummy.position.set(Math.cos(ang) * 4.9, 1.4, Math.sin(ang) * 4.9);
      _dummy.rotation.set(0, -ang, 0.18);
      _dummy.updateMatrix();
      pylonInst.setMatrixAt(i, _dummy.matrix);
    }
    pylonInst.instanceMatrix.needsUpdate = true;
    pylonInst.computeBoundingSphere();
    pylonInst.castShadow = true;
    assemblyGroup.add(pylonInst);

    // Part 6: Front Verification Plaque
    const plaqueGeo = new THREE.BoxGeometry(6.2, 1.55, 0.22);
    const plaqueMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.4,
      metalness: 0.1,
    });
    plaqueMatRef.current = plaqueMat;
    const plaqueMesh = new THREE.Mesh(plaqueGeo, plaqueMat);
    plaqueMesh.position.set(0, 1.25, 5.6);
    plaqueMesh.rotation.x = -0.35;
    plaqueMesh.castShadow = true;
    assemblyGroup.add(plaqueMesh);

    // Part 7: Holographic Ring Gimbal Assembly
    const gimbalGroup = new THREE.Group();
    gimbalGroup.position.set(0, 4.3, 0);
    assemblyGroup.add(gimbalGroup);

    const outerRingGeo = new THREE.TorusGeometry(3.2, 0.085, 16, 72);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.88,
    });
    const outerRingMesh = new THREE.Mesh(outerRingGeo, outerRingMat);
    gimbalGroup.add(outerRingMesh);

    // Part 8: Inner Counter-Rotating Gold Ring
    const innerRingGeo = new THREE.TorusGeometry(2.55, 0.075, 16, 64);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.75,
      roughness: 0.18,
      metalness: 0.92,
    });
    const innerRingMesh = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRingMesh.rotation.y = Math.PI / 4;
    gimbalGroup.add(innerRingMesh);

    // Part 9: Outer Optical Sapphire Lattice Shell
    const shellGeo = new THREE.IcosahedronGeometry(2.15, 1);
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      roughness: 0.1,
      metalness: 0.05,
      transparent: true,
      opacity: 0.28,
      wireframe: true,
    });
    const shellMesh = new THREE.Mesh(shellGeo, shellMat);
    gimbalGroup.add(shellMesh);

    // Part 10: Inner Cryptographic Verification Core (Custom Holographic Shader)
    const coreGeo = new THREE.OctahedronGeometry(1.35, 0);
    const coreMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          float scan = sin(vWorldPos.y * 16.0 - uTime * 3.2) * 0.5 + 0.5;
          float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.2);
          vec3 gold = vec3(0.98, 0.72, 0.15);
          vec3 cyan = vec3(0.18, 0.78, 0.98);
          vec3 col = mix(gold, cyan, fresnel * 0.75 + scan * 0.25);
          gl_FragColor = vec4(col * (0.9 + scan * 0.4), 0.78 + fresnel * 0.2);
        }
      `,
      transparent: true,
      depthWrite: false,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    gimbalGroup.add(coreMesh);

    // Part 11: Hologram Security Nodes (InstancedMesh Orbiting Satellites)
    const nodeGeo = new THREE.OctahedronGeometry(0.16, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.0,
      roughness: 0.2,
      metalness: 0.9,
    });
    const nodeCount = 24;
    const nodeInst = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    for (let i = 0; i < nodeCount; i++) {
      const a = (i / nodeCount) * Math.PI * 2;
      _dummy.position.set(Math.cos(a) * 3.55, Math.sin(a * 2) * 0.35, Math.sin(a) * 3.55);
      _dummy.rotation.set(a, a * 0.5, 0);
      _dummy.updateMatrix();
      nodeInst.setMatrixAt(i, _dummy.matrix);
    }
    nodeInst.instanceMatrix.needsUpdate = true;
    nodeInst.computeBoundingSphere();
    gimbalGroup.add(nodeInst);

    // Animation loop with software WebGL afterDraw pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb) {
      const gl = activeRenderer.getContext();
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      if (isTransitioningRef.current) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 5, dt);
        if (camera.position.distanceTo(_targetPos) < 0.08) {
          isTransitioningRef.current = false;
        }
      }

      // Exploded separation of hologram layers
      const exp = explodedRef.current;
      outerRingMesh.scale.setScalar(1 + exp * 0.42);
      innerRingMesh.scale.setScalar(1 + exp * 0.22);
      shellMesh.scale.setScalar(1 + exp * 0.55);
      nodeInst.scale.setScalar(1 + exp * 0.48);
      gimbalGroup.position.y = THREE.MathUtils.damp(gimbalGroup.position.y, 4.3 + exp * 1.8, 6, dt);

      // Continuous seal kinematics
      coreMat.uniforms.uTime.value = elapsed;
      outerRingMesh.rotation.z = elapsed * 0.35;
      outerRingMesh.rotation.x = Math.sin(elapsed * 0.5) * 0.18;
      innerRingMesh.rotation.y = -elapsed * 0.55;
      innerRingMesh.rotation.x = Math.cos(elapsed * 0.4) * 0.22;
      shellMesh.rotation.y = elapsed * 0.2;
      coreMesh.rotation.y = -elapsed * 0.7;
      coreMesh.rotation.x = elapsed * 0.3;
      nodeInst.rotation.y = elapsed * 0.28;

      controls.update();
      activeRenderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    try {
      if (!isSoftwareGl) {
        activeRenderer.compile(scene, camera);
      }
      setSceneReady(true);
      tick();
    } catch {
      controls.dispose();
      start2DFallback();
      return () => {
        disposed = true;
        fallbackCleanup?.();
      };
    }

    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth || 800;
      const h = mountRef.current.clientHeight || 620;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      activeRenderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      trimGeo.dispose();
      brassMat.dispose();
      discGeo.dispose();
      basePlateMat.map?.dispose();
      basePlateMat.dispose();
      contactGeo.dispose();
      contactTex.dispose();
      contactMat.dispose();
      pylonGeo.dispose();
      pylonMat.dispose();
      plaqueGeo.dispose();
      plaqueMat.map?.dispose();
      plaqueMat.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      shellGeo.dispose();
      shellMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      scene.environment?.dispose();
      activeRenderer.dispose();
      if (container.contains(activeRenderer.domElement)) {
        container.removeChild(activeRenderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />;
};

