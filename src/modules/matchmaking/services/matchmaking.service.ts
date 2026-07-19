// src/modules/matchmaking/services/matchmaking.service.ts

import { randomUUID } from 'crypto';
import {
  Arena,
  IMatchmakingService,
  JoinQueueResult,
  QueuedPlayer,
} from '../types/matchmaking.types';

class MatchmakingService implements IMatchmakingService {
  private static instance: MatchmakingService;

  private readonly queues: Map<Arena, Map<string, QueuedPlayer>>;

  private constructor() {
    this.queues = new Map<Arena, Map<string, QueuedPlayer>>();
    this.queues.set('easy', new Map<string, QueuedPlayer>());
    this.queues.set('medium', new Map<string, QueuedPlayer>());
    this.queues.set('hard', new Map<string, QueuedPlayer>());
  }

  public static getInstance(): MatchmakingService {
    if (!MatchmakingService.instance) {
      MatchmakingService.instance = new MatchmakingService();
    }
    return MatchmakingService.instance;
  }

  public joinQueue(userId: string, arena: Arena): JoinQueueResult {
    if (this.isWaiting(userId)) {
      return { status: 'waiting' };
    }

    const arenaQueue = this.getArenaQueue(arena);
    const opponent = this.findOpponent(arenaQueue, userId);

    if (opponent) {
      arenaQueue.delete(opponent.userId);
      arenaQueue.delete(userId);

      const matchId = randomUUID();

      return {
        status: 'matched',
        matchId,
        arena,
      };
    }

    const player: QueuedPlayer = {
      userId,
      arena,
      joinedAt: new Date(),
    };

    arenaQueue.set(userId, player);

    return { status: 'waiting' };
  }

  public leaveQueue(userId: string): void {
    const arena = this.findArenaForUser(userId);

    if (!arena) {
      return;
    }

    this.getArenaQueue(arena).delete(userId);
  }

  public isWaiting(userId: string): boolean {
    return this.findArenaForUser(userId) !== null;
  }

  public getQueueSize(arena?: Arena): number {
    if (arena) {
      return this.getArenaQueue(arena).size;
    }

    let total = 0;
    for (const queue of this.queues.values()) {
      total += queue.size;
    }

    return total;
  }

  private getArenaQueue(arena: Arena): Map<string, QueuedPlayer> {
    const queue = this.queues.get(arena);

    if (!queue) {
      const newQueue = new Map<string, QueuedPlayer>();
      this.queues.set(arena, newQueue);
      return newQueue;
    }

    return queue;
  }

  private findArenaForUser(userId: string): Arena | null {
    for (const [arena, players] of this.queues.entries()) {
      if (players.has(userId)) {
        return arena;
      }
    }

    return null;
  }

  private findOpponent(
    arenaQueue: Map<string, QueuedPlayer>,
    userId: string
  ): QueuedPlayer | null {
    for (const player of arenaQueue.values()) {
      if (player.userId !== userId) {
        return player;
      }
    }

    return null;
  }
}

export const matchmakingService = MatchmakingService.getInstance();