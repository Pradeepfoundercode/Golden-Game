import { useState, useEffect, useCallback, useRef } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface Position {
  x: number;
  y: number;
}

interface SnakeGameProps {
  gameId: string;
}

export function SnakeGame({ gameId }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Position>({ x: 0, y: 0 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const submitScore = useMutation(api.games.submitScore);

  const GRID_SIZE = 20;
  const CANVAS_SIZE = 400;

  const generateFood = useCallback(() => {
    const maxPos = CANVAS_SIZE / GRID_SIZE;
    return {
      x: Math.floor(Math.random() * maxPos),
      y: Math.floor(Math.random() * maxPos),
    };
  }, []);

  const startGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(generateFood());
    setDirection({ x: 0, y: 0 });
    setGameOver(false);
    setScore(0);
    setGameStarted(true);
    setStartTime(Date.now());
  };

  const endGame = async () => {
    setGameOver(true);
    setGameStarted(false);
    
    if (score > 0) {
      const duration = Math.floor((Date.now() - startTime) / 1000);
      try {
        await submitScore({
          gameId: gameId as any,
          score,
          duration,
          metadata: {
            moves: snake.length - 1,
          },
        });
        toast.success(`Game Over! Score: ${score}`);
      } catch (error) {
        toast.error("Failed to submit score");
      }
    }
  };

  const moveSnake = useCallback(() => {
    if (!gameStarted || gameOver) return;

    setSnake(currentSnake => {
      const newSnake = [...currentSnake];
      const head = { ...newSnake[0] };
      
      head.x += direction.x;
      head.y += direction.y;

      // Check wall collision
      if (head.x < 0 || head.x >= CANVAS_SIZE / GRID_SIZE || 
          head.y < 0 || head.y >= CANVAS_SIZE / GRID_SIZE) {
        endGame();
        return currentSnake;
      }

      // Check self collision
      if (newSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
        endGame();
        return currentSnake;
      }

      newSnake.unshift(head);

      // Check food collision
      if (head.x === food.x && head.y === food.y) {
        setScore(prev => prev + 10);
        setFood(generateFood());
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, gameStarted, gameOver, generateFood, endGame]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!gameStarted) return;

      switch (e.key) {
        case 'ArrowUp':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [direction, gameStarted]);

  useEffect(() => {
    const gameLoop = setInterval(moveSnake, 150);
    return () => clearInterval(gameLoop);
  }, [moveSnake]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw snake
    ctx.fillStyle = '#F59E0B';
    snake.forEach((segment, index) => {
      if (index === 0) {
        ctx.fillStyle = '#D97706'; // Head
      } else {
        ctx.fillStyle = '#F59E0B'; // Body
      }
      ctx.fillRect(
        segment.x * GRID_SIZE,
        segment.y * GRID_SIZE,
        GRID_SIZE - 2,
        GRID_SIZE - 2
      );
    });

    // Draw food
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(
      food.x * GRID_SIZE,
      food.y * GRID_SIZE,
      GRID_SIZE - 2,
      GRID_SIZE - 2
    );

    // Draw grid
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 1;
    for (let i = 0; i <= CANVAS_SIZE; i += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, CANVAS_SIZE);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(CANVAS_SIZE, i);
      ctx.stroke();
    }
  }, [snake, food]);

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">🐍 Golden Snake</h2>
        <p className="text-gray-600">Use arrow keys to control the snake</p>
      </div>

      <div className="flex justify-center mb-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-600 mb-2">Score: {score}</div>
          <div className="text-lg text-gray-600">Length: {snake.length}</div>
        </div>
      </div>

      <div className="flex justify-center mb-6">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="border-4 border-yellow-400 rounded-lg shadow-lg"
        />
      </div>

      <div className="text-center">
        {!gameStarted && !gameOver && (
          <button
            onClick={startGame}
            className="bg-gradient-to-r from-yellow-500 to-amber-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:from-yellow-600 hover:to-amber-700 transition-all duration-300 shadow-lg"
          >
            Start Game
          </button>
        )}
        
        {gameOver && (
          <div className="space-y-4">
            <div className="text-xl font-bold text-red-600">Game Over!</div>
            <div className="text-lg text-gray-700">Final Score: {score}</div>
            <button
              onClick={startGame}
              className="bg-gradient-to-r from-yellow-500 to-amber-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:from-yellow-600 hover:to-amber-700 transition-all duration-300 shadow-lg"
            >
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
