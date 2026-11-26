const productGrid = document.getElementById('productGrid');
const cartItems = document.getElementById('cartItems');
const checkoutBox = document.getElementById('checkoutBox');
const checkoutForm = document.getElementById('checkoutForm');
const flashBox = document.getElementById('flash');
const payButton = document.getElementById('payButton');

let products = [];
let flashTimer;
let cart = readCart();

function readCart() {
    try {
        const stored = JSON.parse(localStorage.getItem('myshop-cart') || '{}');
        if (!stored || typeof stored !== 'object' || Array.isArray(stored)) {
            showFlash('Saved cart data was invalid; a new cart was started.', true);
            return {};
        }

        const entries = Object.entries(stored);
        const validEntries = entries.filter(([id, quantity]) =>
            /^\d+$/.test(id) && Number.isSafeInteger(quantity) && quantity > 0
        );
        if (validEntries.length !== entries.length) {
            showFlash('Some invalid saved cart items were discarded.', true);
        }
        return Object.fromEntries(validEntries);
    } catch (error) {
        showFlash('Saved cart data could not be read; a new cart was started.', true);
        return {};
    }
}

function showFlash(message, isError = false) {
    flashBox.textContent = message;
    flashBox.className = isError ? 'flash flash-error' : 'flash flash-success';
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => {
        flashBox.className = '';
        flashBox.textContent = '';
    }, 3500);
}

function saveCart() {
    try {
        localStorage.setItem('myshop-cart', JSON.stringify(cart));
    } catch (error) {
        showFlash('Your browser could not save the cart between visits.', true);
    }
    document.getElementById('cartCount').textContent =
        Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
}

async function requestJson(url, options) {
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
    return data;
}

function createTextElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = text;
    return element;
}

function formatPrice(price) {
    return `₹${Number(price).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

async function loadProducts() {
    try {
        products = await requestJson('/api/products');
        renderProducts();
        return true;
    } catch (error) {
        productGrid.replaceChildren(createTextElement('p', 'empty-state', error.message));
        showFlash(error.message, true);
        return false;
    }
}

function renderProducts() {
    productGrid.replaceChildren();
    document.getElementById('productCount').textContent =
        `${products.length} ${products.length === 1 ? 'item' : 'items'}`;

    if (products.length === 0) {
        productGrid.appendChild(createTextElement('p', 'empty-state', 'No products are available right now.'));
        return;
    }

    products.forEach(product => {
        const card = document.createElement('article');
        card.className = 'product-card';

        const image = document.createElement('img');
        image.className = 'product-image';
        image.src = product.image;
        image.alt = product.name;
        image.loading = 'lazy';
        image.addEventListener('error', () => {
            image.removeAttribute('src');
            image.classList.add('image-unavailable');
            image.alt = 'Product image unavailable';
        }, { once: true });

        const details = document.createElement('div');
        details.className = 'product-details';
        const meta = createTextElement('p', 'product-stock', product.stock > 0 ? `${product.stock} in stock` : 'Sold out');
        const title = createTextElement('h3', '', product.name);
        const description = createTextElement('p', 'product-description', product.description);
        const bottom = document.createElement('div');
        bottom.className = 'product-bottom';
        bottom.appendChild(createTextElement('strong', 'product-price', formatPrice(product.price)));

        const addButton = document.createElement('button');
        addButton.type = 'button';
        addButton.className = 'button button-dark';
        addButton.dataset.add = product.id;
        addButton.textContent = product.stock > 0 ? 'Add to cart +' : 'Sold out';
        addButton.disabled = product.stock < 1;
        bottom.appendChild(addButton);

        details.append(meta, title, description, bottom);
        card.append(image, details);
        productGrid.appendChild(card);
    });
}

function updateCartView() {
    cartItems.replaceChildren();
    const availableProducts = Object.keys(cart)
        .map(id => products.find(product => product.id === Number(id)))
        .filter(Boolean);

    Object.keys(cart).forEach(id => {
        if (!products.some(product => product.id === Number(id))) delete cart[id];
    });
    saveCart();

    if (availableProducts.length === 0) {
        cartItems.appendChild(createTextElement('p', 'empty-state', 'Your cart is empty. Find something you love in the shop.'));
        checkoutBox.classList.add('hidden');
        return;
    }

    let total = 0;
    availableProducts.forEach(product => {
        const quantity = cart[product.id];
        total += product.price * quantity;
        const row = document.createElement('article');
        row.className = 'cart-row';
        row.appendChild(createTextElement('h3', '', product.name));
        row.appendChild(createTextElement('p', 'muted', `${formatPrice(product.price)} each`));
        row.appendChild(createTextElement('strong', '', formatPrice(product.price * quantity)));

        const controls = document.createElement('div');
        controls.className = 'quantity-controls';
        const decrement = document.createElement('button');
        decrement.type = 'button';
        decrement.className = 'quantity-button';
        decrement.dataset.minus = product.id;
        decrement.setAttribute('aria-label', `Decrease ${product.name} quantity`);
        decrement.textContent = '−';
        const quantityLabel = createTextElement('span', '', String(quantity));
        const increment = document.createElement('button');
        increment.type = 'button';
        increment.className = 'quantity-button';
        increment.dataset.plus = product.id;
        increment.setAttribute('aria-label', `Increase ${product.name} quantity`);
        increment.textContent = '+';
        increment.disabled = quantity >= product.stock;
        controls.append(decrement, quantityLabel, increment);

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'text-button';
        remove.dataset.remove = product.id;
        remove.textContent = 'Remove';
        row.append(controls, remove);
        cartItems.appendChild(row);
    });

    const totalLine = createTextElement('p', 'cart-total', `Total ${formatPrice(total)}`);
    cartItems.appendChild(totalLine);
    checkoutBox.classList.remove('hidden');
}

async function renderCart() {
    if (await loadProducts()) updateCartView();
}

async function renderOrders() {
    const orderList = document.getElementById('orderList');
    orderList.replaceChildren();
    try {
        const orders = await requestJson('/api/orders');
        if (orders.length === 0) {
            orderList.appendChild(createTextElement('p', 'empty-state', 'No successful orders yet.'));
            return;
        }

        orders.slice().reverse().forEach(order => {
            const card = document.createElement('article');
            card.className = 'order-card';
            const heading = document.createElement('div');
            heading.className = 'order-heading';
            heading.append(
                createTextElement('h2', '', `Order #${order.id}`),
                createTextElement('span', 'order-status', order.status)
            );
            card.append(heading, createTextElement('p', 'muted', new Date(order.date).toLocaleString()));
            card.appendChild(createTextElement('p', '', `Deliver to ${order.customer.name} — ${order.customer.address}`));

            const itemList = document.createElement('ul');
            order.items.forEach(item => {
                itemList.appendChild(createTextElement('li', '', `${item.name} × ${item.qty} — ${formatPrice(item.price * item.qty)}`));
            });
            card.append(
                itemList,
                createTextElement('strong', '', `Total paid ${formatPrice(order.total)}`),
                createTextElement('p', 'muted', order.paymentMethod)
            );
            orderList.appendChild(card);
        });
    } catch (error) {
        orderList.appendChild(createTextElement('p', 'empty-state', error.message));
    }
}

