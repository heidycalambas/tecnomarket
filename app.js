// CONFIGURACIÓN DE LA TIENDA Y API
const STORE_CONFIG = {
    storeName: "TecnoMarket Colombia",
    storeDescription: "Tecnología de última generación",
    adminEmail: "admin@tecnomarket.co",
    apiUrl: "api/" // URL base de las APIs PHP
};

let currentUser = null;
let cart = [];
let products = [];

// FUNCIONES DE NAVEGACIÓN
function showWelcome() {
    document.getElementById('welcomeScreen').style.display = 'block';
    document.getElementById('authContainer').style.display = 'none';
    document.getElementById('mainTabs').style.display = 'none';
    document.getElementById('mainContent').style.display = 'none';
    document.getElementById('userInfo').style.display = 'none';
    loadPublicProducts();
}

function showLogin() {
    document.getElementById('welcomeScreen').style.display = 'none';
    document.getElementById('authContainer').style.display = 'block';
    switchAuthTab('login');
}

function showRegister() {
    document.getElementById('welcomeScreen').style.display = 'none';
    document.getElementById('authContainer').style.display = 'block';
    switchAuthTab('register');
}

function switchAuthTab(tab) {
    document.getElementById('loginForm').style.display = tab === 'login' ? 'block' : 'none';
    document.getElementById('registerForm').style.display = tab === 'register' ? 'block' : 'none';
    
    document.getElementById('loginTab').classList.toggle('active', tab === 'login');
    document.getElementById('registerTab').classList.toggle('active', tab === 'register');
}

// FUNCIONES DE AUTENTICACIÓN (con API)
async function login() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        showAlert('Por favor completa todos los campos', 'error', 'loginMessage');
        return;
    }

    try {
        const response = await fetch(`${STORE_CONFIG.apiUrl}auth.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'login', email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            showMainInterface();
            showAlert('¡Bienvenido ' + currentUser.name + '!', 'success');
        } else {
            showAlert(data.message || 'Email o contraseña incorrectos', 'error', 'loginMessage');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Error al conectar con el servidor', 'error', 'loginMessage');
    }
}

async function register() {
    const email = document.getElementById('regEmail').value;
    const name = document.getElementById('regName').value;
    const password = document.getElementById('regPassword').value;
    const type = document.getElementById('regType').value;
    
    if (!email || !name || !password) {
        showAlert('Por favor completa todos los campos', 'error', 'registerMessage');
        return;
    }

    try {
        const response = await fetch(`${STORE_CONFIG.apiUrl}auth.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'register', email, name, password, type })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            showMainInterface();
            showAlert('¡Cuenta creada exitosamente!', 'success');
        } else {
            showAlert(data.message || 'Error al crear la cuenta', 'error', 'registerMessage');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Error al conectar con el servidor', 'error', 'registerMessage');
    }
}

function logout() {
    currentUser = null;
    cart = [];
    localStorage.removeItem('currentUser');
    showWelcome();
}

function showMainInterface() {
    document.getElementById('welcomeScreen').style.display = 'none';
    document.getElementById('authContainer').style.display = 'none';
    document.getElementById('mainTabs').style.display = 'flex';
    document.getElementById('mainContent').style.display = 'block';
    document.getElementById('userInfo').style.display = 'block';
    
    // Actualizar información del usuario
    document.getElementById('userName').textContent = currentUser.name;
    const badge = getBadgeForType(currentUser.type);
    document.getElementById('userBadge').innerHTML = badge;
    
    // Mostrar/ocultar pestaña de vender según el rol
    const sellerTab = document.getElementById('sellerTab');
    sellerTab.style.display = (currentUser.type === 'seller' || currentUser.type === 'admin') ? 'flex' : 'none';
    
    // Mostrar/ocultar panel de administración SOLO para admin
    const adminSection = document.getElementById('adminSection');
    adminSection.style.display = currentUser.type === 'admin' ? 'block' : 'none';
    
    // Cargar datos iniciales
    loadProducts();
    updateCartDisplay();
    loadProfile();
    loadMyProducts();
    if (currentUser.type === 'admin') loadAdminProducts();
}

