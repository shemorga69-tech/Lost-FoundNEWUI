const BACKEND_URL = "https://unprobative-maziest-krystina.ngrok-free.dev"; // ⚠️ REPLACE THIS
let currentUser = JSON.parse(localStorage.getItem("lostfoundUser")) || null;
let allItems = [];

// --- TOAST NOTIFICATION ---
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? '✅' : '⚠️';
    toast.innerHTML = `<span>${icon}</span> <div><strong>${type === 'success' ? 'Success' : 'Error'}</strong><br>${message}</div>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// --- NAVIGATION & VIEWS ---
function showSection(sectionId) {
    // Hide all sections
    document.getElementById('landing-view').style.display = 'none';
    document.getElementById('feed-view').style.display = 'none';
    document.getElementById('post-view').style.display = 'none';
    
    // Reset ALL Nav Active States (Desktop & Mobile)
    document.querySelectorAll('.nav-link, .mobile-link').forEach(l => l.classList.remove('active'));

    // Highlight the correct buttons (Selector finds both desktop and mobile links with the same click handler)
    const activeLinks = document.querySelectorAll(`a[onclick="showSection('${sectionId}')"]`);
    activeLinks.forEach(link => link.classList.add('active'));

    if (sectionId === 'landing') {
        document.getElementById('landing-view').style.display = 'flex'; // Flex for layout
    } else if (sectionId === 'feed') {
        document.getElementById('feed-view').style.display = 'block';
        render(allItems); 
    } else if (sectionId === 'post') {
        document.getElementById('post-view').style.display = 'block';
    }
}

function filterFeed(type) {
    showSection('feed'); // Go to feed first
    
    // Update Filter Pills
    document.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
    
    if (type === 'all') {
        document.querySelector('.pill-btn:nth-child(1)').classList.add('active');
        render(allItems);
    } else if (type === 'lost') {
        document.querySelector('.pill-btn:nth-child(2)').classList.add('active');
        const filtered = allItems.filter(item => item.type === 'lost');
        render(filtered);
    } else if (type === 'found') {
        document.querySelector('.pill-btn:nth-child(3)').classList.add('active');
        const filtered = allItems.filter(item => item.type === 'found');
        render(filtered);
    }
}

function updateUI() {
    const auth = document.getElementById('auth');
    const app = document.getElementById('app-content');
    const nav = document.getElementById('main-nav');
    const mobileNav = document.getElementById('mobile-nav');
    const footer = document.getElementById('main-footer');
    
    if (currentUser) {
        auth.style.display = 'none';
        app.style.display = 'block';
        nav.style.display = 'block';
        footer.style.display = 'block';
        
        // Mobile Nav is handled by CSS media queries, but we remove the 'display:none' from ID
        // so it CAN appear if screen is small
        mobileNav.style.display = ''; 
        
        document.body.style.paddingTop = "70px"; // Adjust for nav
        
        document.getElementById('welcomeMsg').innerText = currentUser.name;
        document.getElementById('navAvatar').innerText = currentUser.name.charAt(0).toUpperCase();
        
        fetchItems();
        showSection('landing'); // Default to Landing Page
    } else {
        auth.style.display = 'flex';
        app.style.display = 'none';
        nav.style.display = 'none';
        mobileNav.style.display = 'none'; // Force hide mobile nav on login
        footer.style.display = 'none';
        document.body.style.paddingTop = "0"; // Reset for auth
    }
}

// --- RENDER CARDS ---
function render(items) {
    const list = document.getElementById('list');
    list.innerHTML = '';
    
    if (items.length === 0) {
        list.innerHTML = '<p style="grid-column:1/-1; text-align:center; color:#94A3B8;">No items found.</p>';
        return;
    }

    items.forEach(item => {
        const isOwner = currentUser && (item.user_id === currentUser.id);
        
        let actionBtn;
        if (isOwner) {
            actionBtn = `<button onclick="deleteItem(${item.id})" class="btn-contact btn-delete">Delete Report</button>`;
        } else {
            actionBtn = `<button onclick="showToast('Contact feature coming soon! Posted by: ${item.userName}')" class="btn-contact">Contact User</button>`;
        }

        const dateStr = new Date(item.date).toLocaleDateString();
        const initial = item.userName ? item.userName.charAt(0).toUpperCase() : 'U';

        const div = document.createElement('div');
        div.className = 'card-modern';
        div.innerHTML = `
            <div class="card-header-user">
                <div class="user-avatar-small">${initial}</div>
                <div class="user-meta">
                    <h4>${item.userName || 'Unknown'}</h4>
                    <span>${dateStr}</span>
                </div>
            </div>
            <div class="card-image-container">
                <img src="${item.image || 'https://via.placeholder.com/400x300?text=No+Image'}" class="card-img">
            </div>
            <div class="card-body">
                <h3 class="card-title">${item.name}</h3>
                <span class="card-location">📍 ${item.location}</span>
                <p class="card-desc">${item.description}</p>
                <div class="card-action">
                    ${actionBtn}
                </div>
            </div>
        `;
        list.appendChild(div);
    });
}

// --- API & HELPERS ---
async function api(path, method = 'GET', body = null) {
    const options = { method, headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' } };
    if (body) options.body = JSON.stringify(body);
    try {
        const res = await fetch(`${BACKEND_URL}${path}`, options);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        return data;
    } catch (err) { throw err; }
}

function getBase64(file) {
    return new Promise((resolve) => {
        if (!file) return resolve("");
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (e) => {
            const img = new Image();
            img.src = e.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                const width = 600; 
                const height = (img.height / img.width) * width;
                canvas.width = width; canvas.height = height;
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', 0.7)); 
            };
        };
    });
}

// --- AUTH HANDLERS ---
window.toggleAuth = (mode) => {
    document.getElementById('loginDiv').style.display = mode === 'login' ? 'block' : 'none';
    document.getElementById('registerDiv').style.display = mode === 'register' ? 'block' : 'none';
    document.getElementById('tab-login').classList.toggle('active', mode === 'login');
    document.getElementById('tab-reg').classList.toggle('active', mode === 'register');
};

document.getElementById('loginForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
        const data = await api('/login', 'POST', { 
            username: document.getElementById('loginUsername').value, 
            password: document.getElementById('loginPassword').value 
        });
        currentUser = { id: data.userId, name: data.name };
        localStorage.setItem("lostfoundUser", JSON.stringify(currentUser));
        updateUI();
        showToast(`Welcome back, ${data.name}!`);
    } catch (err) { showToast(err.message, 'error'); }
};

document.getElementById('registerForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
        await api('/register', 'POST', { 
            name: document.getElementById('regName').value, 
            username: document.getElementById('regUsername').value, 
            password: document.getElementById('regPassword').value 
        });
        showToast("Account created! Please login.");
        toggleAuth('login');
    } catch (err) { showToast(err.message, 'error'); }
};

window.logout = () => {
    localStorage.removeItem("lostfoundUser");
    currentUser = null;
    updateUI();
    showToast("Logged out successfully");
};

// --- ITEM POSTING ---
document.getElementById('itemForm').onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    btn.innerText = "Posting..."; btn.disabled = true;
    try {
        const file = document.getElementById('itemImage').files[0];
        const image = await getBase64(file);
        await api('/items', 'POST', {
            name: document.getElementById('itemName').value,
            description: document.getElementById('itemDesc').value,
            date: document.getElementById('itemDate').value,
            location: document.getElementById('itemLocation').value,
            type: document.getElementById('itemType').value,
            image, userId: currentUser.id
        });
        showToast("Report Posted!");
        e.target.reset();
        showSection('landing'); // Go back home after post
        fetchItems();
    } catch (err) { showToast(err.message, 'error'); }
    finally { btn.innerText = "Submit Report"; btn.disabled = false; }
};

async function fetchItems() {
    try {
        const data = await api('/items');
        allItems = data.items || [];
    } catch (err) { console.error(err); }
}

window.searchItems = () => {
    const term = document.getElementById('searchBox').value.toLowerCase();
    render(allItems.filter(i => i.name.toLowerCase().includes(term)));
};

window.deleteItem = async (id) => {
    if(confirm("Delete this?")) {
        await api(`/items/${id}`, 'DELETE', { userId: currentUser.id });
        fetchItems();
        showToast("Deleted successfully.");
    }
};

document.getElementById('itemImage').addEventListener('change', function(e) {
    document.querySelector('.file-msg').innerText = e.target.files[0] ? "✅ Photo Selected" : "📸 Click to Upload Item Photo";
});

window.onload = updateUI;