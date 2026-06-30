document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Dynamic Sticky Navbar State Trigger ---
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 40) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // --- 2. Advanced Intersection Scroll Reveal Setup ---
    const revealItems = document.querySelectorAll('.scroll-reveal');
    const revealOnScroll = () => {
        revealItems.forEach(item => {
            const itemTop = item.getBoundingClientRect().top;
            const triggerPoint = window.innerHeight * 0.88;
            if (itemTop < triggerPoint) {
                item.classList.add('revealed');
            }
        });
    };
    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll(); // Instant activation hook for above-fold elements

    // --- 3. Interactive FAQ Accordion Matrix ---
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            const activeItem = document.querySelector('.faq-item.active');
            if (activeItem && activeItem !== item) {
                activeItem.classList.remove('active');
                activeItem.querySelector('.faq-answer').style.maxHeight = null;
            }
            item.classList.toggle('active');
            const answer = item.querySelector('.faq-answer');
            if (item.classList.contains('active')) {
                answer.style.maxHeight = answer.scrollHeight + "px";
            } else {
                answer.style.maxHeight = null;
            }
        });
    });

    // --- 4. Interactive Simulator Terminal Animation ---
    const demoInputText = "Need to sketch architectural data structures for Priorix app, complete the frontend landing page, and sync timeline to calendar around 1 PM.";
    const containerElement = document.getElementById('demo-input-text');
    const outputBlock = document.getElementById('demo-output');
    
    let index = 0;
    function runSimulatorAnimation() {
        if (!containerElement) return;
        if (index < demoInputText.length) {
            containerElement.innerHTML += demoInputText.charAt(index);
            index++;
            setTimeout(runSimulatorAnimation, 35);
        } else {
            // Once typing animation ends, display the parsed timeline block elegantly
            setTimeout(() => {
                outputBlock.style.display = 'block';
                setTimeout(() => {
                    outputBlock.style.opacity = '1';
                    outputBlock.style.transform = 'translateY(0)';
                }, 50);
            }, 600);
        }
    }

    // Trigger Simulator strictly when user view reaches the demo section container
    const demoSection = document.getElementById('demo');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                runSimulatorAnimation();
                observer.unobserve(demoSection);
            }
        });
    }, { threshold: 0.25 });
    
    if(demoSection) observer.observe(demoSection);
});