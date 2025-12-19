import { useBox } from '@react-three/cannon';
import { useState, useRef, useEffect } from 'react';
import { useSpring, animated } from '@react-spring/three';

export const Animal = ({ position, onHit, animalType }) => {
  const [ref, api] = useBox(() => ({
    mass: 1,
    position,
    args: [1, 1, 1],
  }));

  const [isHit, setIsHit] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const hitTimeout = useRef();
  const moveTimeout = useRef();

  // Animation for movement
  const { scale } = useSpring({
    scale: isMoving ? [1.2, 1.2, 1.2] : [1, 1, 1],
    config: { tension: 300, friction: 20 }
  });

  // Animation for hit effect
  const { rotation } = useSpring({
    rotation: isHit ? [Math.PI, 0, 0] : [0, 0, 0],
    config: { tension: 300, friction: 10 }
  });

  const handleClick = () => {
    if (!isHit) {
      setIsHit(true);
      onHit();
      
      // Make the animal disappear after being hit
      api.position.set(position[0], -10, position[2]);
      
      // Reset the animal after some time
      hitTimeout.current = setTimeout(() => {
        setIsHit(false);
        api.position.set(position[0], position[1], position[2]);
      }, 5000);
    }
  };

  // Random movement animation
  useEffect(() => {
    const moveAnimal = () => {
      setIsMoving(true);
      setTimeout(() => setIsMoving(false), 500);
      
      moveTimeout.current = setTimeout(moveAnimal, 2000 + Math.random() * 3000);
    };
    
    moveTimeout.current = setTimeout(moveAnimal, 1000);
    
    return () => {
      if (hitTimeout.current) clearTimeout(hitTimeout.current);
      if (moveTimeout.current) clearTimeout(moveTimeout.current);
    };
  }, []);

  // Different colors and sizes for different animal types
  const getProperties = () => {
    switch (animalType) {
      case 'deer': 
        return { 
          color: '#8B4513', 
          size: [1.5, 1, 0.8],
          points: 3
        };
      case 'rabbit': 
        return { 
          color: '#A9A9A9', 
          size: [0.6, 0.8, 0.6],
          points: 1
        };
      case 'fox': 
        return { 
          color: '#FF8C00', 
          size: [1, 0.7, 0.7],
          points: 2
        };
      default: 
        return { 
          color: '#228B22', 
          size: [1, 1, 1],
          points: 1
        };
    }
  };

  const properties = getProperties();

  return (
    <>
      <animated.mesh 
        ref={ref} 
        onClick={handleClick} 
        castShadow 
        receiveShadow
        scale={scale}
        rotation={rotation}
      >
        <boxGeometry args={properties.size} />
        <meshStandardMaterial 
          color={isHit ? '#FF0000' : properties.color} 
          metalness={0.2}
          roughness={0.7}
        />
      </animated.mesh>
    </>
  );
};