const products = [
    { id: 1, name: "Vanguard Jersey", price: 85, img: "jersey.jpg", category: "jersey" },
    { id: 2, name: "Classic Heavy Tee", price: 45, img: "tshirt.jpg", category: "t-shirt" },
    { id: 3, name: "Stealth Dad Hat", price: 32, img: "cap.jpg", category: "cap" },
    { id: 4, name: "Hyper-Flux Sneakers", price: 160, img: "shoes.jpg", category: "shoes" },
    { id: 5, name: "Double hard jeans", price: 35, img: "trousers.jpg", category: "Trousers" },

];

let cart = [];
let selectedSizes = {};

// User Auth Data
let users = JSON.parse(localStorage.getItem('users')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// --- 2. DOM ELEMENTS ---
const grid = document.getElementById('product-grid');
const searchInput = document.getElementById('search-input');
const cartSidebar = document.getElementById('cart-sidebar');
const overlay = document.getElementById('overlay');
const authModal = document.getElementById('auth-modal');
const profileModal = document.getElementById('profile-modal');
const userBtn = document.getElementById('user-btn');
const userIcon = document.getElementById('user-icon');

// --- 3. PRODUCT & CART LOGIC ---
function renderProducts(items) {
    grid.innerHTML = items.map(p => `
        <div class="bg-white p-4 rounded-2xl shadow-sm product-card border border-transparent hover:border-indigo-100 transition">
            <img src="${p.img}" class="w-full aspect-[4/5] object-cover rounded-xl mb-4">
            <h3 class="font-bold">${p.name}</h3>
            <p class="text-gray-500 mb-3 text-sm">$${p.price.toFixed(2)}</p>
            <div class="flex gap-2 mb-4">
                ${['S', 'M', 'L', 'XL'].map(size => `
                    <button onclick="selectSize(${p.id}, '${size}', this)" 
                            class="size-btn-${p.id} w-8 h-8 text-[10px] font-bold border rounded hover:border-black transition">
                        ${size}
                    </button>
                `).join('')}
            </div>
            <button onclick="addToCart(${p.id})" class="w-full bg-black text-white py-2 rounded-lg text-sm font-bold hover:bg-indigo-600 transition">
                Add to Bag
            </button>
        </div>
    `).join('');
}

window.selectSize = (prodId, size, btn) => {
    selectedSizes[prodId] = size;
    document.querySelectorAll(`.size-btn-${prodId}`).forEach(b => b.classList.remove('selected-size'));
    btn.classList.add('selected-size');
};

window.addToCart = (prodId) => {
    const size = selectedSizes[prodId];
    if (!size) return alert("Please select a size first!");
    const product = products.find(p => p.id === prodId);
    cart.push({ ...product, selectedSize: size });
    updateCart();
};

function updateCart() {
    document.getElementById('cart-count').innerText = cart.length;
    const container = document.getElementById('cart-items');
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    
    container.innerHTML = cart.length === 0 ? '<p class="text-center text-gray-400">Empty bag</p>' : 
    cart.map((item, idx) => `
        <div class="flex gap-4 mb-4 bg-gray-50 p-3 rounded-lg">
            <div class="flex-1">
                <p class="font-bold text-sm">${item.name}</p>
                <p class="text-gray-500 text-xs">Size: ${item.selectedSize} | $${item.price}</p>
            </div>
            <button onclick="removeFromCart(${idx})" class="text-red-500 text-xs">✕</button>
        </div>
    `).join('');
    document.getElementById('cart-total').innerText = `$${total.toFixed(2)}`;
}

window.removeFromCart = (idx) => {
    cart.splice(idx, 1);
    updateCart();
};

// --- 4. AUTH & PROFILE LOGIC ---

// Toggle Auth Tabs (Login vs Register)
window.toggleAuthTabs = (tab) => {
    const isLogin = tab === 'login';
    document.getElementById('login-form').classList.toggle('hidden', !isLogin);
    document.getElementById('register-form').classList.toggle('hidden', isLogin);
    document.getElementById('tab-login').className = isLogin ? 'flex-1 pb-2 border-b-2 border-indigo-600 font-bold' : 'flex-1 pb-2 text-gray-400';
    document.getElementById('tab-register').className = !isLogin ? 'flex-1 pb-2 border-b-2 border-indigo-600 font-bold' : 'flex-1 pb-2 text-gray-400';
};

// Handle Registration
document.getElementById('register-form').onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const pass = document.getElementById('reg-pass').value;


    const passRegex = /^(?=.*[0-9]).{8,}$/;

    if (users.find(u => u.email === email)) {
        alert("🚨 Email already registered. Try logging in!");
        return;
    }

    if (!passRegex.test(pass)) {
        alert("🚨 Weak Password! Must be 8+ characters and contain at least one number.");
        return;
    }

    users.push({ name, email, pass });
    localStorage.setItem('users', JSON.stringify(users));
    alert("🎉 Account created! Please login.");
    toggleAuthTabs('login');
};

document.getElementById('login-form').onsubmit = (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const pass = document.getElementById('login-pass').value;

    const user = users.find(u => u.email === email && u.pass === pass);

    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        location.reload(); 
    } else {
        alert("🚨 Invalid email or password.");
    }
};

userBtn.onclick = () => {
    if (currentUser) {
        document.getElementById('profile-name').innerText = currentUser.name;
        document.getElementById('profile-email').innerText = currentUser.email;
        document.getElementById('profile-initial').innerText = currentUser.name[0].toUpperCase();
        profileModal.classList.remove('hidden');
    } else {
        authModal.classList.remove('hidden');
    }
};

document.getElementById('logout-btn').onclick = () => {
    localStorage.removeItem('currentUser');
    location.reload();
};

searchInput.oninput = (e) => {
    const query = e.target.value.toLowerCase();
    const filtered = products.filter(p => p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query));
    renderProducts(filtered);
};

document.getElementById('cart-btn').onclick = toggleCart;
document.getElementById('close-cart').onclick = toggleCart;
document.getElementById('close-auth').onclick = () => authModal.classList.add('hidden');
overlay.onclick = toggleCart;

function toggleCart() {
    cartSidebar.classList.toggle('translate-x-full');
    overlay.classList.toggle('hidden');
}

if (currentUser) {
    userIcon.innerText = `Hi, ${currentUser.name.split(' ')[0]}`;
    userIcon.classList.add('text-sm', 'font-bold', 'text-indigo-600');
}

renderProducts(products);
updateCart();