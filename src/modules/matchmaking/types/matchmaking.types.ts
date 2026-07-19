// src/modules/matchmaking/types/matchmaking.types.ts

export const ARENA_VALUES = ['easy', 'medium', 'hard'] as const;

export type Arena = (typeof ARENA_VALUES)[number];

export interface QueuedPlayer {
  userId: string;
  arena: Arena;
  joinedAt: Date;
}

export interface WaitingStatus {
  status: 'waiting';
}

export interface MatchedStatus {
  status: 'matched';
  matchId: string;
  arena: Arena;
}

export type JoinQueueResult = WaitingStatus | MatchedStatus;

export interface IMatchmakingService {
  joinQueue(userId: string, arena: Arena): JoinQueueResult;
  leaveQueue(userId: string): void;
  isWaiting(userId: string): boolean;
  getQueueSize(arena?: Arena): number;
}