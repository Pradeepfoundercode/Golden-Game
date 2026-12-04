import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const listGames = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("games").collect();
  },
});

export const getGame = query({
  args: { gameId: v.id("games") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.gameId);
  },
});

export const getLeaderboard = query({
  args: { 
    gameId: v.id("games"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 10;
    const scores = await ctx.db
      .query("scores")
      .withIndex("by_game_and_score", (q) => q.eq("gameId", args.gameId))
      .order("desc")
      .take(limit);

    const leaderboard = [];
    for (const score of scores) {
      const user = await ctx.db.get(score.userId);
      if (user) {
        leaderboard.push({
          ...score,
          playerName: user.name || user.email || "Anonymous",
        });
      }
    }
    return leaderboard;
  },
});

export const getUserStats = query({
  args: { gameId: v.optional(v.id("games")) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const scores = args.gameId 
      ? await ctx.db.query("scores").withIndex("by_user_and_game", (q) => 
          q.eq("userId", userId).eq("gameId", args.gameId!)
        ).collect()
      : await ctx.db.query("scores").withIndex("by_user", (q) => 
          q.eq("userId", userId)
        ).collect();
    
    if (scores.length === 0) {
      return {
        gamesPlayed: 0,
        bestScore: 0,
        totalScore: 0,
        averageScore: 0,
      };
    }

    const bestScore = Math.max(...scores.map(s => s.score));
    const totalScore = scores.reduce((sum, s) => sum + s.score, 0);
    
    return {
      gamesPlayed: scores.length,
      bestScore,
      totalScore,
      averageScore: Math.round(totalScore / scores.length),
    };
  },
});

export const submitScore = mutation({
  args: {
    gameId: v.id("games"),
    score: v.number(),
    level: v.optional(v.number()),
    duration: v.optional(v.number()),
    metadata: v.optional(v.object({
      moves: v.optional(v.number()),
      accuracy: v.optional(v.number()),
      bonus: v.optional(v.number()),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in to submit score");
    }

    const scoreId = await ctx.db.insert("scores", {
      userId,
      gameId: args.gameId,
      score: args.score,
      level: args.level,
      duration: args.duration,
      metadata: args.metadata,
    });

    // Check for achievements
    const userStats = await ctx.db
      .query("scores")
      .withIndex("by_user_and_game", (q) => q.eq("userId", userId).eq("gameId", args.gameId))
      .collect();

    const bestScore = Math.max(...userStats.map(s => s.score));
    
    // High score achievement
    if (args.score === bestScore && args.score >= 1000) {
      await ctx.db.insert("achievements", {
        userId,
        type: "high_score",
        value: args.score,
        gameId: args.gameId,
        unlockedAt: Date.now(),
      });
    }

    // Games played milestone
    if (userStats.length === 10 || userStats.length === 50 || userStats.length === 100) {
      await ctx.db.insert("achievements", {
        userId,
        type: "games_played",
        value: userStats.length,
        gameId: args.gameId,
        unlockedAt: Date.now(),
      });
    }

    return scoreId;
  },
});

export const initializeGames = mutation({
  args: {},
  handler: async (ctx) => {
    const existingGames = await ctx.db.query("games").collect();
    if (existingGames.length > 0) return;

    const games = [
      {
        name: "Golden Snake",
        description: "Classic snake game with a golden twist! Collect golden apples to grow.",
        category: "Arcade",
        difficulty: "Medium",
        maxScore: 10000,
      },
      {
        name: "Memory Gold",
        description: "Match pairs of golden cards to test your memory skills.",
        category: "Puzzle",
        difficulty: "Easy",
        maxScore: 5000,
      },
      {
        name: "Number Rush",
        description: "Guess the golden number as fast as you can!",
        category: "Logic",
        difficulty: "Easy",
        maxScore: 2000,
      },
    ];

    for (const game of games) {
      await ctx.db.insert("games", game);
    }
  },
});
