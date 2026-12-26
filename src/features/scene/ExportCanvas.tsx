import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { useRoomStore } from '../../store/roomStore';

/**
 * Watches `exportCounter` and downloads the current WebGL frame as a PNG.
 * Mounted inside <Canvas>. Preserves the live alpha so the background shows.
 */
export function ExportCanvas() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const counter = useRoomStore((s) => s.exportCounter);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // Render one clean frame at full resolution then grab the data URL.
    gl.render(scene, camera);
    const url = gl.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `roomora-design-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, [counter, gl, scene, camera]);

  return null;
}
