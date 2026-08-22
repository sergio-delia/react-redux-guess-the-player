import { useEffect, useRef } from 'react'

const COLORS = ['#7dd3fc', '#c4b5fd', '#fcd34d', '#5eead4']
const PARTICLE_COUNT_DESKTOP = 42
const PARTICLE_COUNT_MOBILE = 20

function createParticles(width, height, count) {
  return Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 1 + Math.random() * 2.4,
    speed: 6 + Math.random() * 14, // px per second, upward drift
    drift: (Math.random() - 0.5) * 8, // slow horizontal sway
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 0.3 + Math.random() * 0.4,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    alpha: 0.25 + Math.random() * 0.45,
  }))
}

export default function ParticleBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    let width = 0
    let height = 0
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    function resize() {
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const isMobile = width < 640
    let particles = createParticles(
      width,
      height,
      isMobile ? PARTICLE_COUNT_MOBILE : PARTICLE_COUNT_DESKTOP
    )

    if (reduceMotion) {
      // Frame statica: nessun loop di animazione, solo un cielo di puntini fermi
      ctx.clearRect(0, 0, width, height)
      for (const p of particles) {
        ctx.beginPath()
        ctx.fillStyle = p.color
        ctx.globalAlpha = p.alpha * 0.6
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      const onResize = () => resize()
      window.addEventListener('resize', onResize)
      return () => window.removeEventListener('resize', onResize)
    }

    let raf = null
    let last = performance.now()

    function tick(now) {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'

      for (const p of particles) {
        p.y -= p.speed * dt
        p.swayPhase += p.swaySpeed * dt
        p.x += Math.sin(p.swayPhase) * p.drift * dt

        if (p.y < -10) {
          p.y = height + 10
          p.x = Math.random() * width
        }
        if (p.x < -10) p.x = width + 10
        if (p.x > width + 10) p.x = -10

        const gradient = ctx.createRadialGradient(
          p.x,
          p.y,
          0,
          p.x,
          p.y,
          p.r * 4
        )
        gradient.addColorStop(0, p.color)
        gradient.addColorStop(1, 'transparent')

        ctx.beginPath()
        ctx.fillStyle = gradient
        ctx.globalAlpha = p.alpha
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2)
        ctx.fill()
      }

      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)

    function onResize() {
      resize()
      particles = createParticles(
        width,
        height,
        width < 640 ? PARTICLE_COUNT_MOBILE : PARTICLE_COUNT_DESKTOP
      )
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return <canvas ref={canvasRef} className="particle-canvas" aria-hidden="true" />
}
