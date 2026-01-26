import { useState, useEffect } from 'react';
import { fetchOrders, fetchVisits } from '../services/api';

const AdminDashboard = ({ onClose }) => {
    const [orders, setOrders] = useState([]);
    const [visits, setVisits] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            const [ordersData, visitsData] = await Promise.all([
                fetchOrders(),
                fetchVisits()
            ]);
            setOrders(ordersData);
            setVisits(visitsData);
            setLoading(false);
        };
        loadData();
    }, []);

    const totalSales = orders.reduce((sum, order) => sum + (parseFloat(order.total) || 0), 0);
    const totalVisits = visits.length;

    return (
        <div className="admin-overlay">
            <div className="admin-content">
                <div className="admin-header">
                    <h2>Panel de Administración - InovaShop</h2>
                    <button onClick={onClose} className="btn-close">Cerrar</button>
                </div>

                <div className="metrics-grid">
                    <div className="metric-card">
                        <h3>Visitas Totales</h3>
                        <p className="metric-value">{totalVisits}</p>
                    </div>
                    <div className="metric-card">
                        <h3>Ventas Totales</h3>
                        <p className="metric-value">${totalSales.toFixed(2)}</p>
                    </div>
                    <div className="metric-card">
                        <h3>Pedidos</h3>
                        <p className="metric-value">{orders.length}</p>
                    </div>
                </div>

                <div className="data-section">
                    <h3>Últimos Pedidos</h3>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Cliente</th>
                                    <th>Teléfono</th>
                                    <th>Zona</th>
                                    <th>Total</th>
                                    <th>Productos</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="6">Cargando datos...</td></tr>
                                ) : orders.length === 0 ? (
                                    <tr><td colSpan="6">No hay pedidos registrados.</td></tr>
                                ) : (
                                    orders.slice().reverse().map((order, i) => (
                                        <tr key={i}>
                                            <td>{new Date(order.date).toLocaleDateString()}</td>
                                            <td>{order.customer}</td>
                                            <td>{order.phone}</td>
                                            <td>{order.zona || 'N/A'}</td>
                                            <td>${order.total}</td>
                                            <td className="products-cell">{order.products}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <style>{`
                .admin-overlay {
                    position: fixed;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(0,0,0,0.8);
                    z-index: 2000;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 2rem;
                }
                .admin-content {
                    background: white;
                    width: 100%;
                    max-width: 1000px;
                    height: 90vh;
                    border-radius: 12px;
                    overflow-y: auto;
                    padding: 2rem;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.3);
                }
                .admin-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 2rem;
                }
                .btn-close {
                    background: #eee;
                    border: none;
                    padding: 8px 16px;
                    border-radius: 6px;
                    cursor: pointer;
                    font-weight: 600;
                }
                .metrics-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 1.5rem;
                    margin-bottom: 2.5rem;
                }
                .metric-card {
                    background: var(--bg-secondary);
                    padding: 1.5rem;
                    border-radius: 12px;
                    border: 1px solid var(--glass-border);
                }
                .metric-card h3 {
                    font-size: 0.9rem;
                    color: var(--text-secondary);
                    margin-bottom: 0.5rem;
                }
                .metric-value {
                    font-size: 2rem;
                    font-weight: 800;
                    color: var(--accent-color);
                }
                .table-container {
                    overflow-x: auto;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 0.9rem;
                }
                th, td {
                    text-align: left;
                    padding: 12px;
                    border-bottom: 1px solid #eee;
                }
                th {
                    background: #f8f9fa;
                    font-weight: 600;
                    color: var(--text-secondary);
                }
                .products-cell {
                    max-width: 300px;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
            `}</style>
        </div>
    );
};

export default AdminDashboard;
