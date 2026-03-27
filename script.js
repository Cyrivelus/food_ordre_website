// 1. DONNÉES DU MENU
const menu = [
    { id: 1, name: 'Double Cheeseburger', category: 'burgers', price: 8500, description: 'Bun maison, deux steaks, cheddar, sauce spéciale' },
    { id: 2, name: 'Chicken Burger', category: 'burgers', price: 7900, description: 'Poulet pané, salade, tomate, mayonnaise' },
    { id: 3, name: 'Pizza Margherita', category: 'pizza', price: 9000, description: 'Tomate, mozzarella, basilic' },
    { id: 4, name: 'Pizza Pepperoni', category: 'pizza', price: 10500, description: 'Sauce tomate, mozzarella, pepperoni' },
    { id: 5, name: 'Coca-Cola 33cl', category: 'drinks', price: 2200, description: 'Boisson gazeuse rafraîchissante' },
    { id: 6, name: 'Eau Minérale 50cl', category: 'drinks', price: 1800, description: 'Eau plate' }
];

// 2. ÉTAT
const ADMIN_STORAGE_KEY = 'foodOrder_history'; 
const USER_PREFIX_KEY = 'userOrder_';
const CART_STORAGE_KEY = 'foodOrder_currentCart';

let cart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];

const menuItemsContainer = document.getElementById('menuItems');
const cartItemsContainer = document.getElementById('cartItems');
const totalElement = document.getElementById('total');
const checkoutButton = document.querySelector('.checkout-btn');
const downloadHistoryBtn = document.getElementById('downloadHistoryBtn');
const userOrdersDisplay = document.getElementById('userOrdersDisplay');

// --- FONCTIONS ---

function checkAdminAccess() {
    const isLoggedIn = localStorage.getItem('isAdminLoggedIn') === 'true';
    if (downloadHistoryBtn) downloadHistoryBtn.style.display = isLoggedIn ? 'block' : 'none';
}

window.displayUserOrders = function() {
    const inputName = document.getElementById('searchUserOrders').value.trim();
    if (!inputName) return alert("Entrez votre nom.");

    const userKey = USER_PREFIX_KEY + inputName.toLowerCase().replace(/\s/g, '');
    const myOrders = JSON.parse(localStorage.getItem(userKey) || '[]');

    if (myOrders.length === 0) {
        userOrdersDisplay.innerHTML = `<p>Aucune commande pour "${inputName}".</p>`;
    } else {
        userOrdersDisplay.innerHTML = `
            <div class="history-container">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <h3>Suivi de ${inputName}</h3>
                    <button onclick="userOrdersDisplay.innerHTML=''" class="close-btn">Fermer</button>
                </div>
                ${myOrders.reverse().map(order => `
                    <div class="user-order-card">
                        <p><strong>📅 ${order.date}</strong></p>
                        <p>Statut : <span style="color:${order.status === 'Validée' ? '#27ae60' : '#f39c12'}">${order.status}</span></p>
                        <p>Total: <strong>${order.total.toLocaleString()} FCFA</strong></p>
                    </div>
                `).join('')}
            </div>
        `;
    }
    userOrdersDisplay.scrollIntoView({ behavior: 'smooth' });
};

function checkout() {
    if (cart.length === 0) return alert('Panier vide.');
    const clientName = prompt('Votre nom pour la commande :');
    if (!clientName) return;

    const order = {
        id: Date.now(),
        client: clientName,
        date: new Date().toLocaleString(),
        items: [...cart],
        total: cart.reduce((s, i) => s + i.price * i.qty, 0),
        status: "En attente" // Nouveau : Statut initial
    };

    // Sauvegarde Admin
    const adminH = JSON.parse(localStorage.getItem(ADMIN_STORAGE_KEY) || '[]');
    adminH.push(order);
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(adminH));

    // Sauvegarde Utilisateur
    const userKey = USER_PREFIX_KEY + clientName.toLowerCase().replace(/\s/g, '');
    const userH = JSON.parse(localStorage.getItem(userKey) || '[]');
    userH.push(order);
    localStorage.setItem(userKey, JSON.stringify(userH));

    alert('Commande envoyée ! En attente de validation par l\'admin.');
    cart = [];
    localStorage.removeItem(CART_STORAGE_KEY);
    updateCartUI();
}

// --- LOGIQUE COMMUNE (Rendu, Ajout, etc.) ---
function formatPrice(v) { return v.toLocaleString('fr-FR') + ' FCFA'; }

function renderMenu(cat = 'all') {
    const filtered = cat === 'all' ? menu : menu.filter(i => i.category === cat);
    menuItemsContainer.innerHTML = filtered.map(item => `
        <article class="menu-item">
            <h3>${item.name}</h3>
            <p>${item.description}</p>
            <div class="menu-item-footer">
                <span class="price">${formatPrice(item.price)}</span>
                <button onclick="addToCart(${item.id})">Ajouter</button>
            </div>
        </article>
    `).join('');
}

window.addToCart = function(id) {
    const item = menu.find(p => p.id === id);
    const existing = cart.find(p => p.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ ...item, qty: 1 });
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    updateCartUI();
};

function updateCartUI() {
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p>Panier vide.</p>';
        totalElement.textContent = '0 FCFA';
        return;
    }
    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <span>${item.name} (x${item.qty})</span>
            <button onclick="removeFromCart(${item.id})">×</button>
        </div>
    `).join('');
    totalElement.textContent = formatPrice(cart.reduce((s, i) => s + i.price * i.qty, 0));
}

window.removeFromCart = function(id) {
    cart = cart.filter(p => p.id !== id);
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    updateCartUI();
};

// Initialisation
if (checkoutButton) checkoutButton.onclick = checkout;
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.onclick = () => renderMenu(btn.dataset.filter);
});

renderMenu();
updateCartUI();
checkAdminAccess();