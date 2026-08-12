import { useRef } from 'react'
import { products } from '../../data/trustBankData'
import './ProductsCarousel.scss'

const ProductsCarousel = () => {
  const scrollRef = useRef<HTMLDivElement>(null)

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const amount = 300
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -amount : amount,
        behavior: 'smooth',
      })
    }
  }

  return (
    <div className="products-carousel">
      <div className="container-fluid">
        <h2 className="products-carousel__main-title">TBL Products</h2>
        <h3 className="products-carousel__header">A Perfect Complement to Our Services.</h3>

        <div className="products-carousel__nav">
          <button className="products-carousel__arrow" onClick={() => scroll('left')} aria-label="Previous">
            <i className="pi pi-chevron-left"></i>
          </button>
          <button className="products-carousel__arrow" onClick={() => scroll('right')} aria-label="Next">
            <i className="pi pi-chevron-right"></i>
          </button>
        </div>

        <div className="products-carousel__track" ref={scrollRef}>
          {products.map((product, i) => (
            <div key={i} className="products-carousel__item">
              <a href={product.url} className="products-carousel__card">
                <div className="products-carousel__image">
                  <img src={product.image} alt={product.title} />
                  <div className="products-carousel__overlay">
                    <span className="products-carousel__explore">Explore</span>
                  </div>
                </div>
                <h4 className="products-carousel__title">{product.title}</h4>
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ProductsCarousel