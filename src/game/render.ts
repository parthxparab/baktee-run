import { GAME_HEIGHT, GAME_WIDTH, GROUND_Y, WIN_DISTANCE, WIN_ROSES } from './constants';
import type { GameState } from './types';

const roundedRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

const drawHeart = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0.28);
  ctx.bezierCurveTo(0, -0.14, -0.5, -0.14, -0.5, 0.18);
  ctx.bezierCurveTo(-0.5, 0.45, -0.2, 0.6, 0, 0.84);
  ctx.bezierCurveTo(0.2, 0.6, 0.5, 0.45, 0.5, 0.18);
  ctx.bezierCurveTo(0.5, -0.14, 0, -0.14, 0, 0.28);
  ctx.fill();
  ctx.restore();
};

const drawBackground = (ctx: CanvasRenderingContext2D, distance: number) => {
  const sky = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  sky.addColorStop(0, '#ffd1e1');
  sky.addColorStop(1, '#fff1f5');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  const layer1Offset = -(distance * 1.2) % GAME_WIDTH;
  const layer2Offset = -(distance * 2.6) % GAME_WIDTH;

  ctx.fillStyle = 'rgba(255, 169, 197, 0.33)';
  for (let i = -1; i <= 2; i += 1) {
    const x = layer1Offset + i * 420;
    roundedRect(ctx, x, 230, 260, 180, 90);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(255, 105, 151, 0.26)';
  for (let i = -1; i <= 4; i += 1) {
    const x = layer2Offset + i * 220;
    roundedRect(ctx, x, 300, 110, 120, 48);
    ctx.fill();
  }

  ctx.fillStyle = '#ffd4e4';
  ctx.fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);

  ctx.strokeStyle = 'rgba(255,124,164,0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 18; i += 1) {
    const x = ((i * 70) - (distance * 10)) % (GAME_WIDTH + 80);
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 20);
    ctx.lineTo(x + 22, GROUND_Y + 46);
    ctx.stroke();
  }
};

export const renderGame = (
  ctx: CanvasRenderingContext2D,
  state: GameState,
  dpr: number,
): void => {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  const shakeX = state.screenShake > 0 ? (Math.random() - 0.5) * 8 : 0;
  const shakeY = state.screenShake > 0 ? (Math.random() - 0.5) * 8 : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);

  drawBackground(ctx, state.distance);

  for (const collectible of state.collectibles) {
    const y = collectible.y + Math.sin(collectible.bobPhase) * 6;
    drawHeart(ctx, collectible.x + collectible.w / 2, y + collectible.h / 2, 15, '#ff4f81');
  }

  for (const obstacle of state.obstacles) {
    const color = obstacle.type === 'block' ? '#7a1f48' : '#b03b6f';
    ctx.fillStyle = color;
    roundedRect(ctx, obstacle.x, obstacle.y, obstacle.w, obstacle.h, 10);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(obstacle.x + 5, obstacle.y + 7, obstacle.w - 10, 6);
  }

  const player = state.player;
  ctx.save();
  if (player.invulnTimer > 0 && Math.floor(player.invulnTimer * 18) % 2 === 0) {
    ctx.globalAlpha = 0.55;
  }
  ctx.fillStyle = '#ff6a9d';
  roundedRect(ctx, player.x, player.y, player.w, player.h, 15);
  ctx.fill();

  ctx.fillStyle = '#6f1b40';
  roundedRect(ctx, player.x + player.w - 12, player.y + 8, 8, 18, 4);
  ctx.fill();

  drawHeart(ctx, player.x + player.w * 0.5, player.y + player.h * 0.5, 12, '#fff0f5');

  ctx.fillStyle = '#3b1430';
  ctx.beginPath();
  ctx.arc(player.x + player.w * 0.72, player.y + 16, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  for (const particle of state.particles) {
    const alpha = particle.life / particle.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;

  if (state.isWon) {
    const pulse = 0.55 + Math.sin(performance.now() * 0.008) * 0.2;
    ctx.fillStyle = `rgba(255, 79, 129, ${pulse})`;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  }

  ctx.restore();
};

export const getProgressText = (distance: number, roses: number): string => {
  const d = Math.floor((distance / WIN_DISTANCE) * 100);
  const r = Math.floor((roses / WIN_ROSES) * 100);
  return `${Math.max(d, r)}%`;
};
