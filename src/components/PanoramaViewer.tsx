import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ALL_PRELOAD_IMAGES } from '../data/samarTour';

interface PanoramaViewerProps {
  imageSrc: string;
  autoRotate?: boolean;
}

export function PanoramaViewer({ imageSrc, autoRotate = false }: PanoramaViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const materialRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const texturesRef = useRef<Map<string, THREE.Texture>>(new Map());

  // Initialize Three.js 360° Spherical Panorama Renderer
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 200);
    camera.position.set(0, 0, 0.1);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // Seamless 360° sphere using MirroredRepeatWrapping (2x horizontally)
    const geometry = new THREE.SphereGeometry(50, 64, 48);
    geometry.scale(-1, 1, 1);

    const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
    materialRef.current = material;

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = -0.45;
    controls.minPolarAngle = Math.PI * 0.35;
    controls.maxPolarAngle = Math.PI * 0.65;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.4;
    controlsRef.current = controls;

    // Preload all 5 room textures into GPU-ready cache
    const loader = new THREE.TextureLoader();
    ALL_PRELOAD_IMAGES.forEach((src) => {
      loader.load(src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.MirroredRepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.repeat.set(2, 1);
        texturesRef.current.set(src, tex);

        if (src === imageSrc && materialRef.current) {
          materialRef.current.map = tex;
          materialRef.current.needsUpdate = true;
        }
      });
    });

    // Smooth camera lens FOV zoom on mouse wheel
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.fov = THREE.MathUtils.clamp(camera.fov + e.deltaY * 0.03, 36, 74);
      camera.updateProjectionMatrix();
    };
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('wheel', onWheel);
      controls.dispose();
      geometry.dispose();
      material.dispose();
      texturesRef.current.forEach((t) => t.dispose());
      texturesRef.current.clear();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Swap texture whenever room changes
  useEffect(() => {
    const mat = materialRef.current;
    if (!mat) return;

    const cached = texturesRef.current.get(imageSrc);
    if (cached) {
      mat.map = cached;
      mat.needsUpdate = true;
    } else {
      const loader = new THREE.TextureLoader();
      loader.load(imageSrc, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.MirroredRepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.repeat.set(2, 1);
        texturesRef.current.set(imageSrc, tex);
        if (materialRef.current) {
          materialRef.current.map = tex;
          materialRef.current.needsUpdate = true;
        }
      });
    }
  }, [imageSrc]);

  // Update autoRotate toggle
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
    />
  );
}
