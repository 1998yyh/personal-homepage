import { random, type Frame, type Scene } from './motion'

interface Ripple {
  u: number
  v: number
  age: number
  radius: number
}

const tau = Math.PI * 2

function ripple(u: number, v: number, age: number): Ripple {
  return { u, v, age, radius: random(28, 56) }
}

function drawRipple(ctx: CanvasRenderingContext2D, wave: Ripple, frame: Frame) {
  const { width, height, opacity } = frame
  const t = wave.age
  const x = wave.u * (width + 48) - 24
  const y = wave.v * height
  const radius = wave.radius * Math.min(1, width / 540)
  ctx.strokeStyle = '#a6e6ff'
  for (let i = 0; i < 2; i++) {
    const progress = t - i * 0.14
    if (progress <= 0) continue
    const r = radius * (1 - (1 - progress) ** 2)
    ctx.globalAlpha = opacity * (1 - t) ** 1.5 * (i === 0 ? 0.5 : 0.26)
    ctx.lineWidth = 1.1 - 0.5 * t
    ctx.beginPath()
    ctx.ellipse(x, y, r, r * 0.23, 0, 0, tau)
    ctx.stroke()
  }

  // 初次触水时向两侧溅起小水珠，随后落回水面。
  if (t < 0.24) {
    const p = t / 0.24
    ctx.fillStyle = '#d6f4ff'
    ctx.globalAlpha = opacity * 0.78 * (1 - p)
    for (const direction of [-1, 1]) {
      const lift = 4 * p * (1 - p) * (direction === 1 ? 6 : 10)
      ctx.beginPath()
      ctx.arc(x + direction * p * radius * 0.23, y - lift, 1.25 - 0.55 * p, 0, tau)
      ctx.fill()
    }
  }
}

export function createRain(): Scene {
  const drops = Array.from({ length: 128 }, (_, i) => {
    const splash = i % 9 === 0
    const depth = splash ? random(0.82, 1) : Math.random()
    return {
      u: Math.random(),
      progress: Math.random(),
      surface: random(0.8, 0.99),
      speed: (285 + 430 * depth) * random(0.94, 1.06),
      slope: 0.16 + depth * 0.055,
      length: (10 + depth * 34) * random(0.82, 1.18),
      opacity: 0.14 + depth * depth * 0.42,
      width: 0.72 + depth * 0.76,
      splash,
    }
  })
  const waves: Ripple[] = []
  let trail: CanvasGradient | undefined
  return (ctx, frame) => {
    const { width, height, dt, opacity, density } = frame
    if (!trail) {
      trail = ctx.createLinearGradient(0, -1, 0, 0)
      trail.addColorStop(0, '#8bd3ff00')
      trail.addColorStop(0.8, '#b1e4ffd4')
      trail.addColorStop(1, '#eefaff')
      for (let i = 0; i < 9 * density; i++) {
        waves.push(ripple(Math.random(), random(0.81, 0.98), random(0.1, 0.8)))
      }
    }
    ctx.fillStyle = trail
    const speedScale = Math.min(1, Math.sqrt(height / 790))
    for (let i = 0; i < drops.length * density; i++) {
      const d = drops[i]
      const ground = height * d.surface
      const distance = ground + 12
      d.progress += dt * d.speed * speedScale / distance
      if (d.progress >= 1) {
        if (d.splash) waves.push(ripple(d.u, d.surface, 0))
        d.progress -= 1
        d.u = Math.random()
        d.surface = random(0.8, 0.99)
        continue
      }

      // 沿落点反推雨丝位置。超出侧边时整条雨丝从另一边进入。
      const y = distance * d.progress - 12
      const x = (d.u * (width + 48) + (ground - y) * d.slope) % (width + 48) - 24
      const length = d.length * speedScale
      ctx.save()
      ctx.translate(x, y)
      ctx.transform(d.width, 0, -length * d.slope, length, 0, 0)
      const fade = d.splash ? 1 : Math.min(1, (ground - y) / length)
      ctx.globalAlpha = opacity * d.opacity * fade
      ctx.fillRect(-0.5, -1, 1, 1)
      ctx.restore()
    }
    for (let i = waves.length - 1; i >= 0; i--) {
      const wave = waves[i]
      wave.age += dt / 1.16
      if (wave.age >= 1) waves.splice(i, 1)
      else drawRipple(ctx, wave, frame)
    }
  }
}
