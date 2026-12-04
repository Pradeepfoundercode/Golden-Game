import { Authenticated, Unauthenticated, useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { useState, useEffect } from "react";
import { SnakeGame } from "./games/SnakeGame";
import { MemoryGame } from "./games/MemoryGame";
import { NumberGame } from "./games/NumberGame";
import { Leaderboard } from "./components/Leaderboard";
import { UserStats } from "./components/UserStats";

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-400 via-yellow-500 to-amber-600">
      <header className="sticky top-0 z-10 bg-gradient-to-r from-yellow-600 to-amber-700 shadow-lg">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-yellow-300 rounded-full flex items-center justify-center">
              <span className="text-2xl">🏆</span>
            </div>
            <h1 className="text-2xl font-bold text-white">Golden Game</h1>
          </div>
          <Authenticated>
            <SignOutButton />
          </Authenticated>
        </div>
      </header>
      
      <main className="container mx-auto px-4 py-8">
        <Content />
      </main>
      <Toaster />
    </div>
  );
}

function Content() {
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const games = useQuery(api.games.listGames);
  const initializeGames = useMutation(api.games.initializeGames);
  const [selectedGame, setSelectedGame] = useState<string | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  useEffect(() => {
    if (games && games.length === 0) {
      initializeGames();
    }
  }, [games, initializeGames]);

  if (loggedInUser === undefined || games === undefined) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-yellow-300 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <Unauthenticated>
        <div className="text-center mb-8">
          <h2 className="text-5xl font-bold text-white mb-4 drop-shadow-lg">
            Welcome to Golden Game! 🎮
          </h2>
          <p className="text-xl text-yellow-100 mb-8">
            Play amazing games, compete with friends, and climb the leaderboards!
          </p>
          <div className="max-w-md mx-auto bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-yellow-300/30">
            <SignInForm />
          </div>
        </div>
      </Unauthenticated>

      <Authenticated>
        {!selectedGame && !showLeaderboard && (
          <div>
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-white mb-4 drop-shadow-lg">
                Welcome back, {loggedInUser?.name || loggedInUser?.email || "Player"}! 🌟
              </h2>
              <p className="text-xl text-yellow-100">
                Choose your golden adventure
              </p>
            </div>

            <UserStats />

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {games?.map((game) => (
                <div
                  key={game._id}
                  className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer border border-yellow-300/50"
                  onClick={() => setSelectedGame(game._id)}
                >
                  <div className="text-center">
                    <div className="text-4xl mb-4">
                      {game.name === "Golden Snake" && "🐍"}
                      {game.name === "Memory Gold" && "🧠"}
                      {game.name === "Number Rush" && "🔢"}
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{game.name}</h3>
                    <p className="text-gray-600 mb-4">{game.description}</p>
                    <div className="flex justify-between items-center text-sm">
                      <span className="bg-yellow-200 text-yellow-800 px-3 py-1 rounded-full">
                        {game.category}
                      </span>
                      <span className="bg-amber-200 text-amber-800 px-3 py-1 rounded-full">
                        {game.difficulty}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center">
              <button
                onClick={() => setShowLeaderboard(true)}
                className="bg-gradient-to-r from-yellow-500 to-amber-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:from-yellow-600 hover:to-amber-700 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                🏆 View Leaderboards
              </button>
            </div>
          </div>
        )}

        {selectedGame && (
          <div>
            <button
              onClick={() => setSelectedGame(null)}
              className="mb-6 bg-white/20 text-white px-6 py-3 rounded-xl hover:bg-white/30 transition-colors"
            >
              ← Back to Games
            </button>
            <GameRenderer gameId={selectedGame} games={games || []} />
          </div>
        )}

        {showLeaderboard && (
          <div>
            <button
              onClick={() => setShowLeaderboard(false)}
              className="mb-6 bg-white/20 text-white px-6 py-3 rounded-xl hover:bg-white/30 transition-colors"
            >
              ← Back to Games
            </button>
            <Leaderboard games={games || []} />
          </div>
        )}
      </Authenticated>
    </div>
  );
}

function GameRenderer({ gameId, games }: { gameId: string; games: any[] }) {
  const game = games.find(g => g._id === gameId);
  
  if (!game) return null;

  switch (game.name) {
    case "Golden Snake":
      return <SnakeGame gameId={gameId} />;
    case "Memory Gold":
      return <MemoryGame gameId={gameId} />;
    case "Number Rush":
      return <NumberGame gameId={gameId} />;
    default:
      return <div>Game not found</div>;
  }
}