function getBadgeForType(type) {
    switch(type) {
        case 'admin': return '<span class="admin-badge">👑 Admin</span>';
        case 'seller': return '<span class="seller-badge">🏪 Vendedor</span>';
        case 'buyer': return '<span class="buyer-badge">🛒 Comprador</span>';
        default: return '';
    }
}

// FUNCIONES PRINCIPALES
function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');
    document.querySelector(`[onclick="switchTab('${tabName}')"]`).classList.add('active');
    
    if (tabName === 'marketplace') {
        loadProducts();
    } else if (tabName === 'profile') {
        loadProfile();
    } else if (tabName === 'seller') {
        loadMyProducts();
    } else if (tabName === 'cart') {
        updateCartDisplay();
    }
}

// FUNCIONES DE PRODUCTOS (con API)
async function loadPublicProducts() {
    try {
        const response = await fetch(`${STORE_CONFIG.apiUrl}products.php?action=getPublic`);
        const data = await response.json();
        
        if (data.success) {
            products = data.products;
            const container = document.getElementById('publicProducts');
            container.innerHTML = '';
            
            data.products.slice(0, 8).forEach(product => {
                const productCard = createProductCard(product, true);
                container.appendChild(productCard);
            });
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

async function loadProducts() {
    try {
        const response = await fetch(`${STORE_CONFIG.apiUrl}products.php?action=getAll`);
        const data = await response.json();
        
        if (data.success) {
            products = data.products;
            const container = document.getElementById('productsList');
            container.innerHTML = '';
            
            const availableProducts = products.filter(p => p.stock > 0);
            availableProducts.forEach(product => {
                const productCard = createProductCard(product, false);
                container.appendChild(productCard);
            });
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function createProductCard(product, isPublic) {
    const productCard = document.createElement('div');
    productCard.className = 'product-card';
    
    let controls = '';
    if (!isPublic && currentUser) {
        if (currentUser.type === 'admin') {
            controls = `
                <div class="admin-controls">
                    <button class="edit-product-btn" onclick="editProduct(${product.id})">✏️</button>
                    <button class="delete-product-btn" onclick="deleteProduct(${product.id})">🗑️</button>
                </div>
            `;
        } else if (currentUser.type === 'seller' && product.seller_email === currentUser.email) {
            controls = `
                <div class="seller-controls">
                    <button class="edit-product-btn" onclick="editProduct(${product.id})">✏️</button>
                    <button class="delete-product-btn" onclick="deleteProduct(${product.id})">🗑️</button>
                </div>
            `;
        }
    }
    
    const buyButton = isPublic ? 
        '<div style="background: #e8f4fd; padding: 15px; border-radius: 10px; margin-top: 15px;"><small>💡 Inicia sesión para comprar este producto</small></div>' :
        (product.stock > 0 ? 
            `<button onclick="addToCart(${product.id})" style="width: 100%; margin-top: 15px;">🛒 Agregar al Carrito - $${formatCOP(product.price)} COP</button>` : 
            '<button disabled style="width: 100%; margin-top: 15px;">😔 Sin Stock</button>'
        );
    
    productCard.innerHTML = `
        ${controls}
        <div class="product-image">${product.image || '📦'}</div>
        <h3 style="margin-bottom: 10px; color: #2c3e50;">${product.name}</h3>
        <p style="color: #7f8c8d; line-height: 1.6; margin-bottom: 15px;">${product.description}</p>
        <div class="product-price">$${formatCOP(product.price)} COP</div>
        <p><strong>📦 Stock:</strong> ${product.stock} unidades</p>
        <p><strong>📁 Categoría:</strong> ${product.category}</p>
        <p><strong>🏪 Vendedor:</strong> ${product.seller || product.seller_name}</p>
        ${buyButton}
    `;
    return productCard;
}

async function loadMyProducts() {
    if (!currentUser || (currentUser.type !== 'seller' && currentUser.type !== 'admin')) {
        const container = document.getElementById('myProductsList');
        container.innerHTML = '<div class="alert error">🔒 Solo los vendedores pueden publicar productos</div>';
        return;
    }

    try {
        const response = await fetch(`${STORE_CONFIG.apiUrl}products.php?action=getMyProducts&email=${currentUser.email}`);
        const data = await response.json();
        
        const container = document.getElementById('myProductsList');
        container.innerHTML = '';
        
        if (data.success && data.products.length > 0) {
            data.products.forEach(product => {
                const productCard = document.createElement('div');
                productCard.className = 'product-card';
                productCard.innerHTML = `
                    <div class="seller-controls">
                        <button class="edit-product-btn" onclick="editProduct(${product.id})">✏️</button>
                        <button class="delete-product-btn" onclick="deleteProduct(${product.id})">🗑️</button>
                    </div>
                    <div class="product-image">${product.image || '📦'}</div>
                    <h3>${product.name}</h3>
                    <p>${product.description}</p>
                    <div class="product-price">$${formatCOP(product.price)} COP</div>
                    <p><strong>📦 Stock:</strong> ${product.stock} unidades</p>
                    <p><strong>📁 Categoría:</strong> ${product.category}</p>
                    <button onclick="addToCart(${product.id})" style="width: 100%; margin-top: 15px;">🛒 Comprar este producto</button>
                `;
                container.appendChild(productCard);
            });
        } else {
            container.innerHTML = '<div class="alert">📭 No has publicado productos aún</div>';
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

async function loadAdminProducts() {
    try {
        const response = await fetch(`${STORE_CONFIG.apiUrl}products.php?action=getAll`);
        const data = await response.json();
        
        const container = document.getElementById('adminProductsList');
        container.innerHTML = '';
        
        if (data.success) {
            data.products.forEach(product => {
                const productCard = document.createElement('div');
                productCard.className = 'product-card';
                productCard.innerHTML = `
                    <div class="admin-controls">
                        <button class="edit-product-btn" onclick="editProduct(${product.id})">✏️</button>
                        <button class="delete-product-btn" onclick="deleteProduct(${product.id})">🗑️</button>
                    </div>
                    <div class="product-image">${product.image || '📦'}</div>
                    <h3>${product.name}</h3>
                    <p>${product.description}</p>
                    <div class="product-price">$${formatCOP(product.price)} COP</div>
                    <p><strong>Stock:</strong> ${product.stock}</p>
                    <p><strong>Vendedor:</strong> ${product.seller || product.seller_name}</p>
                    <p><strong>Email:</strong> ${product.seller_email}</p>
                `;
                container.appendChild(productCard);
            });
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function formatCOP(amount) {
    return new Intl.NumberFormat('es-CO').format(amount);
}

// FUNCIONES DEL CARRITO
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.productId === productId);
    
    if (existingItem) {
        if (existingItem.quantity < product.stock) {
            existingItem.quantity++;
        } else {
            showAlert('No hay suficiente stock disponible', 'error');
            return;
        }
    } else {
        cart.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.image || '📦'
        });
    }
    
    updateCartDisplay();
    showAlert(`"${product.name}" agregado al carrito`, 'success');
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const cartCount = document.getElementById('cartCount');
    
    cartItems.innerHTML = '';
    let total = 0;
    let itemCount = 0;
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        itemCount += item.quantity;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div style="display: flex; align-items: center; gap: 15px; flex: 1;">
                <div style="font-size: 24px;">${item.image}</div>
                <div>
                    <strong>${item.name}</strong><br>
                    <span style="color: #27ae60; font-weight: bold;">$${formatCOP(item.price)} COP c/u</span><br>
                    <span>Total: $${formatCOP(itemTotal)} COP</span>
                </div>
            </div>
            <div class="quantity-controls">
                <button class="quantity-btn" onclick="updateQuantity(${index}, ${item.quantity - 1})">-</button>
                <span style="min-width: 40px; text-align: center; font-weight: bold; font-size: 18px;">${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity(${index}, ${item.quantity + 1})">+</button>
                <button class="delete-btn" onclick="removeFromCart(${index})" style="margin-left: 15px;">🗑️ Eliminar</button>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });
    
    cartTotal.textContent = `Total: $${formatCOP(total)} COP`;
    cartCount.textContent = itemCount;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="alert" style="text-align: center; padding: 40px; font-size: 18px;">🛒 Tu carrito está vacío<br><small>Agrega algunos productos para continuar</small></div>';
    }
}

function updateQuantity(index, newQuantity) {
    const product = products.find(p => p.id === cart[index].productId);
    
    if (newQuantity <= 0) {
        removeFromCart(index);
    } else if (newQuantity > product.stock) {
        showAlert('No hay suficiente stock disponible', 'error');
    } else {
        cart[index].quantity = newQuantity;
        updateCartDisplay();
    }
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartDisplay();
}

async function processOrder() {
    if (cart.length === 0) {
        showAlert('Tu carrito está vacío', 'error', 'cartMessage');
        return;
    }

    const name = document.getElementById('shippingName').value;
    const address = document.getElementById('shippingAddress').value;
    const city = document.getElementById('shippingCity').value;
    const phone = document.getElementById('shippingPhone').value;
    
    if (!name || !address || !city || !phone) {
        showAlert('Por favor completa toda la información de envío', 'error', 'cartMessage');
        return;
    }

    try {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        const response = await fetch(`${STORE_CONFIG.apiUrl}orders.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_email: currentUser.email,
                items: cart,
                shipping: { name, address, city, phone },
                total
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert(`✅ ¡Pedido realizado exitosamente! Total: $${formatCOP(total)} COP. Recibirás un correo de confirmación en los próximos minutos.`, 'success', 'cartMessage');
            
            // Limpiar carrito y formulario
            cart = [];
            updateCartDisplay();
            document.getElementById('shippingName').value = '';
            document.getElementById('shippingAddress').value = '';
            document.getElementById('shippingCity').value = '';
            document.getElementById('shippingPhone').value = '';
            
            // Recargar productos para actualizar stock
            loadProducts();
        } else {
            showAlert(data.message || 'Error al procesar el pedido', 'error', 'cartMessage');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Error al procesar el pedido', 'error', 'cartMessage');
    }
}

// FUNCIONES DEL PERFIL
async function loadProfile() {
    if (currentUser) {
        document.getElementById('profileEmail').value = currentUser.email;
        document.getElementById('profileName').value = currentUser.name;
        document.getElementById('profileAddress').value = currentUser.address || '';
        document.getElementById('profileCity').value = currentUser.city || '';
        document.getElementById('profilePhone').value = currentUser.phone || '';
        
        const typeText = currentUser.type === 'admin' ? '👑 Administrador' : 
                       currentUser.type === 'seller' ? '🏪 Vendedor' : '🛒 Comprador';
        document.getElementById('profileType').value = typeText;
    }
}

async function updateProfile() {
    if (!currentUser) return;

    const name = document.getElementById('profileName').value;
    const address = document.getElementById('profileAddress').value;
    const city = document.getElementById('profileCity').value;
    const phone = document.getElementById('profilePhone').value;
    
    if (!name) {
        showAlert('El nombre es obligatorio', 'error', 'profileMessage');
        return;
    }

    try {
        const response = await fetch(`${STORE_CONFIG.apiUrl}auth.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'updateProfile',
                email: currentUser.email,
                name,
                address,
                city,
                phone
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            document.getElementById('userName').textContent = currentUser.name;
            showAlert('Perfil actualizado correctamente', 'success', 'profileMessage');
        } else {
            showAlert(data.message || 'Error al actualizar el perfil', 'error', 'profileMessage');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Error al actualizar el perfil', 'error', 'profileMessage');
    }
}

// FUNCIONES DE VENDEDOR/ADMIN
async function addProduct() {
    if (!currentUser || (currentUser.type !== 'seller' && currentUser.type !== 'admin')) {
        showAlert('Debes ser vendedor para publicar productos', 'error', 'sellerMessage');
        return;
    }

    const name = document.getElementById('productName').value;
    const description = document.getElementById('productDescription').value;
    const price = parseInt(document.getElementById('productPrice').value);
    const stock = parseInt(document.getElementById('productStock').value);
    const category = document.getElementById('productCategory').value;
    
    if (!name || !description || !price || !stock || !category) {
        showAlert('Por favor completa todos los campos', 'error', 'sellerMessage');
        return;
    }

    try {
        const response = await fetch(`${STORE_CONFIG.apiUrl}products.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'add',
                name,
                description,
                price,
                stock,
                category,
                seller_email: currentUser.email
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert(`✅ Producto "${name}" publicado exitosamente`, 'success', 'sellerMessage');
            
            // Limpiar formulario y recargar
            document.getElementById('productName').value = '';
            document.getElementById('productDescription').value = '';
            document.getElementById('productPrice').value = '';
            document.getElementById('productStock').value = '';
            document.getElementById('productCategory').value = '';
            
            loadMyProducts();
            loadProducts();
        } else {
            showAlert(data.message || 'Error al publicar el producto', 'error', 'sellerMessage');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Error al publicar el producto', 'error', 'sellerMessage');
    }
}

async function editProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    if (currentUser.type !== 'admin' && product.seller_email !== currentUser.email) {
        showAlert('No tienes permisos para editar este producto', 'error');
        return;
    }

    const newName = prompt('Nuevo nombre del producto:', product.name);
    const newPrice = prompt('Nuevo precio (COP):', product.price);
    const newStock = prompt('Nuevo stock:', product.stock);
    
    if (!newName && !newPrice && !newStock) return;

    try {
        const response = await fetch(`${STORE_CONFIG.apiUrl}products.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'update',
                id: productId,
                name: newName || product.name,
                price: newPrice ? parseInt(newPrice) : product.price,
                stock: newStock ? parseInt(newStock) : product.stock
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Producto actualizado correctamente', 'success');
            loadProducts();
            loadMyProducts();
            if (currentUser.type === 'admin') loadAdminProducts();
        } else {
            showAlert(data.message || 'Error al actualizar el producto', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Error al actualizar el producto', 'error');
    }
}

async function deleteProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    if (currentUser.type !== 'admin' && product.seller_email !== currentUser.email) {
        showAlert('No tienes permisos para eliminar este producto', 'error');
        return;
    }

    if (!confirm('¿Estás seguro de eliminar este producto?')) return;
    
    try {
        const response = await fetch(`${STORE_CONFIG.apiUrl}products.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'delete', id: productId })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Producto eliminado exitosamente', 'success');
            loadProducts();
            loadMyProducts();
            if (currentUser.type === 'admin') loadAdminProducts();
        } else {
            showAlert(data.message || 'Error al eliminar el producto', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Error al eliminar el producto', 'error');
    }
}

// FUNCIONES AUXILIARES
function searchProducts() {
    const searchTerm = document.getElementById('searchProducts').value.toLowerCase();
    const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm) ||
        (product.seller && product.seller.toLowerCase().includes(searchTerm))
    );
    
    const container = document.getElementById('productsList');
    container.innerHTML = '';
    
    filteredProducts.forEach(product => {
        const productCard = createProductCard(product, false);
        container.appendChild(productCard);
    });
}

function showAlert(message, type, elementId = null) {
    const alert = document.createElement('div');
    alert.className = `alert ${type}`;
    alert.textContent = message;
    
    if (elementId) {
        const container = document.getElementById(elementId);
        container.innerHTML = '';
        container.appendChild(alert);
    } else {
        document.body.appendChild(alert);
        setTimeout(() => {
            alert.remove();
        }, 4000);
    }
}

// CHATBOT CON GEMINI AI VIA N8N
function toggleChatbot() {
    const window = document.getElementById('chatbotWindow');
    window.style.display = window.style.display === 'none' ? 'flex' : 'none';
}

async function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (message) {
        addMessage(message, 'user');
        input.value = '';
        
        // Mostrar indicador de carga
        const loadingMsg = addMessage('Pensando...', 'bot');
        
        try {
            // Llamar a la API del chatbot que se conecta con n8n
            const response = await fetch(`${STORE_CONFIG.apiUrl}chatbot.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message })
            });
            
            const data = await response.json();
            
            // Remover mensaje de carga
            loadingMsg.remove();
            
            if (data.success) {
                addMessage(data.response, 'bot');
            } else {
                addMessage('Lo siento, hubo un error. Por favor intenta de nuevo.', 'bot');
            }
        } catch (error) {
            console.error('Error:', error);
            loadingMsg.remove();
            addMessage('Error de conexión. Por favor verifica tu conexión a internet.', 'bot');
        }
    }
}

function addMessage(text, sender) {
    const messagesDiv = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${sender}-message`;
    messageDiv.textContent = text;
    messagesDiv.appendChild(messageDiv);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    return messageDiv;
}

// Permitir enviar con Enter
document.addEventListener('DOMContentLoaded', function() {
    const chatInput = document.getElementById('chatInput');
    if (chatInput) {
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }
    
    // Verificar si hay usuario guardado
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showMainInterface();
    } else {
        showWelcome();
    }
});

