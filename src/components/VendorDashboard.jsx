import { useState, useRef, useEffect } from 'react';
import { supabase } from '../services/supabase';

// URL del Script de Google Apps (Update if user deploys new script)
const GAS_URL = "https://script.google.com/macros/s/AKfycbwiZzdDFbfucmwMBJppATA42PbvOF_bwNHo198F68XE-ziPJzgGKyeQ_ZWlVmgluhcasA/exec";

const VendorDashboard = ({ products }) => {
    // Component State
    const [vendorName, setVendorName] = useState('');
    const [vendorPhone, setVendorPhone] = useState('');
    const [vendorZone, setVendorZone] = useState('');
    const [orderItems, setOrderItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');

    // Search State
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [qty, setQty] = useState(1);

    // Refs for focus management
    const searchInputRef = useRef(null);
    const qtyInputRef = useRef(null);

    // Calculate Totals
    const totalAmount = orderItems.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);
    const totalItems = orderItems.reduce((sum, item) => sum + item.quantity, 0);

    // Search Logic (Autosuggest)
    useEffect(() => {
        if (!searchQuery || selectedProduct) {
            setSearchResults([]);
            return;
        }

        const queryLower = searchQuery.toLowerCase();

        // Filter and Deduplicate
        const matches = [];
        const seenIds = new Set();

        for (const p of products) {
            const idMatch = p.id && String(p.id).toLowerCase().includes(queryLower);
            const nameMatch = p.name && p.name.toLowerCase().includes(queryLower);

            if ((idMatch || nameMatch) && !seenIds.has(p.id)) {
                seenIds.add(p.id);
                matches.push(p);
                if (matches.length >= 8) break; // Limit list
            }
        }

        setSearchResults(matches);
    }, [searchQuery, products, selectedProduct]);

    const handleSelectProduct = (prod) => {
        setSelectedProduct(prod);
        setSearchQuery(prod.name); // Fill input
        setSearchResults([]);
        setTimeout(() => qtyInputRef.current?.focus(), 100); // Focus Qty
    };

    const handleAddItem = (e) => {
        e?.preventDefault();

        if (!selectedProduct) return;
        if (qty < 1) return;

        // Check if already in order
        const existing = orderItems.find(item => item.product_code === selectedProduct.id);
        if (existing) {
            // Update quantity
            setOrderItems(orderItems.map(item =>
                item.product_code === selectedProduct.id
                    ? { ...item, quantity: item.quantity + parseInt(qty) }
                    : item
            ));
        } else {
            // Add new
            setOrderItems([...orderItems, {
                product_code: selectedProduct.id,
                product_name: selectedProduct.name,
                unit_price: selectedProduct.price,
                quantity: parseInt(qty),
                brand: selectedProduct.brand || 'N/A' // Store Brand for Sheet
            }]);
        }

        // Reset Search
        setSelectedProduct(null);
        setSearchQuery('');
        setQty(1);
        searchInputRef.current?.focus();
    };

    const handleRemoveItem = (index) => {
        const newItems = [...orderItems];
        newItems.splice(index, 1);
        setOrderItems(newItems);
    };

    const handleSubmitOrder = async () => {
        if (!vendorName || !vendorPhone || !vendorZone) {
            alert('Por favor completa tus datos de Vendedora (Nombre, Teléfono y Zona).');
            return;
        }
        if (orderItems.length === 0) {
            alert('El pedido está vacío.');
            return;
        }

        setLoading(true);
        const currentLocation = localStorage.getItem('userLocation') || 'General';

        try {
            // 1. Insert Order into Supabase
            const { data: order, error: orderError } = await supabase
                .from('orders')
                .insert([{
                    vendor_name: vendorName,
                    vendor_phone: vendorPhone,
                    vendor_zone: vendorZone,
                    total_amount: totalAmount,
                    location: currentLocation,
                    created_at: new Date().toISOString()
                }])
                .select()
                .single();

            if (orderError) throw orderError;

            // 2. Insert Items into Supabase
            const itemsPayload = orderItems.map(item => ({
                order_id: order.id,
                product_code: item.product_code,
                product_name: item.product_name,
                quantity: item.quantity,
                unit_price: item.unit_price
            }));

            const { error: itemsError } = await supabase
                .from('order_items')
                .insert(itemsPayload);

            if (itemsError) throw itemsError;

            // 3. Mirror to Google Sheets
            try {
                const gasPayload = {
                    location: currentLocation,
                    vendorName: vendorName,
                    vendorZone: vendorZone,
                    items: orderItems.map(item => ({
                        brand: item.brand,
                        quantity: item.quantity,
                        code: item.product_code,
                        name: item.product_name,
                        price: item.unit_price,
                        total: item.unit_price * item.quantity
                    }))
                };

                // Use no-cors mode for Google Apps Script
                await fetch(GAS_URL, {
                    method: 'POST',
                    mode: 'no-cors',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(gasPayload)
                });
                console.log("Synced with Google Sheets");
            } catch (gasErr) {
                console.error("Google Sheet Sync Error (Non-Critical):", gasErr);
            }

            // Success!!
            setSuccessMsg(`✅ Pedido #${order.id.slice(0, 8)} Enviado Exitosamente!`);
            setOrderItems([]);
            // Keep vendor name/phone/zone

            setTimeout(() => setSuccessMsg(''), 5000);

        } catch (err) {
            console.error(err);
            alert('Error al enviar pedido: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="vendor-dashboard main-content">
            <h1 className="cyber-title">ZONA DE VENDEDORAS</h1>

            <div className="split-view">
                {/* Left Panel: Order Form */}
                <div className="panel form-panel">
                    <h3>Datos de Vendedora</h3>
                    <div className="input-row">
                        <input
                            type="text"
                            placeholder="Nombre y Apellido"
                            className="cyber-input"
                            value={vendorName}
                            onChange={e => setVendorName(e.target.value)}
                        />
                        <input
                            type="tel"
                            placeholder="Teléfono"
                            className="cyber-input"
                            value={vendorPhone}
                            onChange={e => setVendorPhone(e.target.value)}
                        />
                        <input
                            type="text"
                            placeholder="Zona"
                            className="cyber-input"
                            style={{ maxWidth: '120px' }}
                            value={vendorZone}
                            onChange={e => setVendorZone(e.target.value)}
                        />
                    </div>

                    <div className="divider"></div>

                    <h3>Agregar Productos</h3>
                    <div className="add-product-form">
                        <div className="search-container">
                            <input
                                ref={searchInputRef}
                                type="text"
                                placeholder="Buscar por Código o Nombre..."
                                className="cyber-input search-input"
                                value={searchQuery}
                                onChange={e => {
                                    setSearchQuery(e.target.value);
                                    if (selectedProduct) setSelectedProduct(null); // Reset selection on edit
                                }}
                                onKeyDown={e => {
                                    if (e.key === 'Enter' && searchResults.length > 0) {
                                        handleSelectProduct(searchResults[0]);
                                    }
                                }}
                            />
                            {/* Autocomplete Dropdown */}
                            {searchResults.length > 0 && (
                                <ul className="autocomplete-results">
                                    {searchResults.map(prod => (
                                        <li key={prod.id} onClick={() => handleSelectProduct(prod)}>
                                            <div className="search-result-item">
                                                <img
                                                    src={prod.image}
                                                    alt=""
                                                    className="search-thumb"
                                                    onError={(e) => { e.target.onerror = null; e.target.src = `https://placehold.co/40x40/eee/666?text=ID`; }}
                                                />
                                                <div className="search-info">
                                                    <div className="search-name">{prod.name}</div>
                                                    <div className="search-sku">COD: {prod.id}</div>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="qty-row">
                            <input
                                ref={qtyInputRef}
                                type="number"
                                min="1"
                                className="cyber-input qty-input"
                                value={qty}
                                onChange={e => setQty(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleAddItem()}
                            />
                            <button className="btn-primary" onClick={handleAddItem}>
                                + AGREGAR
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Panel: Order Summary */}
                <div className="panel summary-panel">
                    <h3>Resumen del Pedido</h3>

                    <div className="order-table-wrapper">
                        <table className="order-table">
                            <thead>
                                <tr>
                                    <th>Cód</th>
                                    <th>Producto</th>
                                    <th>Cant</th>
                                    <th>Subtotal</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {orderItems.length === 0 ? (
                                    <tr><td colSpan="5" className="empty-row">No hay productos agregados</td></tr>
                                ) : (
                                    orderItems.map((item, idx) => (
                                        <tr key={idx}>
                                            <td className="code-cell">{item.product_code}</td>
                                            <td>{item.product_name}</td>
                                            <td>{item.quantity}</td>
                                            <td>${(item.unit_price * item.quantity).toFixed(2)}</td>
                                            <td>
                                                <button onClick={() => handleRemoveItem(idx)} className="btn-icon-sm">×</button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="summary-footer">
                        <div className="totals">
                            <span>Items: {totalItems}</span>
                            <span className="total-price">TOTAL: ${totalAmount.toFixed(2)}</span>
                        </div>

                        <button
                            className="btn-primary btn-block btn-lg"
                            onClick={handleSubmitOrder}
                            disabled={loading || orderItems.length === 0}
                        >
                            {loading ? 'Enviando...' : successMsg ? successMsg : 'ENVIAR PEDIDO GLOBAL'}
                        </button>
                    </div>
                </div>
            </div>

            <style>{`
                .vendor-dashboard {
                    padding: 2rem;
                    max-width: 1200px;
                    margin: 0 auto;
                }
                .split-view {
                    display: grid;
                    grid-template-columns: 1fr 1.2fr;
                    gap: 2rem;
                    margin-top: 2rem;
                }
                .panel {
                    background: var(--glass-bg);
                    border: 1px solid var(--glass-border);
                    border-radius: 16px;
                    padding: 1.5rem;
                }
                .cyber-input {
                    background: #f5f5f5;
                    border: 1px solid #ccc;
                    color: #333;
                    padding: 12px;
                    border-radius: 8px;
                    width: 100%;
                    font-family: 'Montserrat', sans-serif;
                    font-weight: 500;
                    flex: 1;
                    min-width: 150px;
                }
                .input-row {
                    display: flex;
                    gap: 1rem;
                    margin-bottom: 1rem;
                    flex-wrap: wrap;
                }
                .search-container {
                    position: relative;
                    margin-bottom: 1rem;
                }
                .autocomplete-results {
                    position: absolute;
                    top: 100%;
                    left: 0;
                    right: 0;
                    background: white;
                    border: 1px solid #ccc;
                    border-radius: 0 0 8px 8px;
                    z-index: 100;
                    max-height: 250px;
                    overflow-y: auto;
                    list-style: none;
                    margin: 0;
                    padding: 0;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                }
                .autocomplete-results li {
                    padding: 12px;
                    border-bottom: 1px solid #eee;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    color: #333;
                }
                .autocomplete-results li:hover {
                    background: #f8fafc;
                }
                .search-result-item {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    width: 100%;
                }
                .search-thumb {
                    width: 45px;
                    height: 45px;
                    object-fit: cover;
                    border-radius: 6px;
                    background: #fff;
                    flex-shrink: 0;
                    border: 1px solid #eee;
                }
                .search-info {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                    overflow: hidden;
                }
                .search-name {
                    font-weight: 600;
                    font-size: 0.9rem;
                    color: #1e293b;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .search-sku {
                    font-size: 0.75rem;
                    color: #64748b;
                    font-family: monospace;
                    font-weight: bold;
                }
                .qty-row {
                    display: flex;
                    gap: 10px;
                }
                .qty-input {
                    width: 80px;
                    text-align: center;
                }
                
                /* Table Styles */
                .order-table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 1rem;
                }
                .order-table th {
                    text-align: left;
                    padding: 8px;
                    color: #888;
                    font-size: 0.8rem;
                    border-bottom: 1px solid #333;
                }
                .order-table td {
                    padding: 8px;
                    border-bottom: 1px solid rgba(255,255,255,0.05);
                }
                .empty-row {
                    text-align: center;
                    padding: 2rem !important;
                    color: #555;
                }
                .code-cell {
                    font-family: monospace;
                    color: var(--accent-color);
                }
                .btn-icon-sm {
                    background: none;
                    border: none;
                    color: #666;
                    cursor: pointer;
                    font-size: 1.2rem;
                }
                .btn-icon-sm:hover { color: #ff4444; }

                .summary-footer {
                    margin-top: 2rem;
                    border-top: 2px solid #333;
                    padding-top: 1rem;
                }
                .totals {
                    display: flex;
                    justify-content: space-between;
                    font-size: 1.2rem;
                    margin-bottom: 1rem;
                }
                .total-price {
                    color: var(--accent-color);
                    font-weight: bold;
                }
                .btn-lg {
                    padding: 1rem;
                    font-size: 1.1rem;
                }

                @media (max-width: 768px) {
                    .split-view { grid-template-columns: 1fr; }
                }
            `}</style>
        </div>
    );
};

export default VendorDashboard;