async function showView(name) {
    document.querySelectorAll('.view').forEach(view => view.classList.add('hidden'));
    document.getElementById(name).classList.remove('hidden');
    document.querySelectorAll('nav button[data-view]').forEach(button => {
        button.classList.toggle('active', button.dataset.view === name);
    });

    if (name === 'products') await loadProducts();
    if (name === 'cart') await renderCart();
    if (name === 'orders') await renderOrders();
}

document.querySelectorAll('nav button[data-view]').forEach(button => {
    button.addEventListener('click', () => showView(button.dataset.view));
});

productGrid.addEventListener('click', event => {
    const button = event.target.closest('button[data-add]');
    if (!button) return;

    const product = products.find(item => item.id === Number(button.dataset.add));
    if (!product) return;
    const quantity = cart[product.id] || 0;
    if (quantity >= product.stock) {
        showFlash(`Only ${product.stock} available for ${product.name}.`, true);
        return;
    }

    cart[product.id] = quantity + 1;
    saveCart();
    showFlash(`${product.name} added to your cart.`);
});

cartItems.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button) return;
    const id = Number(button.dataset.plus || button.dataset.minus || button.dataset.remove);
    const product = products.find(item => item.id === id);
    if (!product) return;

    if (button.dataset.plus) {
        if (cart[id] >= product.stock) {
            showFlash(`Only ${product.stock} available for ${product.name}.`, true);
            return;
        }
        cart[id] += 1;
    } else if (button.dataset.minus) {
        cart[id] -= 1;
        if (cart[id] < 1) delete cart[id];
    } else if (button.dataset.remove) {
        delete cart[id];
    } else {
        return;
    }

    saveCart();
    await renderCart();
});

checkoutForm.addEventListener('submit', async event => {
    event.preventDefault();
    payButton.disabled = true;
    payButton.textContent = 'Processing…';

    const body = {
        items: Object.entries(cart).map(([id, qty]) => ({ id: Number(id), qty })),
        customer: {
            name: document.getElementById('custName').value.trim(),
            address: document.getElementById('custAddress').value.trim()
        },
        payment: {
            cardNumber: document.getElementById('cardNumber').value,
            expiry: document.getElementById('expiry').value,
            cvv: document.getElementById('cvv').value
        }
    };

    try {
        const order = await requestJson('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        cart = {};
        saveCart();
        checkoutForm.reset();
        await loadProducts();
        showFlash(`Demo payment successful. Order #${order.id} placed.`);
        await showView('orders');
    } catch (error) {
        showFlash(error.message, true);
    } finally {
        payButton.disabled = false;
        payButton.textContent = 'Pay now';
    }
});

saveCart();
loadProducts();
