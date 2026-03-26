/**
 * Main JavaScript for Rohkris SMANSA Leviel Prototype
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- Mobile Menu Toggle ---
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }

    // --- Navbar Scroll Effect ---
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            navbar.classList.add('shadow-md');
        } else {
            navbar.classList.remove('shadow-md');
        }
    });

    // --- FAQ Accordion ---
    const faqBtns = document.querySelectorAll('.faq-btn');
    
    faqBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const content = this.nextElementSibling;
            const icon = this.querySelector('i');
            
            // Toggle current
            const isOpen = content.classList.contains('open');
            
            // Close all
            document.querySelectorAll('.faq-content').forEach(c => c.classList.remove('open'));
            document.querySelectorAll('.faq-btn').forEach(b => b.setAttribute('aria-expanded', 'false'));
            
            if (!isOpen) {
                content.classList.add('open');
                this.setAttribute('aria-expanded', 'true');
            }
        });

        // Initialize display state for CSS transition
        const content = btn.nextElementSibling;
        content.classList.remove('hidden'); // Remove tailwind hidden
    });

    // --- AI Chatbot Simulation ---
    const chatToggle = document.getElementById('ai-chat-btn');
    const chatClose = document.getElementById('ai-chat-close');
    const chatWindow = document.getElementById('ai-chat-panel');
    const chatInput = document.getElementById('ai-chat-input');
    const chatForm = document.getElementById('ai-chat-form');
    const chatMessages = document.getElementById('ai-chat-messages');
    const typingIndicator = document.getElementById('ai-chat-typing');

    // Toggle Window state
    const toggleChat = () => {
        if (!chatWindow) return;
        if (chatWindow.classList.contains('hidden')) {
            chatWindow.classList.remove('hidden');
            chatWindow.classList.add('flex');
            // Animate in
            chatWindow.animate([
                { opacity: 0, transform: 'scale(0.9) translateY(10px)' },
                { opacity: 1, transform: 'scale(1) translateY(0)' }
            ], { duration: 200, easing: 'ease-out' });
            if (chatInput) chatInput.focus();
        } else {
            // Animate out
            const animation = chatWindow.animate([
                { opacity: 1, transform: 'scale(1) translateY(0)' },
                { opacity: 0, transform: 'scale(0.9) translateY(10px)' }
            ], { duration: 200, easing: 'ease-in' });
            
            animation.onfinish = () => {
                chatWindow.classList.add('hidden');
                chatWindow.classList.remove('flex');
            };
        }
    };

    if (chatToggle && chatClose) {
        chatToggle.addEventListener('click', toggleChat);
        chatClose.addEventListener('click', toggleChat);
    }

    // Simple AI Responses Logic
    const getAiResponse = (message) => {
        const msg = message.toLowerCase();
        
        if (msg.includes('jadwal') || msg.includes('kapan') || msg.includes('hari apa')) {
            return "Ibadah rutin kita diadakan setiap hari Jumat, mulai pukul 11.30 WIB sampai selesai ya!";
        }
        if (msg.includes('lokasi') || msg.includes('dimana') || msg.includes('tempat')) {
            return "Lokasi ibadah Jumat rutin dilaksanakan di Ruang Audio Visual (AVA) SMAN 1 Batam.";
        }
        if (msg.includes('retreat') || msg.includes('kegiatan')) {
            return "Retreat merupakan salah satu acara tahunan utama kami. Informasi pendaftaran dan detail lebih lanjut dapat diakses melalui menu Portal Anggota.";
        }
        if (msg.includes('halo') || msg.includes('hai')) {
            return "Shalom. Selamat datang. Silakan sampaikan pertanyaan Anda terkait informasi kegiatan atau administrasi Rohkris SMANSA.";
        }
        if (msg.includes('siapa kamu')) {
            return "Shalom. Saya Leviel AI, Asisten Virtual Resmi Rohkris SMANSA. Saya beroperasi secara independen untuk memberikan informasi terstruktur mengenai kegiatan kerohanian di SMANSA.";
        }
        
        return "Mohon maaf, instruksi atau pertanyaan Anda belum dapat diproses. Untuk tindak lanjut, silakan merujuk pada Instagram BPH di @rohkristsmansa.";
    };

    const addMessage = (text, isUser = false) => {
        if (!chatMessages) return;
        const msgContainer = document.createElement('div');
        msgContainer.className = `flex gap-2 max-w-[85%] ${isUser ? 'self-end flex-row-reverse' : ''}`;
        
        // Avatar HTML
        const avatarHtml = isUser ? '' : `
            <div class="w-6 h-6 rounded-full gradient-brand flex-shrink-0 flex items-center justify-center mt-1">
                <i class="ph-bold ph-robot text-white text-[10px]"></i>
            </div>
        `;
        
        // Bubble HTML
        const bubbleClasses = isUser 
            ? 'bg-brand-500 text-white p-2.5 rounded-2xl rounded-tr-sm shadow-sm leading-relaxed' 
            : 'bg-white border border-gray-200 p-2.5 rounded-2xl rounded-tl-sm text-gray-700 shadow-sm leading-relaxed';
            
        msgContainer.innerHTML = `
            ${avatarHtml}
            <div class="${bubbleClasses}">${text}</div>
        `;
        
        chatMessages.appendChild(msgContainer);
        chatMessages.scrollTop = chatMessages.scrollHeight; // Auto scroll to bottom
    };

    const handleSend = (e) => {
        if(e) e.preventDefault();
        if (!chatInput) return;
        const text = chatInput.value.trim();
        if (!text) return;
        
        // Add User Message
        addMessage(text, true);
        chatInput.value = '';
        
        // Show typing indicator
        if (typingIndicator) {
            typingIndicator.classList.remove('hidden');
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }

        setTimeout(() => {
            if (typingIndicator) typingIndicator.classList.add('hidden');
            const response = getAiResponse(text);
            addMessage(response, false);
        }, 1000 + Math.random() * 1000); // 1-2s delay
    };

    if (chatForm && chatInput) {
        chatForm.addEventListener('submit', handleSend);
    }

});
