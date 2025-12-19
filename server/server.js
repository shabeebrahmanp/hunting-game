const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage for game data (since MongoDB might not be installed)
let games = [];
let nextId = 1;

// Helper function to generate IDs
const generateId = () => nextId++;

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Hunting Game API Server' });
});

// Get all games for a player
app.get('/api/games/:playerId', (req, res) => {
  try {
    const playerGames = games.filter(game => game.playerId === req.params.playerId)
                             .sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json(playerGames);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Save a new game
app.post('/api/games', (req, res) => {
  try {
    const newGame = {
      id: generateId(),
      ...req.body,
      date: new Date()
    };
    games.push(newGame);
    res.status(201).json(newGame);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get leaderboard (top 10 scores)
app.get('/api/leaderboard', (req, res) => {
  try {
    const leaderboard = [...games].sort((a, b) => b.score - a.score).slice(0, 10);
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});