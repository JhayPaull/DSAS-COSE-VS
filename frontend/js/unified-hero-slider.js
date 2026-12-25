/**
 * Unified TCC-VMS Hero Autoplay Slider
 * Replaces any legacy #featured-carousel with the exact same Formal Blue
 * TCC-VMS Hero Autoplay Carousel used in the Student Dashboard.
 */
(function () {
    const SLIDES = [
        {
            img: '/images/slide1.jpg',
            alt: 'Tagoloan Community College Campus',
            subtitle: 'Tagoloan Community College &bull; Official Portal',
            title: 'Empowering Student Leadership',
            desc: 'Cast your vote securely with decoupled blind ballot secrecy and real-time integer-safe tabulation.',
            primaryLabel: 'Cast Your Ballot',
            primaryIcon: 'fa-vote-yea',
            primaryHref: '/pages/voting/',
            secondaryLabel: 'View Live Results',
            secondaryIcon: 'fa-chart-line',
            secondaryHref: '/pages/analytics/'
        },
        {
            img: '/images/slide2.jpg',
            alt: 'TCC Student Electoral Process',
            subtitle: 'Transparent Tabulation',
            title: 'Live Verified Results',
            desc: 'Monitor official campus-wide and departmental election tallies updated with zero floating-point drift.',
            primaryLabel: 'View Live Results',
            primaryIcon: 'fa-chart-bar',
            primaryHref: '/pages/analytics/',
            secondaryLabel: 'Student Portal',
            secondaryIcon: 'fa-user-graduate',
            secondaryHref: '/page/dashboard/'
        },
        {
            img: '/images/slide3.jpg',
            alt: 'Cryptographic Ballot Verification',
            subtitle: 'RA 10173 Compliant',
            title: 'Verify Every Ballot Hash',
            desc: 'Confirm your ballot was recorded in the immutable ledger using your SHA-256 cryptographic receipt.',
            primaryLabel: 'Election Advisories',
            primaryIcon: 'fa-bell',
            primaryHref: '/pages/notifications/',
            secondaryLabel: 'Voter Profile',
            secondaryIcon: 'fa-user',
            secondaryHref: '/pages/profile/'
        },
        {
            img: '/images/slide4.jpg',
            alt: 'TCC Academic Community',
            subtitle: 'Zero-Knowledge Privacy',
            title: 'Protected Campus Democracy',
            desc: 'Built for students, COMELEC administrators, COSE officers, and The Quill press observers.',
            primaryLabel: 'Explore Elections',
            primaryIcon: 'fa-poll',
            primaryHref: '/pages/voting/',
            secondaryLabel: 'Manage Elections',
            secondaryIcon: 'fa-sliders-h',
            secondaryHref: '/pages/admin/manage-elections/'
        }
    ];

    function mountUnifiedSlider(container) {
        if (!container || container.dataset.unifiedMounted === 'true') return;
        container.dataset.unifiedMounted = 'true';
        container.classList.remove('featured-carousel');
        container.classList.add('unified-hero-carousel');

        container.innerHTML = `
            <div class="hero-carousel-track">
                ${SLIDES.map((s, i) => `
                    <div class="hero-carousel-slide" data-slide-index="${i}">
                        <img src="${s.img}" alt="${s.alt}" loading="${i === 0 ? 'eager' : 'lazy'}">
                        <div class="hero-carousel-overlay">
                            <div class="hero-carousel-content">
                                <span class="hero-carousel-subtitle"><span class="live-dot"></span> ${s.subtitle}</span>
                                <h3>${s.title}</h3>
                                <p>${s.desc}</p>
                                <div class="hero-carousel-actions">
                                    <a href="${s.primaryHref}" class="hero-btn-primary"><i class="fas ${s.primaryIcon}"></i> ${s.primaryLabel}</a>
                                    <a href="${s.secondaryHref}" class="hero-btn-glass"><i class="fas ${s.secondaryIcon}"></i> ${s.secondaryLabel}</a>
                                </div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>

            <div class="hero-carousel-controls">
                <button type="button" class="hero-carousel-pause" aria-label="Pause carousel autoplay" title="Pause / Resume">
                    <svg viewBox="0 0 48 48" class="progress-ring-bg" aria-hidden="true"><circle cx="24" cy="24" r="20"></circle></svg>
                    <svg viewBox="0 0 48 48" class="progress-ring-fg" aria-hidden="true" style="--progress: 0;"><circle cx="24" cy="24" r="20"></circle></svg>
                    <span class="pause-icon" aria-hidden="true"><i class="fas fa-pause"></i></span>
                </button>
                <div class="hero-carousel-arrows">
                    <button type="button" class="hero-carousel-arrow" data-dir="prev" aria-label="Previous slide" title="Previous">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <button type="button" class="hero-carousel-arrow" data-dir="next" aria-label="Next slide" title="Next">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </div>

            <div class="hero-carousel-dots" role="group" aria-label="Auto-play carousel pagination">
                ${SLIDES.map((_, i) => `
                    <button type="button" class="hero-carousel-dot ${i === 0 ? 'active' : ''}" data-slide="${i}" aria-label="Go to slide ${i + 1} of ${SLIDES.length}"></button>
                `).join('')}
            </div>
        `;

        const track = container.querySelector('.hero-carousel-track');
        const dots = container.querySelectorAll('.hero-carousel-dot');
        const pauseBtn = container.querySelector('.hero-carousel-pause');
        const pauseIcon = container.querySelector('.pause-icon i');
        const progressRing = container.querySelector('.progress-ring-fg');
        const prevBtn = container.querySelector('[data-dir="prev"]');
        const nextBtn = container.querySelector('[data-dir="next"]');

        const DURATION = 5000;
        let current = 0;
        let paused = false;
        let startTime = performance.now();
        let rafId = null;

        function goTo(index) {
            current = (index + SLIDES.length) % SLIDES.length;
            track.style.transform = `translateX(-${current * 100}%)`;
            dots.forEach((d, idx) => d.classList.toggle('active', idx === current));
            startTime = performance.now();
            progressRing.style.setProperty('--progress', '0');
        }

        function tick(now) {
            if (!paused) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / DURATION, 1);
                progressRing.style.setProperty('--progress', progress.toFixed(4));
                if (elapsed >= DURATION) {
                    goTo(current + 1);
                }
            }
            rafId = requestAnimationFrame(tick);
        }

        prevBtn.addEventListener('click', () => goTo(current - 1));
        nextBtn.addEventListener('click', () => goTo(current + 1));
        dots.forEach(dot => {
            dot.addEventListener('click', () => goTo(parseInt(dot.dataset.slide, 10)));
        });

        pauseBtn.addEventListener('click', () => {
            paused = !paused;
            pauseIcon.className = paused ? 'fas fa-play' : 'fas fa-pause';
            if (!paused) startTime = performance.now();
        });

        // Expose compatible controller
        window.sliderManager = {
            init: () => {},
            prevSlide: () => goTo(current - 1),
            nextSlide: () => goTo(current + 1),
            goToSlide: (i) => goTo(i)
        };

        rafId = requestAnimationFrame(tick);
    }

    function initAll() {
        document.querySelectorAll('#featured-carousel, [data-unified-slider]').forEach(mountUnifiedSlider);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAll);
    } else {
        initAll();
    }
})();
