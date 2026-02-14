import {
  COYOTE_TIME,
  ENABLE_DOUBLE_JUMP,
  GRAVITY,
  GROUND_Y,
  JUMP_BUFFER_TIME,
  JUMP_VELOCITY,
  SLIDE_TIME,
} from './constants';
import type { Player } from './types';

export const applyGravity = (player: Player, dt: number): void => {
  player.vy += GRAVITY * dt;
  player.y += player.vy * dt;

  if (player.y + player.h >= GROUND_Y) {
    player.y = GROUND_Y - player.h;
    player.vy = 0;
    player.onGround = true;
    player.jumpsUsed = 0;
    player.coyoteTimer = COYOTE_TIME;
  } else {
    player.onGround = false;
    player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
  }

  player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
  player.slidingTimer = Math.max(0, player.slidingTimer - dt);
  player.invulnTimer = Math.max(0, player.invulnTimer - dt);
};

export const queueJump = (player: Player): void => {
  player.jumpBufferTimer = JUMP_BUFFER_TIME;
};

export const tryJump = (player: Player): boolean => {
  if (player.jumpBufferTimer <= 0) {
    return false;
  }

  const canGroundJump = player.onGround || player.coyoteTimer > 0;
  const canDoubleJump = ENABLE_DOUBLE_JUMP && !player.onGround && player.jumpsUsed < 1;

  if (!canGroundJump && !canDoubleJump) {
    return false;
  }

  player.vy = JUMP_VELOCITY;
  player.onGround = false;
  player.coyoteTimer = 0;
  player.jumpBufferTimer = 0;
  player.jumpsUsed += 1;
  return true;
};

export const startSlide = (player: Player): void => {
  if (!player.onGround || player.slidingTimer > 0) {
    return;
  }

  player.slidingTimer = SLIDE_TIME;
};
