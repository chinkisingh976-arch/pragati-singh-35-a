const form = document.getElementById('productForm');
const productBody = document.getElementById('productBody');
const productCount = document.getElementById('productCount');
const statusMessage = document.getElementById('statusMessage');
const submitButton = document.getElementById('submitButton');

function renderProducts(products) {
    productBody.replaceChildren();
    productCount.textContent = `${products.length} ${products.length === 1 ? 'item' : 'items'}`;

    if (products.length === 0) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 4;
        cell.className = 'table-message';
        cell.textContent = 'No products yet. Add one using the form above.';
        row.appendChild(cell);
        productBody.appendChild(row);
        return;
    }

    products.forEach((product) => {
        const row = document.createElement('tr');
        const values = [
            product.id,
            product.name,
            `Rs. ${Number(product.price).toLocaleString('en-IN')}`
        ];

        values.forEach((value) => {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.appendChild(cell);
        });

        const ratingCell = document.createElement('td');
        ratingCell.className = 'rating';
        ratingCell.textContent = `${Number(product.rating).toFixed(1)} ★`;
        row.appendChild(ratingCell);
        productBody.appendChild(row);
    });
}

async function loadProducts() {
    productBody.innerHTML = '<tr><td class="table-message" colspan="4">Loading products…</td></tr>';

    try {
        const response = await fetch('/api/products');
        if (!response.ok) {
            throw new Error('Unable to load products. Please try again.');
        }

        const products = await response.json();
        renderProducts(products);
    } catch (error) {
        productCount.textContent = '';
        productBody.innerHTML = '<tr><td class="table-message" colspan="4">Products could not be loaded.</td></tr>';
        statusMessage.textContent = error.message;
        statusMessage.classList.remove('success');
    }
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    statusMessage.textContent = '';
    statusMessage.classList.remove('success');
    submitButton.disabled = true;

    const product = {
        name: form.elements.name.value.trim(),
        price: form.elements.price.value,
        rating: form.elements.rating.value
    };

    try {
        const response = await fetch('/api/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Unable to add product.');
        }

        form.reset();
        statusMessage.textContent = `${result.name} was added to the catalog.`;
        statusMessage.classList.add('success');
        await loadProducts();
    } catch (error) {
        statusMessage.textContent = error.message;
        statusMessage.classList.remove('success');
    } finally {
        submitButton.disabled = false;
    }
});

loadProducts();
