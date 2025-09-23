// --- BASE DE DATOS DE PRODUCTOS (GLOBAL) ---
const products = [
    { id: 'prod001', name: 'Cera para el Cabello (Fijación Fuerte)', price: 15000, description: 'Define tu estilo con esta cera de fijación extrema que dura todo el día. Su fórmula no deja residuos y proporciona un acabado mate natural, perfecto para peinados estructurados y con textura.', image: '../assets/img/cera.jpg' },
    { id: 'prod002', name: 'Aceite para Barba Nutritivo', price: 10000, description: 'Hidrata y suaviza tu barba con este aceite de argán y almendras. Le dará un brillo saludable, reducirá la picazón y promoverá un crecimiento sano.', image: '../assets/img/aceite.jpg' },
    { id: 'prod003', name: 'Bálsamo Aftershave Suavizante', price: 12000, description: 'Calma e hidrata tu piel después del afeitado con este bálsamo enriquecido con aloe vera. Su fórmula sin alcohol previene la irritación y deja la piel fresca.', image: '../assets/img/ceri.jpg.webp' },
    { id: 'prod004', name: 'Shampoo & Acondicionador 2 en 1', price: 18000, description: 'Limpia y acondiciona tu cabello en un solo paso. Su fórmula con keratina y mentol deja tu cabello fuerte, suave y refrescante. Ideal para el uso diario.', image: '../assets/img/shampo.jpg' },
    { id: 'prod005', name: 'Tónico Capilar Revitalizante', price: 14000, description: 'Fortalece el cabello desde la raíz y estimula el cuero cabelludo para un crecimiento sano y vigoroso. Ayuda a prevenir la caída del cabello.', image: '../assets/img/tonico.jpg' },
    { id: 'prod006', name: 'Peine de Bolsillo de Madera', price: 7000, description: 'Un accesorio esencial de madera de sándalo antiestática para mantener tu cabello y barba siempre en orden, donde quiera que vayas.', image: '../assets/img/peine.jpg' }
];

let monthlySalesChart = null; // Variable global para el gráfico

