document.addEventListener('DOMContentLoaded', () => {
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartSubtotalSpan = document.getElementById('cart-subtotal');
    const cartShippingSpan = document.getElementById('cart-shipping');
    const cartTotalSpan = document.getElementById('cart-total');
    const emptyCartMessage = document.getElementById('empty-cart-message');
    const globalCartCountSpan = document.querySelector('.main-header .cart-count'); // Para atualizar o contador global

    // Função para formatar números como moeda brasileira
    const formatCurrency = (value) => {
        return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    };

    // Função para atualizar o total do carrinho
    const updateCartTotals = () => {
        let subtotal = 0;
        const cartItems = document.querySelectorAll('.cart-item');

        if (cartItems.length === 0) {
            emptyCartMessage.style.display = 'block';
            cartItemsContainer.style.display = 'none'; // Esconde os itens se o carrinho estiver vazio
            // Se houver elementos no resumo do pedido, você pode querer escondê-los ou zerá-los
            cartSubtotalSpan.textContent = formatCurrency(0);
            cartShippingSpan.textContent = formatCurrency(0);
            cartTotalSpan.textContent = formatCurrency(0);
            if (globalCartCountSpan) globalCartCountSpan.textContent = 0;
            localStorage.setItem('cartItems', JSON.stringify([])); // Limpa o localStorage
            localStorage.setItem('cartItemCount', 0); // Limpa o contador global
            return;
        } else {
            emptyCartMessage.style.display = 'none';
            cartItemsContainer.style.display = 'flex'; // Garante que os itens são mostrados
        }

        let totalItemsInCart = 0;
        const currentCartState = []; // Para armazenar o estado atualizado para localStorage

        cartItems.forEach(item => {
            const itemId = item.dataset.id;
            const quantityInput = item.querySelector('.item-quantity');
            const itemPricePerUnit = parseFloat(item.querySelector('.item-subtotal').dataset.itemPrice);
            let quantity = parseInt(quantityInput.value);

            // Garante que a quantidade é pelo menos 1
            if (isNaN(quantity) || quantity < 1) {
                quantity = 1;
                quantityInput.value = 1;
            }

            const itemSubtotal = itemPricePerUnit * quantity;
            item.querySelector('.item-subtotal').textContent = itemSubtotal.toFixed(2).replace('.', ','); // Atualiza o subtotal do item
            subtotal += itemSubtotal;
            totalItemsInCart += quantity;

            // Adiciona o item ao estado atual para localStorage
            currentCartState.push({
                id: itemId,
                name: item.querySelector('.item-name').textContent,
                price: itemPricePerUnit,
                quantity: quantity,
                image: item.querySelector('.item-image img').src
            });
        });

        // Simples cálculo de frete (exemplo)
        const shipping = subtotal > 200 ? 0 : 25.00; // Frete grátis acima de R$200

        const total = subtotal + shipping;

        cartSubtotalSpan.textContent = formatCurrency(subtotal);
        cartShippingSpan.textContent = formatCurrency(shipping);
        cartTotalSpan.textContent = formatCurrency(total);
        if (globalCartCountSpan) globalCartCountSpan.textContent = totalItemsInCart;

        // Salva o estado atual do carrinho e o contador global no localStorage
        localStorage.setItem('cartItems', JSON.stringify(currentCartState));
        localStorage.setItem('cartItemCount', totalItemsInCart);
    };

    // Função para renderizar um item do carrinho
    const renderCartItem = (itemData) => {
        const cartItemDiv = document.createElement('div');
        cartItemDiv.classList.add('cart-item');
        cartItemDiv.dataset.id = itemData.id;

        cartItemDiv.innerHTML = `
            <div class="item-image">
                <img src="${itemData.image}" alt="${itemData.name}">
            </div>
            <div class="item-details">
                <h4 class="item-name">${itemData.name}</h4>
                <p class="item-price-per-unit">${formatCurrency(itemData.price)}</p>
                <div class="item-quantity-control">
                    <button class="quantity-btn decrease-quantity" data-id="${itemData.id}">-</button>
                    <input type="number" class="item-quantity" value="${itemData.quantity}" min="1" data-id="${itemData.id}">
                    <button class="quantity-btn increase-quantity" data-id="${itemData.id}">+</button>
                </div>
            </div>
            <div class="item-total">
                <p>${formatCurrency(itemData.price * itemData.quantity)}</p>
            </div>
            <button class="remove-item-btn" data-id="${itemData.id}"><i class="fas fa-trash-alt"></i></button>
        `;
        cartItemsContainer.appendChild(cartItemDiv);
    };

    // Carregar itens do carrinho do localStorage ao iniciar
    const loadCartItems = () => {
        const storedCartItems = JSON.parse(localStorage.getItem('cartItems') || '[]');
        if (storedCartItems.length > 0) {
            cartItemsContainer.innerHTML = ''; // Limpa os exemplos HTML
            storedCartItems.forEach(item => renderCartItem(item));
        }
        updateCartTotals();
    };

    // Inicializa o carrinho ao carregar a página
    loadCartItems();

    // Adicionar listeners para eventos de quantidade e remoção
    cartItemsContainer.addEventListener('click', (event) => {
        const target = event.target;
        const itemId = target.dataset.id || target.closest('button')?.dataset.id || target.closest('.cart-item')?.dataset.id;
        if (!itemId) return;

        const quantityInput = document.querySelector(`.item-quantity[data-id="${itemId}"]`);
        if (!quantityInput) return;

        let currentQuantity = parseInt(quantityInput.value);

        if (target.classList.contains('increase-quantity')) {
            currentQuantity++;
            quantityInput.value = currentQuantity;
            updateCartTotals();
        } else if (target.classList.contains('decrease-quantity')) {
            if (currentQuantity > 1) {
                currentQuantity--;
                quantityInput.value = currentQuantity;
                updateCartTotals();
            }
        } else if (target.classList.contains('remove-item-btn') || target.closest('.remove-item-btn')) {
            const itemToRemove = document.querySelector(`.cart-item[data-id="${itemId}"]`);
            if (itemToRemove) {
                itemToRemove.remove();
                updateCartTotals();
                // Opcional: Animação de remoção
                // itemToRemove.style.opacity = '0';
                // itemToRemove.style.transform = 'translateX(-100%)';
                // setTimeout(() => {
                //     itemToRemove.remove();
                //     updateCartTotals();
                // }, 300);
            }
        }
    });

    // Atualiza o total ao mudar a quantidade diretamente no input
    cartItemsContainer.addEventListener('change', (event) => {
        if (event.target.classList.contains('item-quantity')) {
            updateCartTotals();
        }
    });

    // Lógica para aplicar cupom (exemplo simples)
    const applyPromoBtn = document.querySelector('.apply-promo-btn');
    const promoCodeInput = document.getElementById('promo-code-input');

    if (applyPromoBtn && promoCodeInput) {
        applyPromoBtn.addEventListener('click', () => {
            const code = promoCodeInput.value.trim().toUpperCase();
            // Implemente a lógica real de cupom aqui (ex: API, array de cupons válidos)
            if (code === 'PRIME10') {
                alert('Cupom PRIME10 aplicado! Você recebeu 10% de desconto.');
                // Recalcular totais com desconto. Isso exigiria uma variável de desconto global
                // ou uma refatoração da função updateCartTotals para aceitar um desconto.
                // Por simplicidade, fica como um alerta.
            } else {
                alert('Cupom inválido ou expirado.');
            }
            promoCodeInput.value = '';
        });
    }

    // Botão de Finalizar Compra
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (parseInt(globalCartCountSpan.textContent) > 0) {
                 alert('Redirecionando para o checkout! Total: ' + cartTotalSpan.textContent);
                // Aqui você redirecionaria para a página de checkout real
                // window.location.href = 'checkout.html';
            } else {
                alert('Seu carrinho está vazio. Adicione produtos para continuar.');
            }
        });
    }

    // Inicialização do menu hamburger (reutiliza o JS do produtos.js)
    const mobileMenu = document.getElementById('mobile-menu');
    const mainNav = document.querySelector('.main-nav');
    const headerBottom = document.querySelector('.header-bottom');

    if (mobileMenu && mainNav && headerBottom) {
        mobileMenu.addEventListener('click', () => {
            mainNav.classList.toggle('nav-active');
            headerBottom.classList.toggle('nav-active');
            mobileMenu.classList.toggle('toggle');
        });
    }
});