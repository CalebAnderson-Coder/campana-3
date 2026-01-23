// Node 22 has fetch built-in. No import needed.

const SHEET_ID = '1myrVFbIS5ML8tEhyE-xAIwN8kswZBPJKp8YSXFTs7Gw';
const getCampana3CsvUrl = () =>
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent('Campaña 03')}`;

const parseCSV = (csvText, sheetName = '') => {
    const rows = [];
    let currentRow = [];
    let currentField = '';
    let inQuotes = false;

    // Basic CSV parser
    for (let i = 0; i < csvText.length; i++) {
        const char = csvText[i];
        const nextChar = csvText[i + 1];

        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                currentField += '"';
                i++;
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
            if (char === '\r' && nextChar === '\n') i++;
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
    console.log('Detected Headers:', JSON.stringify(headerRow, null, 2));

    const getIndex = (keywords) => {
        for (const k of keywords) {
            const idx = headerRow.findIndex(h => h.trim().toLowerCase() === k.toLowerCase());
            if (idx !== -1) return idx;
        }
        return headerRow.findIndex(h => keywords.some(k => h.toLowerCase().includes(k.toLowerCase())));
    };

    let idIdx = getIndex(['id del artículo', 'id', 'codigo', 'código', 'sku']);

    const nameIdx = getIndex(['nombre del artículo', 'nombre', 'descripcion', 'descripción']);
    const descIdx = getIndex(['notas', 'descripción', 'descripcion', 'detalle']);
    const brandIdx = getIndex(['marca', 'laboratorio', 'linea']);
    const catIdx = getIndex(['catalago', 'categoría', 'categoria', 'grupo']);

    // Logic from api.js
    let priceIdx = -1;
    const specificPriceHeaders = ['precio campaña 03', 'precio campaña 3', 'precio c3', 'precio oferta', 'precio ahora', 'campaña 3'];
    for (const h of specificPriceHeaders) {
        priceIdx = headerRow.findIndex(header => header.trim().toLowerCase().includes(h));
        if (priceIdx !== -1) {
            console.log(`Found specific price header via includes('${h}'): ${headerRow[priceIdx]} (Index: ${priceIdx})`);
            break;
        }
    }

    if (priceIdx === -1) {
        priceIdx = headerRow.findIndex(h => {
            const lower = h.trim().toLowerCase();
            return lower.includes('precio') && !lower.includes('campaña 04') && !lower.includes('campaña 4') && !lower.includes('c4');
        });
        if (priceIdx !== -1) console.log(`Found generic price header: ${headerRow[priceIdx]} (Index: ${priceIdx})`);
    }

    if (priceIdx === -1) {
        priceIdx = getIndex(['precio', 'price', 'valor']);
        if (priceIdx !== -1) console.log(`Found fallback price header: ${headerRow[priceIdx]} (Index: ${priceIdx})`);
    }

    const stockIdx = getIndex(['stock', 'cantidad', 'disponible', 'existencia']);
    const imageIdx = getIndex(['imagen', 'foto', 'url imagen']);

    console.log(`Indices found - ID: ${idIdx}, Name: ${nameIdx}, PriceOrCampaign: ${priceIdx}, Stock: ${stockIdx}`);

    // Parse first 5 rows
    const result = rows.slice(1, 6).map((row, index) => {
        return {
            id: row[idIdx],
            name: row[nameIdx],
            priceRaw: row[priceIdx],
            brand: row[brandIdx]
        };
    });
    console.log('First 5 parsed items:', result);
};

const run = async () => {
    try {
        const url = getCampana3CsvUrl();
        console.log('Fetching:', url);
        const response = await fetch(url);
        const text = await response.text();
        console.log('CSV Length:', text.length);
        parseCSV(text);
    } catch (e) {
        console.error(e);
    }
};

run();
