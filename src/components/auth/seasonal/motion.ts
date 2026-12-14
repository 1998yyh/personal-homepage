import { crystal, foliage, softLight } from './artwork'

export type Frame = {
  width: number
  height: number
  density: number
  time: number
  dt: number
  opacity: number
}

export type Scene = (ctx: CanvasRenderingContext2D, frame: Frame) => void

export const random = (min: number, max: number) => min + Math.random() * (max - min)
const phase = () => random(0, 2 * Math.PI)

// 用相对坐标保存位置，速度仍以像素/秒计算。缩放窗口时保留粒子和运动相位。
function position(index: number) {
  // 先把初始位置分散到不同区域，再在各区域内随机，避免首屏挤成一团。
  return {
    u: (2 - index % 3 + Math.random()) / 3,
    v: (index % 5 + Math.random()) / 5,
    phase: phase(),
  }
}

function drift(p: ReturnType<typeof position>, frame: Frame, vx: number, vy: number) {
  const { width, height, dt } = frame
  p.u += vx * dt / (width + 48)
  p.v += vy * dt / (height + 48)
  p.u -= Math.floor(p.u)
  p.v -= Math.floor(p.v)
  return { x: p.u * (width + 48) - 24, y: p.v * (height + 48) - 24 }
}

// 同一阵风会先后吹过相邻高度的粒子。
function wind(time: number, y: number) {
  return Math.sin(time * 0.83 - y * 0.004) + 0.45 * Math.sin(time * 1.75 + y * 0.007)
}

export function createSnow(): Scene {
  const glow = softLight('#dbedff')
  const crystals = [crystal(true), crystal(false)]
  const flakes = Array.from({ length: 112 }, (_, i) => {
    const ice = i % 7 === 0
    const depth = ice ? random(0.55, 1) : Math.random()
    const blurred = !ice && depth > 0.9
    return {
      ...position(i),
      tile: ice ? crystals[i % 2] : glow,
      ice,
      depth,
      radius: ice ? 3 + depth * 10 : blurred ? random(7, 13) : 1.2 + depth * 3.6,
      speed: (12 + 31 * depth) * random(0.86, 1.15),
      spin: random(-0.5, 0.5),
      opacity: blurred ? 0.21 : 0.34 + 0.49 * depth,
    }
  })
  return (ctx, frame) => {
    const { time, opacity, density, height } = frame
    for (let i = 0; i < flakes.length * density; i++) {
      const f = flakes[i]
      const sway = Math.sin(time * (0.6 + f.depth * 0.5) + f.phase)
      const breeze = wind(time, f.v * height)
      const { x, y } = drift(f, frame, (breeze * 12 + sway * 16) * f.depth, f.speed + 3 * sway)
      const light = 0.82 + 0.18 * Math.sin(time * 1.6 + f.phase)
      const r = f.radius
      ctx.globalAlpha = opacity * f.opacity * light
      if (f.ice) {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(f.phase + f.spin * time + sway * 0.24)
        // 只在晶面转向光源的短暂瞬间，给近景雪晶加一层柔光。
        const glint = Math.max(0, Math.cos(f.phase + time * (0.8 + f.spin))) ** 16
        if (glint > 0.01) {
          ctx.globalAlpha = opacity * 0.32 * glint
          ctx.drawImage(glow, -r * 1.6, -r * 1.6, r * 3.2, r * 3.2)
          ctx.globalAlpha = opacity * f.opacity * (light + 0.18 * glint)
        }
        ctx.drawImage(f.tile, -r, -r, r * 2, r * 2)
        ctx.restore()
      } else {
        ctx.drawImage(glow, x - r, y - r, r * 2, r * 2)
      }
    }
  }
}

