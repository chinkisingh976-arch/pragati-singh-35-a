
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const products = [
    {
        id: 1,
        name: 'Laptop',
        price: 55000,
        description: '15 inch laptop with 16GB RAM'
    },
    {
        id: 2,
        name: 'Mobile',
        price: 18000,
        description: '5G smartphone with 128GB storage'
    }
];

let nextId = 3;

function parsePrice(value) {
    if (
        (typeof value !== 'number' && typeof value !== 'string') ||
        (typeof value === 'string' && !value.trim())
    ) {
        return null;
    }

    const price = Number(value);
    return Number.isFinite(price) && price >= 0 ? price : null;
}

app.get('/', (req, res) => {
    res.send('Welcome to Express CRUD Application');
});

app.get('/products', (req, res) => {
    res.status(200).json(products);
});

app.get('/products/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({ message: 'Product id must be a positive integer' });
    }

    const product = products.find(p => p.id === id);

    if (!product) {
        return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json(product);
});

app.post('/products', (req, res) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({ message: 'A JSON object is required' });
    }

    const { name, price, description } = body;
    const numericPrice = parsePrice(price);
    if (
        typeof name !== 'string' || !name.trim() ||
        numericPrice === null ||
        typeof description !== 'string' || !description.trim()
    ) {
        return res.status(400).json({
            message: 'name and description must be non-empty strings, and price must be a non-negative number'
        });
    }

    const newProduct = {
        id: nextId++,
        name: name.trim(),
        price: numericPrice,
        description: description.trim()
    };

    products.push(newProduct);
    res.status(201).json(newProduct);
});

app.put('/products/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({ message: 'Product id must be a positive integer' });
    }

    const product = products.find(p => p.id === id);

    if (!product) {
        return res.status(404).json({ message: 'Product not found' });
    }

    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({ message: 'A JSON object with fields to update is required' });
    }

    const allowedFields = ['name', 'price', 'description'];
    const fields = Object.keys(body);
    if (fields.length === 0 || fields.some(field => !allowedFields.includes(field))) {
        return res.status(400).json({
            message: 'Provide at least one valid field: name, price, or description'
        });
    }

    const { name, price, description } = body;
    const numericPrice = price === undefined ? undefined : parsePrice(price);
    if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
        return res.status(400).json({ message: 'name must be a non-empty string' });
    }
    if (price !== undefined && numericPrice === null) {
        return res.status(400).json({ message: 'price must be a non-negative number' });
    }
    if (description !== undefined && (typeof description !== 'string' || !description.trim())) {
        return res.status(400).json({ message: 'description must be a non-empty string' });
    }

    if (name !== undefined) product.name = name.trim();
    if (numericPrice !== undefined) product.price = numericPrice;
    if (description !== undefined) product.description = description.trim();

    res.status(200).json(product);
});

app.delete('/products/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({ message: 'Product id must be a positive integer' });
    }

    const index = products.findIndex(p => p.id === id);

    if (index === -1) {
        return res.status(404).json({ message: 'Product not found' });
    }

    const deleted = products.splice(index, 1)[0];

    res.status(200).json({
        message: 'Product deleted',
        product: deleted
    });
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
