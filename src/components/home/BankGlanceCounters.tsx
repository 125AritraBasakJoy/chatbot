import { useEffect, useRef, useState } from 'react'
import { bankStats } from '../../data/trustBankData'
import './BankGlanceCounters.scss'

const useCountUp = (target: number, duration = 2000) => {
  const [value, setValue] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true
          const start = performance.now()

          const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1)
            const eased = 1 - Math.pow(1 - progress, 3)
            setValue(Math.floor(eased * target))
            if (progress < 1) {
              requestAnimationFrame(tick)
            }
          }
          requestAnimationFrame(tick)
        }
      },
      { threshold: 0.3 }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [target, duration])

  return { ref, value }
}

const StatCounter = ({ value, label }: { value: number; label: string }) => {
  const { ref, value: count } = useCountUp(value)

  return (
    <div className="glance-stats__item" ref={ref}>
      <div className="glance-stats__value">{count.toLocaleString()}</div>
      <div className="glance-stats__label">{label}</div>
    </div>
  )
}

const BankGlanceCounters = () => {
  return (
    <div className="glance-stats">
      <div className="container">
        <h2 className="glance-stats__title">OUR BANK AT A GLANCE</h2>
        <div className="glance-stats__grid">
          {bankStats.map((stat, i) => (
            <StatCounter key={i} value={stat.value} label={stat.label} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default BankGlanceCounters