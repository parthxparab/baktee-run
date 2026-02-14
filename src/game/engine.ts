import {
  COLLECTIBLE_INTERVAL_MIN,
  COLLECTIBLE_INTERVAL_START,
  GAME_HEIGHT,
  GROUND_Y,
  HIT_INVULN_TIME,
  MAX_LIVES,
  MAX_SPEED,
  SPAWN_INTERVAL_MIN,
  SPAWN_INTERVAL_START,
  SPEED_RAMP,
  START_SPEED,
  WIN_DISTANCE,
  WIN_ROSES,
} from './constants';
import type { InputState } from './input';
import { applyGravity, queueJump, startSlide, tryJump } from './physics';
import type { Collectible, GameState, GameStats, Obstacle, Particle, Player, RectEntity } from './types';
import { clamp } from '../utils/clamp';
import { randRange } from '../utils/rand';

const makePlayer = (): Player => ({
  x: 140,
  y: GROUND_Y - 58,
  w: 44,
  h: 58,
  vy: 0,
  onGround: true,
  jumpsUsed: 0,
  coyoteTimer: 0,
  jumpBufferTimer: 0,
  slidingTimer: 0,
  invulnTimer: 0,
});

const collide = (a: RectEntity, b: RectEntity): boolean =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

const spawnObstacle = (speed: number): Obstacle => {
  const isBlock = Math.random() > 0.45;
  if (isBlock) {
    return {
      type: 'block',
      x: 1040,
      y: GROUND_Y - 86,
      w: randRange(40, 54),
      h: randRange(72, 86),
      passed: false,
    };
  }

  return {
    type: 'hurdle',
    x: 1040 + randRange(0, speed * 0.2),
    y: GROUND_Y - 40,
    w: randRange(44, 60),
    h: randRange(26, 40),
    passed: false,
  };
};

const spawnCollectible = (): Collectible => ({
  x: 1040,
  y: GROUND_Y - randRange(86, 170),
  w: 24,
  h: 24,
  bobPhase: Math.random() * Math.PI * 2,
});

const createParticles = (
  x: number,
  y: number,
  count: number,
  color: string,
  forceMin: number,
  forceMax: number,
): Particle[] =>
  Array.from({ length: count }, () => {
    const angle = randRange(-Math.PI, 0);
    const force = randRange(forceMin, forceMax);
    return {
      x,
      y,
      vx: Math.cos(angle) * force,
      vy: Math.sin(angle) * force,
      life: randRange(0.35, 0.6),
      maxLife: randRange(0.35, 0.6),
      size: randRange(2, 5),
      color,
    };
  });

export class GameEngine {
  state: GameState;

  constructor() {
    this.state = this.createInitialState();
  }

  reset(): void {
    this.state = this.createInitialState();
  }

  createInitialState(): GameState {
    return {
      player: makePlayer(),
      obstacles: [],
      collectibles: [],
      particles: [],
      distance: 0,
      roses: 0,
      score: 0,
      lives: MAX_LIVES,
      speed: START_SPEED,
      elapsed: 0,
      spawnTimer: 0.8,
      collectibleTimer: 0.6,
      isOver: false,
      isWon: false,
      screenShake: 0,
    };
  }

  getStats(): GameStats {
    return {
      distance: this.state.distance,
      roses: this.state.roses,
      score: this.state.score,
      lives: this.state.lives,
      speed: this.state.speed,
      progress: clamp(
        Math.max(this.state.distance / WIN_DISTANCE, this.state.roses / WIN_ROSES),
        0,
        1,
      ),
    };
  }

  update(dtRaw: number, input: InputState): void {
    if (this.state.isOver || this.state.isWon) {
      return;
    }

    const dt = Math.min(dtRaw, 1 / 30);
    const state = this.state;
    state.elapsed += dt;
    state.speed = clamp(state.speed + SPEED_RAMP * dt, START_SPEED, MAX_SPEED);
    state.distance += state.speed * dt * 0.05;
    state.score += Math.floor(dt * 8);

    if (input.jumpQueued) {
      queueJump(state.player);
      input.jumpQueued = false;
    }

    if (input.slideQueued) {
      startSlide(state.player);
      input.slideQueued = false;
    }

    if (input.pauseQueued) {
      input.pauseQueued = false;
    }

    const baseHeight = 58;
    if (state.player.slidingTimer > 0 && state.player.onGround) {
      const newH = 38;
      state.player.y += baseHeight - newH;
      state.player.h = newH;
    } else if (state.player.h !== baseHeight) {
      state.player.y -= baseHeight - state.player.h;
      state.player.h = baseHeight;
    }

    tryJump(state.player);
    applyGravity(state.player, dt);

    const spawnInterval = clamp(
      SPAWN_INTERVAL_START - state.distance * 0.00065,
      SPAWN_INTERVAL_MIN,
      SPAWN_INTERVAL_START,
    );

    const collectibleInterval = clamp(
      COLLECTIBLE_INTERVAL_START - state.distance * 0.00045,
      COLLECTIBLE_INTERVAL_MIN,
      COLLECTIBLE_INTERVAL_START,
    );

    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      state.obstacles.push(spawnObstacle(state.speed));
      state.spawnTimer = spawnInterval + randRange(-0.12, 0.16);
    }

    state.collectibleTimer -= dt;
    if (state.collectibleTimer <= 0) {
      state.collectibles.push(spawnCollectible());
      state.collectibleTimer = collectibleInterval + randRange(-0.18, 0.2);
    }

    for (const obstacle of state.obstacles) {
      obstacle.x -= state.speed * dt;
      if (!obstacle.passed && obstacle.x + obstacle.w < state.player.x) {
        obstacle.passed = true;
        state.score += 10;
      }
    }

    for (const collectible of state.collectibles) {
      collectible.x -= state.speed * dt;
      collectible.bobPhase += dt * 3.2;
    }

    state.obstacles = state.obstacles.filter((o) => o.x + o.w > -60);
    state.collectibles = state.collectibles.filter((c) => c.x + c.w > -40);

    for (let i = state.collectibles.length - 1; i >= 0; i -= 1) {
      const item = state.collectibles[i];
      const bobY = item.y + Math.sin(item.bobPhase) * 6;
      const bobHitbox = { ...item, y: bobY };
      if (collide(state.player, bobHitbox)) {
        state.collectibles.splice(i, 1);
        state.roses += 1;
        state.score += 75;
        state.particles.push(...createParticles(item.x + 12, bobY + 12, 12, '#ff4f81', 70, 170));
      }
    }

    if (state.player.invulnTimer <= 0) {
      for (const obstacle of state.obstacles) {
        if (collide(state.player, obstacle)) {
          state.lives -= 1;
          state.player.invulnTimer = HIT_INVULN_TIME;
          state.screenShake = 0.22;
          state.particles.push(
            ...createParticles(
              state.player.x + state.player.w * 0.5,
              state.player.y + state.player.h * 0.5,
              22,
              '#7a1f48',
              120,
              250,
            ),
          );
          obstacle.x = -100;
          if (state.lives <= 0) {
            state.isOver = true;
          }
          break;
        }
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const particle = state.particles[i];
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 500 * dt;
      particle.vx *= 0.98;
      if (particle.life <= 0) {
        state.particles.splice(i, 1);
      }
    }

    state.screenShake = Math.max(0, state.screenShake - dt);

    if (!state.isOver && (state.distance >= WIN_DISTANCE || state.roses >= WIN_ROSES)) {
      state.isWon = true;
      state.score += 1000;
      state.particles.push(...createParticles(530, GAME_HEIGHT * 0.4, 50, '#ff7aa2', 120, 320));
    }
  }
}
