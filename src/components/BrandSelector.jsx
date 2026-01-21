import React from 'react';

const BrandSelector = ({ onSelectBrand }) => {
    const brands = [
        {
            name: 'CYZONE',
            image: '/portadas/CYZONE PORTADA.jpg',
            slogan: 'Contigo donde sea',
            color: 'var(--brand-cyzone)'
        },
        {
            name: 'ESIKA',
            image: '/portadas/ESIKA PORTADA.jpg',
            slogan: 'Tú y tu belleza lo pueden todo',
            color: 'var(--brand-esika)'
        },
        {
            name: 'LBEL',
            image: '/portadas/LBEL PORTADA.jpg',
            slogan: 'Belleza de verdad',
            color: 'var(--brand-lbel)'
        },
    ];

    return (
        <div className="brand-hero-container">
            <div className="brand-header">
                <h2 className="brand-hero-title">Nuestras Marcas</h2>
                <p className="brand-hero-subtitle">Descubre la colección exclusiva de Belcorp</p>
            </div>

            <div className="brand-hero-grid">
                {brands.map((brand) => (
                    <div
                        key={brand.name}
                        className="brand-hero-card"
                        onClick={() => onSelectBrand(brand.name)}
                        style={{ '--card-accent': brand.color }}
                    >
                        <div className="img-wrapper">
                            <img src={brand.image} alt={brand.name} className="brand-hero-image" />
                        </div>
                        <div className="brand-hero-content">
                            <span className="brand-hero-slogan" style={{ color: brand.color }}>{brand.slogan}</span>
                            <h3 className="brand-hero-name">{brand.name}</h3>
                            <button className="brand-cta" style={{ color: brand.color }}>
                                Explorar
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <style>{`
                .brand-hero-container {
                    padding: 4rem 2rem;
                    max-width: 1400px;
                    margin: 0 auto;
                }
                .brand-header {
                    text-align: center;
                    margin-bottom: 3rem;
                }
                .brand-hero-title {
                    font-size: 3rem;
                    font-weight: 900;
                    letter-spacing: -1px;
                    margin-bottom: 0.5rem;
                    color: var(--text-primary);
                    text-transform: uppercase;
                }
                .brand-hero-subtitle {
                    color: var(--text-secondary);
                    font-size: 1.1rem;
                    letter-spacing: 1px;
                    text-transform: uppercase;
                }

                .brand-hero-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
                    gap: 2rem;
                }

                .brand-hero-card {
                    position: relative;
                    height: 500px;
                    border-radius: 20px;
                    overflow: hidden;
                    cursor: pointer;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                    background: var(--card-accent); /* Brand color background */
                }
                
                .brand-hero-card:hover {
                    box-shadow: 0 20px 40px rgba(0,0,0,0.25);
                    transform: translateY(-5px);
                }
                
                /* Border/Glow effect on hover using brand color */
                .brand-hero-card:hover::after {
                    content: '';
                    position: absolute;
                    inset: 0;
                    border: 4px solid rgba(255,255,255,0.2);
                    border-radius: 20px;
                    pointer-events: none;
                }

                .img-wrapper {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                }

                .brand-hero-image {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    transition: transform 0.8s ease, opacity 0.4s ease;
                    opacity: 0.9;
                }

                .brand-hero-card:hover .brand-hero-image {
                    transform: scale(1.1);
                    opacity: 0.3; /* Fade image to reveal brand color */
                    mix-blend-mode: multiply; /* Optional: adds rich tint effect */
                }

                .brand-hero-content {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    width: 100%;
                    padding: 3rem 2rem;
                    /* Gradient from Brand Color to Transparent */
                    background: linear-gradient(to top, var(--card-accent) 10%, transparent 100%);
                    color: white;
                    display: flex;
                    flex-direction: column;
                    align-items: flex-start;
                    transform: translateY(20px);
                    transition: transform 0.4s ease;
                }

                .brand-hero-card:hover .brand-hero-content {
                    transform: translateY(0);
                }

                .brand-hero-slogan {
                    font-size: 0.8rem;
                    font-weight: 700;
                    letter-spacing: 2px;
                    text-transform: uppercase;
                    margin-bottom: 0.5rem;
                    text-shadow: 0 2px 4px rgba(0,0,0,0.5);
                }

                .brand-hero-name {
                    font-size: 3.5rem; /* Massive brand name */
                    font-weight: 900;
                    margin: 0 0 1rem 0;
                    line-height: 0.9;
                    letter-spacing: -2px;
                    color: white;
                }

                .brand-cta {
                    background: white;
                    border: none;
                    padding: 0.8rem 1.5rem;
                    border-radius: 30px;
                    font-size: 0.9rem;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    opacity: 0;
                    transform: translateY(10px);
                    transition: all 0.4s 0.1s;
                }
                
                .brand-hero-card:hover .brand-cta {
                    opacity: 1;
                    transform: translateY(0);
                }

                @media (max-width: 768px) {
                    .brand-hero-card {
                        height: 400px;
                    }
                    .brand-hero-name {
                         font-size: 2.5rem;
                    }
                }
            `}</style>
        </div>
    );
};

export default BrandSelector;
