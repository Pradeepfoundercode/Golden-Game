import { useState, useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface Card {
  id: number;
  value: string;
  isFlipped: boolean;
  isMatched: boolean;
}

interface MemoryGameProps {
  gameId: string;
}

export function MemoryGame({ gameId }: MemoryGameProps) {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const submitScore = useMutation(api.games.submitScore);

  const cardValues = ['🏆', '💰', '💎', '👑', '🌟', '🎯', '🎪', '🎨'];
  const totalPairs = cardValues.length;

  const initializeGame = () => {
    const gameCards = [...cardValues, ...cardValues]
      .sort(() => Math.random() - 0.5)
      .map((value, index) => ({
        id: index,
        value,
        isFlipped: false,
        isMatched: false,
      }));
    
    setCards(gameCards);
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setGameStarted(true);
    setGameOver(false);
    setStartTime(Date.now());
  };

  const flipCard = (cardId: number) => {
    if (!gameStarted || gameOver || flippedCards.length >= 2) return;
    
    const card = cards.find(c => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;

    const newFlippedCards = [...flippedCards, cardId];
    setFlippedCards(newFlippedCards);
    
    setCards(prev => prev.map(c => 
      c.id === cardId ? { ...c, isFlipped: true } : c
    ));

    if (newFlippedCards.length === 2) {
      setMoves(prev => prev + 1);
      
      const [firstId, secondId] = newFlippedCards;
      const firstCard = cards.find(c => c.id === firstId);
      const secondCard = cards.find(c => c.id === secondId);

      if (firstCard?.value === secondCard?.value) {
        // Match found
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            (c.id === firstId || c.id === secondId) 
              ? { ...c, isMatched: true }
              : c
          ));
          setMatches(prev => prev + 1);
          setFlippedCards([]);
        }, 500);
      } else {
        // No match
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            (c.id === firstId || c.id === secondId) 
              ? { ...c, isFlipped: false }
              : c
          ));
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  useEffect(() => {
    if (matches === totalPairs && gameStarted) {
      setGameOver(true);
      setGameStarted(false);
      
      const duration = Math.floor((Date.now() - startTime) / 1000);
      const baseScore = 1000;
      const moveBonus = Math.max(0, 100 - moves * 5);
      const timeBonus = Math.max(0, 200 - duration * 2);
      const finalScore = baseScore + moveBonus + timeBonus;

      submitScore({
        gameId: gameId as any,
        score: finalScore,
        duration,
        metadata: {
          moves,
          accuracy: Math.round((totalPairs / moves) * 100),
          bonus: moveBonus + timeBonus,
        },
      }).then(() => {
        toast.success(`Congratulations! Score: ${finalScore}`);
      }).catch(() => {
        toast.error("Failed to submit score");
      });
    }
  }, [matches, totalPairs, gameStarted, moves, startTime, submitScore, gameId]);

  const calculateScore = () => {
    const baseScore = 1000;
    const moveBonus = Math.max(0, 100 - moves * 5);
    const duration = Math.floor((Date.now() - startTime) / 1000);
    const timeBonus = Math.max(0, 200 - duration * 2);
    return baseScore + moveBonus + timeBonus;
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl max-w-4xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">🧠 Memory Gold</h2>
        <p className="text-gray-600">Match all the golden pairs!</p>
      </div>

      <div className="flex justify-center gap-8 mb-6">
        <div className="text-center">
          <div className="text-xl font-bold text-yellow-600">Moves</div>
          <div className="text-2xl">{moves}</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-yellow-600">Matches</div>
          <div className="text-2xl">{matches}/{totalPairs}</div>
        </div>
        {gameStarted && (
          <div className="text-center">
            <div className="text-xl font-bold text-yellow-600">Score</div>
            <div className="text-2xl">{calculateScore()}</div>
          </div>
        )}
      </div>

      {!gameStarted && !gameOver && (
        <div className="text-center mb-8">
          <button
            onClick={initializeGame}
            className="bg-gradient-to-r from-yellow-500 to-amber-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:from-yellow-600 hover:to-amber-700 transition-all duration-300 shadow-lg"
          >
            Start Game
          </button>
        </div>
      )}

      {gameOver && (
        <div className="text-center mb-8 space-y-4">
          <div className="text-2xl font-bold text-green-600">🎉 Congratulations!</div>
          <div className="text-lg text-gray-700">
            You completed the game in {moves} moves!
          </div>
          <div className="text-xl font-bold text-yellow-600">
            Final Score: {calculateScore()}
          </div>
          <button
            onClick={initializeGame}
            className="bg-gradient-to-r from-yellow-500 to-amber-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:from-yellow-600 hover:to-amber-700 transition-all duration-300 shadow-lg"
          >
            Play Again
          </button>
        </div>
      )}

      {cards.length > 0 && (
        <div className="grid grid-cols-4 gap-4 max-w-md mx-auto">
          {cards.map((card) => (
            <div
              key={card.id}
              onClick={() => flipCard(card.id)}
              className={`
                aspect-square rounded-xl cursor-pointer transition-all duration-300 flex items-center justify-center text-3xl font-bold shadow-lg
                ${card.isMatched 
                  ? 'bg-green-200 border-4 border-green-400 scale-95' 
                  : card.isFlipped 
                    ? 'bg-yellow-200 border-4 border-yellow-400 scale-105' 
                    : 'bg-gradient-to-br from-amber-400 to-yellow-500 border-4 border-amber-300 hover:scale-105'
                }
              `}
            >
              {card.isFlipped || card.isMatched ? card.value : '?'}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
