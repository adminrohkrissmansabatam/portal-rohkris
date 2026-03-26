import Store from '../store.js';
import Auth from '../auth.js';

const QrDisplayView = {
    _intervalId: null,
    _isAuthenticated: false,

    async render() {
        return `
        <div class="min-h-screen bg-surface-900 flex flex-col items-center justify-center p-8 relative overflow-hidden" style="background: radial-gradient(circle at 50% 50%, #1A0000 0%, #050505 100%);">
            
            <!-- Background Elements -->
            <div class="absolute top-0 left-0 w-full h-full opacity-10" style="background-image: linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px); background-size: 50px 50px;"></div>
            <div class="absolute w-[500px] h-[500px] bg-brand-base/20 rounded-full blur-[120px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse"></div>

            <!-- Content Area (Hidden until authenticated) -->
            <div id="qr-content-area" class="hidden relative z-10 w-full max-w-4xl text-center">
                <div class="flex items-center justify-center gap-3 mb-8">
                    <img src="assets/images/logo-leviel.png" alt="Leviel" class="h-16 w-auto object-contain drop-shadow-md">
                    <div class="text-left">
                        <div class="font-heading font-black text-white text-3xl leading-none">Rohkris SMANSA</div>
                        <div class="text-gold-500 text-sm font-bold uppercase tracking-widest mt-1">Input Presensi Real-time</div>
                    </div>
                </div>

                <div class="bg-white rounded-[2rem] p-10 shadow-[0_0_50px_rgba(139,0,0,0.3)] border-4 border-white inline-block relative overflow-hidden group w-full">
                    <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-base via-gold-500 to-brand-base origin-left transition-transform duration-1000 ease-linear" style="transform: scaleX(1);" id="qr-progress-bar"></div>
                    
                    <h2 class="font-heading font-black text-4xl text-gray-900 mb-2 mt-2">Presensi Ibadah</h2>
                    <p class="text-gray-500 font-medium mb-8 text-lg">Scan QR Code atau masukkan kode presensi di bawah melalui Dashboard Siswa.</p>
                    
                    <div class="flex flex-col items-center justify-center gap-6 mb-8">
                        <!-- QR Code -->
                        <div class="bg-gray-50 p-6 rounded-3xl border-2 border-dashed border-gray-200 relative">
                            <img id="qr-image" src="" alt="QR Code" class="w-80 h-80 sm:w-96 sm:h-96 object-contain transition-opacity duration-300">
                            <div id="qr-loader" class="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm rounded-3xl opacity-0 transition-opacity pointer-events-none">
                                <i class="ph-bold ph-spinner-gap animate-spin text-5xl text-brand-base"></i>
                            </div>
                        </div>

                        <!-- OTP Code -->
                        <div class="flex flex-col items-center justify-center mt-2">
                            <p class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Atau Kode Manual:</p>
                            <div class="flex gap-2" id="otp-display">
                                <!-- Mapped dynamically -->
                            </div>
                        </div>
                    </div>
                    
                    <div class="w-full flex items-center justify-center gap-2 text-base font-bold text-gray-400 bg-gray-50 py-3 rounded-xl">
                        <i class="ph-fill ph-clock-counter-clockwise text-xl"></i>
                        Otomatis diperbarui dalam <span id="qr-timer" class="text-brand-base w-6 inline-block text-center text-xl">15</span> detik
                    </div>
                </div>

                <div class="mt-8 text-white/50 text-sm font-medium">
                    Data terlindungi &bull; Jangan bagikan QR/Kode keluar dari ruangan Ibadah.
                </div>
            </div>
            
            <button onclick="window.location.hash='#dashboard'" class="absolute bottom-8 left-8 text-white/30 hover:text-white transition-colors flex items-center gap-2 text-sm font-bold z-20">
                <i class="ph-bold ph-arrow-left"></i> Kembali
            </button>
            <a id="qr-download-btn" href="#" target="_blank" class="absolute bottom-8 right-8 text-white/30 hover:text-white transition-colors flex items-center gap-2 text-sm font-bold z-20">
                <i class="ph-bold ph-download-simple"></i> Download QR
            </a>
        </div>
        `;
    },

    async afterRender() {
        const contentArea = document.getElementById('qr-content-area');
        contentArea.classList.remove('hidden');
        // Apply blur while authenticating
        contentArea.classList.add('blur-xl', 'opacity-30', 'pointer-events-none', 'transition-all', 'duration-700');
        
        // Verify Access Before Starting
        const isAuthenticated = await this.checkAccessAndAuthenticate();
        if (!isAuthenticated) return;

        // Unblur on success
        contentArea.classList.remove('blur-xl', 'opacity-30', 'pointer-events-none');

        this.generateNewPayload();
        let timeLeft = 15;
        
        // Timer bar and countdown logic
        this._intervalId = setInterval(() => {
            timeLeft--;
            const timerEl = document.getElementById('qr-timer');
            const progressEl = document.getElementById('qr-progress-bar');
            
            if (timerEl) timerEl.textContent = timeLeft;
            if (progressEl) {
                const percentage = (timeLeft / 15) * 100;
                progressEl.style.transform = `scaleX(${percentage / 100})`;
            }

            if (timeLeft <= 0) {
                timeLeft = 15;
                this.generateNewPayload();
            }
        }, 1000);

        if (window.gsap) {
            gsap.fromTo('.bg-white.rounded-\\[2rem\\]', { scale: 0.95, opacity: 0, y: 30 }, { scale: 1, opacity: 1, y: 0, duration: 0.8, ease: 'back.out(1.2)' });
        }
    },

    async checkAccessAndAuthenticate() {
        const user = Auth.getCurrentUser();
        if (!user) {
            window.location.hash = '#login';
            return false;
        }

        // Check Role (Sekretaris 1, Admin, Koordinator Multimedia)
        const isSekretaris1 = user.position?.toLowerCase().includes('sekretaris 1');
        const isAdmin = user.role === 'admin';
        const isKoorMultimedia = user.division === 'Multimedia' && user.position?.toLowerCase().includes('koordinator');
        
        if (!isSekretaris1 && !isAdmin && !isKoorMultimedia) {
            await Swal.fire({ icon: 'error', title: 'Akses Ditolak', text: 'Hanya Sekretaris 1, Admin, atau Koordinator Multimedia yang dapat memulai halaman proyektor ini.', confirmButtonColor: '#8B0000' });
            window.location.hash = '#dashboard';
            return false;
        }

        // Ask for password
        const config = Store.getConfig();
        const neededPassword = config.projectorPassword || 'admin';
        
        const result = await Swal.fire({
            title: 'Otorisasi Proyektor',
            text: 'Masukkan kata sandi pengelola proyektor:',
            input: 'password',
            inputAttributes: { autocapitalize: 'off', style: 'text-align: center; letter-spacing: 0.2em; font-weight: bold; font-family: monospace; font-size: 1.25rem;' },
            showCancelButton: true,
            confirmButtonText: 'Buka Halaman',
            cancelButtonText: 'Batal',
            confirmButtonColor: '#8B0000',
            allowOutsideClick: false,
            allowEscapeKey: false,
            backdrop: `rgba(0,0,0,0.6)`,
            preConfirm: (pw) => {
                if (pw !== neededPassword) {
                    Swal.showValidationMessage('Kata sandi salah!');
                    return false;
                }
                return true;
            }
        });

        if (result.isConfirmed) {
            this._isAuthenticated = true;
            return true;
        } else {
            window.location.hash = '#dashboard';
            return false;
        }
    },

    generateNewPayload() {
        if (!this._isAuthenticated) return;

        const qrImg = document.getElementById('qr-image');
        const loader = document.getElementById('qr-loader');
        
        if (!qrImg || !loader) return;

        loader.style.opacity = '1';

        // Generate a secure token
        const timestamp = Date.now();
        const sessionSecret = Math.random().toString(36).substring(2, 8);
        const rawToken = `${timestamp}-${sessionSecret}`;
        const token = btoa(`rohkris_smansa_checkin_${rawToken}`);

        // Generate 6-digit OTP code
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Save to store so backend validation works (Current Active Token & OTP)
        Store.updateConfig({ activeQrToken: token, activeOtpCode: otpCode, tokenGeneratedAt: timestamp });
        
        // Base URL logic
        const baseUrl = window.location.origin + window.location.pathname;
        const checkinUrl = `${baseUrl}#/checkin?token=${token}`;

        // Use external QR generator API
        const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(checkinUrl)}&color=000000&bgcolor=ffffff&margin=1`;

        // Update UI OTP
        this.renderOtpDisplay(otpCode);

        qrImg.onload = () => {
            loader.style.opacity = '0';
            if (window.gsap) gsap.fromTo(qrImg, {scale: 0.95}, {scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)'});
        };
        qrImg.onerror = () => {
            qrImg.alt = 'Gagal memuat QR, mencoba ulang...';
            loader.style.opacity = '0';
        };

        qrImg.src = qrApiUrl;
        
        const dlBtn = document.getElementById('qr-download-btn');
        if (dlBtn) {
            dlBtn.href = qrApiUrl;
            dlBtn.download = `QR_Absensi_Projector_${new Date().toISOString().split('T')[0]}.png`;
        }
    },

    renderOtpDisplay(otpStr) {
        const container = document.getElementById('otp-display');
        if (!container) return;

        const chars = otpStr.split('');
        container.innerHTML = `
            ${chars.slice(0,3).map(c => `<div class="w-10 h-14 sm:w-12 sm:h-16 rounded-xl bg-white border-2 border-gray-100 flex items-center justify-center font-heading font-black text-2xl sm:text-3xl text-gray-900 shadow-sm">${c}</div>`).join('')}
            <div class="w-3 flex items-center justify-center font-bold text-gray-300 text-xl">-</div>
            ${chars.slice(3,6).map(c => `<div class="w-10 h-14 sm:w-12 sm:h-16 rounded-xl bg-brand-50 border-2 border-brand-100 flex items-center justify-center font-heading font-black text-2xl sm:text-3xl text-brand-700 shadow-sm">${c}</div>`).join('')}
        `;
        
        if (window.gsap) {
            gsap.fromTo(container.children, {y: -10, opacity: 0}, {y: 0, opacity: 1, duration: 0.3, stagger: 0.05, ease: 'back.out(2)'});
        }
    },

    cleanup() {
        if (this._intervalId) {
            clearInterval(this._intervalId);
        }
        // Invalidate active token when projector closes
        Store.updateConfig({ activeQrToken: null, activeOtpCode: null });
    }
};

export default QrDisplayView;

