document.addEventListener('DOMContentLoaded', () => {
    const carouselSlide = document.querySelector('.carousel-slide');
    const carouselItems = document.querySelectorAll('.carousel-item');
    const prevBtn = document.querySelector('.carousel-nav.prev');
    const nextBtn = document.querySelector('.carousel-nav.next');
    const dotsContainer = document.querySelector('.carousel-dots');
    const hamburgerMenu = document.querySelector('.hamburger-menu');
    const navList = document.querySelector('.nav-list');

    let currentIndex = 0;
    const itemWidth = carouselItems[0].clientWidth; // Largura de um item
    let autoSlideInterval;

    function createDots() {
        carouselItems.forEach((_, index) => {
            const dot = document.createElement('span');
            dot.classList.add('dot');
            if (index === 0) {
                dot.classList.add('active');
            }
            dot.addEventListener('click', () => goToSlide(index));
            dotsContainer.appendChild(dot);
        });
    }

    function updateSlidePosition() {
        carouselSlide.style.transform = `translateX(${-currentIndex * itemWidth}px)`;
        updateDots();
    }

    function updateDots() {
        const dots = document.querySelectorAll('.carousel-dots .dot');
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentIndex);
        });
    }

    function goToSlide(index) {
        currentIndex = index;
        if (currentIndex < 0) {
            currentIndex = carouselItems.length - 1;
        } else if (currentIndex >= carouselItems.length) {
            currentIndex = 0;
        }
        updateSlidePosition();
        resetAutoSlide();
    }

    function nextSlide() {
        goToSlide(currentIndex + 1);
    }

    function prevSlide() {
        goToSlide(currentIndex - 1);
    }

    function startAutoSlide() {
        autoSlideInterval = setInterval(nextSlide, 5000); // Muda a cada 5 segundos
    }

    function resetAutoSlide() {
        clearInterval(autoSlideInterval);
        startAutoSlide();
    }

    prevBtn.addEventListener('click', prevSlide);
    nextBtn.addEventListener('click', nextSlide);

    window.addEventListener('resize', () => {
        // Recalcula a largura do item em caso de redimensionamento
        const newItemWidth = carouselItems[0].clientWidth;
        carouselSlide.style.transform = `translateX(${-currentIndex * newItemWidth}px)`;
    });


    hamburgerMenu.addEventListener('click', () => {
        hamburgerMenu.classList.toggle('active');
        navList.classList.toggle('active');
    });

    navList.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if (navList.classList.contains('active')) {
                hamburgerMenu.classList.remove('active');
                navList.classList.remove('active');
            }
        });
    });


    // --- Inicialização ---
    createDots();
    startAutoSlide(); // Inicia o carrossel automaticamente
});