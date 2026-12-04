import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  games: defineTable({
    name: v.string(),
    description: v.string(),
    category: v.string(),
    difficulty: v.string(),
    maxScore: v.optional(v.number()),
  }),
  
  scores: defineTable({
    userId: v.id("users"),
    gameId: v.id("games"),
    score: v.number(),
    level: v.optional(v.number()),
    duration: v.optional(v.number()), // in seconds
    metadata: v.optional(v.object({
      moves: v.optional(v.number()),
      accuracy: v.optional(v.number()),
      bonus: v.optional(v.number()),
    })),
  })
    .index("by_user", ["userId"])
    .index("by_game", ["gameId"])
    .index("by_game_and_score", ["gameId", "score"])
    .index("by_user_and_game", ["userId", "gameId"]),

  achievements: defineTable({
    userId: v.id("users"),
    type: v.string(), // "high_score", "games_played", "streak", etc.
    value: v.number(),
    gameId: v.optional(v.id("games")),
    unlockedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_type", ["type"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
