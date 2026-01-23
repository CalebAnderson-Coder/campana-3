import fs from 'fs';
import path from 'path';

const filePath = path.join(process.cwd(), 'public', 'campana3_data.csv');

console.log('Reading file:', filePath);

try {
    const csvText = fs.readFileSync(filePath, 'utf-8');
    const products = parseLocalCSV(csvText);

    console.log(`Successfully parsed ${products.length} products.`);

    // Check specific known products
    const winnerMax = products.find(p => p.id === '21505' || p.name.includes('WINNER MAX'));
    if (winnerMax) {
        console.log('Verification Product Found:', winnerMax);
        if (winnerMax.price === 38) {
            console.log('SUCCESS: Price for WINNER MAX is correct (38).');
        } else {
            console.error(`FAILURE: Price for WINNER MAX is ${winnerMax.price}, expected 38.`);
        }
    } else {
        console.error('FAILURE: WINNER MAX not found in parsed data.');
    }

} catch (error) {
    console.error('Error reading/parsing file:', error);
}

// Logic copied from api.js
function parseLocalCSV(csvText) {
    const lines = csvText.split(/\r?\n/).filter(line => line.trim() !== '');
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

    // Exact mapping for this file content
    const idIdx = headers.findIndex(h => h.includes('código') || h.includes('codigo'));
    const nameIdx = headers.findIndex(h => h.includes('nombre'));
    const promoIdx = headers.findIndex(h => h.includes('promoción') || h.includes('promocion'));
    const priceIdx = headers.findIndex(h => h.includes('precio'));
    const categoryIdx = headers.findIndex(h => h.includes('categoría') || h.includes('categoria'));
    const brandIdx = headers.findIndex(h => h.includes('marca'));
    const imageIdx = headers.findIndex(h => h.includes('imagen') || h.includes('url'));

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
            brand: brand,
            price: cleanPrice,
            category: columns[categoryIdx] || 'General',
            image: image,
            stock: 999
        };

        if (product.name && product.price >= 0) {
            products.push(product);
        }
    }
    return products;
}
