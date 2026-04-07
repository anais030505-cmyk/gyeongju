/* =====================================================
   평생교육사 OOO 포트폴리오 - Main JavaScript
   Features: Navigation, Scroll Reveal, Slider, Gallery, Counter
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    // ==========================================
    // 1. HEADER - Scroll & Mobile Navigation
    // ==========================================
    const header = document.getElementById('header');
    const mobileToggle = document.getElementById('mobileToggle');
    const nav = document.getElementById('nav');
    const navLinks = document.querySelectorAll('.nav-link');

    // Sticky header on scroll
    function handleHeaderScroll() {
        if (window.scrollY > 60) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }

    // Mobile menu toggle
    mobileToggle.addEventListener('click', () => {
        mobileToggle.classList.toggle('active');
        nav.classList.toggle('open');
        document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
    });

    // Close mobile menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileToggle.classList.remove('active');
            nav.classList.remove('open');
            document.body.style.overflow = '';
        });
    });

    // Active nav link on scroll
    function updateActiveNav() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.scrollY + 120;

        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPos >= top && scrollPos < top + height) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    // Match by href containing the section id
                    if (link.getAttribute('href') === `#${id}` ||
                        (id === 'programs' && link.getAttribute('href') === '#programs') ||
                        (id === 'hero' && link.getAttribute('href') === '#hero')) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    // ==========================================
    // 2. SCROLL REVEAL ANIMATIONS
    // ==========================================
    const revealElements = document.querySelectorAll('.reveal');

    function scrollReveal() {
        const windowHeight = window.innerHeight;

        revealElements.forEach(el => {
            const elementTop = el.getBoundingClientRect().top;
            const revealPoint = 120;

            if (elementTop < windowHeight - revealPoint) {
                el.classList.add('revealed');

                // Trigger bar-fill animations inside revealed elements
                const bars = el.querySelectorAll('.bar-fill');
                bars.forEach(bar => {
                    const width = bar.getAttribute('data-width');
                    if (width) {
                        bar.style.width = width + '%';
                    }
                });
            }
        });
    }

    // ==========================================
    // 3. NUMBER COUNTER ANIMATION
    // ==========================================
    let countersAnimated = false;

    function animateCounters() {
        if (countersAnimated) return;

        const statsSection = document.querySelector('.hero-stats');
        if (!statsSection) return;

        const rect = statsSection.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            countersAnimated = true;
            const counters = document.querySelectorAll('.stat-number[data-count]');

            counters.forEach(counter => {
                const target = parseInt(counter.getAttribute('data-count'));
                const duration = 2000;
                const step = target / (duration / 16);
                let current = 0;

                const timer = setInterval(() => {
                    current += step;
                    if (current >= target) {
                        counter.textContent = target.toLocaleString();
                        clearInterval(timer);
                    } else {
                        counter.textContent = Math.floor(current).toLocaleString();
                    }
                }, 16);
            });
        }
    }

    // ==========================================
    // 4. TESTIMONIAL SLIDER
    // ==========================================
    const testimonialTrack = document.getElementById('testimonialTrack');
    const sliderPrev = document.getElementById('sliderPrev');
    const sliderNext = document.getElementById('sliderNext');
    const sliderDotsContainer = document.getElementById('sliderDots');

    if (testimonialTrack) {
        const slides = testimonialTrack.children;
        const totalSlides = slides.length;
        let currentSlide = 0;
        let autoSlideInterval;

        // Create dots
        for (let i = 0; i < totalSlides; i++) {
            const dot = document.createElement('button');
            dot.classList.add('slider-dot');
            if (i === 0) dot.classList.add('active');
            dot.setAttribute('aria-label', `후기 ${i + 1}`);
            dot.addEventListener('click', () => goToSlide(i));
            sliderDotsContainer.appendChild(dot);
        }

        const dots = sliderDotsContainer.querySelectorAll('.slider-dot');

        function goToSlide(index) {
            currentSlide = index;
            testimonialTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === currentSlide);
            });
        }

        function nextSlide() {
            goToSlide((currentSlide + 1) % totalSlides);
        }

        function prevSlide() {
            goToSlide((currentSlide - 1 + totalSlides) % totalSlides);
        }

        sliderNext.addEventListener('click', () => {
            nextSlide();
            resetAutoSlide();
        });

        sliderPrev.addEventListener('click', () => {
            prevSlide();
            resetAutoSlide();
        });

        // Auto slide
        function startAutoSlide() {
            autoSlideInterval = setInterval(nextSlide, 5000);
        }

        function resetAutoSlide() {
            clearInterval(autoSlideInterval);
            startAutoSlide();
        }

        startAutoSlide();

        // Touch/Swipe support
        let touchStartX = 0;
        let touchEndX = 0;

        testimonialTrack.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        testimonialTrack.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });

        function handleSwipe() {
            const diff = touchStartX - touchEndX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    nextSlide();
                } else {
                    prevSlide();
                }
                resetAutoSlide();
            }
        }
    }

    // ==========================================
    // 5. GALLERY LIGHTBOX
    // ==========================================
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');

    let currentGalleryIndex = 0;

    function openLightbox(index) {
        currentGalleryIndex = index;
        updateLightboxContent();
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    function updateLightboxContent() {
        const item = galleryItems[currentGalleryIndex];
        const caption = item.getAttribute('data-caption');
        const placeholder = item.querySelector('.gallery-placeholder');

        // Clone placeholder content for lightbox
        lightboxImage.innerHTML = '';
        if (placeholder) {
            const clone = placeholder.cloneNode(true);
            clone.style.width = '500px';
            clone.style.height = '375px';
            clone.style.maxWidth = '80vw';
            clone.style.maxHeight = '60vh';
            clone.style.borderRadius = '12px';
            lightboxImage.appendChild(clone);
        }

        // If the gallery item has an actual image
        const img = item.querySelector('img');
        if (img) {
            lightboxImage.innerHTML = '';
            const lightboxImg = document.createElement('img');
            lightboxImg.src = img.src;
            lightboxImg.alt = caption || '';
            lightboxImg.style.maxWidth = '100%';
            lightboxImg.style.maxHeight = '70vh';
            lightboxImg.style.borderRadius = '12px';
            lightboxImage.appendChild(lightboxImg);
        }

        lightboxCaption.textContent = caption || '';
    }

    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => openLightbox(index));
    });

    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    lightboxNext.addEventListener('click', () => {
        currentGalleryIndex = (currentGalleryIndex + 1) % galleryItems.length;
        updateLightboxContent();
    });

    lightboxPrev.addEventListener('click', () => {
        currentGalleryIndex = (currentGalleryIndex - 1 + galleryItems.length) % galleryItems.length;
        updateLightboxContent();
    });

    // Keyboard navigation for lightbox
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;

        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') {
            currentGalleryIndex = (currentGalleryIndex + 1) % galleryItems.length;
            updateLightboxContent();
        }
        if (e.key === 'ArrowLeft') {
            currentGalleryIndex = (currentGalleryIndex - 1 + galleryItems.length) % galleryItems.length;
            updateLightboxContent();
        }
    });

    // ==========================================
    // 6. BACK TO TOP BUTTON
    // ==========================================
    const backToTop = document.getElementById('backToTop');

    function handleBackToTop() {
        if (window.scrollY > 500) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    }

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ==========================================
    // 7. SMOOTH SCROLL FOR ANCHOR LINKS
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // ==========================================
    // 8. COMBINED SCROLL HANDLER (Performance)
    // ==========================================
    let ticking = false;

    function onScroll() {
        if (!ticking) {
            requestAnimationFrame(() => {
                handleHeaderScroll();
                updateActiveNav();
                scrollReveal();
                animateCounters();
                handleBackToTop();
                ticking = false;
            });
            ticking = true;
        }
    }

    window.addEventListener('scroll', onScroll, { passive: true });

    // Initial calls
    handleHeaderScroll();
    scrollReveal();
    animateCounters();

    // ==========================================
    // 9. PARALLAX-LITE EFFECT ON HERO
    // ==========================================
    const heroSection = document.querySelector('.hero');
    const heroBgPattern = document.querySelector('.hero-bg-pattern');

    if (heroSection && heroBgPattern && window.innerWidth > 768) {
        window.addEventListener('scroll', () => {
            const scrolled = window.scrollY;
            if (scrolled < window.innerHeight) {
                heroBgPattern.style.transform = `translateY(${scrolled * 0.15}px)`;
            }
        }, { passive: true });
    }

    // ==========================================
    // 10. KAKAO BUTTON LINK SETUP
    // ==========================================
    const kakaoBtn = document.getElementById('kakaoBtn');
    if (kakaoBtn) {
        // Replace '#' with actual Kakao Open Chat link
        // Example: kakaoBtn.href = 'https://open.kakao.com/o/xxxxxxx';
        kakaoBtn.addEventListener('click', (e) => {
            if (kakaoBtn.href.endsWith('#') || kakaoBtn.href === window.location.href) {
                e.preventDefault();
                alert('카카오톡 오픈채팅 링크를 설정해주세요.\n\nindex.html의 kakaoBtn href 또는\njs/main.js의 kakaoBtn.href를 수정해주세요.');
            }
        });
    }

    // ==========================================
    // 11. PRELOADER / PAGE LOADED STATE
    // ==========================================
    window.addEventListener('load', () => {
        document.body.classList.add('loaded');
        // Re-trigger reveal for visible elements
        setTimeout(scrollReveal, 100);
    });

    console.log('🎓 평생교육사 OOO 포트폴리오 사이트가 로드되었습니다.');
});
