
import { useEffect, useState } from 'react';
import { CartProvider, useCart } from './context/CartContext';
import { fetchProducts, fetchCaracasProducts, fetchValenciaProducts, fetchBelcorpC4Products } from './services/api';
import ProductGrid from './components/ProductGrid';
import CartDrawer from './components/CartDrawer';
import BrandSelector from './components/BrandSelector';
import VendorDashboard from './components/VendorDashboard';
import './index.css';

// Admin & Logging
import AdminDashboard from './components/AdminDashboard';
import { logVisit } from './services/api';

// Simple Header Component
// Header Component Updated
const Header = ({ onViewChange, currentView }) => {
  const { setIsDrawerOpen, totalItems } = useCart();

  return (
    <header className="app-header">
      <div className="container header-container">
        <div className="logo" onClick={() => onViewChange('catalog')} style={{ cursor: 'pointer' }}>
          Inova<span className="text-accent">Shop</span>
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
              transition: 'all 0.2s'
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
            .app-header {
                position: sticky;
                top: 0;
                z-index: 100;
                background: rgba(255, 255, 255, 0.9);
                backdrop-filter: blur(20px);
                border-bottom: 1px solid rgba(0,0,0,0.05);
                padding: 1rem 0;
            }
            .header-container {
                display: flex;
                justify-content: space-between;
                align-items: center;
                max-width: 1400px;
            }
            .logo {
                font-family: 'Outfit', sans-serif;
                font-size: 1.5rem;
                font-weight: 800;
                letter-spacing: -1px;
                color: #111;
            }
            .text-accent { color: #db2777; }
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
                display: flex; alignItems: center; justify-content: center;
            }
        `}</style>
    </header>
  );
};

const AppContent = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [selectedLocation, setSelectedLocation] = useState('Maracay');
  const [selectedBrand, setSelectedBrand] = useState(null);

  // View Mode: 'catalog' or 'vendor'
  const [viewMode, setViewMode] = useState('catalog');

  const locations = ['Maracay', 'Caracas', 'Valencia', 'Belcorp C4'];

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setSelectedCategory('Todos');

      let data;
      if (selectedLocation === 'Caracas') {
        data = await fetchCaracasProducts();
      } else if (selectedLocation === 'Valencia') {
        data = await fetchValenciaProducts();
      } else if (selectedLocation === 'Belcorp C4') {
        data = await fetchBelcorpC4Products();
      } else {
        data = await fetchProducts();
      }

      setProducts(data);
      setLoading(false);
    };

    load();

    const interval = setInterval(() => {
      load();
    }, 12 * 60 * 60 * 1000);

    return () => clearInterval(interval);
  }, [selectedLocation]);

  useEffect(() => {
    setSelectedBrand(null);
    setSelectedCategory('Todos');
    localStorage.setItem('userLocation', selectedLocation);
  }, [selectedLocation]);

  const categories = ['Todos', ...new Set(products.map(p => p.category).filter(Boolean))];

  const filteredProducts = products.filter(p => {
    if (selectedLocation === 'Belcorp C4' && !selectedBrand) return false;
    const categoryToMatch = selectedLocation === 'Belcorp C4' ? selectedBrand : selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.category && p.category.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.brand && p.brand.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedLocation === 'Belcorp C4'
      ? (() => {
        const targetField = p.brand || p.category;
        if (!targetField) return false;
        const normalize = (str) => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
        return normalize(targetField).includes(normalize(selectedBrand));
      })()
      : (categoryToMatch === 'Todos' || p.category === categoryToMatch);

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="app">
      <Header onViewChange={setViewMode} currentView={viewMode} />
      <main className="main-content">
        <div className="container" style={{ padding: '2rem 1rem', maxWidth: '1400px' }}>

          {/* Navigation Tabs (Always Visible for Location Context) */}
          <nav className="location-nav">
            {locations.map(loc => (
              <button
                key={loc}
                className={`nav-link ${selectedLocation === loc ? 'active' : ''}`}
                onClick={() => setSelectedLocation(loc)}
              >
                {loc === 'Belcorp C4' ? 'Colección Belcorp' : loc}
              </button>
            ))}
          </nav>

          {/* VENDOR VIEW */}
          {viewMode === 'vendor' ? (
            <div className="fade-in">
              <VendorDashboard products={products} />
            </div>
          ) : (
            /* CATALOG VIEW (Customer) */
            <>
              {selectedLocation !== 'Belcorp C4' && (
                <div className="hero-simple">
                  <h1 className="heading-xl">Inova Stock</h1>
                  <p className="subtitle">Disponibilidad en tiempo real</p>
                </div>
              )}

              <div className="filters-container">
                {selectedLocation !== 'Belcorp C4' && (
                  <>
                    <div className="search-bar">
                      <input
                        type="text"
                        placeholder="Buscar productos..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="search-icon"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    </div>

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
                  </>
                )}

                {selectedLocation === 'Belcorp C4' && selectedBrand && (
                  <div className="belcorp-header">
                    <button onClick={() => setSelectedBrand(null)} className="back-link">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                      Volver a Marcas
                    </button>
                    <h2 className="brand-title">{selectedBrand}</h2>
                    <div className="search-bar">
                      <input
                        type="text"
                        placeholder={`Buscar en ${selectedBrand}...`}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="search-icon"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    </div>
                  </div>
                )}
              </div>

              {loading ? (
                <div className="loading-spinner"></div>
              ) : (
                <>
                  {selectedLocation === 'Belcorp C4' && !selectedBrand ? (
                    <div className="fade-in">
                      <BrandSelector onSelectBrand={setSelectedBrand} />
                    </div>
                  ) : (
                    <div className="fade-in">
                      <ProductGrid
                        products={filteredProducts}
                        hideStockBadges={selectedLocation === 'Belcorp C4'}
                      />
                    </div>
                  )}
                </>
              )}
            </>
          )}

        </div>
      </main>
      <CartDrawer />

      <style>{`
            /* Layout & Spacing */
            .location-nav {
                display: flex;
                justify-content: center;
                gap: 2rem;
                margin-bottom: 3rem;
                border-bottom: 1px solid #f0f0f0;
                padding-bottom: 1px;
            }
            
            .nav-link {
                background: none;
                border: none;
                padding: 1rem 0.5rem;
                font-size: 1rem;
                font-weight: 500;
                color: #888;
                cursor: pointer;
                position: relative;
                transition: color 0.3s;
            }

            .nav-link:hover {
                color: #111;
            }

            .nav-link.active {
                color: #000;
                font-weight: 700;
            }

            .nav-link.active::after {
                content: '';
                position: absolute;
                bottom: -2px;
                left: 0;
                width: 100%;
                height: 2px;
                background: #000;
            }

            .hero-simple {
                text-align: center;
                margin-bottom: 3rem;
            }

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
                border-color: #000;
                outline: none;
            }
            .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #999; }

            .category-tabs {
                display: flex;
                gap: 0.5rem;
                overflow-x: auto;
                max-width: 100%;
                padding: 5px;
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
            }
            .cat-btn.active {
                background: #000;
                color: white;
                border-color: #000;
            }

            .belcorp-header {
                width: 100%;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 1.5rem;
                animation: fadeIn 0.3s ease;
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
            }
            .back-link:hover { color: #000; }
            .brand-title { font-size: 2rem; font-weight: 800; letter-spacing: -1px; margin: 0; }
      `}</style>
    </div>
  );
};

function App() {
  const [showAdmin, setShowAdmin] = useState(false);
  useEffect(() => { logVisit(); }, []);

  return (
    <CartProvider>
      <AppContent />
      <div style={{ textAlign: 'center', padding: '3rem 0', opacity: 0.3, fontSize: '0.75rem' }}>
        <span onClick={() => setShowAdmin(true)} style={{ cursor: 'pointer' }}>Admin Portal</span>
      </div>
      {showAdmin && <AdminDashboard onClose={() => setShowAdmin(false)} />}
    </CartProvider>
  );
}

export default App;