document.addEventListener('DOMContentLoaded', () => {

    // --- GENERAL UTILITIES ---
    function showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `alert alert-${type === 'success' ? 'success' : 'danger'} position-fixed`;
        notification.style.cssText = 'top: 80px; right: 20px; z-index: 10500; min-width: 300px;';
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => { notification.remove(); }, 3000);
    }

    // --- THEME SWITCHER ---
    function initThemeSwitcher() {
        const THEME_KEY = 'globalTheme';
        const themeToggleBtn = document.getElementById('theme-toggle');
        const body = document.body;

        const applyTheme = (theme) => {
            body.classList.toggle('light-mode', theme === 'light');
            if (themeToggleBtn) themeToggleBtn.innerHTML = theme === 'light' ? '<i class="bi bi-moon"></i>' : '<i class="bi bi-sun"></i>';
            initStatsChart(); // Vuelve a renderizar el gráfico con el nuevo tema
        };

        const savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
        applyTheme(savedTheme);

        if (themeToggleBtn) {
            themeToggleBtn.addEventListener('click', () => {
                const newTheme = body.classList.contains('light-mode') ? 'dark' : 'light';
                localStorage.setItem(THEME_KEY, newTheme);
                applyTheme(newTheme);
            });
        }
    }

    // --- SHOPPING CART ---
    let cart = JSON.parse(localStorage.getItem('shoppingCart')) || [];
    
    function saveCart() {
        localStorage.setItem('shoppingCart', JSON.stringify(cart));
    }

    function updateCartUI() {
        const cartItemsList = document.getElementById('cart-items');
        const cartTotalSpan = document.getElementById('cart-total');
        const cartCountSpan = document.getElementById('cart-count');
        const emptyCartMessage = document.getElementById('empty-cart-message');

        if (!cartItemsList) return;
        cartItemsList.innerHTML = '';
        let total = 0;
        let totalItems = 0;

        if (cart.length === 0) {
            if (emptyCartMessage) emptyCartMessage.style.display = 'block';
        } else {
            if (emptyCartMessage) emptyCartMessage.style.display = 'none';
            cart.forEach((item, index) => {
                const li = document.createElement('li');
                li.className = 'list-group-item bg-dark text-white d-flex justify-content-between align-items-center';
                li.innerHTML = `
                    <div>
                        ${item.name} <br> 
                        <small>
                            ${item.price.toLocaleString('es-CL')} x ${item.quantity}
                            <button class="btn btn-outline-light btn-sm decrease-quantity" data-index="${index}">-</button>
                            <button class="btn btn-outline-light btn-sm increase-quantity" data-index="${index}">+</button>
                        </small>
                    </div>
                    <span>
                        ${(item.price * item.quantity).toLocaleString('es-CL')}
                        <button class="btn btn-danger btn-sm ms-2 remove-from-cart" data-index="${index}">&times;</button>
                    </span>`;
                cartItemsList.appendChild(li);
                total += item.price * item.quantity;
                totalItems += item.quantity;
            });
        }
        
        if (cartTotalSpan) cartTotalSpan.textContent = total.toLocaleString('es-CL');
        if (cartCountSpan) cartCountSpan.textContent = totalItems;
    }

    function addItemToCart(name, price) {
        const existingItem = cart.find(item => item.name === name);
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ name, price: Number(price), quantity: 1 });
        }
        saveCart();
        updateCartUI();
        showNotification(`${name} agregado al carrito.`, 'success');
    }

    function increaseQuantity(index) {
        cart[index].quantity++;
        saveCart();
        updateCartUI();
    }

    function decreaseQuantity(index) {
        cart[index].quantity--;
        if (cart[index].quantity === 0) {
            cart.splice(index, 1);
        }
        saveCart();
        updateCartUI();
    }

    // --- FORM VALIDATION HELPERS ---
    // ... (código de validación sin cambios) ...

    // --- DINÁMICA DE PRODUCTOS ---
    function generateProductCards() {
        const container = document.getElementById('product-list-container');
        if (!container) return; 

        container.innerHTML = products.map(product => `
            <div class="col">
                <div class="card product-card h-100 shadow">
                    <a href="detalle-producto.html?id=${product.id}" class="text-decoration-none d-flex flex-column h-100">
                        <img src="${product.image}" class="card-img-top" alt="${product.name}">
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title fw-bold headline-glow neon-gold">${product.name}</h5>
                        </div>
                        <div class="card-footer bg-transparent border-0 p-3 text-center">
                            <button class="btn btn-warning custom-btn w-100 mb-2 add-to-cart" 
                                    data-name="${product.name}" data-price="${product.price}">Añadir al Carrito</button>
                            <p class="card-text text-warning fw-bold fs-5 mb-0">$${product.price.toLocaleString('es-CL')}</p>
                        </div>
                    </a>
                </div>
            </div>
        `).join('');
    }

    function loadProductDetails() {
        const productDetailSection = document.getElementById('detalle-producto');
        if (!productDetailSection) return;

        const params = new URLSearchParams(window.location.search);
        const productId = params.get('id');
        const product = products.find(p => p.id === productId);

        if (product) {
            document.getElementById('product-image').src = product.image;
            document.getElementById('product-image').alt = product.name;
            document.getElementById('product-name').textContent = product.name;
            document.getElementById('product-price').textContent = `$${product.price.toLocaleString('es-CL')}`;
            document.getElementById('product-description').textContent = product.description;
            document.getElementById('breadcrumb-product-name').textContent = product.name;
            
            const addToCartBtn = document.getElementById('add-to-cart-detail');
            addToCartBtn.dataset.name = product.name;
            addToCartBtn.dataset.price = product.price;
        } else {
            productDetailSection.innerHTML = '<div class="container text-center"><h2 class="text-warning">Producto no encontrado</h2><a href="productos.html" class="btn btn-warning">Volver a Productos</a></div>';
        }
    }
    
    function initStatsChart() {
        const ctx = document.getElementById('monthlySalesChart');
        if (!ctx) return;

        if (monthlySalesChart) {
            monthlySalesChart.destroy();
        }

        const isLightMode = document.body.classList.contains('light-mode');
        const gridColor = isLightMode ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.1)';
        const textColor = isLightMode ? '#212529' : '#e0e0e0';

        monthlySalesChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio'],
                datasets: [{
                    label: 'Ventas Mensuales (CLP)',
                    data: [1200000, 1500000, 1800000, 1300000, 1700000, 2000000],
                    backgroundColor: 'rgba(255, 215, 0, 0.8)',
                    borderColor: 'rgba(255, 215, 0, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: textColor
                        },
                        grid: {
                            color: gridColor
                        }
                    },
                    x: {
                        ticks: {
                            color: textColor
                        },
                        grid: {
                            color: gridColor
                        }
                    }
                },
                plugins: {
                    legend: {
                        labels: {
                            color: textColor
                        }
                    }
                }
            }
        });
    }

    // --- INICIALIZACIÓN DE FORMULARIOS ---
    function initForms() {
        // ... (código de formularios sin cambios) ...
    }

    // --- INICIALIZACIÓN GLOBAL ---
    
    initThemeSwitcher();
    updateCartUI();
    generateProductCards();
    loadProductDetails();
    initForms(); 

    // --- LÓGICA DE BOTONES DEL CARRITO Y PAGO ---
    document.addEventListener('click', function (event) {
        // Añadir al carrito
        if (event.target.matches('.add-to-cart')) {
            event.preventDefault(); 
            const name = event.target.dataset.name;
            const price = event.target.dataset.price;
            if (name && price) {
                addItemToCart(name, price);
            }
        }

        // Quitar del carrito
        if (event.target.matches('.remove-from-cart')) {
            const index = event.target.dataset.index;
            cart.splice(index, 1);
            saveCart();
            updateCartUI();
        }

        // Aumentar cantidad
        if (event.target.matches('.increase-quantity')) {
            const index = event.target.dataset.index;
            increaseQuantity(index);
        }

        // Disminuir cantidad
        if (event.target.matches('.decrease-quantity')) {
            const index = event.target.dataset.index;
            decreaseQuantity(index);
        }
    });

    // --- NUEVA LÓGICA PARA EL BOTÓN DE PAGO ---
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                showNotification("Tu carrito está vacío. Añade productos antes de proceder al pago.", "error");
                return;
            }

            // Simulación de pago
            showNotification("¡Gracias por tu compra! Tu pedido ha sido procesado.", "success");
            
            // Vaciar el carrito
            cart = [];
            saveCart();
            updateCartUI();

            // Cerrar el modal
            const cartModalEl = document.getElementById('cartModal');
            const modal = bootstrap.Modal.getInstance(cartModalEl);
            if (modal) {
                modal.hide();
            }
        });
    }
});