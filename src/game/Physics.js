// 2D Bouncing Ball Physics Engine

const BASE_SPEED = 80;      // how hard a ball accelerates when steering
const BASE_MAX_SPEED = 200; // self-propelled top speed (knockback may exceed this briefly)
const KNOCK_MAX_SPEED = 900;

export class PhysicsEngine {
  static isImmobile(ball) {
    return ball.isStunned || ball.isFrozen || ball.isPinned || ball.isAsleep;
  }

  static updateBallPosition(ball, bounds, dt = 1 / 60) {
    if (ball.knockT > 0) ball.knockT -= dt;
    const f = dt * 60; // frame-rate independent scaling

    if (this.isImmobile(ball)) {
      const damp = Math.pow(0.8, f);
      ball.vx *= damp;
      ball.vy *= damp;
      return;
    }

    const dashing = !!ball.dash;

    if (!dashing) {
      // Steering force
      const speedMult = (ball.speedMult || 1) * (1 - (ball.chillSlow || 0));
      const moveSpeed = (ball.moveSpeed || BASE_SPEED) * speedMult;
      if (ball.moveInput) {
        const len = Math.hypot(ball.moveInput.x, ball.moveInput.y);
        if (len > 0) {
          ball.vx += (ball.moveInput.x / len) * moveSpeed * 0.20 * f;
          ball.vy += (ball.moveInput.y / len) * moveSpeed * 0.20 * f;
        }
      }

      // Friction
      const damp = Math.pow(0.90, f);
      ball.vx *= damp;
      ball.vy *= damp;

      // Speed cap (lifted briefly after being knocked back)
      const currentSpeed = Math.hypot(ball.vx, ball.vy);
      const cap = ball.knockT > 0
        ? KNOCK_MAX_SPEED
        : (ball.maxSpeed || BASE_MAX_SPEED) * (ball.speedMult || 1);
      if (currentSpeed > cap) {
        ball.vx = (ball.vx / currentSpeed) * cap;
        ball.vy = (ball.vy / currentSpeed) * cap;
      }
    }

    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    // Arena boundary constraint
    const r = ball.radius || 24;

    if (ball.x - r < bounds.minX) {
      ball.x = bounds.minX + r;
      ball.vx = Math.abs(ball.vx) * 0.85;
    } else if (ball.x + r > bounds.maxX) {
      ball.x = bounds.maxX - r;
      ball.vx = -Math.abs(ball.vx) * 0.85;
    }

    if (ball.y - r < bounds.minY) {
      ball.y = bounds.minY + r;
      ball.vy = Math.abs(ball.vy) * 0.85;
    } else if (ball.y + r > bounds.maxY) {
      ball.y = bounds.maxY - r;
      ball.vy = -Math.abs(ball.vy) * 0.85;
    }
  }

  static checkBallCollision(ballA, ballB, onCollision) {
    const dx = ballB.x - ballA.x;
    const dy = ballB.y - ballA.y;
    const dist = Math.hypot(dx, dy);
    const minDist = (ballA.radius || 24) + (ballB.radius || 24);

    if (dist < minDist && dist > 0) {
      // Overlap separation (pinned balls are fixed in place)
      const overlap = (minDist - dist) / 2;
      const nx = dx / dist;
      const ny = dy / dist;

      const aFixed = ballA.isPinned && ballA.pin && ballA.pin.state === 'stuck';
      const bFixed = ballB.isPinned && ballB.pin && ballB.pin.state === 'stuck';
      if (!aFixed) { ballA.x -= nx * overlap * (bFixed ? 2 : 1); ballA.y -= ny * overlap * (bFixed ? 2 : 1); }
      if (!bFixed) { ballB.x += nx * overlap * (aFixed ? 2 : 1); ballB.y += ny * overlap * (aFixed ? 2 : 1); }

      const rvx = ballB.vx - ballA.vx;
      const rvy = ballB.vy - ballA.vy;
      const velAlongNormal = rvx * nx + rvy * ny;

      if (velAlongNormal < 0) {
        const restitution = 0.85;
        const massA = ballA.mass || 1;
        const massB = ballB.mass || 1;

        let impulseScalar = -(1 + restitution) * velAlongNormal;
        impulseScalar /= (1 / massA + 1 / massB);

        const impulseX = impulseScalar * nx;
        const impulseY = impulseScalar * ny;

        const knockResistA = ballA.knockbackResist || 1.0;
        const knockResistB = ballB.knockbackResist || 1.0;

        if (!aFixed) {
          ballA.vx -= (1 / massA) * impulseX * knockResistA;
          ballA.vy -= (1 / massA) * impulseY * knockResistA;
        }
        if (!bFixed) {
          ballB.vx += (1 / massB) * impulseX * knockResistB;
          ballB.vy += (1 / massB) * impulseY * knockResistB;
        }

        if (onCollision) {
          onCollision(ballA, ballB);
        }
      }
    }
  }

  static applyKnockback(target, fromX, fromY, force) {
    const dx = target.x - fromX;
    const dy = target.y - fromY;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = dx / dist;
    const ny = dy / dist;

    const resist = target.knockbackResist || 1.0;
    target.vx += nx * force * resist;
    target.vy += ny * force * resist;
    target.knockT = 0.4; // lets the knockback exceed the normal speed cap for a moment
  }
}
