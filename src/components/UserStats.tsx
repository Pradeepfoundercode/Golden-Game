import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function UserStats() {
  const overallStats = useQuery(api.games.getUserStats, {});
  const games = useQuery(api.games.listGames);

  if (overallStats === undefined || overallStats === null || games === undefined) {
    return (
      <div className="flex justify-center items-center py-4">
        <div className="animate-spin rounded-full h-6 w-6 border-2 border-yellow-300 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl mb-8">
      <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">📊 Your Stats</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center p-4 bg-gradient-to-br from-yellow-100 to-amber-100 rounded-xl">
          <div className="text-2xl font-bold text-yellow-600">{overallStats.gamesPlayed}</div>
          <div className="text-sm text-gray-600">Games Played</div>
        </div>
        
        <div className="text-center p-4 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl">
          <div className="text-2xl font-bold text-green-600">{overallStats.bestScore.toLocaleString()}</div>
          <div className="text-sm text-gray-600">Best Score</div>
        </div>
        
        <div className="text-center p-4 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-xl">
          <div className="text-2xl font-bold text-blue-600">{overallStats.totalScore.toLocaleString()}</div>
          <div className="text-sm text-gray-600">Total Score</div>
        </div>
        
        <div className="text-center p-4 bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl">
          <div className="text-2xl font-bold text-purple-600">{overallStats.averageScore.toLocaleString()}</div>
          <div className="text-sm text-gray-600">Average Score</div>
        </div>
      </div>

      {games && games.length > 0 && (
        <div className="mt-6">
          <h4 className="text-lg font-bold text-gray-700 mb-3">Game Performance</h4>
          <div className="grid gap-3">
            {games.map((game) => (
              <GameStats key={game._id} game={game} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function GameStats({ game }: { game: any }) {
  const stats = useQuery(api.games.getUserStats, { gameId: game._id });

  if (stats === undefined || stats === null) return null;

  return (
    <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-gray-200">
      <div className="flex items-center space-x-3">
        <div className="text-2xl">
          {game.name === "Golden Snake" && "🐍"}
          {game.name === "Memory Gold" && "🧠"}
          {game.name === "Number Rush" && "🔢"}
        </div>
        <div>
          <div className="font-semibold text-gray-800">{game.name}</div>
          <div className="text-sm text-gray-600">{stats.gamesPlayed} games played</div>
        </div>
      </div>
      <div className="text-right">
        <div className="font-bold text-yellow-600">{stats.bestScore.toLocaleString()}</div>
        <div className="text-sm text-gray-600">Best Score</div>
      </div>
    </div>
  );
}
