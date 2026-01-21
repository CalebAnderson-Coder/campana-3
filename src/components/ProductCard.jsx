import { useState } from 'react';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product, hideStockBadges = false, onSelect }) => {
    const { addToCart } = useCart();
    const [copied, setCopied] = useState(false);

    const imageSrc = product.image && product.image.startsWith('http')
        ? product.image
        : `https://placehold.co/400x400/222/fbbf24?text=${encodeURIComponent(product.category || 'Product')}`;

    const formatPrice = (price) => {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(price);
    };

    const handleCardClick = (e) => {
        if (e.target.closest('.btn-add')) return;
        if (onSelect) onSelect(product);
    };

    const handleAddToCart = (e) => {
        e.stopPropagation(); // Prevent opening modal
        if (hideStockBadges || product.stock > 0) {
            addToCart(product);
        }
    };

    const handleCopy = (e) => {
        e.stopPropagation();
        navigator.clipboard.writeText(product.id).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <div className="product-card-minimal" onClick={handleCardClick}>
            <div className="card-image-wrapper">
                <img
                    src={imageSrc}
                    alt={product.name}
                    className="card-image"
                    loading="lazy"
                    onError={(e) => { e.target.onerror = null; e.target.src = `https://placehold.co/400x400/222/fbbf24?text=${encodeURIComponent(product.name)}`; }}
                />

                {/* Stock Badges - Only show if stock is managed */}
                {!hideStockBadges && product.stock === 0 && (
                    <div className="badge badge-out">Agotado</div>
                )}
                {!hideStockBadges && product.stock > 0 && product.stock < 10 && (
                    <div className="badge badge-low">Últimas {product.stock}</div>
                )}
            </div>

            <div className="card-info">
                <div className="card-meta">
                    <span className="card-category">{product.category}</span>
                    {product.id && !product.id.startsWith('row-') && (
                        <span
                            className={`card-sku ${copied ? 'copied' : ''}`}
                            onClick={handleCopy}
                            title="Click para copiar código"
                        >
                            {copied ? '¡Copiado!' : `COD: ${product.id}`}
                        </span>
                    )}
                </div>
                <h3 className="card-title" title={product.name}>{product.name}</h3>

                <div className="card-footer">
                    <span className="card-price">{formatPrice(product.price)}</span>
                    <button
                        className={`btn-add ${!hideStockBadges && product.stock === 0 ? 'disabled' : ''}`}
                        onClick={handleAddToCart}
                        disabled={!hideStockBadges && product.stock === 0}
                        title="Agregar al carrito"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                    </button>
                </div>
            </div>

            <style>{`
                .product-card-minimal {
                    background: white;
                    border-radius: 12px;
                    overflow: hidden;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    cursor: pointer;
                    position: relative;
                    border: 1px solid #f1f5f9;
                }

                .product-card-minimal:hover {
                    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
                    transform: translateY(-4px);
                    border-color: #e2e8f0;
                }

                .card-image-wrapper {
                    position: relative;
                    width: 100%;
                    padding-top: 100%; /* Square Aspect Ratio */
                    background: #f8fafc;
                    overflow: hidden;
                }

                .card-image {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    object-fit: contain;
                    padding: 1.5rem;
                    transition: transform 0.5s ease;
                    mix-blend-mode: multiply;
                }

                .product-card-minimal:hover .card-image {
                    transform: scale(1.05);
                }

                .badge {
                    position: absolute;
                    top: 12px;
                    left: 12px;
                    padding: 6px 12px;
                    border-radius: 6px;
                    font-size: 0.75rem;
                    font-weight: 800;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    box-shadow: 0 4px 10px rgba(0,0,0,0.2);
                    z-index: 10;
                }
                .badge-out { 
                    background: linear-gradient(135deg, #ef4444, #dc2626);
                    color: white; 
                    border: 1px solid rgba(255,255,255,0.2);
                }
                .badge-low { 
                    background: linear-gradient(135deg, #fbbf24, #d97706);
                    color: white;
                    text-shadow: 0 1px 2px rgba(0,0,0,0.1); 
                }

                .card-info {
                    padding: 1.25rem;
                }

                .card-meta {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 0.5rem;
                }

                .card-category {
                    font-size: 0.7rem;
                    color: #94a3b8;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                }

                .card-sku {
                    font-size: 0.75rem;
                    font-weight: 700;
                    color: #475569;
                    background: #f1f5f9;
                    padding: 2px 8px;
                    border-radius: 4px;
                    font-family: monospace;
                    cursor: pointer;
                    transition: all 0.2s;
                    border: 1px solid transparent;
                }

                .card-sku:hover {
                    background: #e2e8f0;
                    border-color: #cbd5e1;
                    transform: scale(1.05);
                }

                .card-sku.copied {
                    background: #dcfce7;
                    color: #166534;
                    border-color: #bbf7d0;
                }

                .card-title {
                    font-size: 0.95rem;
                    color: #1e293b; /* Slate-800 */
                    font-weight: 600;
                    margin: 0 0 1rem 0;
                    line-height: 1.4;
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                    height: 2.8em; /* Ensure consistent height for 2 lines */
                }

                .card-footer {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-top: auto;
                }

                .card-price {
                    font-size: 1.25rem;
                    font-weight: 800;
                    color: #db2777; /* Pink-600 */
                }

                .btn-add {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    border: 1px solid #e2e8f0;
                    background: white;
                    color: #64748b;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.2s;
                }

                .btn-add:hover:not(.disabled) {
                    background: #1e293b;
                    border-color: #1e293b;
                    color: white;
                    transform: scale(1.1);
                }

                .btn-add.disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                    background: #f1f5f9;
                }

                @media (max-width: 640px) {
                   .card-info { padding: 1rem; }
                   .card-price { font-size: 1.1rem; }
                   .btn-add { width: 32px; height: 32px; }
                }
            `}</style>
        </div>
    );
};

export default ProductCard;
