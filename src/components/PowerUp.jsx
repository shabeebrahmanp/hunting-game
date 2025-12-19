import { useSphere } from '@react-three/cannon';
import { useState, useEffect } from 'react';
import { useSpring, animated } from '@react-spring/three';

export const PowerUp = ({ position, type, onCollect }) => {
  const [ref] = useSphere(() => ({
    mass: 0, // Static object
    position,
    args: [0.5],
  }));

  const [collected, setCollected] = useState(false);

  // Rotation animation
  const { rotation } = useSpring({
    rotation: [0, collected ? Math.PI * 4 : 0, 0],
    config: { tension: 100, friction: 20 }
  });

  // Scale animation
  const { scale } = useSpring({
    scale: collected ? 0 : 1,
    config: { tension: 200, friction: 20 }
  });

  // Color based on type
  const getColor = () => {
    switch (type) {
      case 'doublePoints': return '#FFD700'; // Gold
      case 'extraLife': return '#FF0000';    // Red
      case 'timeBonus': return '#0000FF';    // Blue
      default: return '#FFFFFF';             // White
    }
  };

  // Handle collection
  const handleCollect = () => {
    if (!collected) {
      setCollected(true);
      onCollect(type);
      // Remove power-up after animation
      setTimeout(() => {
        // In a real implementation, we would remove this from the parent state
      }, 500);
    }
  };

  // Make power-up float
  useEffect(() => {
    if (!collected) {
      const interval = setInterval(() => {
        // Simple floating effect would be implemented here
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [collected]);

  if (collected) return null;

  return (
    <animated.mesh 
      ref={ref} 
      onClick={handleCollect}
      rotation={rotation}
      scale={scale}
      castShadow
    >
      <sphereGeometry args={[0.5, 16, 16]} />
      <meshStandardMaterial 
        color={getColor()} 
        emissive={getColor()}
        emissiveIntensity={0.5}
        metalness={0.8}
        roughness={0.2}
      />
    </animated.mesh>
  );
};