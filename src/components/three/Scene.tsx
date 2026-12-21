import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera } from '@react-three/drei'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { assortment } from './sweets'
import { paper, silk, studio, strip } from './materials'

interface Props {
  run: boolean
  open: boolean
  pointer: RefObject<{ x: number; y: number }>
  ready: (value: boolean) => void
  disable: (value: boolean) => void
}
function makeGift() {
  const group = new T.Group(),
    lid = new T.Group(),
    bow = new T.Group(),
    contents = assortment()
  group.add(lid, contents)
  lid.add(bow)
  const satin = new T.MeshStandardMaterial({
    map: silk(),
    metalness: 0.27,
    roughness: 0.36,
    side: T.DoubleSide,
    transparent: true,
  })
  const edge = new T.MeshStandardMaterial({ color: 0xe9ae54, metalness: 0.65, roughness: 0.33 })
  const inside = new T.MeshStandardMaterial({ color: 0x230f07, roughness: 0.8 })
  const wrap = (isLid: boolean) =>
    new T.MeshStandardMaterial({ map: paper(isLid), roughness: 0.36, metalness: 0.33 })
  const base = wrap(false),
    top = wrap(true)
  function mesh(
    parent: T.Group,
    geo: T.BufferGeometry,
    mat: T.Material | T.Material[],
    x: number,
    y: number,
    z: number,
  ) {
    const obj = new T.Mesh(geo, mat)
    obj.position.set(x, y, z)
    obj.receiveShadow = obj.castShadow = true
    parent.add(obj)
    return obj
  }
  function slab(
    parent: T.Group,
    size: number[],
    mat: T.Material | T.Material[],
    x: number,
    y: number,
    z: number,
    r = 0.021,
  ) {
    return mesh(parent, new RoundedBoxGeometry(size[0], size[1], size[2], 2, r), mat, x, y, z)
  }
  // Hollow tray with metallic rims and separate slip lid.
  slab(group, [3.18, 0.075, 3.18], inside, 0, -1.778, 0)
  for (const sign of [-1, 1]) {
    slab(group, [3.2, 2.38, 0.088], [base, base, edge, inside, base, base], 0, -0.62, sign * 1.556)
    slab(group, [0.088, 2.38, 3.024], [base, base, edge, inside, base, base], sign * 1.556, -0.62, 0)
  }
  slab(
    lid,
    [3.345, 0.58, 3.345],
    [
      top,
      top,
      new T.MeshStandardMaterial({ map: base.map, color: 0x9ecaad, roughness: 0.65, metalness: 0.22 }),
      inside,
      top,
      top,
    ],
    0,
    0.866,
    0,
    0.044,
  )
  const bands = new T.Group()
  group.add(bands)
  // Physical wrap. Four rounded folds continue from the lid down the sides.
  function band(
    parent: T.Group,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    ry = 0,
    rx = 0,
  ) {
    const o = slab(parent, [w, h, 0.035], satin, x, y, z, 0.017)
    o.rotation.set(rx, ry, 0)
  }
  for (const sign of [-1, 1]) {
    band(bands, 0.72, 2.38, 0, -0.62, sign * 1.614)
    band(bands, 0.72, 2.38, sign * 1.614, -0.62, 0, Math.PI / 2)
    band(bow, 0.72, 0.612, 0, 0.88, sign * 1.686)
    band(bow, 0.72, 0.612, sign * 1.686, 0.88, 0, Math.PI / 2)
  }
  band(bow, 0.72, 3.37, 0, 1.173, 0, 0, -Math.PI / 2)
  const cross = slab(bow, [0.72, 3.37, 0.034], satin, 0, 1.192, 0, 0.017)
  cross.rotation.set(-Math.PI / 2, 0, Math.PI / 2)
  const loops = new T.Group()
  bow.add(loops)
  loops.position.y = 1.219
  loops.rotation.y = -0.23
  for (const s of [-1, 1]) {
    const loop = strip(
      [
        [0.015, 0.146, 0, 0.15, 0.45],
        [0.45, 0.389, -0.033, 0.21, 0.76],
        [0.84, 0.566, -0.01, 0.31, 1],
        [1.046, 0.544, 0.018, 0.395, 1.04],
        [1.16, 0.362, 0.078, 0.35, 1.05],
        [1.062, 0.183, 0.092, 0.14, 1.05],
        [0.812, 0.121, 0.071, -0.056, 1],
        [0.51, 0.118, 0.045, -0.145, 0.84],
        [0.122, 0.156, 0.044, -0.16, 0.48],
      ],
      0.65,
    )
    const o = mesh(loops, loop, satin, 0, 0, 0)
    o.scale.set(s, s < 0 ? 1.08 : 1, 1)
    o.rotation.y = s < 0 ? -0.04 : 0.09
  }
  slab(loops, [0.56, 0.457, 0.68], satin, 0, 0.237, 0.045, 0.155).rotation.z = -0.106
  return { group, lid, bow, bands, contents, satin }
}
function Model({ open, pointer, ready, disable }: Props) {
  const { group, lid, bow, bands, contents, satin } = useMemo(makeGift, [])
  const { scene, gl } = useThree()
  const progress = useRef(open ? 1 : 0)
  const time = useRef(0)
  const mounted = useRef(false)
  useEffect(() => {
    const env = studio()
    scene.environment = env
    scene.environmentIntensity = 1.22
    const lost = () => disable(false)
    gl.domElement.addEventListener('webglcontextlost', lost)
    return () => {
      gl.domElement.removeEventListener('webglcontextlost', lost)
      scene.environment = null
      env.dispose()
      const materials = new Set<T.MeshStandardMaterial>()
      group.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          obj.geometry.dispose()
          for (const m of [obj.material].flat()) materials.add(m)
        }
      })
      materials.forEach((m) => {
        m.map?.dispose()
        m.dispose()
      })
    }
  }, [scene, gl, disable, group])
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.14)
    time.current += dt
    const t = time.current
    progress.current = T.MathUtils.clamp(progress.current + (open ? dt : -dt) * 0.82, 0, 1)
    const v = progress.current,
      smooth = T.MathUtils.smoothstep
    const lift = smooth(v, 0.2, 1),
      reveal = smooth(v, 0.48, 1)
    const { x, y } = pointer.current
    group.rotation.y = T.MathUtils.damp(
      group.rotation.y,
      -0.32 + 0.015 * Math.sin(t * 0.73) + x * 0.31 + reveal * 0.166,
      9,
      dt,
    )
    group.rotation.x = T.MathUtils.damp(
      group.rotation.x,
      0.288 + 0.009 * Math.sin(t) - y * 0.19 + reveal * 0.77,
      9,
      dt,
    )
    group.position.y = 0.088 + Math.sin(t * 1.3) * 0.019 + reveal * 0.24
    group.scale.setScalar(0.93 + reveal * 0.08)
    satin.opacity = 1 - smooth(v, 0, 0.26)
    bow.visible = bands.visible = satin.opacity > 0.001
    lid.position.y = lift * 3.6
    lid.position.x = lift * 0.5
    lid.rotation.z = lift * -0.25
    lid.scale.setScalar(1 - smooth(v, 0.54, 0.94))
    lid.visible = v < 0.94
    contents.position.y = 0.088 + smooth(v, 0.35, 0.82) * 0.295
    contents.visible = v > 0.2
    if (!mounted.current && t > 0.12) {
      mounted.current = true
      ready(true)
    }
  })
  return <primitive object={group} rotation={[0.288, -0.32, 0]} />
}
export default function Scene(props: Props) {
  return (
    <Canvas
      frameloop={props.run ? 'always' : 'never'}
      dpr={[1, 1.6]}
      shadows="percentage"
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
        toneMapping: T.ACESFilmicToneMapping,
        toneMappingExposure: 1.02,
      }}
    >
      <PerspectiveCamera makeDefault position={[0, 0, 11]} fov={28} near={0.1} far={35} />
      <hemisphereLight args={['#fff6e7', '#714438', 0.69]} />
      <directionalLight
        position={[-3.2, 5, 4.8]}
        intensity={2.25}
        color="#fff1d6"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.00035}
        shadow-radius={3}
        shadow-normalBias={0.012}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
      />
      <directionalLight position={[3, 2.5, -2.2]} intensity={2.25} color="#ffd787" />
      <directionalLight position={[-3, 1, -3]} intensity={3.85} color="#fff4d9" />
      <Model {...props} />
    </Canvas>
  )
}
