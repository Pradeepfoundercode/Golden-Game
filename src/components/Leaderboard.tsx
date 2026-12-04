import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";

interface LeaderboardProps {
  games: any[];
}

export function Leaderboard({ games }: LeaderboardProps) {
  const [selectedGameId, setSelectedGameId] = useState<string>(games[0]?._id || "");
  const leaderboard = useQuery(api.games.getLeaderboard, 
    selectedGameId ? { gameId: selectedGameId as any, limit: 10 } : "skip"
  );

  const selectedGame = games.find(g => g._id === selectedGameId);

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">🏆 Leaderboards</h2>
        <p className="text-gray-600">See who's leading the golden games!</p>
      </div>

      <div className="mb-6">
        <label className="block text-lg font-semibold text-gray-700 mb-3">
          Select Game:
        </label>
        <select
          value={selectedGameId}
          onChange={(e) => setSelectedGameId(e.target.value)}
          className="w-full px-4 py-3 border-2 border-yellow-300 rounded-xl text-lg focus:border-yellow-500 focus:outline-none bg-white"
        >
          {games.map((game) => (
            <option key={game._id} value={game._id}>
              {game.name}
            </option>
          ))}
        </select>
      </div>

      {selectedGame && (
        <div className="mb-6 p-4 bg-yellow-100 rounded-xl">
          <h3 className="text-xl font-bold text-gray-800">{selectedGame.name}</h3>
          <p className="text-gray-600">{selectedGame.description}</p>
          <div className="flex gap-4 mt-2">
            <span className="bg-yellow-200 text-yellow-800 px-3 py-1 rounded-full text-sm">
              {selectedGame.category}
            </span>
            <span className="bg-amber-200 text-amber-800 px-3 py-1 rounded-full text-sm">
              {selectedGame.difficulty}
            </span>
          </div>
        </div>
      )}

      {leaderboard === undefined ? (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-yellow-300 border-t-transparent"></div>
        </div>
      ) : leaderboard.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-xl text-gray-500">No scores yet!</div>
          <div className="text-gray-400">Be the first to play and set a record!</div>
        </div>
      ) : (
        <div className="space-y-3">
          {leaderboard.map((entry, index) => (
            <div
              key={entry._id}
              className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all duration-300 ${
                index === 0
                  ? 'bg-gradient-to-r from-yellow-200 to-amber-200 border-yellow-400'
                  : index === 1
                  ? 'bg-gradient-to-r from-gray-100 to-gray-200 border-gray-300'
                  : index === 2
                  ? 'bg-gradient-to-r from-orange-100 to-orange-200 border-orange-300'
                  : 'bg-white border-gray-200'
              }`}
            >
              <div className="flex items-center space-x-4">
                <div className={`text-2xl font-bold ${
                  index === 0 ? 'text-yellow-600' :
                  index === 1 ? 'text-gray-600' :
                  index === 2 ? 'text-orange-600' :
                  'text-gray-500'
                }`}>
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                </div>
                <div>
                  <div className="font-bold text-lg text-gray-800">
                    {entry.playerName}
                  </div>
                  <div className="text-sm text-gray-600">
                    {new Date(entry._creationTime).toLocaleDateString()}
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-800">
                  {entry.score.toLocaleString()}
                </div>
                {entry.duration && (
                  <div className="text-sm text-gray-600">
                    {entry.duration}s
                  </div>
                )}
                {entry.metadata?.moves && (
                  <div className="text-sm text-gray-600">
                    {entry.metadata.moves} moves
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
