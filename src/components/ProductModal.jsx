import { useCart } from '../context/CartContext';

const ProductModal = ({ product, onClose, hideStockBadges = false }) => {
    const { addToCart } = useCart();

    if (!product) return null;

    const imageSrc = product.image && product.image.startsWith('http')
        ? product.image
        : `https://placehold.co/600x600/222/fbbf24?text=${encodeURIComponent(product.category || 'Product')}`;

    const formatPrice = (price) => {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(price);
    };

    const handleAddToCart = () => {
        if (hideStockBadges || product.stock > 0) {
            addToCart(product);
            onClose();
        }
    };

    // Helper to check if description differs significantly from name
    const showDescription = product.description &&
        product.description.trim() !== '' &&
        product.description.trim().toLowerCase() !== product.name.trim().toLowerCase();

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>×</button>

                <div className="modal-body">
                    <div className="modal-image-container">
                        <img
                            src={imageSrc}
                            alt={product.name}
                            className="modal-image"
                            onError={(e) => { e.target.onerror = null; e.target.src = `https://placehold.co/600x600/222/fbbf24?text=${encodeURIComponent(product.name)}`; }}
                        />
                        {(product.stock === 0 && !hideStockBadges) && (
                            <div className="modal-badge out-of-stock">Agotado</div>
                        )}
                        {(product.stock > 0 && product.stock < 10 && !hideStockBadges) && (
                            <div className="modal-badge low-stock">¡Últimas {product.stock} unidades!</div>
                        )}
                    </div>

                    <div className="modal-details">
                        <span className="modal-category">{product.category}</span>
                        <h2 className="modal-title">{product.name}</h2>

                        {showDescription && (
                            <p className="modal-description">{product.description}</p>
                        )}

                        <div className="modal-price-section">
                            <span className="modal-price">{formatPrice(product.price)}</span>
                            {!hideStockBadges && product.stock > 0 && (
                                <span className="modal-stock">{product.stock} en stock</span>
                            )}
                        </div>

                        <button
                            className={`modal-add-btn ${product.stock === 0 && !hideStockBadges ? 'disabled' : ''}`}
                            onClick={handleAddToCart}
                            disabled={product.stock === 0 && !hideStockBadges}
                        >
                            {product.stock === 0 && !hideStockBadges ? 'Agotado' : '🛒 Agregar al Carrito'}
                        </button>
                    </div>
                </div>
            </div>

            <style>{`
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.75);
                    backdrop-filter: blur(5px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                    padding: 1rem;
                    animation: fadeIn 0.2s ease;
                }
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .modal-content {
                    background: white;
                    border-radius: 12px;
                    max-width: 900px;
                    width: 100%;
                    max-height: 90vh;
                    overflow-y: auto;
                    position: relative;
                    animation: slideUp 0.3s ease;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
                }
                @keyframes slideUp {
                    from { transform: translateY(20px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
                .modal-close {
                    position: absolute;
                    top: 15px;
                    right: 15px;
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    background: #f1f5f9;
                    border: none;
                    font-size: 20px;
                    color: #475569;
                    cursor: pointer;
                    z-index: 10;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.2s;
                }
                .modal-close:hover {
                    background: #e2e8f0;
                    color: #0f172a;
                }
                .modal-body {
                    display: grid;
                    grid-template-columns: 1.1fr 0.9fr;
                    gap: 0;
                }
                @media (max-width: 768px) {
                    .modal-body {
                        grid-template-columns: 1fr;
                    }
                    .modal-image-container {
                        min-height: 250px;
                        padding: 1rem;
                    }
                }
                .modal-image-container {
                    position: relative;
                    background: #f8fafc;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 2rem;
                    min-height: 400px;
                }
                .modal-image {
                    width: 100%;
                    height: 100%;
                    object-fit: contain;
                    max-height: 500px;
                    mix-blend-mode: multiply;
                }
                .modal-badge {
                    position: absolute;
                    top: 20px;
                    left: 20px;
                    padding: 6px 12px;
                    border-radius: 6px;
                    font-size: 0.75rem;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }
                .modal-badge.out-of-stock { background: #ef4444; color: white; }
                .modal-badge.low-stock { background: #f59e0b; color: black; }
                
                .modal-details {
                    padding: 2.5rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }
                .modal-category {
                    font-size: 0.75rem;
                    color: #94a3b8;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 1.5px;
                }
                .modal-title {
                    font-size: 1.25rem;
                    font-weight: 700;
                    margin: 0;
                    color: #1e293b;
                    line-height: 1.5;
                }
                .modal-description {
                    font-size: 0.95rem;
                    color: #64748b;
                    line-height: 1.7;
                    margin: 0;
                    white-space: pre-wrap;
                }
                .modal-price-section {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-top: auto;
                    padding-top: 1.5rem;
                    border-top: 1px solid #f1f5f9;
                }
                .modal-price {
                    font-size: 2rem;
                    font-weight: 800;
                    color: #db2777;
                    letter-spacing: -1px;
                }
                .modal-stock {
                    font-size: 0.85rem;
                    color: #166534;
                    background: #dcfce7;
                    padding: 4px 12px;
                    border-radius: 20px;
                    font-weight: 600;
                }
                .modal-add-btn {
                    width: 100%;
                    padding: 16px;
                    font-size: 1rem;
                    font-weight: 600;
                    border-radius: 8px;
                    background: #1e293b;
                    color: white;
                    border: none;
                    cursor: pointer;
                    transition: all 0.2s;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }
                .modal-add-btn:hover:not(.disabled) {
                    background: #0f172a;
                    transform: translateY(-1px);
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                }
                .modal-add-btn.disabled {
                    background: #e2e8f0;
                    color: #94a3b8;
                    cursor: not-allowed;
                }
            `}</style>
        </div>
    );
};

export default ProductModal;
