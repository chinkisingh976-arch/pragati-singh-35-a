const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'public')));

function defaultImage(name) {
    const seed = encodeURIComponent(name.toLowerCase().replace(/\s+/g, '-'));
    return `https://picsum.photos/seed/${seed}/600/400`;
}

let products = [
    {
        id: 1,
        name: 'Wireless Earbuds',
        price: 1499,
        description: 'Bluetooth 5.3 with up to 20 hours of battery life.',
        image: 'https://picsum.photos/seed/earbuds/600/400',
        stock: 25
    },
    {
        id: 2,
        name: 'Smart Watch',
        price: 2999,
        description: 'Fitness tracking, heart-rate monitor, and sleep insights.',
        image: 'https://picsum.photos/seed/watch/600/400',
        stock: 15
    },
    {
        id: 3,
        name: 'Everyday Backpack',
        price: 999,
        description: 'Water-resistant 30L backpack with a padded laptop sleeve.',
        image: 'https://picsum.photos/seed/backpack/600/400',
        stock: 30
    },
    {
        id: 4,
        name: 'Running Shoes',
        price: 2499,
        description: 'Lightweight running shoes with soft cushioning.',
        image: 'https://picsum.photos/seed/running-shoes/600/400',
        stock: 20
    }
];
const orders = [];
let nextProductId = 5;
let nextOrderId = 1001;

function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function cleanProduct(body, partial = false) {
    if (!isObject(body)) {
        return { error: 'A JSON object is required' };
    }

    const allowedFields = ['name', 'price', 'description', 'image', 'stock'];
    const fields = Object.keys(body);
    if (
        fields.some(field => !allowedFields.includes(field)) ||
        (partial && fields.length === 0)
    ) {
        return { error: 'Provide valid product fields: name, price, description, image, and stock' };
    }
    if (!partial && !['name', 'price', 'description', 'stock'].every(field => fields.includes(field))) {
        return { error: 'Name, price, description, and stock are required' };
    }

    const value = {};
    if ('name' in body) {
        if (typeof body.name !== 'string' || !body.name.trim() || body.name.trim().length > 100) {
            return { error: 'Name must be between 1 and 100 characters' };
        }
        value.name = body.name.trim();
    }
    if ('description' in body) {
        if (
            typeof body.description !== 'string' ||
            !body.description.trim() ||
            body.description.trim().length > 1000
        ) {
            return { error: 'Description must be between 1 and 1000 characters' };
        }
        value.description = body.description.trim();
    }
    if ('price' in body) {
        if (
            (typeof body.price !== 'number' && typeof body.price !== 'string') ||
            (typeof body.price === 'string' && !body.price.trim())
        ) {
            return { error: 'Price must be a non-negative number' };
        }
        value.price = Number(body.price);
        if (!Number.isFinite(value.price) || value.price < 0 || value.price > 1000000000) {
            return { error: 'Price must be a non-negative number' };
        }
    }
    if ('stock' in body) {
        if (
            (typeof body.stock !== 'number' && typeof body.stock !== 'string') ||
            (typeof body.stock === 'string' && !body.stock.trim())
        ) {
            return { error: 'Stock must be a non-negative whole number' };
        }
        value.stock = Number(body.stock);
        if (!Number.isSafeInteger(value.stock) || value.stock < 0) {
            return { error: 'Stock must be a non-negative whole number' };
        }
    }
    if ('image' in body) {
        if (typeof body.image !== 'string') {
            return { error: 'Image must be a valid HTTP or HTTPS URL' };
        }
        const image = body.image.trim();
        if (image) {
            try {
                const url = new URL(image);
                if (!['http:', 'https:'].includes(url.protocol)) {
                    return { error: 'Image must be a valid HTTP or HTTPS URL' };
                }
                value.image = url.toString();
            } catch {
                return { error: 'Image must be a valid HTTP or HTTPS URL' };
            }
        } else if (value.name) {
            value.image = defaultImage(value.name);
        }
    } else if (!partial) {
        value.image = defaultImage(value.name);
    }

    return { value };
}

