import Auth from '../auth.js';

const LoginView = {
    async render() {
        return `
        <div class="min-h-screen flex overflow-hidden relative" style="background: #0a0a0a;">
            <!-- Animated Cross Particles Background -->
            <canvas id="login-canvas" class="absolute inset-0 w-full h-full" style="opacity:0.15; pointer-events:none;"></canvas>

            <!-- Left Visual Panel (hidden on mobile) -->
            <div class="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 overflow-hidden"
                 style="background: radial-gradient(ellipse at 40% 60%, #3B0000 0%, #0a0a0a 70%);">
                <!-- Animated Blobs -->
                <div class="absolute top-20 left-20 w-72 h-72 bg-brand-base/25 rounded-full blur-[100px] animate-blob"></div>
                <div class="absolute bottom-20 right-10 w-64 h-64 bg-gold-500/15 rounded-full blur-[80px] animate-blob animation-delay-2000"></div>
                <!-- Grid -->
                <div class="absolute inset-0 opacity-[0.04]" style="background-image:linear-gradient(rgba(255,255,255,0.1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.1) 1px,transparent 1px);background-size:40px 40px;"></div>

                <!-- Logo & Title -->
                <div class="relative z-10">
                    <div class="flex items-center gap-4 mb-16">
                        <div class="flex items-center gap-2 bg-white/10 p-2 rounded-2xl backdrop-blur-md border border-white/20">
                            <img src="assets/images/logo-leviel.png" alt="Leviel" class="h-12 w-auto object-contain drop-shadow-md" onerror="this.style.display='none'">
                        </div>
                        <div>
                            <div class="font-heading font-black text-xl text-white leading-none">Rohkris SMANSA</div>
                            <div class="text-gold-500 text-xs font-bold uppercase tracking-widest">Leviel 25/26 · Batam</div>
                        </div>
                    </div>

                    <h1 class="font-heading font-black text-4xl xl:text-5xl text-white leading-[1.1]">
                        Selamat Datang<br>di <span class="gradient-text">Portal</span><br>Rohkris SMANSA.
                    </h1>
                    <p class="mt-6 text-gray-400 text-lg leading-relaxed max-w-sm">
                        Sistem manajemen digital untuk pengurus dan anggota Kerohanian Kristen SMA Negeri 1 Batam.
                    </p>
                </div>

                <!-- Verse at bottom -->
                <div class="relative z-10 verse-banner rounded-2xl p-6">
                    <p class="text-gold-400 text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                        <i class="ph-fill ph-book-open-text"></i> <span id="login-verse-ref">Mazmur 121:2</span>
                    </p>
                    <p class="text-white italic text-sm leading-relaxed" id="login-verse-text">
                        "Pertolonganku ialah dari TUHAN, yang menjadikan langit dan bumi."
                    </p>
                </div>
            </div>

            <!-- Right Form Panel -->
            <div class="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
                <div class="w-full max-w-md">
                    <!-- Mobile header -->
                    <div class="flex items-center gap-3 mb-10 lg:hidden">
                        <div class="flex items-center gap-1.5 bg-white/10 p-1.5 rounded-xl border border-white/20">
                            <img src="assets/images/logo-leviel.png" alt="Leviel" class="h-10 w-auto object-contain" onerror="this.style.display='none'">
                        </div>
                        <div>
                            <div class="font-heading font-black text-lg text-white">Rohkris SMANSA</div>
                            <div class="text-gold-500 text-xs font-bold uppercase tracking-widest">Portal Leviel 25/26</div>
                        </div>
                    </div>

                    <div id="login-card" class="glass-dark rounded-3xl p-8 sm:p-10 border border-white/8">
                        <h2 class="font-heading font-black text-3xl text-white mb-2">Masuk ke Akun</h2>
                        <p class="text-gray-500 text-sm mb-8">Masukkan kredensial yang telah diberikan oleh Admin.</p>

                        <!-- Error Banner -->
                        <div id="login-error" class="hidden mb-5 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-3 text-red-400 text-sm font-medium">
                            <i class="ph-fill ph-warning-circle text-xl flex-shrink-0"></i>
                            <span id="login-error-msg">Username atau password salah.</span>
                        </div>

                        <form id="login-form" class="space-y-5" novalidate>
                            <div>
                                <label class="block text-gray-400 text-sm font-semibold mb-2">Username</label>
                                <div class="relative">
                                    <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                                        <i class="ph-bold ph-user text-lg"></i>
                                    </span>
                                    <input id="username" type="text" autocomplete="username"
                                        class="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white font-medium focus:outline-none focus:border-brand-500 focus:bg-white/10 transition-all placeholder-gray-600 text-sm"
                                        placeholder="Masukkan username">
                                </div>
                            </div>

                            <div>
                                <label class="block text-gray-400 text-sm font-semibold mb-2">Password</label>
                                <div class="relative">
                                    <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                                        <i class="ph-bold ph-lock-key text-lg"></i>
                                    </span>
                                    <input id="password" type="password" autocomplete="current-password"
                                        class="w-full pl-12 pr-12 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white font-medium focus:outline-none focus:border-brand-500 focus:bg-white/10 transition-all placeholder-gray-600 text-sm"
                                        placeholder="Masukkan password">
                                    <button type="button" id="toggle-password" class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
                                        <i class="ph-bold ph-eye text-lg" id="toggle-icon"></i>
                                    </button>
                                </div>
                            </div>

                            <button type="submit" id="login-btn"
                                class="w-full py-4 gradient-brand text-white font-bold rounded-xl hover:shadow-glow-red transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 text-base mt-2">
                                <i class="ph-bold ph-sign-in" id="login-icon"></i>
                                <span id="login-btn-text">Masuk ke Portal</span>
                            </button>
                        </form>

                        <!-- Role hints removed as requested -->
                    </div>

                    <div class="mt-6 text-center">
                        <a href="#" onclick="window.location.hash=''" class="text-gray-600 hover:text-white text-sm font-medium transition-colors flex items-center justify-center gap-1">
                            <i class="ph-bold ph-arrow-left"></i> Kembali ke Beranda
                        </a>
                    </div>
                </div>
            </div>
        </div>
        `;
    },

    async afterRender() {
        // Canvas particles
        this._initCanvas();
        // Verse rotation
        this._initVerseRotation();

        // GSAP animation
        if (typeof gsap !== 'undefined') {
            gsap.fromTo('#login-card', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' });
        }

        // Toggle password
        document.getElementById('toggle-password')?.addEventListener('click', () => {
            const pwInput = document.getElementById('password');
            const icon = document.getElementById('toggle-icon');
            if (pwInput.type === 'password') {
                pwInput.type = 'text';
                icon.className = 'ph-bold ph-eye-slash text-lg';
            } else {
                pwInput.type = 'password';
                icon.className = 'ph-bold ph-eye text-lg';
            }
        });

        // Form submit
        document.getElementById('login-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value;

            if (!username || !password) {
                this.showError('Username dan password tidak boleh kosong.');
                return;
            }

            // Loading state
            const btn = document.getElementById('login-btn');
            const btnText = document.getElementById('login-btn-text');
            const btnIcon = document.getElementById('login-icon');
            btn.disabled = true;
            btnIcon.className = 'ph-bold ph-circle-notch animate-spin text-lg';
            btnText.textContent = 'Memverifikasi...';

            const { default: Auth } = await import('../auth.js');

            // Cek apakah ada data lokal. Jika ada, sync di-background agar super cepat.
            if (!localStorage.getItem('rohkris_users')) {
                try {
                    btnText.textContent = 'Menyiapkan Database...';
                    const { default: SheetsAPI } = await import('../api/sheets.js');
                    const remoteUsers = await Promise.race([
                        SheetsAPI.getUsers(),
                        new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3000))
                    ]);
                    if (remoteUsers && Array.isArray(remoteUsers) && remoteUsers.length > 0) {
                        localStorage.setItem('rohkris_users', JSON.stringify(remoteUsers));
                    }
                } catch (err) {
                    console.warn('⚠️ Login sync skip:', err.message);
                }
            } else {
                // Background sync (tidak memblokir login)
                import('../api/sheets.js').then(({ default: SheetsAPI }) => {
                    SheetsAPI.getUsers().then(remoteUsers => {
                        if (remoteUsers && Array.isArray(remoteUsers) && remoteUsers.length > 0) {
                            localStorage.setItem('rohkris_users', JSON.stringify(remoteUsers));
                        }
                    }).catch(e => console.warn('Background sync failed', e));
                });
                
                // Animasi buatan agar terasa elegan dan smooth (300ms delay buatan)
                await new Promise(res => setTimeout(res, 300));
            }

            btnText.textContent = 'Memverifikasi...';
            let res = Auth.login(username, password);

            // Jika gagal tapi ada cache lokal, coba paksa sinkronisasi cloud sebagai upaya terakhir (untuk absen baru)
            if (!res.success && res.message.includes('salah') && localStorage.getItem('rohkris_users')) {
                try {
                    btnText.textContent = 'Mencari di Cloud...';
                    const { default: SheetsAPI } = await import('../api/sheets.js');
                    const remoteUsers = await Promise.race([
                        SheetsAPI.getUsers(),
                        new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000))
                    ]);
                    if (remoteUsers && Array.isArray(remoteUsers) && remoteUsers.length > 0) {
                        localStorage.setItem('rohkris_users', JSON.stringify(remoteUsers));
                        res = Auth.login(username, password); // Coba login sekali lagi
                    }
                } catch (err) {
                    console.warn('⚠️ Cloud fallback failed:', err.message);
                }
            }

            if (res.success) {
                btnText.textContent = 'Berhasil!';
                btnIcon.className = 'ph-bold ph-check text-lg';

                const roleLabels = { admin: 'Administrator', pembina: 'Pembina', siswa: res.user.position || 'Anggota' };
                Swal.fire({
                    title: `Shalom, ${res.user.name.split(' ')[0]}! 🙏`,
                    html: `<span class="text-gray-600">Masuk sebagai <strong>${roleLabels[res.user.role] || res.user.role}</strong></span>`,
                    icon: 'success',
                    timer: 800,
                    showConfirmButton: false,
                    background: '#fff',
                    customClass: { popup: 'rounded-3xl shadow-2xl' }
                }).then(() => { window.location.hash = '#dashboard'; });
            } else {
                btn.disabled = false;
                btnIcon.className = 'ph-bold ph-sign-in text-lg';
                btnText.textContent = 'Masuk ke Portal';
                this.showError(res.message);
                if (typeof gsap !== 'undefined') {
                    gsap.fromTo('#login-card', { x: -8 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)', repeat: 3, yoyo: true });
                }
            }
        });
    },

    showError(msg) {
        const banner = document.getElementById('login-error');
        const msgEl = document.getElementById('login-error-msg');
        if (msgEl) msgEl.textContent = msg;
        if (banner) banner.classList.remove('hidden');
    },

    _initCanvas() {
        const canvas = document.getElementById('login-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const particles = Array.from({ length: 20 }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            speed: 0.3 + Math.random() * 0.5,
            size: 8 + Math.random() * 16,
            opacity: 0.1 + Math.random() * 0.3,
            drift: (Math.random() - 0.5) * 0.3,
        }));

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                ctx.save();
                ctx.globalAlpha = p.opacity;
                ctx.fillStyle = '#C41E3A';
                ctx.translate(p.x, p.y);
                const s = p.size;
                // Draw cross
                ctx.fillRect(-s * 0.5, -s * 1.5, s, s * 3);
                ctx.fillRect(-s * 1.5, -s * 0.5, s * 3, s);
                ctx.restore();
                p.y -= p.speed;
                p.x += p.drift;
                if (p.y < -50) { p.y = canvas.height + 50; p.x = Math.random() * canvas.width; }
            });
            this._canvasAF = requestAnimationFrame(draw);
        };
        draw();
    },

    _initVerseRotation() {
        const verses = [
            { text: '"Pertolonganku ialah dari TUHAN, yang menjadikan langit dan bumi."', ref: 'Mazmur 121:2' },
            { text: '"Segala perkara dapat kutanggung di dalam Dia yang memberi kekuatan kepadaku."', ref: 'Filipi 4:13' },
            { text: '"Aku adalah pokok anggur yang benar... Tinggallah di dalam Aku dan Aku di dalam kamu."', ref: 'Yohanes 15:1,4' },
            { text: '"Karena begitu besar kasih Allah akan dunia ini, sehingga Ia telah mengaruniakan Anak-Nya yang tunggal."', ref: 'Yohanes 3:16' },
        ];
        let idx = 0;
        const textEl = document.getElementById('login-verse-text');
        const refEl = document.getElementById('login-verse-ref');
        if (!textEl || !refEl) return;
        this._verseInterval = setInterval(() => {
            idx = (idx + 1) % verses.length;
            textEl.style.opacity = '0';
            refEl.style.opacity = '0';
            setTimeout(() => {
                textEl.textContent = verses[idx].text;
                refEl.textContent = verses[idx].ref;
                textEl.style.transition = 'opacity 0.7s';
                refEl.style.transition = 'opacity 0.7s';
                textEl.style.opacity = '1';
                refEl.style.opacity = '1';
            }, 400);
        }, 9000);
    },

    cleanup() {
        if (this._canvasAF) cancelAnimationFrame(this._canvasAF);
        if (this._verseInterval) clearInterval(this._verseInterval);
    }
};

export default LoginView;
