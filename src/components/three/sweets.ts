import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Work on a pastry board in XY. Z is height above the tray.
export function assortment() {
  const tray = new T.Group()
  const tau = Math.PI * 2
  let seed = 873
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function finish(color: number, roughness = 0.48, metalness = 0) {
    return new T.MeshStandardMaterial({ color, roughness, metalness })
  }
  const caramel = finish(0xb45118, 0.86),
    crust = finish(0x743010, 0.9),
    cream = finish(0xffeed2, 0.54)
  const cherry = finish(0xc00925, 0.25),
    green = finish(0x0b6449, 0.43),
    gold = finish(0xffbc47, 0.28, 0.7)
  const dark = finish(0x320e08, 0.25),
    milk = finish(0x753119, 0.29),
    paper = finish(0x34140b, 0.8),
    cacao = finish(0x1e0804, 0.87)
  const raspberry = finish(0xd61a39, 0.73),
    pistachio = finish(0x84a93a, 0.78)
  type Mat = T.MeshStandardMaterial
  function put(g: T.Group, geo: T.BufferGeometry, mat: Mat, x: number, y: number, z: number) {
    const mesh = new T.Mesh(geo, mat)
    mesh.position.set(x, y, z)
    g.add(mesh)
    return mesh
  }
  function group(x: number, y: number, z: number, turn = 0) {
    const g = new T.Group()
    tray.add(g)
    g.position.set(x, y, z)
    g.rotation.z = turn
    return g
  }
  function bead(g: T.Group, m: Mat, x: number, y: number, z: number, r: number, h = r) {
    const o = put(g, new T.SphereGeometry(r, r > 0.07 ? 20 : 9, r > 0.07 ? 12 : 6), m, x, y, z)
    o.scale.z = h / r
    return o
  }
  function block(
    g: T.Group,
    m: Mat,
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    h: number,
    r = 0.014,
  ) {
    return put(g, new RoundedBoxGeometry(w, d, h, 1, r), m, x, y, z)
  }
  function tube(g: T.Group, m: Mat, points: number[][], r = 0.014, loop = false) {
    const curve = new T.CatmullRomCurve3(
      points.map(([x, y, z]) => new T.Vector3(x, y, z)),
      loop,
    )
    put(g, new T.TubeGeometry(curve, Math.max(8, points.length * 2), r, 5, loop), m, 0, 0, 0)
  }
  function star(n: number, r: number) {
    const shape = new T.Shape()
    for (let i = 0; i < 2 * n; i++) {
      const a = (i * Math.PI) / n,
        s = i % 2 ? r * 0.62 : r
      shape[i ? 'lineTo' : 'moveTo'](s * Math.sin(a), s * Math.cos(a))
    }
    shape.closePath()
    return shape
  }
  function extrude(g: T.Group, shape: T.Shape, m: Mat, z: number, h: number, r: number, scale = 1) {
    const geometry = new T.ExtrudeGeometry(shape, {
      depth: h,
      bevelThickness: r,
      bevelSize: r,
      bevelSegments: 2,
      curveSegments: 5,
    })
    const part = put(g, geometry, m, 0, 0, z)
    part.scale.set(scale, scale, 1)
    return part
  }
  function biscuit(g: T.Group, s: T.Shape) {
    // Two actual biscuits with a baked edge. Top layer carries the piping.
    extrude(g, s, crust, 0.033, 0.105, 0.032)
    extrude(g, s, caramel, 0.192, 0.088, 0.024)
    const contour = s
      .getSpacedPoints(104)
      .slice(0, -1)
      .map((p) => [p.x * 0.946, p.y * 0.946, 0.309])
    tube(g, cream, contour, 0.015, true)
  }
  function man() {
    const g = group(-0.98, 0.014, 0.025, 0.068)
    g.scale.x = 0.94
    const s = new T.Shape()
    s.moveTo(-0.14, 0.216)
    s.bezierCurveTo(-0.49, 0.62, 0.49, 0.62, 0.14, 0.216)
    s.lineTo(0.336, 0.23)
    s.bezierCurveTo(0.503, 0.24, 0.53, 0.027, 0.358, -0.008)
    s.lineTo(0.196, -0.042)
    s.lineTo(0.337, -0.347)
    s.bezierCurveTo(0.406, -0.52, 0.17, -0.625, 0.078, -0.455)
    s.lineTo(0, -0.309)
    s.lineTo(-0.078, -0.455)
    s.bezierCurveTo(-0.17, -0.625, -0.406, -0.52, -0.337, -0.347)
    s.lineTo(-0.196, -0.042)
    s.lineTo(-0.358, -0.008)
    s.bezierCurveTo(-0.53, 0.027, -0.503, 0.24, -0.336, 0.23)
    s.closePath()
    biscuit(g, s)
    for (const a of [-1, 1]) {
      bead(g, dark, 0.085 * a, 0.382, 0.317, 0.029)
      bead(g, cream, 0.08 * a, 0.393, 0.343, 0.007)
      bead(g, cherry, 0.132 * a, 0.316, 0.311, 0.024, 0.012)
      bead(g, cherry, 0.069 * a, 0.157, 0.327, 0.055, 0.032).scale.x = 1.36
      tube(
        g,
        cream,
        [
          [0.307 * a, 0.19, 0.31],
          [0.272 * a, 0.142, 0.31],
          [0.304 * a, 0.09, 0.31],
          [0.272 * a, 0.046, 0.31],
        ],
        0.018,
      )
      tube(
        g,
        cream,
        [
          [0.098 * a, -0.349, 0.31],
          [0.163 * a, -0.35, 0.31],
          [0.2 * a, -0.302, 0.31],
          [0.268 * a, -0.297, 0.31],
        ],
        0.018,
      )
    }
    bead(g, gold, 0, 0.16, 0.35, 0.042)
    tube(
      g,
      cream,
      [
        [-0.079, 0.315, 0.32],
        [0, 0.273, 0.32],
        [0.079, 0.315, 0.32],
      ],
      0.014,
    )
    for (let i = 0; i < 3; i++)
      bead(g, [green, cherry, green][i], 0, 0.04 - i * 0.119, 0.315, 0.046, 0.034)
  }
  function tree() {
    const g = group(0.988, 0.012, 0.02, -0.037),
      s = new T.Shape()
    g.scale.x = 0.95
    s.moveTo(0, 0.543)
    for (const [x, y] of [
      [0.28, 0.222],
      [0.146, 0.222],
      [0.36, -0.069],
      [0.206, -0.069],
      [0.458, -0.39],
      [0.104, -0.39],
      [0.104, -0.521],
      [-0.104, -0.521],
      [-0.104, -0.39],
      [-0.458, -0.39],
      [-0.206, -0.069],
      [-0.36, -0.069],
      [-0.146, 0.222],
      [-0.28, 0.222],
    ])
      s.lineTo(x, y)
    s.closePath()
    biscuit(g, s)
    extrude(g, s, green, 0.305, 0.012, 0.012, 0.845)
    for (let i = 0; i < 3; i++) {
      const w = 0.155 + i * 0.083,
        y = 0.255 - i * 0.262
      tube(
        g,
        cream,
        [
          [-w, y, 0.348],
          [-w * 0.42, y - 0.072, 0.348],
          [w * 0.32, y - 0.105, 0.348],
          [w, y - 0.06, 0.348],
        ],
        0.018,
      )
      for (let j = 0; j <= i + 1; j++) {
        const t = j / (i + 1)
        bead(
          g,
          (i + j) % 2 ? gold : cherry,
          w * (1.55 * t - 0.775),
          y - 0.003 - 0.059 * t + 0.023 * Math.sin(t * 5),
          0.355,
          0.041,
        )
      }
    }
    extrude(g, star(5, 0.114), gold, 0.354, 0.025, 0.008).position.y = 0.435
  }
  function snowStar() {
    const g = group(0, -0.012, 0.045, 0.095)
    biscuit(g, star(6, 0.477))
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6
      function xy(x: number, y: number) {
        return [x * Math.cos(a) + y * Math.sin(a), y * Math.cos(a) - x * Math.sin(a), 0.326]
      }
      tube(g, cream, [xy(0, 0), xy(0, 0.38)], 0.02)
      for (const y of [0.14, 0.244])
        tube(g, cream, [xy(-0.07, y + 0.069), xy(0, y), xy(0.07, y + 0.069)], 0.015)
      bead(g, gold, ...(xy(0, 0.378) as [number, number, number]), 0.029)
    }
    bead(g, cherry, 0, 0, 0.346, 0.065)
  }
  function cup(g: T.Group, r: number) {
    const pos: number[] = [],
      ix: number[] = []
    for (let i = 0; i <= 48; i++) {
      const a = (i * tau) / 48,
        w = r * (i % 2 ? 0.94 : 1)
      for (const [radius, h] of [
        [w * 0.77, 0.012],
        [w, 0.19],
        [w - 0.014, 0.19],
        [w * 0.77 - 0.014, 0.012],
      ])
        pos.push(Math.sin(a) * radius, Math.cos(a) * radius, h)
      if (i < 48)
        for (let k = 0; k < 3; k++) {
          const n = i * 4 + k
          ix.push(n, n + 1, n + 4, n + 1, n + 5, n + 4)
        }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setIndex(ix)
    geo.computeVertexNormals()
    put(g, geo, paper, 0, 0, 0)
  }
  function bonbon(x: number, y: number, r: number, i: number) {
    const g = group(x, y, 0.012, (rand() - 0.5) * 0.8)
    cup(g, r)
    const m = [dark, milk, cherry, dark, cream, cherry, dark][i]
    if (i === 1 || i === 3) {
      block(g, m, 0, 0, 0.185, r * 1.35, r * 1.35, 0.317, 0.074)
      for (let j = -2; j < 3; j++) {
        const t = j * 0.062
        tube(
          g,
          i === 1 ? dark : milk,
          [
            [-0.143, t - 0.035, 0.335],
            [-0.06, t + 0.012, 0.35],
            [0.07, t, 0.35],
            [0.147, t + 0.023, 0.333],
          ],
          0.013,
        )
      }
    } else {
      const rad = r * 0.815
      bead(g, m, 0, 0, 0.12, rad, rad * 1.04)
      if (i % 2 === 0 && i !== 2) {
        for (let j = -1; j < 2; j++) {
          const offset = j * 0.061,
            arc = []
          for (let k = 0; k <= 10; k++) {
            const a = k * 0.26 - 1.3,
              y2 = Math.cos(a) * rad,
              x2 = Math.sin(a) * rad
            const f = Math.sqrt(1 - (offset / rad) ** 2)
            arc.push([x2 * f, offset, 0.12 + y2 * f * 1.04])
          }
          tube(g, i === 4 ? dark : cream, arc, 0.012)
        }
      }
      if (i !== 4)
        for (let j = 0; j < 20; j++) {
          const a = rand() * tau,
            d = rand() * 0.63
          bead(
            g,
            gold,
            rad * Math.sin(a) * d,
            rad * Math.cos(a) * d,
            0.12 + rad * Math.sqrt(1 - d * d) * 1.04,
            0.008 + rand() * 0.014,
          )
        }
    }
  }
  function macaron(x: number, m: Mat, turn: number) {
    const g = group(x, 1.08, 0.351, turn)
    g.rotation.order = 'ZXY'
    g.rotation.x = -0.77
    bead(g, cream, 0, 0, 0, 0.31, 0.102)
    for (const a of [-1, 1]) {
      bead(g, m, 0, 0, a * 0.136, 0.338, 0.125)
      for (let j = 0; j < 34; j++) {
        const t = (j * tau) / 34
        bead(g, m, 0.306 * Math.cos(t), 0.306 * Math.sin(t), a * 0.082, 0.033 + rand() * 0.01, 0.03)
      }
    }
  }
  block(tray, cacao, 0, 0, -0.085, 3.019, 3.019, 0.17)
  for (const y of [-0.814, 0.681]) block(tray, gold, 0, y, 0.102, 3.024, 0.032, 0.205)
  for (let i = 0; i < 5; i++) {
    bonbon((i - 2) * 0.598, -1.16, 0.295, i)
    if (i > 0) block(tray, gold, (i - 2.5) * 0.598, -1.16, 0.098, 0.021, 0.64, 0.193)
  }
  for (let i = 0; i < 3; i++) block(tray, gold, (i - 1) * 0.745, 1.095, 0.09, 0.025, 0.79, 0.18)
  for (const s of [-1, 1]) {
    block(tray, gold, s * 0.494, -0.065, 0.079, 0.023, 1.46, 0.158)
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 6; j++) {
        const x = s * [0.174, 0.345, 0.599, 0.785, 0.997, 1.176][j],
          y = i === 0 ? -0.678 : 0.563
        if (i === 1 && j >= 3) continue
        bead(tray, (i + j) % 3 === 0 ? cherry : gold, x, y, 0.091, 0.069 + rand() * 0.011)
      }
  }
  man()
  snowStar()
  tree()
  macaron(-1.125, raspberry, 0.32)
  macaron(1.125, pistachio, -0.24)
  bonbon(-0.368, 1.085, 0.355, 6)
  bonbon(0.368, 1.085, 0.355, 5)

  // Bake local transforms and batch by material to limit draw calls.
  tray.updateMatrixWorld(true)
  const batches = new Map<Mat, T.BufferGeometry[]>()
  tray.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry
    geo.deleteAttribute('uv')
    geo.applyMatrix4(o.matrixWorld)
    if (!batches.has(o.material)) batches.set(o.material, [])
    batches.get(o.material)!.push(geo)
  })
  const display = new T.Group()
  for (const [mat, geometries] of batches) {
    const mesh = new T.Mesh(mergeGeometries(geometries), mat)
    mesh.rotation.x = -Math.PI / 2
    mesh.castShadow = mesh.receiveShadow = true
    display.add(mesh)
  }
  return display
}
