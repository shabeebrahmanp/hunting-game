const API_BASE_URL = 'http://localhost:5001';

class ApiService {
  // Save a new game result
  static async saveGameResult(gameData) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/games`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(gameData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error saving game result:', error);
      throw error;
    }
  }

  // Get game history for a player
  static async getPlayerGames(playerId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/games/${playerId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching player games:', error);
      throw error;
    }
  }

  // Get leaderboard
  static async getLeaderboard() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/leaderboard`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      throw error;
    }
  }
}

export default ApiService;