function validatePayment(payment) {
    if (!isObject(payment)) return 'Payment details are required';

    const cardNumber = typeof payment.cardNumber === 'string'
        ? payment.cardNumber.replace(/\s+/g, '')
        : '';
    if (!/^\d{16}$/.test(cardNumber)) return 'Card number must be 16 digits';

    const expiry = typeof payment.expiry === 'string'
        ? /^(\d{2})\/(\d{2})$/.exec(payment.expiry.trim())
        : null;
    if (!expiry) return 'Expiry must be in MM/YY format';

    const month = Number(expiry[1]);
    const year = 2000 + Number(expiry[2]);
    if (month < 1 || month > 12) return 'Invalid expiry month';
    const now = new Date();
    if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
        return 'Card has expired';
    }

    if (typeof payment.cvv !== 'string' || !/^\d{3}$/.test(payment.cvv)) {
        return 'CVV must be 3 digits';
    }

    return { cardLast4: cardNumber.slice(-4) };
}

app.get('/api/products', (req, res) => {
    res.status(200).json(products);
});

app.post('/api/products', (req, res) => {
    const result = cleanProduct(req.body);
    if (result.error) return res.status(400).json({ error: result.error });

    const product = { id: nextProductId++, ...result.value };
    products.push(product);
    res.status(201).json(product);
});

app.put('/api/products/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({ error: 'Product id must be a positive integer' });
    }

    const product = products.find(item => item.id === id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const result = cleanProduct(req.body, true);
    if (result.error) return res.status(400).json({ error: result.error });

    Object.assign(product, result.value);
    res.status(200).json(product);
});

app.delete('/api/products/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({ error: 'Product id must be a positive integer' });
    }

    const index = products.findIndex(item => item.id === id);
    if (index === -1) return res.status(404).json({ error: 'Product not found' });

    products.splice(index, 1);
    res.status(200).json({ message: 'Product deleted' });
});

app.post('/api/orders', (req, res) => {
    const { items, customer, payment } = isObject(req.body) ? req.body : {};
    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Cart is empty' });
    }
    if (items.length > 100) {
        return res.status(400).json({ error: 'Cart has too many line items' });
    }
    if (
        !isObject(customer) ||
        typeof customer.name !== 'string' || !customer.name.trim() ||
        typeof customer.address !== 'string' || !customer.address.trim()
    ) {
        return res.status(400).json({ error: 'Name and address are required' });
    }
    if (customer.name.trim().length > 100 || customer.address.trim().length > 500) {
        return res.status(400).json({ error: 'Name or address is too long' });
    }

    const paymentResult = validatePayment(payment);
    if (typeof paymentResult === 'string') {
        return res.status(400).json({ error: paymentResult });
    }

    const quantities = new Map();
    for (const item of items) {
        const id = Number(item && item.id);
        const quantity = Number(item && item.qty);
        if (!Number.isSafeInteger(id) || id < 1 || !Number.isSafeInteger(quantity) || quantity < 1) {
            return res.status(400).json({ error: 'Invalid product or quantity in cart' });
        }
        const combinedQuantity = (quantities.get(id) || 0) + quantity;
        if (!Number.isSafeInteger(combinedQuantity)) {
            return res.status(400).json({ error: 'Invalid quantity in cart' });
        }
        quantities.set(id, combinedQuantity);
    }

    const orderItems = [];
    let total = 0;
    for (const [id, quantity] of quantities) {
        const product = products.find(item => item.id === id);
        if (!product) {
            return res.status(400).json({ error: 'A product in your cart no longer exists' });
        }
        if (quantity > product.stock) {
            return res.status(400).json({ error: `Only ${product.stock} left for ${product.name}` });
        }

        orderItems.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            qty: quantity
        });
        total += product.price * quantity;
    }
    if (!Number.isFinite(total)) {
        return res.status(400).json({ error: 'Order total is invalid' });
    }

    total = Math.round((total + Number.EPSILON) * 100) / 100;
    orderItems.forEach(item => {
        products.find(product => product.id === item.productId).stock -= item.qty;
    });

    const order = {
        id: nextOrderId++,
        date: new Date().toISOString(),
        customer: {
            name: customer.name.trim(),
            address: customer.address.trim()
        },
        items: orderItems,
        total,
        paymentMethod: `Demo card ending ${paymentResult.cardLast4}`,
        status: 'Paid'
    };
    orders.push(order);
    res.status(201).json(order);
});

app.get('/api/orders', (req, res) => {
    res.status(200).json(orders);
});

app.use('/api', (req, res) => {
    res.status(404).json({ error: 'API route not found' });
});

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ error: 'Request body contains invalid JSON' });
    }
    if (err.type === 'entity.too.large') {
        return res.status(413).json({ error: 'Request body is too large' });
    }

    console.error('Request error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
    console.log(`E-commerce server running at http://localhost:${PORT}`);
});
