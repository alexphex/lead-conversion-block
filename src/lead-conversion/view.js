document.addEventListener('DOMContentLoaded', () => {
    const blocks = document.querySelectorAll('.lc-block');

    /**
     * Universal function for sending data to the server
     */
    const handleFormSubmit = async (form, feedback, config) => {
        const emailInput = form.querySelector('input[type="email"]');
        const submitBtn = form.querySelector('button[type="submit"]');
        
        const fullApiUrl = config.api.startsWith('/') 
            ? window.location.origin + config.api 
            : config.api;

        submitBtn.disabled = true;
        const originalBtnText = submitBtn.innerText;
        submitBtn.innerText = 'Send...';

        try {
            const response = await fetch(fullApiUrl, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest' 
                },
                body: JSON.stringify({
                    email: emailInput.value,
                    form_id: config.formId,
                    source: window.location.href
                })
            });

            const result = await response.json();

            if (response.ok) {
                showFeedback(feedback, 'Sent successfully!', 'is-success');
                form.reset();


                // --- Remember the sending ---
                if (config.frequencyDays > 0) {
                    // Calculate the time until which the block should be hidden (now + X days in ms)
                    const expiryTime = Date.now() + (config.frequencyDays * 24 * 60 * 60 * 1000);
                    // save it under a unique key for this form.
                    localStorage.setItem(`lc_hide_${config.formId}`, expiryTime);
                }
                // ----------------------------------------------

                // If the form is in a modal, you can close it after a couple of seconds.
                if (form.closest('.lc-modal-overlay')) {
                    setTimeout(() => {
                        const overlay = form.closest('.lc-modal-overlay');
                        overlay.classList.remove('is-active');
                        setTimeout(() => overlay.remove(), 300);
                    }, 2000);
                }
            } else {
                showFeedback(feedback, result.message || 'Server error', 'is-error');
            }
        } catch (error) {
            showFeedback(feedback, 'Connection error. Try again later.', 'is-error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerText = originalBtnText;
        }
    };

    /**
     * Function for modal window
     */
    const openModal = (block, config) => {
        const overlay = document.createElement('div');
        overlay.className = 'lc-modal-overlay';
        
        const title = block.querySelector('.lc-title')?.innerText || '';
        const desc = block.querySelector('.lc-description')?.innerText || '';
        const btnText = block.querySelector('.lc-trigger-btn')?.innerText || 'Send';

        overlay.innerHTML = `
            <div class="lc-modal-content">
                <button class="lc-modal-close">&times;</button>
                <h3 class="lc-title">${title}</h3>
                <p class="lc-description">${desc}</p>
                <form class="lc-form">
                    <input type="email" placeholder="Your email..." required>
                    <button type="submit" class="lc-submit-btn">${btnText}</button>
                </form>
                <div class="lc-feedback" style="display:none;"></div>
            </div>
        `;

        document.body.appendChild(overlay);
        setTimeout(() => overlay.classList.add('is-active'), 10);

        const close = () => {
            overlay.classList.remove('is-active');
            setTimeout(() => overlay.remove(), 300);
        };

        overlay.querySelector('.lc-modal-close').addEventListener('click', close);
        overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

        overlay.querySelector('.lc-form').addEventListener('submit', (e) => {
            e.preventDefault();
            handleFormSubmit(e.target, overlay.querySelector('.lc-feedback'), config);
        });
    };

    /**
     * block initialization loop
     */
    blocks.forEach((block) => {
        // 1. extended configuration from the dataset
        const config = {
            type: block.dataset.ctaType,
            delay: parseInt(block.dataset.delay || 0) * 1000,
            api: block.dataset.api,
            formId: block.dataset.formId,
            // new conditions from attributes
            requireUtm: block.dataset.requireUtm === '1',
            checkReferrer: block.dataset.checkReferrer === '1',
            frequencyDays: parseInt(block.dataset.frequencyDays || 0)
        };

        /**
         * Conditional Display (block)
         */

        // А. UTM check (if enabled, look for utm_source in the URL)
        if (config.requireUtm && !window.location.search.includes('utm_source')) {
            block.remove();
            return;
        }

        // Б. check (if enabled, hide if they came from the same domain)
        if (config.checkReferrer) {
            const ref = document.referrer;
            if (!ref || ref.includes(window.location.hostname)) {
                block.remove();
                return;
            }
        }

        // В. rate limiting (via LocalStorage)
        if (config.frequencyDays > 0) {
            const storageKey = `lc_hide_${config.formId}`;
            const deadline = localStorage.getItem(storageKey);
            
            // date in memory
            if (deadline && Date.now() < parseInt(deadline)) {
                block.remove();
                return;
            }
        }

        /**
         * LAUNCHING STANDARD LOGIC
         */
        const inlineForm = block.querySelector('.lc-form');
        const feedback = block.querySelector('.lc-feedback');
        const triggerBtn = block.querySelector('.lc-trigger-btn');

        // Delay logic
        if (config.delay > 0) {
            block.style.display = 'none';
            setTimeout(() => {
                block.style.display = 'block';
                if (config.type === 'modal') openModal(block, config);
            }, config.delay);
        }

        // for inline form
        if (inlineForm) {
            inlineForm.addEventListener('submit', (e) => {
                e.preventDefault();
                handleFormSubmit(inlineForm, feedback, config);
            });
        }

        // Link / Modal
        if (triggerBtn) {
            triggerBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (config.type === 'link') {
                    window.location.href = config.api;
                } else if (config.type === 'modal') {
                    openModal(block, config);
                }
            });
        }
    });

    function showFeedback(el, message, className) {
        if (!el) return;
        el.innerText = message;
        el.className = `lc-feedback ${className}`;
        el.style.display = 'block';
        setTimeout(() => { el.style.display = 'none'; }, 5000);
    }
});