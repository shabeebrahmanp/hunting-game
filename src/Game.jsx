
import { Canvas } from '@react-three/fiber';
import { Sky, Text } from '@react-three/drei';
import { Physics } from '@react-three/cannon';
import { Ground } from './components/Ground';
import { Player } from './components/Player';
import { Animal } from './components/Animal';
import { PowerUp } from './components/PowerUp';
import { useState, useEffect, useRef } from 'react';
import ApiService from './services/api';

function Game() {
  const [score, setScore] = useState(0);
  const [stage, setStage] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [animals, setAnimals] = useState([]);
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes
  const [lives, setLives] = useState(3);
  const [powerUps, setPowerUps] = useState([]);
  const [activePowerUp, setActivePowerUp] = useState(null);
  
  const gameTimerRef = useRef();
  
  // Initialize animals
  useEffect(() => {
    const initialAnimals = [
      { id: 1, position: [5, 0.5, 5], animalType: 'deer' },
      { id: 2, position: [-5, 0.5, -5], animalType: 'rabbit' },
      { id: 3, position: [3, 0.5, -7], animalType: 'fox' },
      { id: 4, position: [-7, 0.5, 3], animalType: 'deer' },
      { id: 5, position: [0, 0.5, 8], animalType: 'rabbit' },
    ];
    setAnimals(initialAnimals);
  }, []);
  
  // Game timer
  useEffect(() => {
    if (!gameOver) {
      gameTimerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            endGame();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => {
      if (gameTimerRef.current) clearInterval(gameTimerRef.current);
    };
  }, [gameOver]);
  
  // Function to handle animal hit
  const handleAnimalHit = (animalType) => {
    if (!gameOver) {
      // Different points for different animals
      let points = 1;
      switch (animalType) {
        case 'deer': points = 3; break;
        case 'fox': points = 2; break;
        case 'rabbit': points = 1; break;
        default: points = 1;
      }
      
      // Double points if power-up is active
      if (activePowerUp === 'doublePoints') {
        points *= 2;
      }
      
      const newScore = score + points;
      setScore(newScore);
      
      // Increase stage every 10 points
      if (newScore >= stage * 10) {
        setStage(prev => prev + 1);
      }
    }
  };
  
  // Function to end the game
  const endGame = () => {
    setGameOver(true);
    if (gameTimerRef.current) clearInterval(gameTimerRef.current);
    // Save game result to backend
    saveGameResult();
  };
  
  // Function to save game result
  const saveGameResult = async () => {
    try {
      const playerId = localStorage.getItem('playerId') || 'anonymous';
      const gameData = {
        playerId,
        score,
        stage
      };
      
      await ApiService.saveGameResult(gameData);
      console.log('Game result saved successfully');
    } catch (error) {
      console.error('Failed to save game result:', error);
    }
  };
  
  // Add new animals periodically
  useEffect(() => {
    if (!gameOver) {
      const interval = setInterval(() => {
        const animalTypes = ['deer', 'rabbit', 'fox'];
        const randomType = animalTypes[Math.floor(Math.random() * animalTypes.length)];
        
        const newAnimal = {
          id: Date.now(),
          position: [
            (Math.random() - 0.5) * 20,
            0.5,
            (Math.random() - 0.5) * 20
          ],
          animalType: randomType
        };
        
        setAnimals(prev => [...prev, newAnimal]);
        
        // Remove oldest animal if there are too many
        if (animals.length > 15) {
          setAnimals(prev => prev.slice(1));
        }
      }, Math.max(1000, 3000 - (stage * 200))); // Minimum 1 second
      
      return () => clearInterval(interval);
    }
  }, [stage, gameOver, animals.length]);
  
  // Add power-ups occasionally
  useEffect(() => {
    if (!gameOver) {
      const interval = setInterval(() => {
        if (Math.random() > 0.7) { // 30% chance
          const powerUpTypes = ['doublePoints', 'extraLife', 'timeBonus'];
          const randomType = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
          
          const newPowerUp = {
            id: Date.now(),
            position: [
              (Math.random() - 0.5) * 20,
              1.5,
              (Math.random() - 0.5) * 20
            ],
            type: randomType
          };
          
          setPowerUps(prev => [...prev, newPowerUp]);
          
          // Remove oldest power-up if there are too many
          if (powerUps.length > 5) {
            setPowerUps(prev => prev.slice(1));
          }
        }
      }, 10000); // Every 10 seconds
      
      return () => clearInterval(interval);
    }
  }, [gameOver, powerUps.length]);
  
  // Handle power-up collection
  const collectPowerUp = (powerUpType) => {
    switch (powerUpType) {
      case 'doublePoints':
        setActivePowerUp('doublePoints');
        setTimeout(() => setActivePowerUp(null), 10000); // 10 seconds
        break;
      case 'extraLife':
        setLives(prev => Math.min(5, prev + 1)); // Max 5 lives
        break;
      case 'timeBonus':
        setTimeLeft(prev => prev + 30); // Add 30 seconds
        break;
    }
  };
  
  // Format time for display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };
  
  return (
    <Canvas>
      <Sky sunPosition={[100, 100, 20]} />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} />
      <spotLight
        position={[0, 10, 0]}
        angle={0.3}
        penumbra={1}
        intensity={1}
        castShadow
      />
      
      {/* UI Display */}
      <Text
        position={[-8, 5, -5]}
        color="white"
        fontSize={0.8}
        anchorX="left"
        anchorY="middle"
      >
        Score: {score}
      </Text>
      
      <Text
        position={[0, 5, -5]}
        color="white"
        fontSize={0.8}
        anchorX="center"
        anchorY="middle"
      >
        Stage: {stage}
      </Text>
      
      <Text
        position={[8, 5, -5]}
        color="white"
        fontSize={0.8}
        anchorX="right"
        anchorY="middle"
      >
        Time: {formatTime(timeLeft)}
      </Text>
      
      <Text
        position={[-8, 4, -5]}
        color="red"
        fontSize={0.8}
        anchorX="left"
        anchorY="middle"
      >
        Lives: {'❤️'.repeat(lives)}
      </Text>
      
      {activePowerUp && (
        <Text
          position={[0, -4, -5]}
          color="yellow"
          fontSize={0.7}
          anchorX="center"
          anchorY="middle"
        >
          Power-up Active: {activePowerUp}
        </Text>
      )}
      
      <Physics>
        <Player />
        <Ground />
        
        {/* Animals */}
        {animals.map(animal => (
          <Animal
            key={animal.id}
            position={animal.position}
            animalType={animal.animalType}
            onHit={() => handleAnimalHit(animal.animalType)}
          />
        ))}
        
        {/* Power-ups */}
        {powerUps.map(powerUp => (
          <PowerUp
            key={powerUp.id}
            position={powerUp.position}
            type={powerUp.type}
            onCollect={collectPowerUp}
          />
        ))}
      </Physics>
      
      {gameOver && (
        <Text
          position={[0, 3, -5]}
          color="red"
          fontSize={1.5}
          anchorX="center"
          anchorY="middle"
        >
          Game Over! Final Score: {score}
        </Text>
      )}
      
      {/* Instructions */}
      <Text
        position={[0, -3, -5]}
        color="white"
        fontSize={0.5}
        anchorX="center"
        anchorY="middle"
      >
        WASD: Move | SPACE: Jump | Click animals to hunt
      </Text>
    </Canvas>
  );
}

export default Game;
