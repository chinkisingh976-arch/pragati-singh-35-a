const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/productDB';

app.use(express.json());

const productSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        price: { type: Number, required: true, min: 0 },
        description: { type: String, required: true, trim: true }
    },
    { timestamps: true }
);

const Product = mongoose.model('Product', productSchema);

function isObjectBody(body) {
    return body !== null && typeof body === 'object' && !Array.isArray(body);
}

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

function validateProductFields(body, partial) {
    const allowedFields = ['name', 'price', 'description'];
    const fields = Object.keys(body);

    if (
        fields.some(field => !allowedFields.includes(field)) ||
        (partial && fields.length === 0)
    ) {
        return 'Provide valid product fields: name, price, and description';
    }

    if (!partial && !allowedFields.every(field => fields.includes(field))) {
        return 'name, price, and description are required';
    }

    if ('name' in body && (typeof body.name !== 'string' || !body.name.trim())) {
        return 'name must be a non-empty string';
    }
    if ('price' in body && parsePrice(body.price) === null) {
        return 'price must be a non-negative number';
    }
    if (
        'description' in body &&
        (typeof body.description !== 'string' || !body.description.trim())
    ) {
        return 'description must be a non-empty string';
    }

    return null;
}

function isValidProductId(id) {
    return mongoose.isObjectIdOrHexString(id);
}

app.get('/', (req, res) => {
    res.send('Product API is running. Use /products to manage products.');
});

app.post('/products', async (req, res) => {
    if (!isObjectBody(req.body)) {
        return res.status(400).json({ message: 'A JSON object is required' });
    }

    const validationMessage = validateProductFields(req.body, false);
    if (validationMessage) {
        return res.status(400).json({ message: validationMessage });
    }

    const product = await Product.create({
        name: req.body.name.trim(),
        price: parsePrice(req.body.price),
        description: req.body.description.trim()
    });

    res.status(201).json(product);
});

app.get('/products', async (req, res) => {
    const products = await Product.find().sort({ createdAt: -1 });
    res.status(200).json(products);
});

app.get('/products/:id', async (req, res) => {
    if (!isValidProductId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid product id' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
        return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json(product);
});

app.put('/products/:id', async (req, res) => {
    if (!isValidProductId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid product id' });
    }
    if (!isObjectBody(req.body)) {
        return res.status(400).json({ message: 'A JSON object with fields to update is required' });
    }

    const validationMessage = validateProductFields(req.body, true);
    if (validationMessage) {
        return res.status(400).json({ message: validationMessage });
    }

    const updates = { ...req.body };
    if (typeof updates.name === 'string') updates.name = updates.name.trim();
    if (typeof updates.description === 'string') updates.description = updates.description.trim();
    if (updates.price !== undefined) updates.price = parsePrice(updates.price);

    const product = await Product.findByIdAndUpdate(
        req.params.id,
        updates,
        { new: true, runValidators: true }
    );
    if (!product) {
        return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json(product);
});

app.delete('/products/:id', async (req, res) => {
    if (!isValidProductId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid product id' });
    }

    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
        return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json({ message: 'Product deleted', product });
});

app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ message: 'Request body contains invalid JSON' });
    }
    if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
        return res.status(400).json({ message: err.message });
    }

    console.error('Request error:', err);
    res.status(500).json({ message: 'Internal server error' });
});

async function startServer() {
    try {
        await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 });
        console.log('MongoDB connected');
        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
        process.exitCode = 1;
    }
}

startServer();
