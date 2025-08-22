document.addEventListener('DOMContentLoaded', () => {
    // --- Preloader Logic ---
    const pageLoader = document.getElementById('page-loader');
    const loadingTip = document.getElementById('loading-tip');
    const loadingTips = [
        "Har kuni 15 daqiqa yangi so'z o'rganishga harakat qiling.",
        "Ingliz tilidagi filmlarni subtitrlar bilan tomosha qiling.",
        "Xatolardan qo'rqmang, ular o'rganish jarayonining bir qismi.",
        "O'zingizga yoqqan musiqalarni ingliz tilida tinglang va so'zlarini o'rganing."
    ];
    let tipInterval;

    if (pageLoader) {
        let tipIndex = 0;
        if(loadingTip) {
            loadingTip.textContent = loadingTips[tipIndex];
            tipInterval = setInterval(() => {
                tipIndex = (tipIndex + 1) % loadingTips.length;
                loadingTip.textContent = loadingTips[tipIndex];
            }, 2000);
        }

        setTimeout(() => {
            clearInterval(tipInterval);
            pageLoader.classList.add('hidden');
            setTimeout(() => {
                if(pageLoader) pageLoader.style.display = 'none';
            }, 500);
        }, 3000);
    }

    // --- Kerakli HTML elementlarini topib olish ---
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const contactPhoneInput = document.getElementById('contact-phone');
    const mainContactForm = document.getElementById('main-contact-form');
    const contactFormWrapper = document.getElementById('contact-form-wrapper');
    const startDiagnosticTestBtn = document.getElementById('start-diagnostic-test-btn');
    const diagnosticTestModal = document.getElementById('diagnostic-test-modal');
    const diagnosticTestProgressBar = document.getElementById('diagnostic-test-progress-bar');
    const diagnosticTestStepsContainer = document.getElementById('diagnostic-test-steps');
    const bookingModal = document.getElementById('booking-modal');
    const bookingModalContent = document.getElementById('booking-modal-content');
    const mascotVideo = document.getElementById('mascot-video');
    const startBookingBtnHero = document.getElementById('start-booking-btn-hero');
    const startBookingBtnTutor = document.getElementById('start-booking-btn-tutor');
    const startBookingBtnHeader = document.getElementById('start-booking-btn-header');
    const mascotSpeechBubble = document.getElementById('mascot-speech-bubble');
    const mascotText = document.getElementById('mascot-text');
    const heroVideo = document.getElementById('hero-video');

    // --- Dastur holati (State) ---
    let diagnosticTestCurrentStep = 0;
    let diagnosticTestScore = 0;
    let scrollTimeout;

    // --- Telefon raqamini formatlash funksiyasi ---
    function phoneMask(e) {
        const input = e.target;
        let numbers = input.value.replace(/\D/g, '');
        if (numbers.startsWith('998')) numbers = numbers.substring(3);
        numbers = numbers.substring(0, 9);
        let formatted = '+998 ';
        if (numbers.length > 0) formatted += '(' + numbers.substring(0, 2);
        if (numbers.length >= 3) formatted += ') ' + numbers.substring(2, 5);
        if (numbers.length >= 6) formatted += '-' + numbers.substring(5, 7);
        if (numbers.length >= 8) formatted += '-' + numbers.substring(7, 9);
        input.value = formatted;
    }
    
    // --- Umumiy Modal Ochish/Yopish Funksiyalari ---
    function openModal(modal) {
        if (!modal) return;
        modal.classList.remove('hidden');
        setTimeout(() => {
            modal.classList.remove('opacity-0');
            modal.querySelector('div').classList.remove('scale-95');
        }, 10);
    }

    function closeModal(modal) {
        if (!modal) return;
        modal.classList.add('opacity-0');
        modal.querySelector('div').classList.add('scale-95');
        setTimeout(() => modal.classList.add('hidden'), 300);
    }
    
    // --- Asosiy aloqa formasini yuborish ---
    if(mainContactForm) {
        mainContactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            contactFormWrapper.innerHTML = `<div class="text-center py-10 fade-in-up"><div class="text-6xl mb-4">✅</div><h2 class="text-2xl font-extrabold text-center">SO'ROVINGIZ QABUL QILINDI!</h2><p class="text-primary-darker mt-2">Siz bilan tezda bog'lanamiz!</p></div>`;
            setTimeout(() => {
                contactFormWrapper.querySelector('.fade-in-up').classList.add('visible');
            }, 10);
        });
    }
    
    // --- Umumiy UI funksiyalari va tinglovchilar ---
    if(contactPhoneInput) contactPhoneInput.addEventListener('input', phoneMask);
    if(mobileMenuBtn) mobileMenuBtn.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
    
    document.querySelectorAll('.faq-question').forEach(button => {
        button.addEventListener('click', () => {
            const answer = button.nextElementSibling;
            const icon = button.querySelector('span:last-child');
            if (answer.style.maxHeight) {
                answer.style.maxHeight = null;
                icon.style.transform = 'rotate(0deg)';
            } else {
                answer.style.maxHeight = answer.scrollHeight + "px";
                icon.style.transform = 'rotate(180deg)';
            } 
        });
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('visible');
            else entry.target.classList.remove('visible');
        });
    }, { threshold: 0.2 });
    document.querySelectorAll('.fade-in-up').forEach(el => observer.observe(el));

    // --- Qahramon bo'limidagi videoni boshqarish ---
    const heroSection = document.getElementById('hero');
    const videoObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (heroVideo) {
                if (entry.isIntersecting) {
                    heroVideo.play().catch(error => {});
                } else {
                    heroVideo.pause();
                }
            }
        });
    }, { threshold: 0.1 }); 

    if (heroVideo && heroSection) {
        videoObserver.observe(heroSection);
    }

    // --- Diagnostik Test Mantiqi ---
    const diagnosticTestQuestions = [
        { question: "Qaysi gap to'g'ri: 'He ___ a doctor.'?", options: ["is", "are", "am"], correct: "is" },
        { question: "Bo'sh joyni to'ldiring: 'I went to the store ___ buy some milk.'", options: ["for", "to", "at"], correct: "to" },
        { question: "'Beautiful' so'zining sifat darajasi qanday?", options: ["More beautiful", "Beautifuler", "Most beautiful"], correct: "More beautiful" },
        { question: "Qaysi so'z 'happy' so'ziga antonim?", options: ["Joyful", "Sad", "Glad"], correct: "Sad" }
    ];

    function renderDiagnosticTestStep() {
        if (diagnosticTestCurrentStep >= diagnosticTestQuestions.length) {
            showDiagnosticTestResult();
            return;
        }
        diagnosticTestProgressBar.style.width = `${((diagnosticTestCurrentStep + 1) / diagnosticTestQuestions.length) * 100}%`;
        const stepData = diagnosticTestQuestions[diagnosticTestCurrentStep];
        let optionsHtml = stepData.options.map(opt => `<div class="option-card bg-white p-4 rounded-xl cursor-pointer hover:bg-primary-lighter" data-value="${opt}">
            <span class="font-bold">${opt}</span></div>`).join('');
        
        diagnosticTestStepsContainer.innerHTML = `
            <h2 class="text-xl md:text-2xl font-extrabold text-center mb-8">${stepData.question}</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">${optionsHtml}</div>`;
        
        diagnosticTestStepsContainer.querySelectorAll('.option-card').forEach(card => {
            card.onclick = () => {
                if (card.dataset.value === stepData.correct) {
                    diagnosticTestScore++;
                }
                diagnosticTestCurrentStep++;
                setTimeout(renderDiagnosticTestStep, 300);
            };
        });
    }

    function showDiagnosticTestResult() {
        let level = "Boshlang'ich (A1)";
        if (diagnosticTestScore >= 2) level = "O'rta darajadan past (A2)";
        if (diagnosticTestScore >= 3) level = "O'rta daraja (B1)";
        if (diagnosticTestScore === 4) level = "O'rta darajadan yuqori (B2)";

        diagnosticTestStepsContainer.innerHTML = `
            <div class="text-center fade-in-up visible">
                <h2 class="text-3xl font-extrabold text-center mb-4">Test Natijangiz!</h2>
                <p class="text-primary-darker mb-2">Sizning taxminiy darajangiz:</p>
                <p class="text-4xl font-bold text-primary mb-6">${level}</p>
                <p class="text-primary-darker mb-6">Sizning darajangiz va maqsadlaringiz uchun maxsus individual reja tuzib berishim uchun **bepul konsultatsiyaga yoziling**!</p>
                <button id="book-consultation-from-test" class="cta-button btn-gradient w-full font-bold py-3 rounded-xl text-lg">Konsultatsiyaga Yozilish</button>
            </div>
        `;
        document.getElementById('book-consultation-from-test').addEventListener('click', () => {
            closeModal(diagnosticTestModal);
            openBookingModal();
        });
    }
    
    if(startDiagnosticTestBtn) {
        startDiagnosticTestBtn.addEventListener('click', () => {
            openModal(diagnosticTestModal);
            diagnosticTestCurrentStep = 0;
            diagnosticTestScore = 0;
            renderDiagnosticTestStep();
        });
    }

    // --- Bron Qilish Mantiqi ---
    function openBookingModal() {
        bookingModalContent.innerHTML = `
            <h2 class="text-2xl font-extrabold text-center mb-4">Bepul Konsultatsiya</h2>
            <p class="text-center text-primary-darker mb-6">Bo'sh vaqtingizni belgilash uchun ma'lumotlaringizni qoldiring, men siz bilan bog'lanaman!</p>
            <form id="booking-form" class="space-y-4">
                <div>
                    <label for="booking-name" class="font-semibold">Ismingiz</label>
                    <input type="text" id="booking-name" placeholder="Ismingiz" class="form-input" required>
                </div>
                <div>
                    <label for="booking-phone" class="font-semibold">Telefon raqamingiz</label>
                    <input type="tel" id="booking-phone" value="+998 " class="form-input" required>
                </div>
                <button type="submit" class="cta-button btn-gradient w-full font-bold py-3 rounded-xl text-lg">Yuborish</button>
            </form>
        `;
        openModal(bookingModal);
        document.getElementById('booking-phone').addEventListener('input', phoneMask);
        document.getElementById('booking-form').addEventListener('submit', (e) => {
            e.preventDefault();
            bookingModalContent.innerHTML = `<div class="text-center py-10 fade-in-up visible"><div class="text-6xl mb-4">✅</div><h2 class="text-2xl font-extrabold text-center">Rahmat!</h2><p class="text-primary-darker">So'rovingiz qabul qilindi. Tez orada siz bilan bog'lanamiz!</p></div>`;
            setTimeout(() => closeModal(bookingModal), 3000);
        });
    }
    
    if(startBookingBtnHero) startBookingBtnHero.addEventListener('click', openBookingModal);
    if(startBookingBtnTutor) startBookingBtnTutor.addEventListener('click', openBookingModal);
    if(startBookingBtnHeader) startBookingBtnHeader.addEventListener('click', openBookingModal);
    
    // --- Barcha Modallarni Yopish ---
    [diagnosticTestModal, bookingModal].forEach(modal => {
        if(modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeModal(modal);
            });
        }
    });

    // --- Mascot (yordamchi) mantiqi ---
    const mascotMessages = {
        'hero': "Assalomu alaykum! Individual darslar olamiga xush kelibsiz!",
        'features': "Nega aynan individual yondashuv eng samarali ekanligini bilib oling.",
        'packages': "O'zingizga mos paketni tanlang. 'Professional' eng ommabopi!",
        'tutor-profile': "Keling, men bilan yaqindan tanishamiz!",
        'case-studies': "Mening o'quvchilarim erishgan real natijalarni ko'ring.",
        'faq': "Ko'p savollar shu yerda javobini topgan. Balki sizniki ham bordir?",
        'contact': "Boshlashga tayyor bo'lsangiz, shu yerda ma'lumot qoldiring!"
    };

    let currentMascotSection = 'hero';

    function showMascotMessage(sectionId) {
        if (sectionId && mascotMessages[sectionId] && sectionId !== currentMascotSection) {
            currentMascotSection = sectionId;
            mascotSpeechBubble.classList.remove('visible');
            setTimeout(() => {
                mascotText.textContent = mascotMessages[sectionId];
                mascotSpeechBubble.classList.add('visible');
            }, 300);
        }
    }

    const mascotObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                showMascotMessage(entry.target.id);
            }
        });
    }, { threshold: 0.5 });

    Object.keys(mascotMessages).forEach(id => {
        const section = document.getElementById(id);
        if (section) {
            mascotObserver.observe(section);
        }
    });
    
    // Mascot videosini scroll paytida ishlatish
    window.addEventListener('scroll', () => {
        if (mascotVideo) {
            mascotVideo.play().catch(e => {});
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                mascotVideo.pause();
            }, 150);
        }
    });
    
    if(mascotVideo) mascotVideo.addEventListener('click', openBookingModal);

    // Dastlabki xabarni ko'rsatish
    setTimeout(() => {
        if (mascotText && mascotMessages['hero']) {
            mascotText.textContent = mascotMessages['hero'];
            mascotSpeechBubble.classList.add('visible');
        }
    }, 3500); // Preloader tugagandan keyin
    
    // --- Methodology Slider Logic ---
    const stepsContainer = document.querySelector('.method-steps-container');
    const prevBtn = document.getElementById('prev-step');
    const nextBtn = document.getElementById('next-step');
    let currentStepIndex = 0;
    
    if (stepsContainer && prevBtn && nextBtn) {
        const steps = document.querySelectorAll('.method-step');
        const totalSteps = steps.length;

        function updateSlider() {
            const visibleSteps = window.innerWidth < 768 ? 1 : 3;
            const stepWidthPercentage = 100 / visibleSteps;
            stepsContainer.style.transform = `translateX(-${currentStepIndex * stepWidthPercentage}%)`;
            
            steps.forEach(step => {
                step.style.flexBasis = `${stepWidthPercentage}%`;
            });

            prevBtn.disabled = currentStepIndex === 0;
            nextBtn.disabled = currentStepIndex >= totalSteps - visibleSteps;
        }

        nextBtn.addEventListener('click', () => {
            const visibleSteps = window.innerWidth < 768 ? 1 : 3;
            if (currentStepIndex < totalSteps - visibleSteps) {
                currentStepIndex++;
                updateSlider();
            }
        });

        prevBtn.addEventListener('click', () => {
            if (currentStepIndex > 0) {
                currentStepIndex--;
                updateSlider();
            }
        });
        
        window.addEventListener('resize', updateSlider);
        updateSlider();
    }
    
    // --- Countdown Timer Logic ---
    const countdownElement = document.getElementById('countdown');
    if (countdownElement) {
        // Keyingi IELTS sanasini o'zgartiring
        const nextIeltsDate = new Date();
        nextIeltsDate.setDate(nextIeltsDate.getDate() + 87); // Bugundan 87 kun keyin

        function updateCountdown() {
            const now = new Date();
            const diff = nextIeltsDate - now;

            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);

            countdownElement.textContent = `${days} kun, ${hours} soat, ${minutes} daqiqa, ${seconds} soniya`;
        }

        setInterval(updateCountdown, 1000);
        updateCountdown();
    }
});
