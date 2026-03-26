/**
 * Attendance Module v2.0 - Rohkris SMANSA
 * =========================================
 * Features:
 * - QR Code generator for projector (auto-refresh)
 * - QR Scanner via camera (jsQR)
 * - Real-time student attendance tracking
 * - PDF report generation (html2pdf.js)
 * - Auto-send to Pembina when session ends or all students done
 * - Pembina must also attend (check-in required)
 */

import Store from '../store.js';
import Auth from '../auth.js';

const AttendanceSystem = {
    _qrInterval: null,
    _streamRef: null,
    _scanAnimFrame: null,

    // ============================================================
    // QR Display Page (for projector) - standalone page
    // ============================================================
    renderQrPage() {
        return `
        <div class="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden"
             style="background: radial-gradient(circle at 50% 30%, #1a0500 0%, #0a0a0a 100%);">
            <!-- Grid bg -->
            <div class="absolute inset-0 opacity-5" style="background-image: linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px); background-size: 40px 40px;"></div>
            <!-- Glow -->
            <div class="absolute w-[500px] h-[500px] rounded-full animate-pulse" style="background: radial-gradient(circle, rgba(139,0,0,0.2), transparent); top:50%;left:50%;transform:translate(-50%,-50%);"></div>

            <div class="relative z-10 text-center w-full max-w-xl">
                <!-- Header -->
                <div class="flex items-center justify-center gap-3 mb-8">
                    <img src="assets/images/logo-leviel.png" alt="Leviel" class="h-14 w-auto object-contain">
                    <div class="text-left">
                        <div class="font-heading font-black text-white text-2xl">Presensi Ibadah</div>
                        <div class="text-xs font-bold uppercase tracking-widest mt-0.5" style="color:#D4AF37;">Rohkris SMANSA · WE CARE System</div>
                    </div>
                </div>

                <!-- QR Card -->
                <div class="relative bg-white rounded-[2rem] p-8 shadow-[0_0_60px_rgba(139,0,0,0.4)] mx-auto inline-block">
                    <!-- Progress bar at top -->
                    <div class="absolute top-0 left-0 right-0 h-1 rounded-t-[2rem] overflow-hidden bg-gray-100">
                        <div id="qr-progress-fill" class="h-full origin-left" style="transform: scaleX(1); background:linear-gradient(90deg,#8B0000,#D4AF37,#8B0000);"></div>
                    </div>

                    <h2 class="font-heading font-black text-2xl text-gray-900 mb-1">Scan untuk Hadir</h2>
                    <p class="text-gray-500 text-sm mb-6">Arahkan kamera HP kamu ke QR Code ini</p>

                    <!-- QR Image -->
                    <div class="relative bg-gray-50 rounded-2xl p-5 border-2 border-dashed border-gray-200 inline-block mb-5">
                        <img id="qr-display-img" src="" alt="QR Code" class="w-52 h-52 sm:w-64 sm:h-64 object-contain transition-opacity duration-300">
                        <div id="qr-loading-overlay" class="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm rounded-2xl">
                            <i class="ph-bold ph-spinner-gap animate-spin text-4xl text-brand-base"></i>
                        </div>
                        <!-- Corner decorations -->
                        <div class="absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 border-brand-base rounded-tl-lg"></div>
                        <div class="absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 border-brand-base rounded-tr-lg"></div>
                        <div class="absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 border-brand-base rounded-bl-lg"></div>
                        <div class="absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 border-brand-base rounded-br-lg"></div>
                    </div>

                    <!-- Countdown -->
                    <div class="flex items-center justify-center gap-2 text-sm font-bold text-gray-400 mb-2">
                        <i class="ph-fill ph-clock-counter-clockwise text-brand-base"></i>
                        Kode baru dalam <span id="qr-countdown" class="text-brand-base w-5 inline-block text-left">15</span> detik
                    </div>
                </div>

                <p class="mt-6 text-xs font-medium" style="color:rgba(255,255,255,0.35);">
                    Kode ini berubah otomatis · Hanya yang hadir di dalam ruang ibadah dapat men-scan
                </p>

                <a href="#" onclick="window.location.hash='#login'; event.preventDefault();"
                   class="inline-flex items-center gap-2 mt-8 px-4 py-2 rounded-xl text-sm font-bold transition-all"
                   style="color:rgba(255,255,255,0.3);">
                    <i class="ph-bold ph-arrow-left"></i> Portal Login
                </a>
            </div>
        </div>`;
    },

    startQrDisplay() {
        this.generateQrCode();
        let timeLeft = 15;
        let startTime = Date.now();

        this._qrInterval = setInterval(() => {
            timeLeft--;
            const el = document.getElementById('qr-countdown');
            if (el) el.textContent = timeLeft;
            if (timeLeft <= 0) {
                timeLeft = 15;
                startTime = Date.now();
                this.generateQrCode();
            }
        }, 1000);

        const updateProgress = () => {
            if (!this._qrInterval) return; // stopped
            const elapsed = Date.now() - startTime;
            let percent = 100 - ((elapsed / 15000) * 100);
            if (percent < 0) percent = 0;
            const bar = document.getElementById('qr-progress-fill');
            if (bar) bar.style.transform = `scaleX(${percent / 100})`;
            this._progressAnimFrame = requestAnimationFrame(updateProgress);
        };
        this._progressAnimFrame = requestAnimationFrame(updateProgress);
    },

    generateQrCode() {
        const img = document.getElementById('qr-display-img');
        const loader = document.getElementById('qr-loading-overlay');
        if (!img) return;

        if (loader) loader.style.opacity = '1';

        const timestamp = Date.now();
        const token = btoa(`rohkris_smansa_checkin_${timestamp}`);
        const baseUrl = window.location.origin + window.location.pathname;
        const checkinUrl = `${baseUrl}#/checkin?token=${token}`;
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(checkinUrl)}&color=1a0000&bgcolor=ffffff&margin=10`;

        img.onload = () => { if (loader) loader.style.opacity = '0'; };
        img.onerror = () => { if (loader) loader.style.opacity = '0'; };
        img.src = qrUrl;
    },

    stopQrDisplay() {
        if (this._qrInterval) {
            clearInterval(this._qrInterval);
            this._qrInterval = null;
        }
        if (this._progressAnimFrame) {
            cancelAnimationFrame(this._progressAnimFrame);
            this._progressAnimFrame = null;
        }
    },

    // ============================================================
    // QR Scanner (for student check-in via camera)
    // ============================================================
    renderScannerView() {
        return `
        <div class="max-w-lg mx-auto">
            <div id="scanner-init-ui" class="bg-white rounded-3xl p-8 border border-gray-100 shadow-card text-center space-y-6">
                <div class="w-20 h-20 bg-brand-50 rounded-2xl flex items-center justify-center text-3xl text-brand-600 mx-auto shadow-glow-red animate-pulse-slow">
                    <i class="ph-fill ph-qr-code"></i>
                </div>
                <div>
                    <h3 class="text-xl font-black text-gray-900 mb-2">Presensi Kehadiran</h3>
                    <p class="text-sm text-gray-500 font-medium px-4">Arahkan kamera ke QR Code yang ditampilkan oleh Admin untuk mencatat kehadiran Anda.</p>
                </div>
                
                <div class="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-start gap-3 text-left">
                    <i class="ph-fill ph-info text-blue-500 text-xl mt-0.5"></i>
                    <div>
                        <p class="text-xs font-bold text-blue-800 mb-0.5">Aturan Scan</p>
                        <p class="text-[10px] text-blue-600 leading-relaxed font-medium">Scan hanya berlaku satu kali per siswa. Waktu absen hanya dibuka selama 10 menit dan dimulai setelah ibadah selesai.</p>
                    </div>
                </div>

                <div class="space-y-4">
                    <button id="btn-activate-scanner" class="w-full py-4 bg-gray-900 text-white font-black rounded-2xl shadow-xl hover:bg-gray-800 transform hover:-translate-y-1 transition-all flex items-center justify-center gap-3">
                        <i class="ph-bold ph-camera"></i> Mulai Scanner Kamera
                    </button>
                    
                    <div class="relative py-2">
                        <div class="absolute inset-0 flex items-center"><div class="w-full border-t border-gray-100"></div></div>
                        <div class="relative flex justify-center text-xs"><span class="px-2 bg-white text-gray-400 font-bold uppercase tracking-widest">ATAU KODE MANUAL</span></div>
                    </div>
                    
                    <div class="text-left">
                        <label class="text-xs font-bold text-gray-900 block mb-2">Masukkan Kode Presensi (6 Digit di Proyektor)</label>
                        <div class="flex gap-2">
                            <input type="text" id="otp-input" placeholder="000000" maxlength="6" class="form-input text-center text-xl font-black bg-gray-50 tracking-[0.25em] flex-1 border-gray-200 uppercase">
                            <button id="btn-submit-otp" class="px-6 py-3 gradient-brand text-white font-black rounded-xl hover:shadow-glow-red transition-all shadow-lg">Kirim</button>
                        </div>
                    </div>
                </div>
            </div>

            <div id="scanner-active-ui" class="hidden space-y-4">
                <div class="bg-white rounded-3xl border border-gray-100 shadow-card overflow-hidden">
                    <div class="gradient-brand p-4 text-white flex items-center justify-between">
                        <div class="flex items-center gap-2">
                            <i class="ph-bold ph-qr-code"></i>
                            <span class="text-xs font-black uppercase tracking-widest">Scanning...</span>
                        </div>
                        <button id="btn-stop-scanner-top" class="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors">
                            <i class="ph-bold ph-x"></i>
                        </button>
                    </div>

                    <div class="relative bg-black w-full h-[60vh] max-h-[400px] flex items-center justify-center overflow-hidden">
                        <video id="qr-scanner-video" class="absolute inset-0 w-full h-full object-cover" autoplay muted playsinline></video>
                        <canvas id="qr-scanner-canvas" class="hidden"></canvas>
                        
                        <div class="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                            <div class="relative w-48 h-48 sm:w-56 sm:h-56">
                                <div class="absolute inset-0 border-2 border-white/20 rounded-lg"></div>
                                <div class="absolute top-0 left-0 w-10 h-10 border-t-4 border-l-4 border-brand-500 rounded-tl-xl"></div>
                                <div class="absolute top-0 right-0 w-10 h-10 border-t-4 border-r-4 border-brand-500 rounded-tr-xl"></div>
                                <div class="absolute bottom-0 left-0 w-10 h-10 border-b-4 border-l-4 border-brand-500 rounded-bl-xl"></div>
                                <div class="absolute bottom-0 right-0 w-10 h-10 border-b-4 border-r-4 border-brand-500 rounded-br-xl"></div>
                                <div class="absolute inset-0 overflow-hidden rounded-lg pointer-events-none">
                                    <div class="w-full h-full bg-gradient-to-b from-transparent to-brand-500/20 border-b-[3px] border-brand-500 shadow-[0_4px_15px_rgba(239,68,68,0.5)]" style="animation: scanLine 2.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;"></div>
                                </div>
                            </div>
                        </div>
                        
                        <div id="scanner-status" class="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent text-center z-20">
                            <p class="text-white text-[10px] font-bold tracking-widest uppercase animate-pulse pt-4">Menghubungkan Kamera...</p>
                        </div>
                    </div>
                </div>

                <button id="btn-stop-scanner" class="w-full py-3 bg-red-50 text-red-600 font-bold rounded-2xl hover:bg-red-100 transition-colors flex items-center justify-center gap-2">
                    <i class="ph-bold ph-x"></i> Batalkan & Tutup
                </button>
            </div>

            <style>
                @keyframes scanLine {
                    0% { transform: translateY(-100%); opacity: 0; }
                    10% { opacity: 1; }
                    90% { opacity: 1; }
                    100% { transform: translateY(100%); opacity: 0; }
                }
            </style>
        </div>`;
    },

    async startScanner(onSuccess) {
        const btnStart = document.getElementById('btn-activate-scanner');
        const btnStop = document.getElementById('btn-stop-scanner');
        const btnStopTop = document.getElementById('btn-stop-scanner-top');
        const initUI = document.getElementById('scanner-init-ui');
        const activeUI = document.getElementById('scanner-active-ui');
        const statusEl = document.getElementById('scanner-status');

        if (!btnStart) return;

        btnStart.onclick = async () => {
             // Check scanning window status from config (Requirement 3)
             const config = JSON.parse(localStorage.getItem('rohkris_config') || '{}');
             if (config.isScanningEnabled === false) {
                 return Swal.fire({
                     title: 'Window Scan Ditutup',
                     text: 'Maaf, waktu pemindaian barcode saat ini sedang dinonaktifkan oleh Admin.',
                     icon: 'warning',
                     confirmButtonColor: '#1f2937'
                 });
             }

             // --- SECURITY: TRUE GEOFENCING (GPS 200 Meter) ---
             // Coordinate of SMAN 1 Batam
             const SMANSA_LAT = 1.1272;
             const SMANSA_LON = 103.9859;
             const MAX_RADIUS_KM = 0.2; // 200 meter

             function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
                 const R = 6371; // Radius of the earth in km
                 const dLat = (lat2 - lat1) * Math.PI / 180;
                 const dLon = (lon2 - lon1) * Math.PI / 180;
                 const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                           Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                           Math.sin(dLon/2) * Math.sin(dLon/2);
                 const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
                 return R * c; // Distance in km
             }

             Swal.fire({ title: 'Memeriksa Lokasi Absen...', text:'Sistem murni melacak radius 200 meter dari SMAN 1 Batam...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

             try {
                 const pos = await new Promise((resolve, reject) => {
                     if (!navigator.geolocation) return reject("Geolocation TIdak Didukung");
                     navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 });
                 });
                 const dist = getDistanceFromLatLonInKm(pos.coords.latitude, pos.coords.longitude, SMANSA_LAT, SMANSA_LON);
                 
                 if (dist > MAX_RADIUS_KM) {
                      Swal.close();
                      return Swal.fire('Anda di Luar Area!', `Terdeteksi Anda berada di luar radius 200 meter dari Sekolah (${(dist*1000).toFixed(0)} meter). Absen ditolak!`, 'error');
                 }
                 } catch(err) {
                      Swal.close();
                      return Swal.fire('Lokasi Tidak Terdeteksi!', 'Mohon izinkan akses Lokasi (GPS) pada browser Anda agar sistem WeCare dapat memverifikasi jarak Anda.', 'warning');
                 }
                 
             Swal.close();
             // --- END SECURITY ---

             if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Akses Kamera Terbatas',
                    text: 'Kamera tidak dapat diakses karena kamu membuka file lokal (tanpa HTTPS/Localhost). Simulasikan scan berhasil?',
                    showCancelButton: true,
                    confirmButtonText: 'Ya, Simulasi Scan',
                    confirmButtonColor: '#1f2937'
                }).then(r => {
                    if(r.isConfirmed) {
                        setTimeout(() => {
                            const token = btoa(`rohkris_smansa_checkin_${Date.now()}`);
                            const baseUrl = window.location.origin + window.location.pathname;
                            onSuccess(`${baseUrl}#/checkin?token=${token}`);
                        }, 500);
                    }
                });
                return;
             }

             initUI?.classList.add('hidden');
             activeUI?.classList.remove('hidden');

             try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
                });
                this._streamRef = stream;

                const video = document.getElementById('qr-scanner-video');
                if (video) {
                    video.srcObject = stream;
                    await video.play();
                    if (statusEl) statusEl.innerHTML = '<p class="text-green-400 text-[10px] font-black tracking-widest uppercase"><i class="ph-fill ph-check-circle mr-1"></i>Scanner Aktif — Silakan Scan</p>';
                    this._scanLoop(video, onSuccess);
                }
             } catch (err) {
                 console.error('Camera error:', err);
                 if (statusEl) statusEl.innerHTML = `<p class="text-red-400 text-xs font-bold">Error: ${err.message}</p>`;
                 Swal.fire({
                     icon: 'error',
                     title: 'Kamera Gagal',
                     text: 'Pastikan browser memiliki izin akses kamera.',
                     confirmButtonColor: '#8B0000'
                 });
                 this.stopScanner();
             }
        };

        const stopAction = () => {
            this.stopScanner();
            activeUI?.classList.add('hidden');
            initUI?.classList.remove('hidden');
        };

        if (btnStop) btnStop.onclick = stopAction;
        if (btnStopTop) btnStopTop.onclick = stopAction;

        const btnOtp = document.getElementById('btn-submit-otp');
        if (btnOtp) {
            btnOtp.onclick = () => {
                const code = document.getElementById('otp-input').value.toUpperCase();
                if (code.length < 6) return Toast.fire({ icon: 'error', title: 'Kode harus 6 digit' });
                
                const config = JSON.parse(localStorage.getItem('rohkris_config') || '{}');
                if (config.isScanningEnabled === false) {
                    return Swal.fire({ title: 'Ditutup', text: 'Presensi ini sedang dinonaktifkan Admin.', icon: 'warning', confirmButtonColor: '#1f2937' });
                }

                const storedOtp = config.activeOtpCode;
                const generatedAt = config.tokenGeneratedAt;
                const now = Date.now();

                if (!storedOtp || code !== storedOtp || (now - generatedAt > 60000)) {
                    return Swal.fire({ icon: 'error', title: 'Gagal', text: 'Kode tidak valid atau sudah kadaluarsa (ganti tiap 15 detik).', confirmButtonColor: '#8B0000' });
                }
                
                // Using simulated token behavior to plug into existing callback
                const timestamp = Date.now();
                const token = btoa(`rohkris_smansa_checkin_${timestamp}`);
                const baseUrl = window.location.origin + window.location.pathname;
                onSuccess(`${baseUrl}#/checkin?token=${token}`);
            };
        }
    },

    _scanLoop(video, onSuccess) {
        const canvas = document.getElementById('qr-scanner-canvas');
        if (!canvas || !video) return;

        const scan = () => {
            if (video.readyState === video.HAVE_ENOUGH_DATA) {
                canvas.height = video.videoHeight;
                canvas.width = video.videoWidth;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

                // Check if jsQR is available
                if (typeof jsQR === 'function') {
                    const code = jsQR(imageData.data, imageData.width, imageData.height, {
                        inversionAttempts: 'dontInvert'
                    });
                    if (code) {
                        this.stopScanner();
                        onSuccess(code.data);
                        return;
                    }
                }
            }
            this._scanAnimFrame = requestAnimationFrame(scan);
        };
        this._scanAnimFrame = requestAnimationFrame(scan);
    },

    stopScanner() {
        if (this._scanAnimFrame) {
            cancelAnimationFrame(this._scanAnimFrame);
            this._scanAnimFrame = null;
        }
        if (this._streamRef) {
            this._streamRef.getTracks().forEach(t => t.stop());
            this._streamRef = null;
        }
        const video = document.getElementById('qr-scanner-video');
        if (video) video.srcObject = null;

        document.getElementById('start-scanner-btn')?.classList.remove('hidden');
        document.getElementById('stop-scanner-btn')?.classList.add('hidden');
    },

    processQrResult(qrData, user) {
        try {
            // Extract token from URL
            const url = new URL(qrData);
            const hash = url.hash;
            const tokenParam = new URLSearchParams(hash.split('?')[1] || '');
            const token = tokenParam.get('token');

            if (!token) throw new Error('Token tidak ditemukan');

            const decoded = atob(token);
            if (!decoded.startsWith('rohkris_smansa_checkin_')) throw new Error('Token tidak valid');

            const timestamp = parseInt(decoded.replace('rohkris_smansa_checkin_', ''), 10);
            const now = Date.now();

            if (now - timestamp > 60000) { // allow 60s for slight delays
                return { success: false, message: 'QR Code sudah expired. Silakan scan kode terbaru di layar proyektor.' };
            }

            // Valid - record attendance
            return Store.recordChurchCheckin(user);

        } catch (e) {
            return { success: false, message: 'QR Code tidak valid. Pastikan Anda scan kode resmi Rohkris SMANSA.' };
        }
    },

    // ============================================================
    // WE CARE: Full Attendance Input + Report Generator
    // ============================================================
    renderWecareAttendance(user, students) {
        const targetClass = user.wecareClass || user.class;
        const todayStr = new Date().toISOString().split('T')[0];
        const dateLabel = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        const existingRecord = Store.getAttendanceByClass(targetClass).find(a => a.date === todayStr);
        const checkins = Store.getChurchCheckins().filter(c => c.date === todayStr);

        // Show "already submitted" state
        if (existingRecord && existingRecord.submittedBy !== 'System (QR)') {
            const absentNames = existingRecord.absentIds
                .map(id => students.find(s => s.id === id)?.name || `ID:${id}`)
                .filter(Boolean);
            return this.renderSubmittedState(targetClass, dateLabel, existingRecord, absentNames);
        }

        return `
        <div class="space-y-5">
            <!-- Header Card -->
            <div class="rounded-3xl overflow-hidden relative" style="background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%);">
                <div class="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl"></div>
                <div class="relative z-10 p-6 sm:p-8">
                    <div class="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <div class="flex items-center gap-2 mb-3">
                                <span class="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest" style="background:rgba(255,255,255,0.15); color:white;">
                                    <i class="ph-fill ph-shield-check mr-1"></i>WE CARE
                                </span>
                                <span class="px-3 py-1 rounded-full text-xs font-bold bg-green-500 text-white flex items-center gap-1">
                                    <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span> LIVE
                                </span>
                            </div>
                            <h3 class="font-heading font-black text-2xl sm:text-3xl text-white mb-1">Input Presensi Ibadah</h3>
                            <p class="text-blue-200 text-sm font-medium">${dateLabel}</p>
                        </div>
                        <div class="text-right">
                            <div class="text-blue-300 text-xs font-bold uppercase tracking-widest mb-1">Kelas</div>
                            <div class="font-heading font-black text-4xl text-white">${targetClass}</div>
                            <div class="text-blue-200 text-xs mt-1">${students.length} siswa terdaftar</div>
                        </div>
                    </div>

                    <!-- Live counter -->
                    <div class="grid grid-cols-3 gap-3 mt-5">
                        <div class="rounded-2xl p-3 text-center" style="background:rgba(255,255,255,0.1);">
                            <div id="wc-present-num" class="font-black text-2xl text-white">${students.length}</div>
                            <div class="text-blue-200 text-xs font-bold mt-0.5">Hadir</div>
                        </div>
                        <div class="rounded-2xl p-3 text-center" style="background:rgba(255,255,255,0.1);">
                            <div id="wc-absent-num" class="font-black text-2xl text-white">0</div>
                            <div class="text-blue-200 text-xs font-bold mt-0.5">Tidak Hadir</div>
                        </div>
                        <div class="rounded-2xl p-3 text-center" style="background:rgba(255,255,255,0.1);">
                            <div id="wc-rate-num" class="font-black text-2xl text-white">100%</div>
                            <div class="text-blue-200 text-xs font-bold mt-0.5">Kehadiran</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Quick Actions -->
            <div class="flex flex-wrap gap-3">
                <button id="wc-select-all" class="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-700 font-semibold text-sm hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-all shadow-sm">
                    <i class="ph-bold ph-x-circle text-red-400"></i> Semua Tidak Hadir
                </button>
                <button id="wc-clear-all" class="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-700 font-semibold text-sm hover:bg-green-50 hover:border-green-200 hover:text-green-600 transition-all shadow-sm">
                    <i class="ph-bold ph-check-circle text-green-400"></i> Semua Hadir
                </button>
            </div>

            <!-- Attendance Table -->
            <form id="wc-attendance-form" class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                <div class="p-4 border-b border-gray-100 flex items-center justify-between">
                    <h4 class="font-bold text-gray-900 flex items-center gap-2">
                        <i class="ph-fill ph-users text-blue-500"></i> Daftar Siswa Kelas ${targetClass}
                    </h4>
                    <div class="text-xs text-gray-400 font-medium">Tandai yang <span class="text-red-500 font-bold">TIDAK HADIR</span></div>
                </div>

                <!-- Table - responsive -->
                <div class="overflow-x-auto">
                    <table class="w-full text-sm">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-4 py-3 text-left text-xs font-black text-gray-400 uppercase tracking-wider w-10">#</th>
                                <th class="px-4 py-3 text-left text-xs font-black text-gray-400 uppercase tracking-wider">Nama Siswa</th>
                                <th class="px-4 py-3 text-center text-xs font-black text-gray-400 uppercase tracking-wider w-40">H / S / I / A</th>
                            </tr>
                        </thead>
                        <tbody id="wc-student-tbody" class="divide-y divide-gray-100">
                            ${students.map((s, i) => {
                                const isQrPresent = existingRecord ? (existingRecord.presentIds || []).includes(s.id) : checkins.some(c => c.userId === s.id);
                                return `
                                <tr id="wc-row-${s.id}" class="transition-all hover:bg-gray-50">
                                    <td class="px-4 py-3.5 text-center text-gray-400 font-medium text-xs">${i + 1}</td>
                                    <td class="px-4 py-3.5">
                                        <div class="flex items-center gap-3">
                                            <div class="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm flex-shrink-0">${s.name.charAt(0)}</div>
                                            <div>
                                                <div class="font-semibold text-gray-900">${s.name}</div>
                                                ${isQrPresent ? '<span class="text-[10px] text-green-600 font-bold bg-green-50 px-1.5 py-0.5 rounded border border-green-100"><i class="ph-bold ph-qr-code mr-0.5"></i>QR Check-in</span>' : ''}
                                            </div>
                                        </div>
                                    </td>
                                    <td class="px-4 py-3.5 text-center" onclick="event.stopPropagation()">
                                        <div class="flex items-center justify-center gap-1.5 sm:gap-2">
                                            <label class="cursor-pointer flex items-center group" title="Hadir">
                                                <input type="radio" name="att-${s.id}" value="Hadir" class="att-radio peer sr-only" data-id="${s.id}" data-name="${s.name}" ${isQrPresent ? 'checked' : 'checked'}>
                                                <span class="w-6 h-6 sm:w-7 sm:h-7 rounded-md flex items-center justify-center text-[10px] sm:text-xs font-bold border border-gray-200 text-gray-400 peer-checked:bg-green-100 peer-checked:text-green-700 peer-checked:border-green-300 transition-colors hover:bg-gray-50">H</span>
                                            </label>
                                            <label class="cursor-pointer flex items-center group" title="Sakit">
                                                <input type="radio" name="att-${s.id}" value="Sakit" class="att-radio peer sr-only" data-id="${s.id}" data-name="${s.name}">
                                                <span class="w-6 h-6 sm:w-7 sm:h-7 rounded-md flex items-center justify-center text-[10px] sm:text-xs font-bold border border-gray-200 text-gray-400 peer-checked:bg-yellow-100 peer-checked:text-yellow-700 peer-checked:border-yellow-300 transition-colors hover:bg-gray-50">S</span>
                                            </label>
                                            <label class="cursor-pointer flex items-center group" title="Izin">
                                                <input type="radio" name="att-${s.id}" value="Izin" class="att-radio peer sr-only" data-id="${s.id}" data-name="${s.name}">
                                                <span class="w-6 h-6 sm:w-7 sm:h-7 rounded-md flex items-center justify-center text-[10px] sm:text-xs font-bold border border-gray-200 text-gray-400 peer-checked:bg-blue-100 peer-checked:text-blue-700 peer-checked:border-blue-300 transition-colors hover:bg-gray-50">I</span>
                                            </label>
                                            <label class="cursor-pointer flex items-center group" title="Alfa (Tidak Masuk Sekolah)">
                                                <input type="radio" name="att-${s.id}" value="Alfa" class="att-radio peer sr-only" data-id="${s.id}" data-name="${s.name}">
                                                <span class="w-6 h-6 sm:w-7 sm:h-7 rounded-md flex items-center justify-center text-[10px] sm:text-xs font-bold border border-gray-200 text-gray-400 peer-checked:bg-red-100 peer-checked:text-red-700 peer-checked:border-red-300 transition-colors hover:bg-gray-50">A</span>
                                            </label>
                                            <label class="cursor-pointer flex items-center group" title="Bolos (Ada di Sekolah tapi tidak Ibadah)">
                                                <input type="radio" name="att-${s.id}" value="Bolos" class="att-radio peer sr-only" data-id="${s.id}" data-name="${s.name}">
                                                <span class="w-6 h-6 sm:w-7 sm:h-7 rounded-md flex items-center justify-center text-[10px] sm:text-xs font-bold border border-gray-200 text-gray-400 peer-checked:bg-purple-100 peer-checked:text-purple-700 peer-checked:border-purple-300 transition-colors hover:bg-gray-50">B</span>
                                            </label>
                                        </div>
                                    </td>
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>

                <!-- Submit -->
                <div class="p-5 border-t border-gray-100 bg-gray-50 flex flex-wrap items-center justify-between gap-3">
                    <div class="text-xs text-gray-500 font-medium">
                        <i class="ph-fill ph-info text-blue-400"></i>
                        Data akan otomatis terkirim ke Pembina saat semua selesai atau waktu habis
                    </div>
                    <div class="flex gap-3">
                        <button type="button" id="wc-save-draft" class="px-5 py-2.5 border border-gray-300 rounded-xl text-gray-700 font-bold text-sm hover:bg-white transition-colors flex items-center gap-2">
                            <i class="ph-bold ph-floppy-disk"></i> Simpan Draft
                        </button>
                        <button type="submit" class="px-6 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all hover:-translate-y-0.5 flex items-center gap-2">
                            <i class="ph-bold ph-paper-plane-tilt"></i> Submit & Kirim Laporan
                        </button>
                    </div>
                </div>
            </form>

            <!-- Additional: absent list preview -->
            <div id="absent-preview" class="hidden bg-red-50 border border-red-200 rounded-2xl p-4">
                <h5 class="font-bold text-red-700 text-sm mb-2 flex items-center gap-2">
                    <i class="ph-fill ph-warning-circle"></i> Siswa yang Tidak Hadir:
                </h5>
                <div id="absent-names-list" class="flex flex-wrap gap-2"></div>
            </div>
        </div>`;
    },

    renderSubmittedState(targetClass, dateLabel, record, absentNames) {
        return `
        <div class="max-w-2xl mx-auto space-y-5">
            <div class="bg-green-50 border-2 border-green-200 rounded-3xl p-8 text-center">
                <div class="w-20 h-20 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-5xl text-green-600">
                    <i class="ph-fill ph-check-circle"></i>
                </div>
                <h3 class="font-heading font-black text-2xl text-green-800 mb-2">Presensi Sudah Disubmit!</h3>
                <p class="text-green-600 text-sm mb-4">
                    Kelas <strong>${targetClass}</strong> · ${dateLabel}<br>
                    Laporan sudah tersimpan dan dikirim ke Pembina.
                </p>
                <div class="grid grid-cols-2 gap-3 mb-6 max-w-xs mx-auto">
                    <div class="bg-white rounded-xl p-3 text-center border border-green-200">
                        <div class="font-black text-2xl text-green-700">${record.presentIds.length}</div>
                        <div class="text-xs text-green-600 font-medium">Hadir</div>
                    </div>
                    <div class="bg-white rounded-xl p-3 text-center border border-red-200">
                        <div class="font-black text-2xl text-red-600">${record.absentIds.length}</div>
                        <div class="text-xs text-red-500 font-medium">Tidak Hadir</div>
                    </div>
                </div>
                ${absentNames.length ? `
                <div class="bg-white rounded-xl p-4 border border-red-100 text-left mb-4">
                    <p class="text-xs font-bold text-red-600 uppercase tracking-wider mb-2">Siswa Tidak Hadir:</p>
                    <div class="flex flex-wrap gap-2">
                        ${absentNames.map(n => `<span class="px-2 py-1 bg-red-50 text-red-700 text-xs font-semibold rounded-lg">${n}</span>`).join('')}
                    </div>
                </div>` : '<p class="text-green-600 font-bold text-sm mb-4">🎉 Semua siswa hadir!</p>'}
                <div class="flex flex-wrap gap-3 justify-center">
                    <button onclick="window._wcAttendance?.downloadPdf()" class="flex items-center gap-2 px-5 py-2.5 gradient-brand text-white font-bold rounded-xl hover:shadow-glow-red transition-all text-sm">
                        <i class="ph-bold ph-file-pdf"></i> Download PDF
                    </button>
                    <button onclick="window._wcAttendance?.loadView('history')" class="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-all text-sm">
                        <i class="ph-bold ph-clock-counter-clockwise"></i> Riwayat
                    </button>
                </div>
            </div>
        </div>`;
    },

    bindWecareAttendanceEvents(user, students) {
        const targetClass = user.wecareClass || user.class;

        // Toggle all absent (Alfa)
        document.getElementById('wc-select-all')?.addEventListener('click', () => {
            document.querySelectorAll('.att-radio[value="Alfa"]').forEach(rb => {
                rb.checked = true;
                this._updateRowState(rb.dataset.id);
            });
            this._updateLiveCounts(students);
        });

        // Toggle all present (Hadir)
        document.getElementById('wc-clear-all')?.addEventListener('click', () => {
            document.querySelectorAll('.att-radio[value="Hadir"]').forEach(rb => {
                rb.checked = true;
                this._updateRowState(rb.dataset.id);
            });
            this._updateLiveCounts(students);
        });

        // Individual radio changes
        document.querySelectorAll('.att-radio').forEach(rb => {
            rb.addEventListener('change', () => {
                if (rb.checked) {
                    this._updateRowState(rb.dataset.id);
                    this._updateLiveCounts(students);
                }
            });
        });

        // Save draft
        document.getElementById('wc-save-draft')?.addEventListener('click', () => {
            const absentData = this._getAbsentData();
            const presentIds = students.map(s => s.id).filter(id => !absentData.absentIds.includes(id));
            const todayStr = new Date().toISOString().split('T')[0];
            const existingRecord = Store.getAttendanceByClass(targetClass).find(a => a.date === todayStr);
            if (existingRecord) {
                Store.updateAttendance(existingRecord.id, { presentIds, absentIds: absentData.absentIds, notes: absentData.notes });
            } else {
                Store.submitAttendance({ date: todayStr, class: targetClass, presentIds, absentIds: absentData.absentIds, submittedBy: user.id, notes: absentData.notes });
            }
            Swal.fire({ icon: 'success', title: 'Draft Tersimpan', text: 'Data presensi tersimpan sebagai draft.', timer: 1500, showConfirmButton: false });
        });

        // Submit form
        document.getElementById('wc-attendance-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const absentData = this._getAbsentData();
            const presentIds = students.map(s => s.id).filter(id => !absentData.absentIds.includes(id));
            const absentNames = absentData.absentIds.map(id => students.find(s => s.id === id)?.name || '').filter(Boolean);

            Swal.fire({
                title: 'Konfirmasi Presensi',
                html: `
                    <div class="text-left space-y-3 mt-3">
                        <div class="flex justify-between p-3 bg-green-50 rounded-xl border border-green-100">
                            <span class="font-semibold text-green-700 flex items-center gap-1"><i class="ph-fill ph-check-circle"></i> Hadir</span>
                            <span class="font-black text-green-700">${presentIds.length} siswa</span>
                        </div>
                        <div class="flex justify-between p-3 bg-red-50 rounded-xl border border-red-100">
                            <span class="font-semibold text-red-700 flex items-center gap-1"><i class="ph-fill ph-x-circle"></i> Tidak Hadir</span>
                            <span class="font-black text-red-700">${absentData.absentIds.length} siswa</span>
                        </div>
                        ${absentNames.length ? `<div class="p-3 bg-yellow-50 rounded-xl border border-yellow-100 text-xs text-yellow-800">${absentNames.join(', ')}</div>` : ''}
                        <p class="text-gray-400 text-xs text-center border-t pt-3">
                            Laporan akan otomatis terkirim ke Pembina. Data permanen.
                        </p>
                    </div>`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#2563eb',
                confirmButtonText: '<i class="ph-bold ph-paper-plane-tilt mr-1"></i> Submit & Kirim Laporan',
                cancelButtonText: 'Cek Ulang',
                reverseButtons: true,
            }).then(r => {
                if (r.isConfirmed) {
                    this._submitAttendanceAndReport(user, students, targetClass, presentIds, absentData);
                }
            });
        });
    },

    _updateRowState(id) {
        const row = document.getElementById(`wc-row-${id}`);
        // Remove old bg
        row?.classList.remove('bg-red-50', 'bg-yellow-50', 'bg-blue-50', 'bg-purple-50');
        
        const checkedRadio = document.querySelector(`input[name="att-${id}"]:checked`);
        if (checkedRadio) {
            const val = checkedRadio.value;
            if (val === 'Alfa') row?.classList.add('bg-red-50');
            else if (val === 'Sakit') row?.classList.add('bg-yellow-50');
            else if (val === 'Izin') row?.classList.add('bg-blue-50');
            else if (val === 'Bolos') row?.classList.add('bg-purple-50');
        }
    },

    _updateLiveCounts(students) {
        const absentChecks = document.querySelectorAll('.att-radio:checked:not([value="Hadir"])');
        const absentCount = absentChecks.length;
        const presentCount = students.length - absentCount;
        const rate = students.length > 0 ? Math.round((presentCount / students.length) * 100) : 100;

        const el = id => document.getElementById(id);
        if (el('wc-present-num')) el('wc-present-num').textContent = presentCount;
        if (el('wc-absent-num')) el('wc-absent-num').textContent = absentCount;
        if (el('wc-rate-num')) el('wc-rate-num').textContent = rate + '%';

        // Update absent preview
        const preview = el('absent-preview');
        const nameList = el('absent-names-list');

        if (absentChecks.length > 0 && preview && nameList) {
            preview.classList.remove('hidden');
            nameList.innerHTML = Array.from(absentChecks).map(rb => {
                const colors = {
                    'Sakit': 'bg-yellow-50 border-yellow-200 text-yellow-700',
                    'Izin': 'bg-blue-50 border-blue-200 text-blue-700',
                    'Alfa': 'bg-red-50 border-red-200 text-red-700',
                    'Bolos': 'bg-purple-50 border-purple-200 text-purple-700'
                };
                return `<span class="px-2 py-1 text-xs font-semibold rounded-lg border ${colors[rb.value]}">${rb.dataset.name} (${rb.value})</span>`;
            }).join('');
        } else if (preview) {
            preview.classList.add('hidden');
        }
    },

    _getAbsentData() {
        const absentIds = [];
        const notes = {};
        document.querySelectorAll('.att-radio:checked:not([value="Hadir"])').forEach(rb => {
            const id = parseInt(rb.dataset.id);
            absentIds.push(id);
            notes[id] = rb.value;
        });
        return { absentIds, notes };
    },

    _submitAttendanceAndReport(user, students, targetClass, presentIds, absentData) {
        const todayStr = new Date().toISOString().split('T')[0];
        const existingRecord = Store.getAttendanceByClass(targetClass).find(a => a.date === todayStr);

        const recordData = {
            date: todayStr,
            class: targetClass,
            presentIds,
            absentIds: absentData.absentIds,
            submittedBy: user.id,
            submittedAt: new Date().toISOString(),
            notes: absentData.notes || {},
        };

        if (existingRecord) {
            Store.updateAttendance(existingRecord.id, recordData);
        } else {
            Store.submitAttendance(recordData);
        }

        // Fire pdf generation silently and send WA to Pembina
        Swal.fire({ title: 'Menyusun Laporan & Sinkronisasi Cloud...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
        this.generatePdf(user, students, targetClass, recordData, true).then(base64uri => {
            this._notifyPembina(user, students, targetClass, presentIds, absentData, base64uri, recordData);
            
            Swal.hideLoading();
            Swal.fire({
                icon: 'success',
                title: 'Presensi Tersimpan di Cloud! ✅',
                html: `<p class="text-gray-600 text-sm">Laporan <strong>${targetClass}</strong> dikirim ke WA Pembina otomatis.<br>Siswa tidak hadir: <strong class="text-red-600">${absentData.absentIds.length} orang</strong></p>`,
                confirmButtonColor: '#2563eb',
                confirmButtonText: 'Lanjutkan',
            }).then(() => {
                if (window._studentView) window._studentView.loadView('attendance');
            });
        }).catch(err => {
            Swal.hideLoading();
            Swal.fire('Cloud Error', 'Gagal memproses PDF laporan pembina.', 'warning');
        });
    },

    _notifyPembina(user, students, targetClass, presentIds, absentData, base64pdf, recordData) {
        // Store the report in a dedicated localStorage key for pembina to see (fallback)
        const reports = JSON.parse(localStorage.getItem('rohkris_attendance_reports') || '[]');
        const absentStudents = absentData.absentIds.map(id => {
            const s = students.find(s => s.id === id);
            return { id, name: s?.name || `ID:${id}`, reason: absentData.notes?.[id] || 'Tidak Hadir' };
        });

        const report = {
            id: Date.now(),
            submittedAt: new Date().toISOString(),
            submittedBy: user.name,
            submittedByClass: targetClass,
            class: targetClass,
            date: new Date().toISOString().split('T')[0],
            totalStudents: students.length,
            presentCount: presentIds.length,
            absentCount: absentData.absentIds.length,
            absentStudents,
            isRead: false,
        };

        reports.unshift(report);
        localStorage.setItem('rohkris_attendance_reports', JSON.stringify(reports));

        // --- WA DIKIRIM LANGSUNG KE WAHA API ---
        const config = JSON.parse(localStorage.getItem('rohkris_config') || '{}');
        let phone = '';
        try { phone = Store.getBotContactPhone('pembina'); } catch(e) {
            phone = Array.isArray(config.botContacts) 
                ? (config.botContacts.find(c => c.id === 'pembina')?.phone || '')
                : (config.botContacts?.pembina || '');
        }
        
        // (N8N removed - direct WA only)
        const webhookUrl = ''; // N8N removed 
        if (webhookUrl) {
            fetch(webhookUrl.replace('-config', '-sql'), {
                 method: 'POST', headers: { 'Content-Type': 'application/json' },
                 body: JSON.stringify({ action: 'save_wecare_database', record: recordData })
            }).catch(e => {});
        }

        // 2. Blast WA to Pembina with formal message & attachment (Direct to WAHA)
        if (phone && base64pdf) {
            let abListText = "*✅ Sempurna: Semua siswa hadir!*";
            if (absentStudents.length > 0) {
                 abListText = "*❌ DAFTAR SISWA TIDAK HADIR:*\n" + absentStudents.map((s, idx) => `${idx+1}. ${s.name} (${s.reason})`).join('\n');
            }

            const msgBody = `*[FILE LAPORAN SISTEM WE CARE]*\n\nShalom Bapak/Ibu Pembina BPH,\nData Presensi Kelas/Ibadah telah selesai disubmit dengan baik.\n\n*Kelas:* ${targetClass}\n*Tanggal:* ${report.date}\n*Pic PJ:* ${user.name}\n\n*Statistik:*\n- Total Terdaftar: ${report.totalStudents} siswa\n- Hadir: ${report.presentCount} siswa\n- Tidak Hadir: ${report.absentCount} siswa\n\n${abListText}\n\nLampiran Laporan Resmi PDF telah disertakan.\n_Pesan otomatis dari Web Rohkris Batam_`;

            // Import WhatsAppAPI dynamically or use the global if available
            import('../api/waha.js').then(module => {
                const WhatsAppAPI = module.default;
                WhatsAppAPI.sendFile(phone, base64pdf, msgBody, `Laporan_Absensi_WeCare_${targetClass}.pdf`, 'application/pdf')
                    .then(success => {
                        if (success) console.log("PDF Report Laporan Sent via WhatsAppAPI");
                        else console.error("WhatsAppAPI failed to send report");
                    })
                    .catch(e => console.error('WhatsAppAPI error', e));
            });
        }
    },

    // ============================================================
    // PDF Generation
    // ============================================================
    async generatePdf(user, students, targetClass, record, asBase64 = false) {
        const dateStr = record.date;
        const dateFormatted = new Date(dateStr).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        const presentIds = record.presentIds || [];
        const absentIds = record.absentIds || [];

        const totalRate = students.length > 0 ? Math.round((presentIds.length / students.length) * 100) : 0;

        // Base64 Logo (Fallback for html2pdf to avoid missing image CORS issues)
        const logoUrl = window.location.protocol === 'file:' 
            ? './assets/images/logo-leviel.png' 
            : window.location.origin + '/assets/images/logo-leviel.png';

        const pdfContent = `
        <div id="pdf-attendance-content" style="font-family: 'Times New Roman', Times, serif; padding: 40px; width: 800px; margin: 0 auto; color: #000; background: #fff; box-sizing: border-box; line-height: 1.5;">
            
            <!-- KOP SURAT (LETTERHEAD) -->
            <div style="display: flex; align-items: center; border-bottom: 3px solid #000; padding-bottom: 10px; margin-bottom: 28px;">
                <img src="./assets/images/logo-smansa.png" onerror="this.src=''" style="width: 90px; height: 90px; object-fit: contain; flex-shrink: 0;" />
                <div style="flex: 1; text-align: center; padding: 0 8px;">
                    <h1 style="margin: 0 0 1px 0; font-size: 22px; font-weight: bold; text-transform: uppercase; white-space: nowrap; letter-spacing: 0.5px; line-height: 1.15;">SMA NEGERI 1 BATAM</h1>
                    <h2 style="margin: 0 0 4px 0; font-size: 16px; font-weight: bold; text-transform: uppercase; white-space: nowrap; letter-spacing: 0.3px; line-height: 1.2;">BADAN PENGURUS HARIAN ROHANI KRISTEN</h2>
                    <p style="margin: 0; font-size: 12px; line-height: 1.45;">Jl. R. Soerapto No.1 Sei Harapan, Batam</p>
                    <p style="margin: 0; font-size: 12px; line-height: 1.45;">Fax.(0778)321438 | Web:<a href="https://smansa-batam.sch.id/" style="color: blue; text-decoration: underline;">https://smansa-batam.sch.id/</a></p>
                </div>
                <img src="./assets/images/logo-rohkris.png" onerror="this.style.display='none'" style="width: 90px; height: 90px; object-fit: contain; flex-shrink: 0;" />
            </div>

            <!-- TITLE -->
            <div style="text-align: center; margin-bottom: 30px;">
                <h3 style="margin: 0; font-size: 16px; text-decoration: underline; font-weight: bold; letter-spacing: 0.5px;">LAPORAN PRESENSI IBADAH RUTIN</h3>
                <p style="margin: 5px 0 0; font-size: 12px; font-family: Arial, sans-serif;">Sistem WE CARE Terintegrasi Rohkris Leviel</p>
            </div>

            <!-- METADATA INFORMATION -->
            <table style="width: 100%; margin-bottom: 25px; font-size: 14px; font-family: 'Times New Roman', Times, serif;">
                <tr>
                    <td style="width: 20%; padding: 4px 0; font-weight: bold;">Tingkat / Kelas</td>
                    <td style="width: 3%; text-align: center;">:</td>
                    <td style="width: 77%; font-weight: bold;">${targetClass}</td>
                </tr>
                <tr>
                    <td style="padding: 4px 0; font-weight: bold;">Tanggal Pelaksanaan</td>
                    <td style="text-align: center;">:</td>
                    <td>${dateFormatted}</td>
                </tr>
                <tr>
                    <td style="padding: 4px 0; font-weight: bold;">Penanggung Jawab</td>
                    <td style="text-align: center;">:</td>
                    <td>${user.name}</td>
                </tr>
                <tr>
                    <td style="padding: 4px 0; font-weight: bold;">Statistik Kehadiran</td>
                    <td style="text-align: center;">:</td>
                    <td>Total: <b>${students.length}</b> Siswa | Hadir: <b>${presentIds.length} (${totalRate}%)</b> | Absen: <b>${absentIds.length}</b></td>
                </tr>
            </table>

            <p style="font-size: 14px; margin-bottom: 15px; text-align: justify;">
                Berdasarkan pendataan kehadiran ibadah rutin kerohanian Kristen (Rohkris) melalui sistem We Care terpadu, berikut dilampirkan data absensi siswa-siswi kelas <b>${targetClass}</b> secara terperinci:
            </p>

            <!-- FORMAL SPREADSHEET TABLE -->
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 13px; font-family: Arial, sans-serif;">
                <thead>
                    <tr>
                        <th style="border: 1px solid #000; padding: 10px 6px; text-align: center; width: 6%; background-color: #f8f8f8; font-weight: bold;">NO</th>
                        <th style="border: 1px solid #000; padding: 10px 10px; text-align: center; width: 64%; background-color: #f8f8f8; font-weight: bold;">NAMA LENGKAP SISWA</th>
                        <th style="border: 1px solid #000; padding: 10px 10px; text-align: center; width: 30%; background-color: #f8f8f8; font-weight: bold;">KETERANGAN</th>
                    </tr>
                </thead>
                <tbody>
                    ${students.map((s, i) => {
                        const isPresent = presentIds.includes(s.id);
                        const reason = isPresent ? 'Hadir' : (record.notes?.[s.id] || 'Alfa');
                        const rowColor = !isPresent ? 'background-color: #fffafa;' : '';
                        const textColor = !isPresent ? 'color: #c92a2a; font-weight: bold;' : 'color: #2b8a3e; font-weight: bold;';
                        
                        return `
                        <tr style="${rowColor}">
                            <td style="border: 1px solid #000; padding: 8px 6px; text-align: center;">${i + 1}</td>
                            <td style="border: 1px solid #000; padding: 8px 10px;">${s.name}</td>
                            <td style="border: 1px solid #000; padding: 8px 10px; text-align: center; ${textColor}">${reason.toUpperCase()}</td>
                        </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>

            <!-- CLOSING REMARK -->
            <p style="font-size: 14px; text-align: justify; margin-bottom: 50px;">
                Demikian laporan rekapitulasi presensi ibadah ini dibuat dengan sebenar-benarnya secara empirik oleh sistem <i>We Care</i> Rohkris SMA Negeri 1 Batam untuk dapat dipergunakan dan ditindaklanjuti sebagaimana mestinya.
            </p>

            <!-- SIGNATURE AREA -->
            <table style="width: 100%; font-size: 14px; margin-top: 20px;">
                <tr>
                    <td style="width: 55%;"></td>
                    <td style="width: 45%; text-align: center;">
                        <p style="margin: 0 0 5px 0;">Batam, ${new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</p>
                        <p style="margin: 0 0 70px 0;">Penginput / PJ We Care,</p>
                        
                        <p style="margin: 0; font-weight: bold; text-decoration: underline; text-transform: uppercase;">${user.name}</p>
                        <p style="margin: 2px 0 0 0; font-size: 12px; color: #555;">UID: ${user.id || 'SYS-AUTO'}</p>
                    </td>
                </tr>
            </table>

        </div>
        `;

        // Create temporary off-screen container for html2pdf (opacity 0 instead of off-screen to prevent html2canvas clipping/hanging)
        const container = document.createElement('div');
        container.innerHTML = pdfContent;
        container.style.position = 'fixed';
        container.style.top = '0';
        container.style.left = '0';
        container.style.opacity = '0';
        container.style.pointerEvents = 'none';
        container.style.zIndex = '-9999';
        document.body.appendChild(container);

        try {
            if (typeof html2pdf !== 'undefined') {
                const opt = {
                    margin: 15,
                    filename: `Laporan_Presensi_${targetClass}_${dateStr}.pdf`,
                    image: { type: 'jpeg', quality: 1.0 },
                    html2canvas: { 
                         scale: 2, 
                         useCORS: false, // Disabled to prevent hang on local images
                         letterRendering: true,
                         allowTaint: true
                    },
                    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
                };

                if (asBase64) {
                     const worker = html2pdf().set(opt).from(container.firstChild);
                     const base64str = await worker.outputPdf('datauristring');
                     if(document.body.contains(container)) document.body.removeChild(container);
                     return base64str;
                } else {
                     await html2pdf().set(opt).from(container.firstChild).save();
                     if(document.body.contains(container)) document.body.removeChild(container);
                     return true;
                }
            } else {
                console.error("html2pdf library is missing window.html2pdf");
            }
        } catch (error) {
            console.error("PDF Compilation Failed:", error);
        }
        
        if(document.body.contains(container)) document.body.removeChild(container);
        return null;
    },
};

export default AttendanceSystem;
