import { useState, useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface NumberGameProps {
  gameId: string;
}

export function NumberGame({ gameId }: NumberGameProps) {
  const [targetNumber, setTargetNumber] = useState<number>(0);
  const [guess, setGuess] = useState<string>("");
  const [attempts, setAttempts] = useState<number>(0);
  const [maxAttempts] = useState<number>(10);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [hint, setHint] = useState<string>("");
  const [startTime, setStartTime] = useState<number>(0);
  const [range, setRange] = useState<{ min: number; max: number }>({ min: 1, max: 100 });
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const submitScore = useMutation(api.games.submitScore);

  const difficultySettings = {
    easy: { min: 1, max: 50, attempts: 10, multiplier: 1 },
    medium: { min: 1, max: 100, attempts: 8, multiplier: 1.5 },
    hard: { min: 1, max: 200, attempts: 6, multiplier: 2 },
  };

  const startGame = () => {
    const settings = difficultySettings[difficulty];
    const number = Math.floor(Math.random() * (settings.max - settings.min + 1)) + settings.min;
    
    setTargetNumber(number);
    setGuess("");
    setAttempts(0);
    setGameStarted(true);
    setGameOver(false);
    setWon(false);
    setHint("Make your first guess!");
    setStartTime(Date.now());
    setRange({ min: settings.min, max: settings.max });
  };

  const makeGuess = () => {
    if (!gameStarted || gameOver || !guess.trim()) return;

    const guessNumber = parseInt(guess);
    if (isNaN(guessNumber)) {
      setHint("Please enter a valid number!");
      return;
    }

    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    if (guessNumber === targetNumber) {
      setWon(true);
      setGameOver(true);
      setGameStarted(false);
      setHint("🎉 Congratulations! You got it!");
      
      const duration = Math.floor((Date.now() - startTime) / 1000);
      const settings = difficultySettings[difficulty];
      const baseScore = 500;
      const attemptBonus = Math.max(0, (settings.attempts - newAttempts) * 50);
      const timeBonus = Math.max(0, 300 - duration * 5);
      const difficultyBonus = Math.floor(baseScore * (settings.multiplier - 1));
      const finalScore = Math.floor((baseScore + attemptBonus + timeBonus + difficultyBonus) * settings.multiplier);

      submitScore({
        gameId: gameId as any,
        score: finalScore,
        duration,
        metadata: {
          moves: newAttempts,
          accuracy: Math.round((1 / newAttempts) * 100),
          bonus: attemptBonus + timeBonus + difficultyBonus,
        },
      }).then(() => {
        toast.success(`Perfect! Score: ${finalScore}`);
      }).catch(() => {
        toast.error("Failed to submit score");
      });
    } else if (newAttempts >= difficultySettings[difficulty].attempts) {
      setGameOver(true);
      setGameStarted(false);
      setHint(`Game Over! The number was ${targetNumber}`);
    } else {
      if (guessNumber < targetNumber) {
        setHint(`Too low! Try a higher number. (${difficultySettings[difficulty].attempts - newAttempts} attempts left)`);
      } else {
        setHint(`Too high! Try a lower number. (${difficultySettings[difficulty].attempts - newAttempts} attempts left)`);
      }
    }

    setGuess("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      makeGuess();
    }
  };

  const calculateCurrentScore = () => {
    if (!gameStarted) return 0;
    
    const duration = Math.floor((Date.now() - startTime) / 1000);
    const settings = difficultySettings[difficulty];
    const baseScore = 500;
    const attemptBonus = Math.max(0, (settings.attempts - attempts) * 50);
    const timeBonus = Math.max(0, 300 - duration * 5);
    const difficultyBonus = Math.floor(baseScore * (settings.multiplier - 1));
    return Math.floor((baseScore + attemptBonus + timeBonus + difficultyBonus) * settings.multiplier);
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">🔢 Number Rush</h2>
        <p className="text-gray-600">Guess the golden number as fast as you can!</p>
      </div>

      {!gameStarted && !gameOver && (
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="text-xl font-bold text-gray-700 mb-4">Choose Difficulty</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(difficultySettings).map(([key, settings]) => (
                <button
                  key={key}
                  onClick={() => setDifficulty(key as any)}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                    difficulty === key
                      ? 'border-yellow-400 bg-yellow-100'
                      : 'border-gray-300 bg-white hover:border-yellow-300'
                  }`}
                >
                  <div className="font-bold capitalize text-lg">{key}</div>
                  <div className="text-sm text-gray-600">
                    Range: {settings.min}-{settings.max}
                  </div>
                  <div className="text-sm text-gray-600">
                    Attempts: {settings.attempts}
                  </div>
                  <div className="text-sm text-yellow-600 font-semibold">
                    {settings.multiplier}x Score
                  </div>
                </button>
              ))}
            </div>
          </div>
          
          <div className="text-center">
            <button
              onClick={startGame}
              className="bg-gradient-to-r from-yellow-500 to-amber-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:from-yellow-600 hover:to-amber-700 transition-all duration-300 shadow-lg"
            >
              Start Game
            </button>
          </div>
        </div>
      )}

      {gameStarted && (
        <div className="space-y-6">
          <div className="text-center">
            <div className="text-lg text-gray-600 mb-2">
              Guess a number between {range.min} and {range.max}
            </div>
            <div className="text-sm text-gray-500">
              Difficulty: <span className="font-semibold capitalize">{difficulty}</span>
            </div>
          </div>

          <div className="flex justify-center gap-8">
            <div className="text-center">
              <div className="text-xl font-bold text-yellow-600">Attempts</div>
              <div className="text-2xl">{attempts}/{difficultySettings[difficulty].attempts}</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-yellow-600">Score</div>
              <div className="text-2xl">{calculateCurrentScore()}</div>
            </div>
          </div>

          <div className="text-center">
            <div className="text-lg font-semibold text-gray-700 mb-4">{hint}</div>
            <div className="flex gap-4 justify-center">
              <input
                type="number"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter your guess"
                className="px-4 py-3 border-2 border-yellow-300 rounded-xl text-center text-xl font-bold focus:border-yellow-500 focus:outline-none"
                min={range.min}
                max={range.max}
              />
              <button
                onClick={makeGuess}
                disabled={!guess.trim()}
                className="bg-gradient-to-r from-yellow-500 to-amber-600 text-white px-6 py-3 rounded-xl font-bold hover:from-yellow-600 hover:to-amber-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Guess!
              </button>
            </div>
          </div>
        </div>
      )}

      {gameOver && (
        <div className="text-center space-y-4">
          <div className={`text-2xl font-bold ${won ? 'text-green-600' : 'text-red-600'}`}>
            {won ? '🎉 You Won!' : '💔 Game Over!'}
          </div>
          <div className="text-lg text-gray-700">{hint}</div>
          {won && (
            <div className="text-xl font-bold text-yellow-600">
              Final Score: {calculateCurrentScore()}
            </div>
          )}
          <button
            onClick={() => {
              setGameStarted(false);
              setGameOver(false);
            }}
            className="bg-gradient-to-r from-yellow-500 to-amber-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:from-yellow-600 hover:to-amber-700 transition-all duration-300 shadow-lg"
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}
