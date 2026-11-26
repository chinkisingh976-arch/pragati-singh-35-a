const form = document.getElementById('productForm');
const sellerBody = document.getElementById('sellerBody');
const flashBox = document.getElementById('flash');
const saveButton = document.getElementById('saveButton');
const cancelButton = document.getElementById('cancelButton');
let products = [];
let flashTimer;

function showFlash(message, isError = false) {
    flashBox.textContent = message;
    flashBox.className = isError ? 'flash flash-error' : 'flash flash-success';
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => {
        flashBox.className = '';
        flashBox.textContent = '';
    }, 3500);
}

function makeCell(value) {
    const cell = document.createElement('td');
    cell.textContent = value;
    return cell;
}

function formatPrice(price) {
    return `₹${Number(price).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

async function apiRequest(url, options) {
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
    return data;
}

async function loadProducts() {
    try {
        products = await apiRequest('/api/products');
        sellerBody.replaceChildren();

        if (products.length === 0) {
            const row = document.createElement('tr');
            const cell = makeCell('No products yet.');
            cell.colSpan = 5;
            row.appendChild(cell);
            sellerBody.appendChild(row);
            return;
        }

        products.forEach(product => {
            const row = document.createElement('tr');
            row.append(
                makeCell(String(product.id)),
                makeCell(product.name),
                makeCell(formatPrice(product.price)),
                makeCell(String(product.stock))
            );

            const actions = document.createElement('td');
            const editButton = document.createElement('button');
            editButton.type = 'button';
            editButton.className = 'button button-small button-light';
            editButton.dataset.edit = product.id;
            editButton.textContent = 'Edit';

            const deleteButton = document.createElement('button');
            deleteButton.type = 'button';
            deleteButton.className = 'button button-small button-danger';
            deleteButton.dataset.delete = product.id;
            deleteButton.textContent = 'Delete';
            actions.append(editButton, deleteButton);
            row.appendChild(actions);
            sellerBody.appendChild(row);
        });
    } catch (error) {
        sellerBody.replaceChildren();
        const row = document.createElement('tr');
        const cell = makeCell(error.message);
        cell.colSpan = 5;
        row.appendChild(cell);
        sellerBody.appendChild(row);
        showFlash(error.message, true);
    }
}

function resetForm() {
    form.reset();
    document.getElementById('productId').value = '';
    document.getElementById('formTitle').textContent = 'Add a product';
    saveButton.textContent = 'Add product';
    cancelButton.classList.add('hidden');
}

form.addEventListener('submit', async event => {
    event.preventDefault();
    saveButton.disabled = true;

    const id = document.getElementById('productId').value;
    const product = {
        name: document.getElementById('pName').value.trim(),
        price: document.getElementById('pPrice').value,
        description: document.getElementById('pDesc').value.trim(),
        stock: document.getElementById('pStock').value,
        image: document.getElementById('pImage').value.trim()
    };

    try {
        await apiRequest(id ? `/api/products/${id}` : '/api/products', {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });
        showFlash(id ? 'Product updated.' : 'Product added.');
        resetForm();
        await loadProducts();
    } catch (error) {
        showFlash(error.message, true);
    } finally {
        saveButton.disabled = false;
    }
});

sellerBody.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button) return;

    if (button.dataset.edit) {
        const product = products.find(item => item.id === Number(button.dataset.edit));
        if (!product) return;
        document.getElementById('productId').value = product.id;
        document.getElementById('pName').value = product.name;
        document.getElementById('pPrice').value = product.price;
        document.getElementById('pDesc').value = product.description;
        document.getElementById('pStock').value = product.stock;
        document.getElementById('pImage').value = product.image;
        document.getElementById('formTitle').textContent = `Edit product #${product.id}`;
        saveButton.textContent = 'Save changes';
        cancelButton.classList.remove('hidden');
        document.getElementById('pName').focus();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
    }

    if (button.dataset.delete) {
        const product = products.find(item => item.id === Number(button.dataset.delete));
        if (!product || !window.confirm(`Delete "${product.name}"?`)) return;
        button.disabled = true;
        try {
            await apiRequest(`/api/products/${product.id}`, { method: 'DELETE' });
            if (document.getElementById('productId').value === String(product.id)) resetForm();
            showFlash('Product deleted.');
            await loadProducts();
        } catch (error) {
            showFlash(error.message, true);
            button.disabled = false;
        }
    }
});

cancelButton.addEventListener('click', resetForm);
loadProducts();
