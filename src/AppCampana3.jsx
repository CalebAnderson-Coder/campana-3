import { useEffect, useState } from 'react';
import { CartProvider, useCart } from './context/CartContext';
import { fetchCampana3Products } from './services/api';
import ProductGrid from './components/ProductGrid';
import CartDrawer from './components/CartDrawer';
import VendorDashboard from './components/VendorDashboard';
import './index.css';

// Brand covers for Campaign 3
const CAMPAIGN_BRANDS = [
  { name: 'Esika', key: 'esika', image: '/portadas/ESIKA CAMPAÑA 3.jpeg' },
  { name: "L'Bel", key: 'lbel', image: '/portadas/LBEL CAMPAÑA 3.jpeg' },
  { name: 'Cyzone', key: 'cyzone', image: '/portadas/CYZONE CAMPAÑA 3.jpeg' },
];

// Campaign Header with promo banner and Vendor Switch
const CampaignHeader = ({ onLogoClick, currentView, onViewChange }) => {
  const { setIsDrawerOpen, totalItems } = useCart();

  return (
    <header className="campaign-header">
      <div className="promo-banner">
        🔥 ¡OFERTA ESPECIAL! Válida por tiempo limitado 🔥
      </div>
      <div className="container header-container">
        <div className="logo" onClick={onLogoClick} style={{ cursor: 'pointer' }}>
          Inova<span className="text-accent">Shop</span>
          <span className="campaign-badge">Campaña 3</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button
            onClick={() => onViewChange(currentView === 'vendor' ? 'catalog' : 'vendor')}
            style={{
              background: currentView === 'vendor' ? '#db2777' : 'transparent',
              color: currentView === 'vendor' ? 'white' : '#111',
              border: '1px solid #db2777',
              padding: '6px 12px',
              borderRadius: '20px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap'
            }}
          >
            {currentView === 'vendor' ? 'Ver Catálogo' : 'Soy Vendedora'}
          </button>

          <button className="cart-trigger" onClick={() => setIsDrawerOpen(true)}>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
            {totalItems > 0 && <span className="header-badge">{totalItems}</span>}
          </button>
        </div>
      </div>
      <style>{`
        .campaign-header {
          position: sticky;
          top: 0;
          z-index: 100;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(0,0,0,0.05);
        }
        .promo-banner {
          background: linear-gradient(90deg, #db2777, #9333ea, #db2777);
          background-size: 200% 100%;
          animation: shimmer 3s ease-in-out infinite;
          color: white;
          text-align: center;
          padding: 10px;
          font-weight: 700;
          font-size: 0.9rem;
          letter-spacing: 0.5px;
        }
        @keyframes shimmer {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .header-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          max-width: 1400px;
          padding: 1rem;
        }
        .logo {
          font-family: 'Outfit', sans-serif;
          font-size: 1.5rem;
          font-weight: 800;
          letter-spacing: -1px;
          color: #111;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .text-accent { color: #db2777; }
        .campaign-badge {
          background: linear-gradient(135deg, #db2777, #9333ea);
          color: white;
          font-size: 0.65rem;
          padding: 4px 8px;
          border-radius: 20px;
          font-weight: 600;
          text-transform: uppercase;
        }
        .cart-trigger {
          background: transparent;
          border: none;
          color: #111;
          padding: 8px;
          position: relative;
          cursor: pointer;
          transition: transform 0.2s;
        }
        .cart-trigger:hover { transform: scale(1.1); }
        .header-badge {
          position: absolute;
          top: 0; right: 0;
          background: #db2777; color: white;
          font-size: 0.7rem; font-weight: 700;
          width: 18px; height: 18px;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
        }
      `}</style>
    </header>
  );
};

