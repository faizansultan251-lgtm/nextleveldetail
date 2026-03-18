document.addEventListener('DOMContentLoaded', () => {
    // --- Scroll Reveal Animation ---
    const revealElements = document.querySelectorAll('.reveal-up');
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => revealOnScroll.observe(el));

    // --- Before/After Slider Interaction ---
    const sliderContainer = document.getElementById('slider-container');
    const beforeImg = document.getElementById('before-img');
    const sliderHandle = document.getElementById('slider-handle');

    if (sliderContainer && beforeImg && sliderHandle) {
        let isDragging = false;
        
        const updateSlider = (e) => {
            if (!isDragging) return;
            const rect = sliderContainer.getBoundingClientRect();
            let x = 0;
            if (e.type && e.type.includes('touch')) {
                x = e.touches[0].clientX - rect.left;
            } else {
                x = e.clientX - rect.left;
            }
            let position = (x / rect.width) * 100;
            position = Math.max(0, Math.min(position, 100));
            
            beforeImg.style.clipPath = `polygon(0 0, ${position}% 0, ${position}% 100%, 0 100%)`;
            sliderHandle.style.left = `${position}%`;
        };

        sliderContainer.addEventListener('mousedown', () => isDragging = true);
        window.addEventListener('mouseup', () => isDragging = false);
        window.addEventListener('mousemove', updateSlider);

        sliderContainer.addEventListener('touchstart', (e) => {
            isDragging = true;
            updateSlider(e);
        }, {passive: true});
        window.addEventListener('touchend', () => isDragging = false);
        window.addEventListener('touchmove', updateSlider, {passive: true});
        
        // Initial Cinematic Reveal Animation
        setTimeout(() => {
            beforeImg.style.transition = 'clip-path 1.5s cubic-bezier(0.165, 0.84, 0.44, 1)';
            sliderHandle.style.transition = 'left 1.5s cubic-bezier(0.165, 0.84, 0.44, 1)';
            beforeImg.style.clipPath = 'polygon(0 0, 75% 0, 75% 100%, 0 100%)';
            sliderHandle.style.left = '75%';
            
            setTimeout(() => {
                beforeImg.style.transition = 'none';
                sliderHandle.style.transition = 'none';
            }, 1500);
        }, 800);
    }

    // --- Sparks Canvas Animation ---
    const canvas = document.getElementById('sparks-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        const heroSection = document.getElementById('hero');
        
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = heroSection.offsetHeight;
        
        const sparks = [];
        const numSparks = 60;

        class Spark {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.size = Math.random() * 2 + 0.5;
                this.speedY = (Math.random() * 0.5 + 0.5) * -1; // float up
                this.speedX = (Math.random() - 0.5) * 0.5;
                this.opacity = Math.random() * 0.8 + 0.2;
                this.hue = Math.random() > 0.5 ? 40 : 15; // Gold/Orange hue
                this.glow = Math.random() * 10 + 5;
            }
            update() {
                this.y += this.speedY;
                this.x += this.speedX;
                if (this.y < 0) {
                    this.y = height;
                    this.x = Math.random() * width;
                }
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `hsla(${this.hue}, 100%, 60%, ${this.opacity})`;
                ctx.shadowBlur = this.glow;
                ctx.shadowColor = `hsla(${this.hue}, 100%, 50%, 0.8)`;
                ctx.fill();
            }
        }

        for (let i = 0; i < numSparks; i++) {
            sparks.push(new Spark());
        }

        function animateSparks() {
            ctx.clearRect(0, 0, width, height);
            sparks.forEach(spark => {
                spark.update();
                spark.draw();
            });
            requestAnimationFrame(animateSparks);
        }

        animateSparks();

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = heroSection.offsetHeight;
        });
    }

    // --- Chatbot Logic ---
    const chatbotToggle = document.getElementById('chatbot-toggle');
    const chatbotWindow = document.getElementById('chatbot-window');
    const chatbotClose = document.getElementById('chatbot-close');
    const messagesContainer = document.getElementById('chatbot-messages');
    const optionsContainer = document.getElementById('chatbot-options');

    const QADB = [
        { q: "How much to detail an SUV?", a: "For an average-sized SUV, our Gold Package starts at $220. We apply a small $20 upcharge for the extra surface area compared to sedans." },
        { q: "Do you come to my house?", a: "Yes! We are 100% mobile. As long as you have a driveway or parking spot where we can comfortably work, we'll bring all our premium supplies right to you." },
        { q: "How long does a detail take?", a: "A Basic Refresh takes about 1.5 - 2 hours. Our Gold Package or Premium Finish can take between 3 to 5 hours depending on the condition of the vehicle." },
        { q: "Can you remove stains?", a: "Absolutely. Our Premium Finish package includes intensive carpet extraction and shampooing which lifts most tough stains and odors." }
    ];

    if(chatbotToggle && chatbotWindow) {
        chatbotToggle.addEventListener('click', () => {
            chatbotWindow.classList.toggle('hidden');
        });

        chatbotClose.addEventListener('click', () => {
            chatbotWindow.classList.add('hidden');
        });

        function addMessage(text, isBot=true) {
            const div = document.createElement('div');
            div.className = `message ${isBot ? 'bot-message' : 'user-message'}`;
            div.innerText = text;
            messagesContainer.appendChild(div);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        function initChatOptions() {
            QADB.forEach(item => {
                const btn = document.createElement('button');
                btn.className = 'chat-chip';
                btn.innerText = item.q;
                btn.onclick = () => handleChatOptionClick(item);
                optionsContainer.appendChild(btn);
            });
        }

        function handleChatOptionClick(item) {
            addMessage(item.q, false);
            
            const chips = document.querySelectorAll('.chat-chip');
            chips.forEach(chip => chip.style.pointerEvents = 'none');
            
            const typingDiv = document.createElement('div');
            typingDiv.className = 'message bot-message typing-indicator';
            typingDiv.innerText = '...';
            messagesContainer.appendChild(typingDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;

            setTimeout(() => {
                typingDiv.remove();
                addMessage(item.a, true);
                chips.forEach(chip => chip.style.pointerEvents = 'auto');
            }, 800);
        }

        initChatOptions();
    }
});
