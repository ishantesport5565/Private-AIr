import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ParticleFieldProps {
  theme: 'dark' | 'light';
}

const PARTICLE_COUNT = 3500;

/**
 * Mouse-reactive 3D WebGL particle field rendered locally via Three.js.
 * Uses zero network calls and pauses motion automatically under prefers-reduced-motion.
 */
export function ParticleField({ theme }: ParticleFieldProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const materialRef = useRef<THREE.PointsMaterial | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      // Graceful fallback when WebGL context is unavailable
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = window.innerWidth;
    const height = window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.z = 1.25;

    const positions = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 4.2;
      positions[i3 + 1] = (Math.random() - 0.5) * 2.8;
      positions[i3 + 2] = (Math.random() - 0.5) * 1.8;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: theme === 'dark' ? 0x00f3ff : 0x0284c7,
      size: 0.0045,
      sizeAttenuation: true,
      transparent: true,
      opacity: theme === 'dark' ? 0.34 : 0.22,
      depthWrite: false,
      blending:
        theme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    materialRef.current = material;

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (event: MouseEvent) => {
      mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    const handleResize = () => {
      if (!renderer) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const elapsed = clock.getElapsedTime();
      if (!prefersReducedMotion) {
        targetX += (mouseX * 0.09 - targetX) * 0.03;
        targetY += (mouseY * 0.07 - targetY) * 0.03;
        points.rotation.y = targetX + elapsed * 0.009;
        points.rotation.x = -targetY + Math.sin(elapsed * 0.08) * 0.025;
      }
      renderer?.render(scene, camera);
      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      materialRef.current = null;
      geometry.dispose();
      material.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update particle palette reactively when switching Dark / Light themes
  useEffect(() => {
    const mat = materialRef.current;
    if (!mat) return;
    mat.color.setHex(theme === 'dark' ? 0x00f3ff : 0x0284c7);
    mat.opacity = theme === 'dark' ? 0.34 : 0.22;
    mat.blending =
      theme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending;
    mat.needsUpdate = true;
  }, [theme]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
