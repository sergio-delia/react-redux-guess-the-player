import { useEffect, useRef } from 'react'

const COLORS = ['#7dd3fc', '#c4b5fd', '#fcd34d', '#5eead4', '#fb7185']

function createConfetti(width, height) {
  return Array.from({ length: 90 }, () => ({
    x: width / 2 + (Math.random() - 0.5) * width * 0.6,
    y: height * 0.35 + (Math.random() - 0.5) * 40,
    vx: (Math.random() - 0.5) * 260,
    vy: -260 - Math.random() * 220,
    size: 4 + Math.random() * 5,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    rotation: Math.random() * Math.PI,
    rotSpeed: (Math.random() - 0.5) * 10,
    life: 0,
  }))
}

export default function ConfettiBurst() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    if (reduceMotion) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const particles = createConfetti(width, height)
    const gravity = 480
    const duration = 2.2
    let last = performance.now()
    let elapsed = 0
    let raf = null

    function tick(now) {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      elapsed += dt
      ctx.clearRect(0, 0, width, height)

      for (const p of particles) {
        p.vy += gravity * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.rotation += p.rotSpeed * dt
        p.life += dt

        const fade = Math.max(0, 1 - elapsed / duration)
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rotation)
        ctx.globalAlpha = fade
        ctx.fillStyle = p.color
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6)
        ctx.restore()
      }

      if (elapsed < duration) {
        raf = requestAnimationFrame(tick)
      } else {
        ctx.clearRect(0, 0, width, height)
      }
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />
}
