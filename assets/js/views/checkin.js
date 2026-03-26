import Store from '../store.js';
import Auth from '../auth.js';

const CheckinView = {
    async render() {
        return `
        <div class="min-h-screen bg-surface-50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <!-- Background elements -->
            <div class="absolute top-0 right-0 w-64 h-64 bg-brand-base/10 rounded-full blur-[80px]"></div>
            <div class="absolute bottom-0 left-0 w-64 h-64 bg-gold-500/10 rounded-full blur-[80px]"></div>

            <div class="w-full max-w-md relative z-10">
                <div class="flex flex-col items-center mb-10 text-center">
                    <img src="assets/images/logo-leviel.png" alt="Leviel" class="w-20 h-20 object-contain drop-shadow-md mb-4 bg-white/20 p-2 rounded-2xl border border-white/50 backdrop-blur-sm">
                    <h1 class="font-heading font-black text-3xl text-gray-900 leading-none">Presensi Ibadah</h1>
                    <p class="text-gray-500 font-medium mt-2">Sistem Kehadiran Digital WE CARE</p>
                </div>

                <div id="checkin-content" class="bg-white rounded-[2rem] p-8 shadow-card border border-gray-100 flex flex-col items-center justify-center text-center min-h-[300px]">
                    <div class="w-12 h-12 border-4 border-gray-100 border-t-brand-base rounded-full animate-spin"></div>
                    <p class="text-gray-500 mt-4 font-semibold text-sm">Memvalidasi koneksi...</p>
                </div>
            </div>
            
            <a href="#" onclick="window.location.hash=''" class="mt-12 text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-2 text-sm font-bold relative z-10">
                <i class="ph-bold ph-arrow-left"></i> Kembali ke Beranda
            </a>
        </div>
        `;
    },

    async afterRender() {
        const urlParams = new URL(window.location.href);
        // Hash router usually looks like #/checkin?token=abc
        const hashParams = new URLSearchParams(window.location.hash.split('?')[1] || '');
        const token = hashParams.get('token');

        if (!token) {
            this.showError('Akses Ditolak', 'Silakan scan QR Code yang ada di dalam ruang ibadah untuk mengisi presensi.');
            return;
        }

        try {
            // Very simple token validation simulation (since it's a frontend mock)
            const decoded = atob(token);
            if (!decoded.startsWith('rohkris_smansa_checkin_')) {
                throw new Error('Token tidak valid');
            }
            
            const timestamp = parseInt(decoded.replace('rohkris_smansa_checkin_', ''), 10);
            const now = Date.now();
            
            // Allow a 30-second window in case of slow connection after scanning the 15-second QR
            if (now - timestamp > 30000) {
                this.showError('QR Code Kedaluwarsa', 'QR Code telah expired. Silakan scan ulang QR Code terbaru di layar proyektor.', 'ph-clock');
                return;
            }

            // Valid Token -> Check if user is logged in
            if (Auth.isAuthenticated()) {
                const user = Auth.getCurrentUser();
                
                // If they are logged in, process attendance immediately
                this.processCheckin(user);
            } else {
                // Not logged in -> Show login prompt overlay directly inside the card
                this.showLoginPrompt(token);
            }

        } catch (error) {
            this.showError('Sistem Error', 'Kode QR tidak dapat diverifikasi atau rusak. Silakan scan ulang.');
        }
    },

    processCheckin(user) {
        if (!user.isRohkrisAnggota && user.role !== 'admin' && user.role !== 'pembina') {
           this.showError('Akses Dibatasi', 'Siswa Umum tidak diwajibkan mengisi presensi ibadah. Silakan ikuti ibadah dengan damai sejahtera.');
           return;
        }

        const dateStr = new Date().toISOString().split('T')[0];
        
        // Simulating the check-in to store.js
        // If the user's class hasn't had an attendance record created today, we just mark them as 'attending church' in a temporary state or we create the record.
        // For simplicity in this mock DB, we'll mark them in the actual attendance array but flip the logic: Wicare will mark Absences.
        
        // Let's actually record this as a successful check-in via Store API (custom logic for Church check-in)
        Store.recordChurchCheckin(user);

        const content = document.getElementById('checkin-content');
        content.innerHTML = `
            <div class="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center text-4xl mb-4 shadow-sm border border-green-100">
                <i class="ph-fill ph-check-circle"></i>
            </div>
            <h2 class="font-heading font-black text-2xl text-gray-900 mb-2">Puji Tuhan!</h2>
            <p class="text-gray-500 text-sm leading-relaxed mb-6">Shalom <strong>${user.name.split(' ')[0]}</strong>.<br>Kehadiranmu di ibadah hari ini telah tercatat oleh sistem WE CARE.</p>
            
            <button onclick="window.location.hash='#dashboard'" class="w-full py-3.5 gradient-brand text-white font-bold rounded-xl shadow-md hover:shadow-glow-red transition-all hover:-translate-y-0.5 mt-2">
                Masuk ke Dashboard
            </button>
        `;
    },

    showLoginPrompt(token) {
        const content = document.getElementById('checkin-content');
        content.innerHTML = `
            <div class="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-sm border border-blue-100">
                <i class="ph-fill ph-lock-key"></i>
            </div>
            <h2 class="font-heading font-black text-xl text-gray-900 mb-2">Login Diperlukan</h2>
            <p class="text-gray-500 text-sm leading-relaxed mb-6">Silakan login ke portal untuk merekam kehadiranmu ke sistem WE CARE.</p>
            
            <form id="qr-login-form" class="w-full space-y-4 text-left" novalidate>
                <div>
                    <label class="block text-gray-700 text-xs font-bold mb-1 ml-1">Username</label>
                    <input id="qr-username" type="text" 
                        class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 font-medium focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-sm"
                        placeholder="Masukkan username">
                </div>
                <div>
                    <label class="block text-gray-700 text-xs font-bold mb-1 ml-1">Password</label>
                    <input id="qr-password" type="password" 
                        class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 font-medium focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-sm"
                        placeholder="••••••••">
                </div>
                
                <div id="qr-login-error" class="hidden p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-bold text-center">
                    Username atau password salah.
                </div>

                <button type="submit" id="qr-login-btn" class="w-full py-3.5 gradient-brand text-white font-bold rounded-xl shadow-md hover:shadow-glow-red transition-all mt-2">
                    Login & Catat Hadir
                </button>
            </form>
        `;

        document.getElementById('qr-login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const rawUsername = document.getElementById('qr-username').value.trim();
            const rawPassword = document.getElementById('qr-password').value;
            
            const btn = document.getElementById('qr-login-btn');
            const err = document.getElementById('qr-login-error');
            
            err.classList.add('hidden');
            btn.innerHTML = '<i class="ph-bold ph-spinner animate-spin"></i> Memverifikasi...';
            btn.disabled = true;

            setTimeout(() => {
                const res = Auth.login(rawUsername, rawPassword);
                if (res.success) {
                    this.processCheckin(res.user);
                } else {
                    err.classList.remove('hidden');
                    btn.innerHTML = 'Login & Catat Hadir';
                    btn.disabled = false;
                }
            }, 500);
        });
    },

    showError(title, message, icon = 'ph-warning-circle') {
        const content = document.getElementById('checkin-content');
        if (!content) return;
        
        content.innerHTML = `
            <div class="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-sm border border-red-100">
                <i class="ph-fill ${icon}"></i>
            </div>
            <h2 class="font-heading font-black text-xl text-gray-900 mb-2">${title}</h2>
            <p class="text-gray-500 text-sm leading-relaxed mb-6">${message}</p>
            
            <button onclick="window.location.hash=''" class="px-6 py-2.5 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-colors text-sm">
                Tutup Peringatan
            </button>
        `;
    }
};

export default CheckinView;
