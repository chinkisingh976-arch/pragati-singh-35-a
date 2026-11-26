const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const products = [
    { id: 1, name: 'Headphones', price: 1999, rating: 4.5 },
    { id: 2, name: 'Keyboard', price: 899, rating: 4.2 },
    { id: 3, name: 'Mouse', price: 499, rating: 4.0 }
];
let nextId = 4;

function parseNumber(value) {
    if (
        (typeof value !== 'number' && typeof value !== 'string') ||
        (typeof value === 'string' && !value.trim())
    ) {
        return null;
    }

    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}

app.get('/api/products', (req, res) => {
    res.status(200).json(products);
});

app.post('/api/products', (req, res) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({ message: 'A JSON object is required' });
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const price = parseNumber(body.price);
    const rating = parseNumber(body.rating);

    if (!name || price === null || price < 0 || rating === null) {
        return res.status(400).json({
            message: 'A product name, non-negative price, and rating are required'
        });
    }
    if (rating < 0 || rating > 5) {
        return res.status(400).json({ message: 'Rating must be between 0 and 5' });
    }

    const product = { id: nextId++, name, price, rating };
    products.push(product);
    res.status(201).json(product);
});

app.use('/api', (req, res) => {
    res.status(404).json({ message: 'API route not found' });
});

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ message: 'Request body contains invalid JSON' });
    }

    next(err);
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
