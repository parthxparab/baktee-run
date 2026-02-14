export type GameMode = 'menu' | 'playing' | 'paused' | 'gameover' | 'win' | 'finale';

export type RectEntity = {
  x: number;
  y: number;
  w: number;
  h: number;
};

export type Player = RectEntity & {
  vy: number;
  onGround: boolean;
  jumpsUsed: number;
  coyoteTimer: number;
  jumpBufferTimer: number;
  slidingTimer: number;
  invulnTimer: number;
};

export type ObstacleType = 'hurdle' | 'block';

export type Obstacle = RectEntity & {
  type: ObstacleType;
  passed: boolean;
};

export type Collectible = RectEntity & {
  bobPhase: number;
};

export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
};

export type GameStats = {
  distance: number;
  roses: number;
  score: number;
  lives: number;
  speed: number;
  progress: number;
};

export type GameState = {
  player: Player;
  obstacles: Obstacle[];
  collectibles: Collectible[];
  particles: Particle[];
  distance: number;
  roses: number;
  score: number;
  lives: number;
  speed: number;
  elapsed: number;
  spawnTimer: number;
  collectibleTimer: number;
  isOver: boolean;
  isWon: boolean;
  screenShake: number;
};
