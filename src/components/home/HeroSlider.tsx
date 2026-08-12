import { useEffect, useState } from 'react'
import { heroSlides } from '../../data/trustBankData'
import './HeroSlider.scss'

const HeroSlider = () => {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % heroSlides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const goToSlide = (index: number) => {
    setCurrent(index)
  }

  return (
    <div className="hero-slider">
      {heroSlides.map((slide, i) => (
        <div
          key={i}
          className={`hero-slider__slide ${i === current ? 'is-active' : ''}`}
          style={{ backgroundImage: `url(${slide.image})` }}
        >
          <div className="hero-slider__overlay"></div>
          <div className="hero-slider__content">
            <h2 className="hero-slider__title">{slide.title}</h2>
            {slide.text && <p className="hero-slider__text">{slide.text}</p>}
            {slide.url && (
              <a href={slide.url} className="button hero-slider__button">
                Explore More
              </a>
            )}
          </div>
        </div>
      ))}

      <div className="hero-slider__bullets">
        {heroSlides.map((_, i) => (
          <button
            key={i}
            className={`hero-slider__bullet ${i === current ? 'is-active' : ''}`}
            onClick={() => goToSlide(i)}
            aria-label={`Go to slide ${i + 1}`}
          ></button>
        ))}
      </div>
    </div>
  )
}

export default HeroSlider