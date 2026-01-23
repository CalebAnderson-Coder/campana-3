const SHEET_ID = '1myrVFbIS5ML8tEhyE-xAIwN8kswZBPJKp8YSXFTs7Gw';

// Helper to get CSV URL for ANY sheet
const getCsvUrlForSheet = (sheetName) =>
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}&_t=${Date.now()}`;

// TODO: PASTE YOUR WEB APP URL HERE
const GAS_URL = 'https://script.google.com/macros/s/AKfycbywYX49WmvSMhfCt7buw3irt6490CbQiP-WLspUxMKz4BENE8KlKQal1pMWbpRC7eL3nQ/exec';

export const updateStock = async (orderData) => {
    if (!GAS_URL) {
        console.log('Skipped GAS update: No URL');
        return;
    }
    // Backward compatibility: if array passed, wrap it.
    // New format: { action: 'order', items: [...], customer: 'Name', phone: '123' }
    const body = Array.isArray(orderData) ? { action: 'order', items: orderData } : { action: 'order', ...orderData };

    try {
        await fetch(GAS_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        console.log('Order logged to GAS');
    } catch (e) {
        console.error('Order log failed', e);
    }
};

export const logVisit = async () => {
    if (!GAS_URL) return;
    try {
        await fetch(GAS_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'visit' })
        });
        console.log('Visit logged');
    } catch (e) {
        console.error('Visit log failed', e);
    }
};

export const fetchOrders = async () => {
    if (!GAS_URL) return [];
    try {
        const response = await fetch(`${GAS_URL}?action=getOrders`);
        const data = await response.json();
        // Map GAS properties (lowercase from headers) to our app properties
        return data.map(row => ({
            date: row.fecha || row.date,
            customer: row.cliente || row.customer,
            phone: row.telefono || row.phone,
            products: row.productos || row.products,
            total: row.total
        }));
    } catch (error) {
        console.error('Error fetching orders:', error);
        return [];
    }
};

export const fetchVisits = async () => {
    if (!GAS_URL) return [];
    try {
        const response = await fetch(`${GAS_URL}?action=getVisits`);
        const data = await response.json();
        return data;
    } catch (error) {
        return [];
    }
};

const getCsvUrl = () => getCsvUrlForSheet('MARACAY');
const getCaracasCsvUrl = () => getCsvUrlForSheet('Caracas');
const getValenciaCsvUrl = () => getCsvUrlForSheet('Valencia');
const getBelcorpC4CsvUrl = () => getCsvUrlForSheet('BELCORP C04');
const getCampana3CsvUrl = () => getCsvUrlForSheet('Campaña 03');

export const fetchProducts = async () => {
    try {
        const response = await fetch(getCsvUrl());
        if (!response.ok) throw new Error('Network response was not ok');
        const text = await response.text();

        // Check if response is HTML (Google Error Page)
        if (text.trim().startsWith('<!DOCTYPE html') || text.includes('Google Docs')) {
            console.warn('Google Sheet access blocked. Using demo data.');
            return getDemoProducts();
        }

        const parsed = parseCSV(text, 'MARACAY');
        return parsed.length > 0 ? parsed : getDemoProducts();
    } catch (error) {
        console.error('Error fetching products:', error);
        return getDemoProducts();
    }
};

export const fetchCaracasProducts = async () => {
    try {
        const response = await fetch(getCaracasCsvUrl());
        if (!response.ok) throw new Error('Network response was not ok');
        const text = await response.text();

        if (text.trim().startsWith('<!DOCTYPE html') || text.includes('Google Docs')) {
            console.warn('Google Sheet Caracas access blocked.');
            return [];
        }

        const parsed = parseCSV(text, 'Caracas');
        return parsed;
    } catch (error) {
        console.error('Error fetching Caracas products:', error);
        return [];
    }
};

export const fetchValenciaProducts = async () => {
    try {
        const response = await fetch(getValenciaCsvUrl());
        if (!response.ok) throw new Error('Network response was not ok');
        const text = await response.text();

        if (text.trim().startsWith('<!DOCTYPE html') || text.includes('Google Docs')) {
            console.warn('Google Sheet Valencia access blocked.');
            return [];
        }

        const parsed = parseCSV(text, 'Valencia');
        return parsed;
    } catch (error) {
        console.error('Error fetching Valencia products:', error);
        return [];
    }
};

export const fetchBelcorpC4Products = async () => {
    try {
        const response = await fetch(getBelcorpC4CsvUrl());
        if (!response.ok) throw new Error('Network response was not ok');
        const text = await response.text();

        if (text.trim().startsWith('<!DOCTYPE html') || text.includes('Google Docs')) {
            console.warn('Google Sheet Belcorp C4 access blocked.');
            return [];
        }

        const parsed = parseCSV(text, 'BELCORP C04');
        return parsed;
    } catch (error) {
        console.error('Error fetching Belcorp C4 products:', error);
        return [];
    }
};

export const fetchCampana3Products = async () => {
    try {
        const response = await fetch(getCampana3CsvUrl());
        if (!response.ok) throw new Error('Network response was not ok');
        const text = await response.text();

        if (text.trim().startsWith('<!DOCTYPE html') || text.includes('Google Docs')) {
            console.warn('Google Sheet Campaña 03 access blocked.');
            return [];
        }

        const parsed = parseCSV(text, 'Campaña 03');
        return parsed;
    } catch (error) {
        console.error('Error fetching Campaña 03 products:', error);
        return [];
    }
};

const getDemoProducts = () => [
    { id: '1', name: 'Perfume Vibranza', description: 'Esika - Aroma oriental dulce', category: 'Perfumes', price: 450.00, stock: 15, image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=1000&auto=format&fit=crop' },
    { id: '2', name: 'Labial Studio Look', description: 'Cyzone - Mate larga duración', category: 'Maquillaje', price: 120.00, stock: 50, image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=1000&auto=format&fit=crop' },
    { id: '3', name: 'Mascara Mega Full Size', description: 'Esika - Efecto largo extremo', category: 'Ojos', price: 180.00, stock: 25, image: 'https://images.unsplash.com/photo-1631214524020-7e18db9a8f92?q=80&w=1000&auto=format&fit=crop' },
    { id: '4', name: 'Crema Corporal Tododia', description: 'Natura - Nutrición intensa', category: 'Cuidado Corporal', price: 210.00, stock: 10, image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfbc8?q=80&w=1000&auto=format&fit=crop' },
    { id: '5', name: 'Sérum Facial Concentrado', description: 'L\'Bel - Ácido Hialurónico', category: 'Cuidado Facial', price: 550.00, stock: 5, image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=1000&auto=format&fit=crop' },
];

const parseCSV = (csvText, sheetName = '') => {
    const rows = [];
    let currentRow = [];
    let currentField = '';
    let inQuotes = false;

    // Basic CSV parser to handle quoted strings containing commas
    for (let i = 0; i < csvText.length; i++) {
        const char = csvText[i];
        const nextChar = csvText[i + 1];

        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                currentField += '"';
                i++; // Skip escaped quote
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            currentRow.push(currentField.trim());
            currentField = '';
        } else if ((char === '\n' || char === '\r') && !inQuotes) {
            if (currentField || currentRow.length > 0) {
                currentRow.push(currentField.trim());
                rows.push(currentRow);
            }
            currentRow = [];
            currentField = '';
            if (char === '\r' && nextChar === '\n') i++; // Handle CRLF
        } else {
            currentField += char;
        }
    }
    if (currentField || currentRow.length > 0) {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
    }

    if (rows.length === 0) return [];

    const headerRow = rows[0];
    console.log('Detected Headers:', headerRow);

    const getIndex = (keywords) => {
        // Try exact match first (case-insensitive)
        for (const k of keywords) {
            const idx = headerRow.findIndex(h => h.trim().toLowerCase() === k.toLowerCase());
            if (idx !== -1) return idx;
        }
        // Fallback to inclusion
        return headerRow.findIndex(h => keywords.some(k => h.toLowerCase().includes(k.toLowerCase())));
    };

    let idIdx = getIndex(['id del artículo', 'id', 'codigo', 'código', 'sku']);

    // Special handling for Belcorp: if no ID header found, use Column A (index 0)
    if (idIdx === -1 && sheetName.includes('BELCORP')) {
        console.log(`Forcing Column A as ID for ${sheetName}`);
        idIdx = 0;
    }
    const nameIdx = getIndex(['nombre del artículo', 'nombre', 'descripcion', 'descripción']); // Sometimes name is in description
    const descIdx = getIndex(['notas', 'descripción', 'descripcion', 'detalle']);
    const brandIdx = getIndex(['marca', 'laboratorio', 'linea']);
    const catIdx = getIndex(['catalago', 'categoría', 'categoria', 'grupo']);

    // Improved Price Detection Logic for Campaign 3
    let priceIdx = -1;

    // 1. Try specific Campaign 3 headers first
    const specificPriceHeaders = ['precio campaña 03', 'precio campaña 3', 'precio c3', 'precio oferta', 'precio ahora'];
    for (const h of specificPriceHeaders) {
        priceIdx = headerRow.findIndex(header => header.trim().toLowerCase().includes(h));
        if (priceIdx !== -1) {
            console.log(`Found specific price header: ${headerRow[priceIdx]}`);
            break;
        }
    }

    // 2. If not found, try generic 'Precio' but avoid 'Precio Campaña 4'/5 etc if possible
    if (priceIdx === -1) {
        priceIdx = headerRow.findIndex(h => {
            const lower = h.trim().toLowerCase();
            // Match 'precio' but EXCLUDE 'campaña 04', 'campaña 4', 'c4' to avoid future campaign prices
            return lower.includes('precio') && !lower.includes('campaña 04') && !lower.includes('campaña 4') && !lower.includes('c4');
        });
    }

    // 3. Last resort: just 'price' or 'precio' even if it looks safe
    if (priceIdx === -1) {
        priceIdx = getIndex(['precio', 'price', 'valor']);
    }

    const stockIdx = getIndex(['stock', 'cantidad', 'disponible', 'existencia']);
    const imageIdx = getIndex(['imagen', 'foto', 'url imagen']);

    console.log(`Indices found - ID: ${idIdx}, Name: ${nameIdx}, Price: ${priceIdx}, Stock: ${stockIdx}`);

    const result = rows.slice(1).map((row, index) => {
        const cleanPrice = (str) => {
            if (!str) return 0;
            // Handle common issues: currency symbols, spaces, commas as decimals
            let cleaned = str.replace(/[^\d.,]/g, '').replace(',', '.');
            // If multiple dots/commas, it might be a thousand separator. Keep only the last one as decimal.
            const parts = cleaned.split('.');
            if (parts.length > 2) {
                cleaned = parts.slice(0, -1).join('') + '.' + parts[parts.length - 1];
            }
            return parseFloat(cleaned) || 0;
        };

        const cleanStock = (str) => {
            // If stockIdx is -1, str will be undefined - treat as in stock
            if (str === undefined || str === null) return 99;
            if (!str || str.trim() === '') return 99; // Empty cell = in stock
            const trimmed = str.trim();
            if (/^\d+$/.test(trimmed)) return parseInt(trimmed, 10);
            if (trimmed.toLowerCase().includes('stock')) return 99;
            return 99; // Default to in-stock if we can't parse
        };

        // Fallback logic for price: if price is 0, check the other potential price column
        let price = cleanPrice(row[finalPriceIdx]);
        if (price === 0 && priceIdx !== -1 && priceIdx !== finalPriceIdx) {
            price = cleanPrice(row[priceIdx]);
        }

        const product = {
            id: idIdx !== -1 ? (row[idIdx] || '').toString().trim() : `row-${index}`,
            name: row[nameIdx] || '',
            description: row[descIdx] || '',
            category: (catIdx !== -1 ? row[catIdx] : (brandIdx !== -1 ? row[brandIdx] : 'General')).trim(),
            brand: (brandIdx !== -1 ? row[brandIdx] : '').trim(),
            price: price,
            stock: cleanStock(row[stockIdx]),
            image: row[imageIdx] || '',
        };

        return product;
    }).filter(p => {
        const isValid = p.name && p.price > 0;
        return isValid;
    });

    // Deduplicate by ID (Code)
    const uniqueResult = [];
    const seenIds = new Set();

    for (const p of result) {
        // If it's a generic row ID, we don't deduplicate by it (it's already unique by index)
        // If it's a real code, we only keep the first one
        if (!seenIds.has(p.id)) {
            seenIds.add(p.id);
            uniqueResult.push(p);
        }
    }

    const totalDuplicates = result.length - uniqueResult.length;
    console.log(`[API] ${sheetName}: ${uniqueResult.length} productos únicos cargados (${totalDuplicates} duplicados ignorados).`);
    return uniqueResult;
};