function createBreeze(): Scene {
  const wisps = Array.from({ length: 5 }, (_, i) => ({
    u: Math.random(),
    v: (i + random(0.15, 0.85)) / 5,
    speed: random(68, 106),
    phase: phase(),
    span: random(0.38, 0.64),
  }))
  return (ctx, { width, height, dt, time, opacity, density }) => {
    for (let i = 0; i < wisps.length; i++) {
      if (density < 0.5 && i % 2) continue
      const w = wisps[i]
      const length = Math.min(390, width * w.span)
      w.u = (w.u + dt * w.speed / (width + length)) % 1
      const x = w.u * (width + length) - length
      const y = w.v * height + 16 * Math.sin(time * 0.7 + w.phase)
      const curl = Math.sin(time * 0.88 + w.phase) * length * 0.12
      const tint = ctx.createLinearGradient(x, y, x + length, y)
      tint.addColorStop(0, '#a3ffde00')
      tint.addColorStop(0.45, '#acffe7')
      tint.addColorStop(0.7, '#ffe9f1bc')
      tint.addColorStop(1, '#ffe9f100')
      ctx.strokeStyle = tint
      for (let j = 0; j < 3; j++) {
        ctx.globalAlpha = opacity * (0.23 - j * 0.065)
        ctx.lineWidth = j === 0 ? 1.3 : 0.8
        ctx.beginPath()
        ctx.moveTo(x, y + j * 5)
        ctx.bezierCurveTo(
          x + length * 0.42, y + curl + j * 7,
          x + length * 0.56, y - curl * 1.8 - j * 10,
          x + length, y - 18 + j * 3,
        )
        ctx.stroke()
      }
    }
  }
}

export function createFoliage(season: 'spring' | 'autumn'): Scene {
  const spring = season === 'spring'
  const breeze = spring ? createBreeze() : undefined
  const glow = softLight(spring ? '#ffe8bc' : '#ffc47a')
  const tiles = spring ? [
    foliage('petal', '#fff8fa', '#ff8fb9'),
    foliage('petal', '#ffd9ef', '#ec739e'),
    foliage('petal', '#fffdf3', '#ffb6c8'),
  ] : [
    foliage('maple', '#ffba6f', '#df5236'),
    foliage('ginkgo', '#fff18b', '#ed992a'),
    foliage('maple', '#ffdf96', '#f37439'),
    foliage('ginkgo', '#ffd68a', '#df7f26'),
  ]
  const pieces = Array.from({ length: spring ? 46 : 36 }, (_, i) => {
    const depth = random(0.16, 1)
    return {
      ...position(i),
      tile: tiles[i % tiles.length],
      depth,
      radius: (spring ? 5 : 7) + depth * (spring ? 8 : 12),
      speed: (spring ? 15 : 25) * (0.58 + depth) * random(0.8, 1.2),
      swing: random(0.85, 1.65),
      tilt: phase(),
      spin: random(-0.65, 0.65),
    }
  })
  const dust = Array.from({ length: 45 }, (_, i) => ({
    ...position(i), radius: random(1.5, 5.5), speed: random(5, 14),
  }))
  return (ctx, frame) => {
    breeze?.(ctx, frame)
    const { time, opacity, density, height } = frame
    for (let i = 0; i < dust.length * density; i++) {
      const m = dust[i]
      const r = m.radius
      const wave = Math.sin(time + m.phase)
      const { x, y } = drift(m, frame, m.speed + wave * 6, wave * 5 - 4)
      ctx.globalAlpha = opacity * (0.28 + 0.18 * wave)
      ctx.drawImage(glow, x - r, y - r, r * 2, r * 2)
    }
    for (let i = 0; i < pieces.length * density; i++) {
      const p = pieces[i]
      const swing = time * p.swing + p.phase
      const gust = wind(time, p.v * height)
      const lift = Math.cos(swing)
      const vx = (spring ? 42 : 12) + gust * 21 + Math.sin(swing) * (spring ? 14 : 32)
      const vy = p.speed * (1 - 0.42 * lift) - (spring ? gust * 12 : 0)
      const { x, y } = drift(p, frame, vx * (0.54 + p.depth * 0.6), vy)
      // 沿叶脉略微弯折，两侧先后转向光源，侧视时仍能看到一道卷边。
      const roll = time * p.swing * 0.92 + p.tilt + 0.38 * gust
      const face = Math.cos(roll)
      const edge = Math.sin(roll)
      const fold = edge * (spring ? 0.34 : 0.24)
      const alpha = opacity * (0.33 + p.depth * 0.66)
      const r = p.radius
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(p.tilt + p.spin * time + lift * 0.72 + 0.23 * gust)
      const half = p.tile.width / 2
      for (let side = 0; side < 2; side++) {
        const tilt = face + (side === 0 ? fold : -fold)
        const light = 0.68 + Math.abs(tilt) * 0.21 + tilt * 0.09
        ctx.save()
        ctx.transform(tilt, edge * 0.21, 0, 1, 0, 0)
        ctx.globalAlpha = alpha * light
        ctx.drawImage(p.tile, side * half, 0, half, p.tile.height, (side - 1) * r, -r, r, 2 * r)
        ctx.restore()
      }
      ctx.restore()
    }
  }
}
