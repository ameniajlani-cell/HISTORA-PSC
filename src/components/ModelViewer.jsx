import { useEffect, useRef } from 'react'

export default function ModelViewer({ modelUrl }) {
  const mountRef = useRef(null)
  const stateRef = useRef({})

  useEffect(() => {
    if (!modelUrl) return
    let alive = true

    async function init() {
      // Dynamically import Three.js modules from CDN via ESM
      // (no npm needed — works in browser natively)
      const THREE = await import('three').catch(() => null)
      if (!THREE || !alive) return

      const { GLTFLoader }    = await import('three/examples/jsm/loaders/GLTFLoader.js').catch(() => ({}))
      const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js').catch(() => ({}))
      const { DRACOLoader }   = await import('three/examples/jsm/loaders/DRACOLoader.js').catch(() => ({}))

      if (!alive) return
      const el = mountRef.current
      if (!el) return

      const w = el.clientWidth || 600
      const h = el.clientHeight || 340

      // Renderer
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setSize(w, h)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.toneMapping      = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.1
      el.appendChild(renderer.domElement)

      // Scene
      const scene  = new THREE.Scene()
      scene.background = new THREE.Color('#131829')

      // Camera
      const camera = new THREE.PerspectiveCamera(45, w / h, 0.01, 100)
      camera.position.set(0, 1.2, 3.5)

      // Lights
      scene.add(new THREE.AmbientLight(0xfff8f0, 0.7))
      const key = new THREE.DirectionalLight(0xfff5dc, 1.4)
      key.position.set(4, 6, 4)
      scene.add(key)
      const fill = new THREE.DirectionalLight(0xd0e8ff, 0.5)
      fill.position.set(-4, 2, -2)
      scene.add(fill)
      const rim = new THREE.DirectionalLight(0xc9a84c, 0.3)
      rim.position.set(0, -2, -4)
      scene.add(rim)

      // Controls
      let controls
      if (OrbitControls) {
        controls = new OrbitControls(camera, renderer.domElement)
        controls.enableDamping = true
        controls.dampingFactor = 0.06
        controls.minDistance   = 0.5
        controls.maxDistance   = 10
        controls.autoRotate    = true
        controls.autoRotateSpeed = 0.4
      }

      // Load model
      if (GLTFLoader) {
        const loader = new GLTFLoader()
        if (DRACOLoader) {
          const draco = new DRACOLoader()
          draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/')
          loader.setDRACOLoader(draco)
        }

        loader.load(modelUrl, (gltf) => {
          if (!alive) return
          const model = gltf.scene

          // Auto-center and auto-scale
          const box    = new THREE.Box3().setFromObject(model)
          const center = box.getCenter(new THREE.Vector3())
          const size   = box.getSize(new THREE.Vector3())
          model.position.sub(center)
          model.scale.multiplyScalar(2.2 / Math.max(size.x, size.y, size.z))
          scene.add(model)

          // Play first animation if exists
          if (gltf.animations?.length) {
            const mixer = new THREE.AnimationMixer(model)
            mixer.clipAction(gltf.animations[0]).play()
            stateRef.current.mixer = mixer
          }
        }, undefined, (err) => console.warn('Model load error:', err))
      }

      // Animation loop
      const clock = new THREE.Clock()
      function animate() {
        if (!alive) return
        requestAnimationFrame(animate)
        stateRef.current.mixer?.update(clock.getDelta())
        controls?.update()
        renderer.render(scene, camera)
      }
      animate()

      // Resize
      const ro = new ResizeObserver(() => {
        if (!el) return
        const nw = el.clientWidth, nh = el.clientHeight
        renderer.setSize(nw, nh)
        camera.aspect = nw / nh
        camera.updateProjectionMatrix()
      })
      ro.observe(el)

      stateRef.current = { ...stateRef.current, renderer, controls, ro }
    }

    init()

    return () => {
      alive = false
      const { renderer, controls, ro } = stateRef.current
      controls?.dispose()
      ro?.disconnect()
      renderer?.dispose()
      if (mountRef.current && renderer) {
        try { mountRef.current.removeChild(renderer.domElement) } catch {}
      }
    }
  }, [modelUrl])

  if (!modelUrl) {
    return (
      <div style={{
        aspectRatio: '16/9', background: 'var(--bg3)',
        borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 12,
      }}>
        <span style={{ fontSize: '2.5rem', opacity: .25 }}>𓄿</span>
        <p style={{ fontSize: 13, color: 'var(--text-dim)' }}>3D model processing…</p>
      </div>
    )
  }

  return (
    <div style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      <div
        ref={mountRef}
        style={{ width: '100%', aspectRatio: '16/9', background: 'var(--bg3)' }}
      />
      <p style={{
        position: 'absolute', bottom: 12, left: 14,
        fontSize: 11, color: 'var(--text-muted)',
        pointerEvents: 'none',
      }}>
        Drag to rotate · Scroll to zoom
      </p>
    </div>
  )
}
