import { useState } from 'react';
import { useCart } from '../context/CartContext';
// Imports removed

// Icons
const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>;
const SendIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>;

const CartDrawer = () => {
    const { cart, isDrawerOpen, setIsDrawerOpen, removeFromCart, updateQuantity, totalPrice } = useCart();

    const [customerName, setCustomerName] = useState('');
    const [recipientPhone, setRecipientPhone] = useState('');

    if (!isDrawerOpen) return null;

    const handleCheckout = () => {
        if (!customerName || !recipientPhone) {
            alert('Por favor completa el nombre y el teléfono.');
            return;
        }

        // Format Message
        let message = `🛍️ *NUEVO PEDIDO DE INOVA STOCK* 🛍️\n\n`;
        message += `👤 *Cliente:* ${customerName}\n`;
        message += `📅 *Fecha:* ${new Date().toLocaleDateString()}\n`;
        message += `----------------------------\n`;

        cart.forEach(item => {
            message += `✅ ${item.quantity}x *${item.name}*\n`;
            message += `     $${(item.price * item.quantity).toFixed(2)}\n`;
        });

        message += `----------------------------\n`;
        message += `💰 *TOTAL A PAGAR: $${totalPrice.toFixed(2)}* 💰\n\n`;
        message += `📍 *Ubicación:* ${localStorage.getItem('userLocation') || 'No especificada'}\n`;
        message += `🔢 *Cant. Items:* ${cart.reduce((a, c) => a + c.quantity, 0)}\n\n`;
        message += `_Enviado desde el Catálogo Digital_`;

        // Clean phone number (remove non-digits)
        const phone = recipientPhone.replace(/\D/g, '');

        // Open WhatsApp (Optimistic UI: Open immediately)
        const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');

        // Sync Stock with Google Sheet (Fire and forget)
        const itemsToUpdate = cart.map(item => ({ id: item.id, quantity: item.quantity, name: item.name }));
        import('../services/api').then(mod => {
            mod.updateStock(itemsToUpdate);
        });
    };

    return (
        <div className="cart-overlay" onClick={() => setIsDrawerOpen(false)}>
            <div className="cart-drawer" onClick={e => e.stopPropagation()}>
                <div className="cart-header">
                    <h2>Tu Carrito ({cart.reduce((a, c) => a + c.quantity, 0)})</h2>
                    <button className="btn-icon" onClick={() => setIsDrawerOpen(false)}>
                        <CloseIcon />
                    </button>
                </div>

                <div className="cart-items">
                    {cart.length === 0 ? (
                        <div className="empty-cart">
                            <p>Tu carrito está vacío.</p>
                        </div>
                    ) : (
                        cart.map(item => (
                            <div key={item.id} className="cart-item">
                                <div className="item-details" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                    {item.image && item.image.length > 10 && (
                                        <div style={{ width: '50px', height: '50px', flexShrink: 0, background: 'white', borderRadius: '4px', overflow: 'hidden' }}>
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                            />
                                        </div>
                                    )}
                                    <div>
                                        <h4>{item.name}</h4>
                                        <p className="item-price">${item.price}</p>
                                    </div>
                                </div>
                                <div className="item-actions">
                                    <div className="qty-controls">
                                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                                        <span>{item.quantity}</span>
                                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= item.stock}>+</button>
                                    </div>
                                    <button className="btn-remove" onClick={() => removeFromCart(item.id)}>
                                        <TrashIcon />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {cart.length > 0 && (
                    <div className="cart-footer">
                        <div className="cart-total">
                            <span>Total:</span>
                            <span className="amount">${totalPrice.toFixed(2)}</span>
                        </div>

                        <div className="checkout-form">
                            <label>
                                Nombre Completo
                                <input
                                    type="text"
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                    placeholder="Ej. Juan Pérez"
                                />
                            </label>
                            <label>
                                Teléfono del Destinatario (WhatsApp)
                                <input
                                    type="tel"
                                    value={recipientPhone}
                                    onChange={(e) => setRecipientPhone(e.target.value)}
                                    placeholder="Ej. 521234567890"
                                />
                            </label>
                        </div>

                        <button className="btn-primary btn-block" onClick={handleCheckout}>
                            <SendIcon /> Enviar Pedido
                        </button>
                    </div>
                )}
            </div>

            <style>{`
        .cart-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.6);
            backdrop-filter: blur(4px);
            z-index: 1000;
            display: flex;
            justify-content: flex-end;
            animation: fadeIn 0.2s ease;
        }
        .cart-drawer {
            width: 100%;
            max-width: 400px;
            background: var(--bg-secondary);
            height: 100%;
            display: flex;
            flex-direction: column;
            box-shadow: -4px 0 20px rgba(0,0,0,0.5);
            animation: slideIn 0.3s ease;
        }
        @keyframes slideIn {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
        }
        
        .cart-header {
            padding: var(--spacing-md);
            border-bottom: 1px solid var(--glass-border);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .cart-items {
            flex-grow: 1;
            overflow-y: auto;
            padding: var(--spacing-sm);
        }
        .cart-item {
            background: var(--glass-bg);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-sm);
            padding: var(--spacing-sm);
            margin-bottom: var(--spacing-sm);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .item-details h4 {
            font-size: 0.95rem;
            margin-bottom: 4px;
        }
        .item-price {
            color: var(--accent-color);
            font-weight: 600;
        }
        .item-actions {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .qty-controls {
            display: flex;
            align-items: center;
            background: rgba(255,255,255,0.1);
            border-radius: 4px;
        }
        .qty-controls button {
            background: none;
            color: #555;
            padding: 4px 8px;
            font-size: 1.1rem;
        }
        .qty-controls span {
            padding: 0 4px;
            font-size: 0.9rem;
        }
        .btn-remove {
            background: none;
            color: var(--text-secondary);
            padding: 4px;
        }
        .btn-remove:hover {
            color: var(--danger-color);
        }

        .cart-footer {
            padding: var(--spacing-md);
            border-top: 1px solid var(--glass-border);
            background: var(--bg-primary);
        }
        .cart-total {
            display: flex;
            justify-content: space-between;
            font-size: 1.25rem;
            font-weight: 700;
            margin-bottom: var(--spacing-md);
        }
        .amount { color: var(--accent-color); }
        
        .checkout-form {
            display: flex;
            flex-direction: column;
            gap: 12px;
            margin-bottom: var(--spacing-md);
        }
        .checkout-form label {
            display: flex;
            flex-direction: column;
            font-size: 0.9rem;
            color: var(--text-secondary);
            gap: 4px;
        }
        .checkout-form input {
            background: var(--bg-secondary);
            border: 1px solid var(--glass-border);
            color: var(--text-primary);
            padding: 10px;
            border-radius: var(--radius-sm);
            font-family: inherit;
        }
        .checkout-form input:focus {
            outline: none;
            border-color: var(--accent-color);
        }
        
        .btn-block {
            width: 100%;
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 8px;
        }
        .empty-cart {
            display: flex;
            height: 100%;
            align-items: center;
            justify-content: center;
            color: var(--text-secondary);
        }
      `}</style>
        </div>
    );
};

export default CartDrawer;
