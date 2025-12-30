
export interface Character {
  id: string;
  type: 'boss' | 'decoy';
  x: number;
  y: number;
  rotation: number;
  scale: number;
  color?: string;
  isHit?: boolean;
}

export interface GameState {
  level: number;
  score: number;
  status: 'start' | 'playing' | 'hit' | 'complete';
  timeLeft: number;
  clue: string;
  bossHits: number;
}

export interface LevelConfig {
  count: number;
  speed: number;
  timeLimit: number;
  requiredHits: number;
}