// Brand Selector Component for Campaign 3
const BrandSelectorC3 = ({ onSelectBrand }) => {
  return (
    <div className="brand-selector-c3">
      {/* Hero Branding - InovaShop Grande */}
      <div className="hero-branding">
        <div className="brand-logo-large">
          Inova<span className="accent">Shop</span>
        </div>
        <p className="brand-tagline">Tu tienda de belleza favorita</p>
        <div className="brand-divider"></div>
      </div>

      {/* Campaign Section */}
      <div className="hero-campaign">
        <span className="campaign-label">🎉 Campaña Especial 3</span>
        <h2 className="campaign-title">¡Selecciona tu catálogo!</h2>
      </div>

      <div className="brands-grid">
        {CAMPAIGN_BRANDS.map(brand => (
          <div
            key={brand.key}
            className="brand-card"
            onClick={() => onSelectBrand(brand.key)}
          >
            <img src={brand.image} alt={`Catálogo ${brand.name}`} />
            <div className="brand-overlay">
              <span className="brand-name">{brand.name}</span>
              <span className="brand-cta">Ver productos →</span>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .brand-selector-c3 {
          animation: fadeIn 0.4s ease;
        }
        
        /* Hero Branding - InovaShop Grande */
        .hero-branding {
          text-align: center;
          padding: 3rem 2rem 2rem;
          background: linear-gradient(180deg, rgba(219, 39, 119, 0.08) 0%, rgba(147, 51, 234, 0.05) 50%, transparent 100%);
          margin: -2rem -1rem 0;
          margin-bottom: 1.5rem;
        }
        .brand-logo-large {
          font-family: 'Outfit', 'Montserrat', sans-serif;
          font-size: 4rem;
          font-weight: 900;
          letter-spacing: -3px;
          color: #111;
          line-height: 1;
          margin-bottom: 0.5rem;
        }
        .brand-logo-large .accent {
          background: linear-gradient(135deg, #db2777, #9333ea);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .brand-tagline {
          font-size: 1.1rem;
          color: #666;
          font-weight: 500;
          margin: 0;
        }
        .brand-divider {
          width: 80px;
          height: 4px;
          background: linear-gradient(90deg, #db2777, #9333ea);
          border-radius: 2px;
          margin: 1.5rem auto 0;
        }
        
        /* Campaign Section */
        .hero-campaign {
          text-align: center;
          margin-bottom: 2rem;
          padding: 1.5rem 2rem;
          background: linear-gradient(135deg, rgba(219, 39, 119, 0.12), rgba(147, 51, 234, 0.12));
          border-radius: 20px;
          border: 1px solid rgba(219, 39, 119, 0.2);
        }
        .campaign-label {
          display: inline-block;
          background: linear-gradient(135deg, #db2777, #9333ea);
          color: white;
          padding: 6px 16px;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 700;
          margin-bottom: 0.75rem;
        }
        .campaign-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #333;
          margin: 0;
        }
        
        .brands-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
          max-width: 1000px;
          margin: 0 auto;
        }
        .brand-card {
          position: relative;
          border-radius: 16px;
          overflow: hidden;
          cursor: pointer;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
          transition: all 0.3s ease;
          aspect-ratio: 3/4;
        }
        .brand-card:hover {
          transform: translateY(-8px) scale(1.02);
          box-shadow: 0 12px 40px rgba(219, 39, 119, 0.25);
        }
        .brand-card img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .brand-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
          padding: 2rem 1.5rem 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        .brand-name {
          color: white;
          font-size: 1.5rem;
          font-weight: 700;
        }
        .brand-cta {
          color: rgba(255,255,255,0.8);
          font-size: 0.9rem;
        }
        
        @media (max-width: 600px) {
          .brand-logo-large {
            font-size: 2.8rem;
            letter-spacing: -2px;
          }
          .brand-tagline {
            font-size: 0.95rem;
          }
          .hero-branding {
            padding: 2rem 1rem 1.5rem;
          }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

const AppContent = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [viewMode, setViewMode] = useState('catalog'); // 'catalog' or 'vendor'

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await fetchCampana3Products();
      setProducts(data);
      setLoading(false);
    };

    load();
  }, []);

  const handleBrandSelect = (brandKey) => {
    setSelectedBrand(brandKey);
    setSelectedCategory('Todos');
    setSearchQuery('');
  };

  const handleBackToBrands = () => {
    setSelectedBrand(null);
    setSelectedCategory('Todos');
    setSearchQuery('');
    setViewMode('catalog'); // Reset to catalog view if going back to brands
  };

  // Filter products by brand (checking category or brand field)
  const brandProducts = selectedBrand
    ? products.filter(p => {
      const normalize = (str) => str?.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || '';
      const brandField = normalize(p.brand || p.category || '');

      const brandMap = {
        esika: ['esika', 'ésika'],
        lbel: ['lbel', 'l\'bel', 'lbel'],
        cyzone: ['cyzone', 'saison', 'cy zone']
      };

      return brandMap[selectedBrand]?.some(term => brandField.includes(normalize(term)));
    })
    : [];

  const categories = selectedBrand
    ? ['Todos', ...new Set(brandProducts.map(p => p.category).filter(Boolean))]
    : [];

  const filteredProducts = brandProducts.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.category && p.category.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'Todos' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const currentBrandName = CAMPAIGN_BRANDS.find(b => b.key === selectedBrand)?.name || '';

  return (
    <div className="app">
      <CampaignHeader
        onLogoClick={handleBackToBrands}
        currentView={viewMode}
        onViewChange={setViewMode}
      />
      <main className="main-content">
        <div className="container" style={{ padding: '2rem 1rem', maxWidth: '1400px' }}>

          {loading ? (
            <div className="loading-spinner"></div>
          ) : viewMode === 'vendor' ? (
            <div className="fade-in">
              <VendorDashboard products={products} />
            </div>
          ) : !selectedBrand ? (
            // Show brand selector
            <BrandSelectorC3 onSelectBrand={handleBrandSelect} />
          ) : (
            // Show products for selected brand
            <div className="fade-in product-view-container">
              <div className="brand-header">
                <button onClick={handleBackToBrands} className="back-link">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                  Volver
                </button>
                <h2 className="brand-title">{currentBrandName}</h2>
                <div className="countdown-hint">⏰ Oferta limitada</div>
              </div>

              <div className="filters-container">
                <div className="search-bar">
                  <input
                    type="text"
                    placeholder={`Buscar en ${currentBrandName}...`}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="search-icon"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                </div>

                {categories.length > 1 && (
                  <div className="category-tabs">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        className={`cat-btn ${selectedCategory === cat ? 'active' : ''}`}
                        onClick={() => setSelectedCategory(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <p className="product-count">{filteredProducts.length} productos encontrados</p>

              <ProductGrid products={filteredProducts} />
            </div>
          )}

        </div>
      </main>
      <CartDrawer />

      <style>{`
        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #f3f3f3;
          border-top: 3px solid #db2777;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 4rem auto;
        }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        
        .brand-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          margin-bottom: 2rem;
          padding: 2rem;
          background: linear-gradient(135deg, rgba(219, 39, 119, 0.1), rgba(147, 51, 234, 0.1));
          border-radius: 20px;
        }
        .back-link {
          align-self: flex-start;
          background: none;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #666;
          font-weight: 500;
          transition: color 0.2s;
        }
        .back-link:hover { color: #db2777; }
        .brand-title {
          font-size: 2.5rem;
          font-weight: 800;
          letter-spacing: -1px;
          margin: 0;
          background: linear-gradient(135deg, #db2777, #9333ea);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .countdown-hint {
          display: inline-block;
          background: #000;
          color: white;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 600;
        }
        .product-count {
          text-align: center;
          color: #888;
          font-size: 0.9rem;
          margin-bottom: 1.5rem;
        }
        
        .filters-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          margin-bottom: 2rem;
        }
        .search-bar { position: relative; width: 100%; max-width: 400px; }
        .search-bar input {
          width: 100%;
          padding: 10px 15px 10px 40px;
          border-radius: 8px;
          border: 1px solid #e0e0e0;
          background: #f9f9f9;
          font-family: inherit;
        }
        .search-bar input:focus {
          background: white;
          border-color: #db2777;
          outline: none;
        }
        .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #999; }
        .category-tabs {
          display: flex;
          gap: 0.5rem;
          overflow-x: auto;
          max-width: 100%;
          padding: 5px;
          flex-wrap: wrap;
          justify-content: center;
        }
        .cat-btn {
          background: white;
          border: 1px solid #eee;
          padding: 6px 16px;
          border-radius: 20px;
          font-size: 0.85rem;
          color: #555;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .cat-btn.active {
          background: linear-gradient(135deg, #db2777, #9333ea);
          color: white;
          border-color: transparent;
        }
        .fade-in {
          animation: fadeIn 0.3s ease;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* --- MOBILE OPTIMIZATION --- */
        @media (max-width: 600px) {
          .header-container {
            padding: 0.75rem 0.5rem;
            gap: 10px;
          }
          .logo {
            font-size: 1.1rem;
            gap: 5px;
          }
          .campaign-badge {
            font-size: 0.5rem;
            padding: 2px 6px;
          }
           /* Force 2 columns on mobile for products */
          .grid-products {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 0.75rem !important;
          }
          /* Adjust vendor button on mobile */
          .campaign-header button {
            padding: 4px 10px !important;
            font-size: 0.75rem !important;
          }
          /* Adjust brand header */
          .brand-header {
            padding: 1.5rem 1rem;
            border-radius: 0 0 16px 16px;
            margin-top: -1rem; /* Merge with top */
          }
          .brand-title {
            font-size: 1.8rem;
          }
          .filters-container {
            gap: 1rem;
            padding: 0 0.5rem;
          }
        }
      `}</style>
    </div>
  );
};

function AppCampana3() {
  return (
    <CartProvider>
      <AppContent />
      <div style={{ textAlign: 'center', padding: '2rem 0', opacity: 0.4, fontSize: '0.75rem' }}>
        © 2026 InovaShop - Campaña Especial
      </div>
    </CartProvider>
  );
}

export default AppCampana3;
