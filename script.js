const API_BASE = '/api/products';

let editingId = null;

// DOM elements
const productForm = document.getElementById('productForm');
const editForm = document.getElementById('editForm');
const editSection = document.getElementById('editSection');
const cancelEdit = document.getElementById('cancelEdit');
const refreshBtn = document.getElementById('refresh');
const productsList = document.getElementById('productsList');

// Load products
async function loadProducts() {
  try {
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error('Failed to fetch');
    const products = await res.json();
    displayProducts(products);
  } catch (err) {
    showMessage('Error loading products: ' + err.message, 'error');
  }
}

// Display products
function displayProducts(products) {
  productsList.innerHTML = '';
  products.forEach(product => {
    const div = document.createElement('div');
    div.className = 'product';
    div.innerHTML = `
      <h3>${product.name}</h3>
      <p><strong>₹${product.price.toFixed(2)}</strong></p>
      <p>${product.description || 'No description'}</p>
      <div class="actions">
        <button class="btn-edit" onclick="editProduct('${product._id}')">Edit</button>
        <button class="btn-delete" onclick="deleteProduct('${product._id}')">Delete</button>
      </div>
    `;
    productsList.appendChild(div);
  });
}

// Create/Edit product
async function saveProduct(formData, isEdit = false) {
  try {
    const method = isEdit ? 'PUT' : 'POST';
    const url = isEdit ? `${API_BASE}/${editingId}` : API_BASE;
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to save');
    }
    const data = await res.json();
    showMessage(isEdit ? 'Product updated!' : 'Product added!', 'success');
    loadProducts();
    resetForms();
  } catch (err) {
    showMessage(err.message, 'error');
  }
}

// Edit product
function editProduct(id) {
  editingId = id;
  // Fetch current product
  fetch(`${API_BASE}/${id}`)
    .then(res => res.json())
    .then(product => {
      document.getElementById('editId').value = id;
      document.getElementById('editName').value = product.name;
      document.getElementById('editPrice').value = product.price;
      document.getElementById('editDescription').value = product.description || '';
      editSection.style.display = 'block';
      productForm.style.display = 'none';
    })
    .catch(err => showMessage('Error loading product: ' + err.message, 'error'));
}

// Delete product
async function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  try {
    const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Delete failed');
    }
    showMessage('Product deleted!', 'success');
    loadProducts();
  } catch (err) {
    showMessage(err.message, 'error');
  }
}

// Reset forms
function resetForms() {
  productForm.reset();
  editForm.reset();
  editSection.style.display = 'none';
  productForm.style.display = 'block';
  editingId = null;
}

// Show message
function showMessage(msg, type) {
  const msgDiv = document.createElement('div');
  msgDiv.className = type;
  msgDiv.textContent = msg;
  document.querySelector('.container').appendChild(msgDiv);
  setTimeout(() => msgDiv.remove(), 3000);
}

// Event listeners
productForm.addEventListener('submit', e => {
  e.preventDefault();
  const formData = {
    name: document.getElementById('name').value,
    price: parseFloat(document.getElementById('price').value),
    description: document.getElementById('description').value
  };
  saveProduct(formData);
});

editForm.addEventListener('submit', e => {
  e.preventDefault();
  const formData = {
    name: document.getElementById('editName').value,
    price: parseFloat(document.getElementById('editPrice').value),
    description: document.getElementById('editDescription').value
  };
  saveProduct(formData, true);
});

cancelEdit.addEventListener('click', resetForms);

refreshBtn.addEventListener('click', loadProducts);

// Initial load
