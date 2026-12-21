import * as T from 'three'

function paint(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function random(seed = 2309) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

function grain(ctx: CanvasRenderingContext2D, amount: number) {
  const { width, height } = ctx.canvas
  const image = ctx.getImageData(0, 0, width, height),
    rand = random()
  for (let i = 0; i < image.data.length; i += 4) {
    const value = (rand() - 0.5) * amount
    for (let j = 0; j < 3; j++) image.data[i + j] += value
  }
  ctx.putImageData(image, 0, 0)
}

// Six-fold foil stamp. All motifs, paper grain and studio reflections are local.
function flake(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.save()
  c.translate(x, y)
  c.scale(r / 50, r / 50)
  c.lineWidth = 1.8
  c.lineJoin = 'round'
  c.lineCap = 'round'
  for (let i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3)
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(0, 46)
    c.moveTo(-8, 39)
    c.lineTo(0, 32)
    c.lineTo(8, 39)
    c.moveTo(-11, 31)
    c.lineTo(0, 22)
    c.lineTo(11, 31)
    c.moveTo(-9, 15)
    c.lineTo(0, 19)
    c.lineTo(9, 15)
    c.moveTo(0, 10)
    c.lineTo(9, 15)
    c.lineTo(9, 5)
    c.stroke()
    c.beginPath()
    c.arc(0, 48, 2, 0, 2 * Math.PI)
    c.fill()
  }
  c.restore()
}
function ornament(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.save()
  c.translate(x, y)
  c.scale(r / 74, r / 74)
  c.rotate(-0.27)
  c.lineWidth = 2.7
  c.beginPath()
  c.arc(0, 0, 66, 0, Math.PI * 2)
  c.stroke()
  c.fillRect(-13, -79, 26, 12)
  c.beginPath()
  c.arc(0, -85, 8, 0, Math.PI * 2)
  c.stroke()
  c.beginPath()
  c.arc(0, 0, 65, 0, Math.PI * 2)
  c.clip()
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(1, sign)
    c.beginPath()
    c.moveTo(-70, 24)
    c.quadraticCurveTo(0, 35, 70, 24)
    c.stroke()
    c.beginPath()
    c.moveTo(-70, 33)
    c.quadraticCurveTo(0, 44, 70, 33)
    c.stroke()
    for (let i = -2; i <= 2; i++) {
      c.beginPath()
      c.arc(i * 19, 48 - i * i, 3, 0, Math.PI * 2)
      c.fill()
    }
    c.restore()
  }
  for (let i = -1; i <= 1; i++) flake(c, i * 43, 0, 19)
  c.restore()
}
export function paper(lid = false) {
  const h = lid ? 194 : 786
  return paint(1024, h, (c) => {
    const rand = random(lid ? 500 : 1000)
    const gradient = c.createLinearGradient(0, 0, 0, h)
    for (const [t, color] of (lid
      ? [
          [0, '#006556'],
          [0.24, '#035549'],
          [0.95, '#003b35'],
          [1, '#001c1a'],
        ]
      : [
          [0, '#001515'],
          [0.13, '#003f38'],
          [0.65, '#005447'],
          [1, '#003832'],
        ]) as [number, string][])
      gradient.addColorStop(t, color)
    c.fillStyle = gradient
    c.fillRect(0, 0, 1024, h)
    const shade = c.createLinearGradient(0, 0, 1024, 0)
    shade.addColorStop(0, '#00080636')
    shade.addColorStop(0.55, '#56eeb805')
    shade.addColorStop(1, '#010a0827')
    c.fillStyle = shade
    c.fillRect(0, 0, 1024, h)
    const foil = c.createLinearGradient(0, 0, 1024, h)
    ;['#d19542', '#fff2c6', '#c38938', '#ffd98c', '#fff0ad', '#b79043'].forEach((color, i) =>
      foil.addColorStop(i / 5, color),
    )
    c.fillStyle = c.strokeStyle = foil
    c.fillRect(0, h - 19, 1024, 4)
    c.fillRect(0, h - 28, 1024, 1.5)
    if (lid) c.fillRect(0, 17, 1024, 2)
    const motifs = lid
      ? [
          [107, 90, 54],
          [321, 93, 42],
          [704, 83, 56],
          [910, 97, 46],
        ]
      : [
          [105, 135, 81],
          [317, 242, 86],
          [117, 408, 87],
          [320, 526, 75],
          [110, 672, 68],
          [673, 136, 68],
          [880, 244, 99],
          [696, 390, 68],
          [907, 530, 82],
          [657, 668, 72],
          [961, 748, 64],
          [321, 785, 105],
          [510, 470, 97],
          [515, 83, 95],
        ]
    motifs.forEach(([x, y, r], i) => {
      c.globalAlpha = lid ? 0.75 : i % 3 === 0 ? 0.85 : 0.59
      if (!lid && [1, 2, 7, 8, 9, 13].includes(i)) ornament(c, x, y, r)
      else flake(c, x, y, r)
    })
    for (let i = 0; i < (lid ? 150 : 530); i++) {
      const x = rand() * 1024,
        y = rand() * (h - 60) + 23
      if (motifs.some(([a, b, r]) => Math.hypot(a - x, b - y) < r + 10)) continue
      const s = rand()
      c.globalAlpha = 0.35 + rand() * 0.65
      if (s < 0.75) {
        c.beginPath()
        c.arc(x, y, rand() * 2.9 + 1, 0, Math.PI * 2)
        c.fill()
      } else {
        c.save()
        c.translate(x, y)
        c.scale(s, s)
        c.fill(new Path2D('M0 -15 Q1 -1 11 0 Q1 1 0 15 Q-1 1 -11 0 Q-1 -1 0 -15'))
        c.restore()
      }
    }
    grain(c, 19)
  })
}
export function silk() {
  return paint(256, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 0)
    ;[
      '#c9ab7f',
      '#fff9ed',
      '#eee8dd',
      '#fff8e9',
      '#fffbf3',
      '#e5dbce',
      '#fff6e5',
      '#fff9ee',
      '#f5eadd',
      '#fff9ef',
      '#d1b58a',
    ].forEach((v, i) => g.addColorStop(i / 10, v))
    c.fillStyle = g
    c.fillRect(0, 0, 256, 512)
    c.fillStyle = '#bc8c45'
    c.fillRect(8, 0, 3, 512)
    c.fillRect(245, 0, 3, 512)
    c.fillStyle = '#fee19d'
    c.fillRect(11, 0, 2, 512)
    c.fillRect(243, 0, 2, 512)
    for (let i = 0; i < 512; i += 2) {
      c.fillStyle = '#361a0019'
      c.fillRect(0, i, 256, 1)
    }
    grain(c, 23)
  })
}
export function studio() {
  const texture = paint(512, 256, (c) => {
    c.fillStyle = '#352418'
    c.fillRect(0, 0, 512, 256)
    for (const x of [18, 110, 204, 325, 425]) {
      c.fillStyle = '#fff2cd'
      c.fillRect(x, 42 + (x % 3) * 15, 48, 107)
      c.fillStyle = '#ffae49'
      c.fillRect(x + 53, 44, 6, 120)
    }
    c.fillStyle = '#efdab0'
    c.fillRect(0, 0, 512, 46)
    c.fillStyle = '#160b08'
    c.fillRect(0, 166, 512, 18)
    c.fillStyle = '#825133'
    c.fillRect(0, 188, 512, 68)
  })
  texture.mapping = T.EquirectangularReflectionMapping
  return texture
}

