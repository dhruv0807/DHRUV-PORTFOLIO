import { useEffect, useRef } from "react";
import * as T from "three";
import { turntable } from "./Turntable";
import { hardware } from "./Hardware";

function dispose(root: T.Object3D) {
  const materials = new Set<T.Material>();
  root.traverse((obj) => {
    if (obj instanceof T.Mesh || obj instanceof T.Points) {
      obj.geometry.dispose();
      materials.add(obj.material);
    }
  });
  for (const m of materials) {
    if (m instanceof T.MeshBasicMaterial) m.map?.dispose();
    m.dispose();
  }
}

export function SkillObject({
  index,
  value,
  onProgress,
}: {
  index: number;
  value: number | null;
  onProgress: (v: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const input = useRef(value);
  useEffect(() => {
    input.current = value;
  }, [value]);
  useEffect(() => {
    const canvas = ref.current!;
    const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(26, 1, 0.1, 40);
    camera.position.z = index ? 5.1 : 11.2;
    const particles = index ? hardware(index) : null;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let model: Awaited<ReturnType<typeof turntable>> | undefined;
    let dead = false,
      dirty = true,
      frame = 0,
      previous = 0,
      elapsed = 0,
      current = input.current ?? 0;
    if (particles) scene.add(particles);
    else
      void turntable().then((result) => {
        if (dead) {
          dispose(result.axis);
          return;
        }
        model = result;
        scene.add(result.axis);
        dirty = true;
      });
    const resize = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const ratio = Math.min(devicePixelRatio, 2, 1100 / w);
      gl.setSize(w * ratio, h * ratio, false);
      if (particles)
        particles.material.uniforms.pixel.value = Math.max(
          0.68,
          (h * ratio) / 365,
        );
      dirty = true;
    });
    resize.observe(canvas);
    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      if (input.current === null) elapsed += dt;
      const auto = input.current === null;
      const phase = elapsed % 9;
      const desired =
        input.current ??
        (reduce.matches
          ? 100
          : 100 *
            Math.min(
              1,
              Math.max(0, (phase - 1.9) / 2),
              Math.max(0, (9 - phase) / 1.7),
            ));
      const delta = desired - current;
      if (Math.abs(delta) > 0.01) {
        current += delta * (reduce.matches ? 1 : 1 - Math.exp(-dt * 42));
        dirty = true;
      } else if (current !== desired) {
        current = desired;
        dirty = true;
      }
      if (particles) {
        if (auto) onProgress(Math.round(current));
        particles.material.uniforms.clock.value = reduce.matches ? 0 : elapsed;
        particles.material.uniforms.progress.value = current / 100;
        if (auto && !reduce.matches) dirty = true;
      }
      if (!dirty || (!particles && !model)) return;
      model?.rotate(current / 360);
      gl.render(scene, camera);
      dirty = false;
    }
    frame = requestAnimationFrame(draw);
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      dispose(scene);
      gl.dispose();
    };
  }, [index, onProgress]);
  return <canvas className="skill-object" ref={ref} />;
}
