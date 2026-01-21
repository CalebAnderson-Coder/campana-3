
import { useState } from 'react';
import ProductCard from './ProductCard';
import ProductModal from './ProductModal';

const ProductGrid = ({ products, filters, hideStockBadges }) => {
    const [selectedProduct, setSelectedProduct] = useState(null);

    if (!products || products.length === 0) {
        return (
            <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                <p>No se encontraron productos.</p>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="grid-products">
                {products.map(product => (
                    <ProductCard
                        key={product.id}
                        product={product}
                        hideStockBadges={hideStockBadges}
                        onSelect={setSelectedProduct}
                    />
                ))}
            </div>

            {selectedProduct && (
                <ProductModal
                    product={selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                    hideStockBadges={hideStockBadges}
                />
            )}
        </div>
    );
};

export default ProductGrid;
