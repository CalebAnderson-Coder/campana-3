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
            zona: row.zona || row.vendor_zone || row.vendorZone,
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

// URL for the local CSV file (served from public folder)
const CAMPANA_3_LOCAL_CSV = '/campana3_data.csv';

export const fetchCampana3Products = async () => {
    try {
        console.log('Fetching local stock file:', CAMPANA_3_LOCAL_CSV);
        // Use raw fetch to avoid proxy/Google logic
        const response = await fetch(CAMPANA_3_LOCAL_CSV);
        if (!response.ok) throw new Error(`Network response was not ok: ${response.statusText}`);
        const text = await response.text();
        return parseLocalCSV(text);
    } catch (error) {
        console.error('Error fetching local Campaña 3 products:', error);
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
    const nameIdx = getIndex(['nombre del artículo', 'nombre', 'descripcion', 'descripción']);
    const descIdx = getIndex(['notas', 'descripción', 'descripcion', 'detalle']);
    const brandIdx = getIndex(['marca', 'laboratorio', 'linea']);
    const catIdx = getIndex(['catalago', 'categoría', 'categoria', 'grupo']);

    let priceIdx = getIndex(['precio', 'price', 'valor']);
    const stockIdx = getIndex(['stock', 'cantidad', 'disponible', 'existencia']);
    const imageIdx = getIndex(['imagen', 'foto', 'url imagen']);

    console.log(`Indices found - ID: ${idIdx}, Name: ${nameIdx}, Price: ${priceIdx}, Stock: ${stockIdx}`);

    const result = rows.slice(1).map((row, index) => {
        const cleanPrice = (str) => {
            if (!str) return 0;
            let cleaned = str.replace(/[^\d.,]/g, '').replace(',', '.');
            const parts = cleaned.split('.');
            if (parts.length > 2) {
                cleaned = parts.slice(0, -1).join('') + '.' + parts[parts.length - 1];
            }
            return parseFloat(cleaned) || 0;
        };

        const cleanStock = (str) => {
            if (str === undefined || str === null) return 99;
            if (!str || str.trim() === '') return 99;
            const trimmed = str.trim();
            if (/^\d+$/.test(trimmed)) return parseInt(trimmed, 10);
            if (trimmed.toLowerCase().includes('stock')) return 99;
            return 99;
        };

        let price = cleanPrice(row[priceIdx]);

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

    return result;
};

// Parser specifically for the user's Inventory file
const parseLocalCSV = (csvText) => {
    const lines = csvText.split(/\r?\n/).filter(line => line.trim() !== '');
    if (lines.length < 2) return [];

    // Header found in user file: Código,Nombre y descripción,Promoción,Precio  ($),Categoría,Marca,URL de la Imagen
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    console.log('Local CSV Headers:', headers);

    // Exact mapping for this file content
    const idIdx = headers.findIndex(h => h.includes('código') || h.includes('codigo'));
    const nameIdx = headers.findIndex(h => h.includes('nombre'));
    const promoIdx = headers.findIndex(h => h.includes('promoción') || h.includes('promocion'));
    const priceIdx = headers.findIndex(h => h.includes('precio'));
    const categoryIdx = headers.findIndex(h => h.includes('categoría') || h.includes('categoria'));
    const brandIdx = headers.findIndex(h => h.includes('marca'));
    const imageIdx = headers.findIndex(h => h.includes('imagen') || h.includes('url'));

    console.log(`Indices - ID: ${idIdx}, Name: ${nameIdx}, Price: ${priceIdx}, Brand: ${brandIdx}, Image: ${imageIdx}`);

    const products = [];

    const splitCSVLine = (line) => {
        const result = [];
        let current = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') inQuotes = !inQuotes;
            else if (char === ',' && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else current += char;
        }
        result.push(current.trim());
        return result;
    };

    for (let i = 1; i < lines.length; i++) {
        const currentLine = lines[i];
        if (!currentLine) continue;
        const columns = splitCSVLine(currentLine);

        if (columns.length < 3) continue;

        const rawPrice = columns[priceIdx] || '0';
        const cleanPrice = parseFloat(rawPrice.replace(/[^0-9.,]/g, '').replace(',', '.')) || 0;

        let image = columns[imageIdx] || '';
        image = image.replace(/^["']|["']$/g, '');

        let brand = (columns[brandIdx] || 'generico').toLowerCase().replace(/^["']|["']$/g, '');
        if (brand.includes('esika')) brand = 'esika';
        else if (brand.includes('l\'bel') || brand.includes('lbel')) brand = 'lbel';
        else if (brand.includes('cyzone')) brand = 'cyzone';

        let id = columns[idIdx] || `ROW-${i}`;

        const product = {
            id: id,
            name: (columns[nameIdx] || '').replace(/^["']|["']$/g, ''),
            description: '',
            brand: brand,
            price: cleanPrice,
            category: columns[categoryIdx] || 'General',
            image: image,
            isPromo: (columns[promoIdx] || '').toLowerCase().includes('sí') || (columns[promoIdx] || '').toLowerCase().includes('si'),
            stock: 999,
            campaign: 'Campaña 03',
            originalRow: i + 1
        };

        if (product.name && product.price >= 0) {
            products.push(product);
        }
    }

    // Unify duplicates
    const uniqueProducts = [];
    const seenIds = new Set();
    for (const p of products) {
        if (!seenIds.has(p.id)) {
            seenIds.add(p.id);
            uniqueProducts.push(p);
        }
    }

    console.log(`Parsed ${uniqueProducts.length} unique products from local CSV`);
    return uniqueProducts;
};
