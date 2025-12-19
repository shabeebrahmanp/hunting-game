import { useMemo } from 'react';
import { useTrail } from '@react-spring/three';

export const ParticleEffect = ({ position, isActive }) => {
  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 10; i++) {
      arr.push({
        id: i,
        position: [
          position[0] + (Math.random() - 0.5) * 2,
          position[1] + (Math.random() - 0.5) * 2,
          position[2] + (Math.random() - 0.5) * 2
        ]
      });
    }
    return arr;
  }, [position]);

  const trail = useTrail(particles.length, {
    from: {
      position: position,
      opacity: 1,
      scale: 0.1
    },
    to: {
      position: particles.map(p => p.position),
      opacity: 0,
      scale: 0.5
    },
    config: { mass: 1, tension: 100, friction: 20 },
    immediate: !isActive
  });

  if (!isActive) return null;

  return (
    <>
      {trail.map((props, index) => (
        <mesh key={index} position={props.position}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshStandardMaterial 
            color="#FFD700" 
            transparent 
            opacity={props.opacity}
          />
        </mesh>
      ))}
    </>
  );
};