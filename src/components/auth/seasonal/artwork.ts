// 在独立小画布上画好纹理，避免每帧为每一片花叶、雪晶重建路径和渐变。
type Brush = CanvasRenderingContext2D

function texture(paint: (ctx: Brush) => void) {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 64
  const ctx = tile.getContext('2d')!
  ctx.translate(32, 32)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  paint(ctx)
  return tile
}

export function softLight(color: string) {
  return texture(ctx => {
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 32)
    glow.addColorStop(0, '#ffffff')
    glow.addColorStop(0.19, color)
    glow.addColorStop(0.52, color + '68')
    glow.addColorStop(1, color + '00')
    ctx.fillStyle = glow
    ctx.fillRect(-32, -32, 64, 64)
  })
}

export function crystal(fine: boolean) {
  return texture(ctx => {
    ctx.lineWidth = fine ? 2.6 : 3.4
    ctx.strokeStyle = '#eef9ff'
    const branch = new Path2D(fine
      ? 'M0 0V-29 M-9 -25L0 -16L9 -25 M-5 -15L0 -10L5 -15 M0 -7L6 -3.5'
      : 'M0 0V-28 M-8 -23L0 -15L8 -23 M0 0L-4 -8L0 -15L4 -8Z')
    for (let i = 0; i < 6; i++) {
      ctx.stroke(branch)
      ctx.rotate(Math.PI / 3)
    }
  })
}

const shapes = {
  petal: {
    edge: 'M1 27C-18 12 -29 -22 -6 -27Q-1 -24 0 -18Q5 -26 11 -26C29 -15 14 18 1 27Z',
    veins: 'M1 24Q-7 5 -5 -16M1 24Q2 2 11 -15',
    fold: 'M1 27Q-6 0 0 -18L-20 -35L-30 15Z',
  },
  ginkgo: {
    edge: 'M0 13Q-23 3 -29 -14Q-27 -20 -21 -19Q-17 -26 -12 -23Q-7 -28 -3 -25L0 -12L4 -25Q10 -27 14 -23Q22 -24 23 -18Q27 -18 29 -12Q24 1 0 13Z',
    veins: 'M0 12Q-16 0 -23 -14M0 12Q-10 -2 -12 -19M0 12L-4 -20M0 12Q5 0 7 -21M0 12Q12 -2 16 -18M0 12Q18 -2 23 -13',
    fold: 'M0 13Q-4 0 0 -12L0 -32H-32V14Z',
  },
  maple: {
    edge: 'M0 -30L6 -17L11 -21L8 -4L21 -16L20 -9L30 -10L24 0L29 2L14 8L20 15L4 12L0 15L-4 12L-20 15L-14 8L-29 2L-24 0L-30 -10L-20 -9L-21 -16L-8 -4L-11 -21L-6 -17Z',
    veins: 'M0 13V-24M0 10L-17 -10M0 10L-24 -7M0 10L-15 12M0 10L17 -10M0 10L24 -7M0 10L15 12',
    fold: 'M0 15L0 -32H-32V20Z',
  },
}

export function foliage(kind: keyof typeof shapes, tip: string, base: string) {
  return texture(ctx => {
    const shape = shapes[kind]
    const fill = ctx.createLinearGradient(-10, -25, 12, 18)
    fill.addColorStop(0, tip)
    fill.addColorStop(1, base)
    if (kind !== 'petal') {
      ctx.lineWidth = 2.4
      ctx.strokeStyle = base
      ctx.stroke(new Path2D('M0 11Q0 21 5 28'))
    }
    ctx.clip(new Path2D(shape.edge))
    ctx.fillStyle = fill
    ctx.fillRect(-32, -32, 64, 64)
    ctx.fillStyle = 'rgba(255, 255, 225, 0.21)'
    ctx.fill(new Path2D(shape.fold))
    ctx.strokeStyle = 'rgba(255, 251, 219, 0.52)'
    ctx.lineWidth = 1.25
    ctx.stroke(new Path2D(shape.veins))
  })
}