// Sweep a pleated strip across a spline, interpolating the twist of its edges.
export function strip(points: number[][], width: number, tail = false) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p.slice(0, 3))))
  const n = (points.length - 1) * 9,
    m = 14
  const pos: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      p = curve.getPoint(t),
      tangent = curve.getTangent(t)
    const k = Math.min(points.length - 2, Math.floor(i / 9)),
      f = i / 9 - k
    const lerp = (j: number) => T.MathUtils.lerp(points[k][j] ?? 1, points[k + 1][j] ?? 1, f)
    const across = tail ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 0, 1)
    across.addScaledVector(tangent, -tangent.dot(across)).normalize().applyAxisAngle(tangent, lerp(3))
    const normal = across.clone().cross(tangent)
    for (let j = 0; j <= m; j++) {
      const u = j / m,
        s = u - 0.5
      const v = p.clone().addScaledVector(across, s * width * lerp(4))
      const fold = Math.sin(u * Math.PI) * 0.043 + Math.sin(u * 4 * Math.PI + t * 2) * 0.012
      v.addScaledVector(normal, fold)
      if (tail && i === n) v.addScaledVector(tangent, -0.14 * (1 - Math.abs(2 * s)))
      pos.push(...v.toArray())
      uv.push(u, t)
      if (i < n && j < m) {
        const a = i * (m + 1) + j,
          b = a + m + 1
        indices.push(a, a + 1, b, b, a + 1, b + 1)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
