document.addEventListener('DOMContentLoaded', () => {
    const scrollContent = document.getElementById('scroll-content');
    const stickyImage = document.getElementById('sticky-image');
    const stickyCaption = document.getElementById('sticky-caption');

    // Render Content
    let stepCounter = 0;

    sectionsData.forEach(section => {
        // Render Section Header
        const sectionHeader = document.createElement('div');
        sectionHeader.className = 'section-header';

        // Remove section number from title (e.g., "Section 18: " becomes "")
        const cleanTitle = section.title.replace(/^Section \d+:\s*/, '');

        sectionHeader.innerHTML = `
            <h2 class="section-title">${cleanTitle}</h2>
        `;
        scrollContent.appendChild(sectionHeader);

        // Render Steps
        section.steps.forEach(step => {
            stepCounter++;
            const stepCard = document.createElement('div');
            stepCard.className = 'step-card';
            stepCard.dataset.id = step.id;

            // Store images in dataset for easy access
            stepCard.dataset.images = JSON.stringify(step.images);

            // Don't add image to card - images only in sticky panel (left side)

            stepCard.innerHTML = `
                <div class="card-content">
                    <div class="step-number">Step ${stepCounter}</div>
                    <h3 class="step-title">${step.title}</h3>
                    ${step.description ? `<p class="step-desc">${step.description}</p>` : ''}
                </div>
            `;
            scrollContent.appendChild(stepCard);
        });
    });

    // Intersection Observer
    const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Update Active State
                document.querySelectorAll('.step-card').forEach(card => card.classList.remove('active'));
                entry.target.classList.add('active');

                // Update Step Badge
                const stepBadge = document.getElementById('step-badge');
                const stepIndex = Array.from(document.querySelectorAll('.step-card')).indexOf(entry.target) + 1;
                stepBadge.textContent = stepIndex;

                // Update Image
                const images = JSON.parse(entry.target.dataset.images);
                if (images && images.length > 0) {
                    updateStickyImage(images[0]);
                }
            }
        });
    }, observerOptions);

    document.querySelectorAll('.step-card').forEach(card => {
        observer.observe(card);
    });

    function updateStickyImage(imageData) {
        stickyImage.classList.remove('active');

        setTimeout(() => {
            stickyImage.src = imageData.src;
            stickyCaption.textContent = imageData.caption || '';

            stickyImage.onload = () => {
                stickyImage.classList.add('active');
            };
        }, 300); // Wait for fade out
    }

    // Initialize with first image
    const firstCard = document.querySelector('.step-card');
    if (firstCard && sectionsData[0].steps[0].images.length > 0) {
        updateStickyImage(sectionsData[0].steps[0].images[0]);
        firstCard.classList.add('active');
    }

    // Lightbox Logic
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightbox-image');
    const visualContainer = document.querySelector('.visual-container');

    // Open Lightbox
    visualContainer.addEventListener('click', () => {
        if (stickyImage.src) {
            lightboxImage.src = stickyImage.src;
            lightbox.classList.add('active');
        }
    });

    // Close Lightbox (click anywhere on background)
    lightbox.addEventListener('click', (e) => {
        if (e.target !== lightboxImage) {
            lightbox.classList.remove('active');
        }
    });

    // Sync sticky panel animation with card hover
    const stickyVisualContainer = document.querySelector('.visual-container');

    document.querySelectorAll('.step-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            stickyVisualContainer.style.transform = 'scale(1.05)';
        });

        card.addEventListener('mouseleave', () => {
            stickyVisualContainer.style.transform = 'scale(1)';
        });
    });
});
