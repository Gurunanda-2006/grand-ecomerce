document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Product Data Generation ---
    const categories = ['electronics', 'fashion', 'home'];
    const productsData = [];
    
    // Sample product templates to mix and match
    const adjs = ['Premium', 'Wireless', 'Ergonomic', 'Smart', 'Elegant', 'Minimalist', 'Classic', 'Modern', 'Compact', 'Pro'];
    const nouns = {
        electronics: ['Headphones', 'Speaker', 'Earbuds', 'Watch', 'Tablet', 'Charger', 'Camera', 'Keyboard', 'Mouse', 'Monitor'],
        fashion: ['Jacket', 'Sneakers', 'Backpack', 'Sunglasses', 'Watch', 'Wallet', 'T-Shirt', 'Boots', 'Scarf', 'Belt'],
        home: ['Lamp', 'Chair', 'Desk', 'Mug', 'Vase', 'Clock', 'Planter', 'Cushion', 'Blanket', 'Mirror']
    };
    
    // Generate 30 products (10 for each category)
    let idCounter = 1;
    categories.forEach((category) => {
        for (let i = 0; i < 10; i++) {
            const adj = adjs[Math.floor(Math.random() * adjs.length)];
            const noun = nouns[category][Math.floor(Math.random() * nouns[category].length)];
            const price = (Math.random() * 190 + 10).toFixed(2); // $10 to $200
            
            // Generate deterministic yet unique image queries
            const imageId = 100 + idCounter; 
            
            productsData.push({
                id: idCounter++,
                title: `${adj} ${noun}`,
                category: category,
                price: parseFloat(price),
                // Reliable images using Picsum and specific seeds
                image: `https://picsum.photos/seed/aura${idCounter}/400/300`
            });
        }
    });
    
    // Shuffle array
    productsData.sort(() => Math.random() - 0.5);

    // --- 2. State Management ---
    const state = {
        products: productsData,
        cart: [],
        filter: 'all'
    };

    // --- 3. DOM Elements ---
    const productsContainer = document.getElementById('products-container');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cartToggle = document.getElementById('cart-toggle');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCartBtn = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotalPrice = document.getElementById('cart-total-price');

    // --- 4. Render Functions ---

    // Render Products Grid
    function renderProducts() {
        productsContainer.innerHTML = '';
        
        const filteredProducts = state.filter === 'all' 
            ? state.products 
            : state.products.filter(p => p.category === state.filter);
            
        // Delay for smooth transition
        setTimeout(() => {
            if (filteredProducts.length === 0) {
                productsContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">No products found.</p>';
                return;
            }

            filteredProducts.forEach((product, index) => {
                const card = document.createElement('div');
                card.className = 'product-card';
                card.style.transitionDelay = `${(index % 10) * 0.05}s`;
                
                const isNew = Math.random() > 0.8;
                const badgeHtml = isNew ? `<div class="product-badge">New</div>` : '';
                
                card.innerHTML = `
                    <div class="product-image-container">
                        ${badgeHtml}
                        <img src="${product.image}" alt="${product.title}" class="product-image" loading="lazy">
                        <div class="product-actions">
                            <button class="action-btn" aria-label="Add to wishlist"><i class="ri-heart-line"></i></button>
                            <button class="action-btn" aria-label="Quick view"><i class="ri-eye-line"></i></button>
                        </div>
                    </div>
                    <div class="product-info">
                        <span class="product-category">${product.category}</span>
                        <h3 class="product-title">${product.title}</h3>
                        <div class="product-bottom">
                            <span class="product-price">$${product.price.toFixed(2)}</span>
                            <button class="add-to-cart-btn" data-id="${product.id}">
                                <i class="ri-shopping-cart-line"></i> Add
                            </button>
                        </div>
                    </div>
                `;
                
                productsContainer.appendChild(card);
                
                // Trigger reflow for animation
                void card.offsetWidth;
                card.classList.add('show');
                
                const addBtn = card.querySelector('.add-to-cart-btn');
                addBtn.addEventListener('click', (e) => handleAddToCart(e, product));
            });
        }, 100);
    }

    // Render Cart
    function renderCart() {
        cartItemsContainer.innerHTML = '';
        
        if (state.cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart">Your cart is empty.</div>';
            cartCount.textContent = '0';
            cartTotalPrice.textContent = '$0.00';
            return;
        }

        let total = 0;
        let count = 0;

        state.cart.forEach(item => {
            total += item.price * item.quantity;
            count += item.quantity;
            
            const cartItemEl = document.createElement('div');
            cartItemEl.className = 'cart-item';
            
            cartItemEl.innerHTML = `
                <img src="${item.image}" alt="${item.title}" class="cart-item-image">
                <div class="cart-item-info">
                    <h4 class="cart-item-title">${item.title}</h4>
                    <span class="cart-item-price">$${item.price.toFixed(2)}</span>
                    <div class="cart-item-controls">
                        <div class="qty-controls">
                            <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
                            <span class="qty-value">${item.quantity}</span>
                            <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
                        </div>
                        <button class="remove-item" onclick="removeFromCart(${item.id})">Remove</button>
                    </div>
                </div>
            `;
            
            cartItemsContainer.appendChild(cartItemEl);
        });

        cartCount.textContent = count;
        cartTotalPrice.textContent = `$${total.toFixed(2)}`;
        
        // Bump animation
        cartCount.classList.add('bump');
        setTimeout(() => cartCount.classList.remove('bump'), 300);
    }

    // --- 5. Handlers ---

    // Add to cart with flying animation
    function handleAddToCart(e, product) {
        const existingItem = state.cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            state.cart.push({ ...product, quantity: 1 });
        }
        
        renderCart();
        
        // Flying image animation
        const btn = e.currentTarget;
        const card = btn.closest('.product-card');
        const img = card.querySelector('.product-image');
        
        if (img) {
            const clone = img.cloneNode(true);
            const imgRect = img.getBoundingClientRect();
            const cartRect = cartToggle.getBoundingClientRect();
            
            clone.className = 'item-added-animation';
            clone.style.left = `${imgRect.left}px`;
            clone.style.top = `${imgRect.top}px`;
            clone.style.width = `${imgRect.width}px`;
            clone.style.height = `${imgRect.height}px`;
            
            document.body.appendChild(clone);
            
            requestAnimationFrame(() => {
                clone.style.transform = `translate(${cartRect.left - imgRect.left}px, ${cartRect.top - imgRect.top}px) scale(0.1)`;
                clone.style.opacity = '0.5';
                
                setTimeout(() => {
                    clone.remove();
                }, 800);
            });
        }
    }

    // Global scopes for inline onclicks
    window.updateQty = function(id, delta) {
        const item = state.cart.find(i => i.id === id);
        if (item) {
            item.quantity += delta;
            if (item.quantity <= 0) {
                removeFromCart(id);
            } else {
                renderCart();
            }
        }
    }

    window.removeFromCart = function(id) {
        state.cart = state.cart.filter(item => item.id !== id);
        renderCart();
    }

    // --- 6. Event Listeners ---

    // Filter Navigation
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            state.filter = e.target.dataset.filter;
            
            const currentCards = document.querySelectorAll('.product-card');
            currentCards.forEach(card => card.classList.remove('show'));
            
            setTimeout(() => {
                renderProducts();
            }, 300);
        });
    });

    // Cart Drawer Toggle
    cartToggle.addEventListener('click', () => {
        cartOverlay.classList.add('active');
    });

    closeCartBtn.addEventListener('click', () => {
        cartOverlay.classList.remove('active');
    });

    // Close cart clicking outside
    cartOverlay.addEventListener('click', (e) => {
        if (e.target === cartOverlay) {
            cartOverlay.classList.remove('active');
        }
    });

    // --- 7. Initialization ---
    renderProducts();
});
