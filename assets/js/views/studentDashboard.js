import Auth from '../auth.js';
import Store from '../store.js';
import AttendanceSystem from './attendance.js';
const AVATAR_FALLBACK = window.AVATAR_FALLBACK || 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iIzljYTNhZiI+PHJlY3Qgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0IiBmaWxsPSIjZjNmNGY2Ii8+PHBhdGggZD0iTTEyIDEyYzIuMjEgMCA0LTEuNzkgNC00cy0xLjc5LTQtNC00LTQgMS43OS00IDQgMS43OSA0IDQgNHptMCAyYy0yLjY3IDAtOCAxLjM0LTggNHYyaDE2di0yYzAtMi42Ni01LjMzLTQtOC00eiIvPjwvc3ZnPg==';


const StudentView = {
    currentView: 'home',

    async render() {
        const user = Auth.getCurrentUser();
        if (!user) {
            window.location.hash = '#login';
            return '<div class="p-8 text-center bg-surface-50 h-screen flex items-center justify-center">Redirecting to login...</div>';
        }
        const isWC = user.isWeCare || user.role === 'admin' || ['Sekretaris 1', 'Sekretaris 2', 'Ketua'].includes(user.position);

        // Wecare specific menus
        const wecareMenuItems = [
            { view: 'attendance',   label: 'Input Presensi',     icon: 'ph-check-square-offset' },
            { view: 'history',      label: 'Riwayat Presensi',   icon: 'ph-clock-counter-clockwise' },
            { view: 'stats',        label: 'Statistik Kelas',    icon: 'ph-chart-bar' },
        ];
        // manageleaves only for admin/pembina/WeCare with coordinator role
        const canManageLeaves = user.role === 'admin' || user.role === 'pembina';
        if (canManageLeaves || (user.isWeCare && (user.position === 'Koordinator Divisi' || user.role === 'admin'))) {
            wecareMenuItems.splice(2, 0, { view: 'manageleaves', label: 'Kelola Izin', icon: 'ph-clipboard-text' });
        }

        // Non-Member / Siswa Umum logic
        const isNonMember = user.isRohkrisAnggota === false;
        
        let menuItems = [];
        let positionMenuItems = [];

        if (isNonMember) {
            // Limited menu for non-members
            menuItems = [
                { view: 'home',          label: 'Beranda',        icon: 'ph-squares-four' },
                { view: 'events',        label: 'Jadwal Publik',  icon: 'ph-calendar-star' },
                { view: 'feedback',      label: 'Aspirasi & Saran', icon: 'ph-envelope-simple-open' },
            ];
        } else {
            // Full menu for members
            menuItems = [
                { view: 'home',          label: 'Beranda',          icon: 'ph-squares-four' },
                { view: 'events',        label: 'Jadwal & Acara',   icon: 'ph-calendar-star' },
                { view: 'prayer',        label: 'Pokok Doa',        icon: 'ph-cross' },
                { view: 'devotional',    label: 'Renungan Harian',  icon: 'ph-book-open-text' },
                { view: 'announcements', label: 'Pengumuman',       icon: 'ph-megaphone-simple' },
                { view: 'documents',     label: 'Dokumen Resmi',    icon: 'ph-files' },
                { view: 'leave',         label: 'Izin Tidak Hadir', icon: 'ph-calendar-x' },
                { view: 'qris',          label: 'Persembahan',      icon: 'ph-qr-code' },
                { view: 'scanner',       label: 'Scan Kehadiran',   icon: 'ph-camera' },
            ];

            // Kotak Aspirasi untuk siswa biasa (bukan pengurus, bukan WE CARE)
            if (user.position === 'Anggota' && !isWC) {
                menuItems.push({ view: 'feedback', label: 'Surat Aspirasi', icon: 'ph-envelope-simple-open' });
            }

            // Menu Pengajuan: Ketua -> Pembina, Pengurus / BPH lainnya -> berjenjang
            if (user.isRohkrisAnggota && user.position !== 'Pembina') {
                if (user.position === 'Ketua') {
                    menuItems.push({ view: 'permohonan_ketua', label: 'Pengajuan', icon: 'ph-file-text' });
                } else if (!isWC || user.position === 'Koordinator Divisi' || user.division === 'BPH' || ['Sekretaris 1', 'Sekretaris 2', 'Bendahara 1', 'Bendahara 2'].includes(user.position)) {
                    menuItems.push({ view: 'permohonan', label: 'Pengajuan', icon: 'ph-file-text' });
                }
            }

            // Position-based menus — Ketua & Sekretaris & Admin have board rights
            const isBoard = ['Ketua', 'Ketua Umum', 'Wakil Ketua Umum', 'Sekretaris 1', 'Sekretaris 2', 'Admin'].includes(user.position) || user.role === 'admin';
            if (isBoard) {
                positionMenuItems.push({ section: 'PENGURUS INTI', icon: 'ph-shield-star', items: [
                    { view: 'monitoring',       label: 'Monitoring Internal',   icon: 'ph-chart-line-up' },
                    { view: 'approval',         label: 'Pusat Approval',        icon: 'ph-check-square-offset' },
                    { view: 'ai_secretary',     label: 'AI Secretary',          icon: 'ph-magic-wand' }
                ]});
            }
            // Only Koordinator (division head) has division-level approval rights
            if (user.position === 'Koordinator Divisi') {
                positionMenuItems.push({ section: 'KOORDINATOR', icon: 'ph-briefcase', items: [
                    { view: 'koord_approval', label: 'Approval Divisi', icon: 'ph-checks' },
                ]});
            }
            if (user.position && user.position.includes('Bendahara') && !user.position.includes('2')) {
                positionMenuItems.push({ section: 'KEUANGAN', icon: 'ph-wallet', items: [
                    { view: 'finance',    label: 'Kelola Keuangan',     icon: 'ph-currency-circle-dollar' },
                ]});
            }
            if (user.position === 'Koordinator Divisi' || (user.division && user.division !== 'Umum' && user.division !== 'BPH')) {
                const label = user.position === 'Koordinator Divisi' ? 'Manajemen Divisi' : 'Tugas Divisi';
                if (user.division === 'Humas') {
                    positionMenuItems.push({ section: 'HUMAS', icon: 'ph-users-three', items: [
                        { view: 'division',   label: label,                 icon: 'ph-briefcase' },
                        { view: 'gallery',    label: 'Kelola Galeri',       icon: 'ph-images' },
                    ]});
                } else {
                    positionMenuItems.push({ section: (user.division||'Divisi').toUpperCase(), icon: 'ph-users-three', items: [
                        { view: 'division',   label: label,                 icon: 'ph-briefcase' },
                    ]});
                }
            }
        }

        const unreadAnns = isNonMember ? 0 : Store.getAnnouncements().filter(a => !(a.readBy || []).includes(user.id)).length;
        
        let myWebNotifs = [];
        let unreadNotifs = unreadAnns;
        if (!isNonMember) {
            myWebNotifs = Store.getNotifications(user.isRohkrisAnggota ? (user.id || user.position || '') : '');
            unreadNotifs += myWebNotifs.filter(n => !n.isRead).length;
        }

        return `
        <div class="flex h-screen overflow-hidden bg-surface-50">
            <!-- Sidebar Overlay -->
            <div id="sidebar-overlay" class="sidebar-overlay" onclick="document.getElementById('sidebar').classList.remove('open');this.classList.remove('show')"></div>

            <!-- Sidebar -->
            <aside id="sidebar" class="sidebar-desktop fixed lg:static inset-y-0 left-0 z-30 w-64 flex flex-col h-full bg-white border-r border-gray-100 flex-shrink-0">
                <div class="h-[72px] flex items-center px-6 border-b border-gray-100 flex-shrink-0">
                    <div class="flex items-center gap-3 cursor-pointer" onclick="window.location.hash=''">
                        <div class="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0">
                            <img src="assets/images/logo-leviel.png" alt="Leviel" class="w-full h-full object-contain" onerror="this.style.display='none'">
                        </div>
                        <div>
                            <div class="font-heading font-black text-gray-900 text-base leading-none">Rohkris SMANSA</div>
                            <div class="text-brand-500 text-[9px] font-bold uppercase tracking-widest mt-0.5">${isNonMember ? 'Portal Publik' : 'Portal Leviel 25/26'}</div>
                        </div>
                    </div>
                </div>

                <nav class="flex-1 overflow-y-auto py-6 px-3 space-y-0.5">
                    <p class="px-3 text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Menu Utama</p>
                    ${menuItems.map(item => `
                    <a data-view="${item.view}" href="javascript:void(0)"
                       class="student-nav flex items-center gap-3 px-3 py-3 rounded-xl text-gray-500 hover:text-brand-base hover:bg-brand-50 font-semibold text-sm transition-all group">
                        <i class="ph-fill ${item.icon} text-xl group-hover:scale-110 transition-transform flex-shrink-0"></i>
                        <span>${item.label}</span>
                        ${item.view === 'announcements' && unreadAnns > 0 ? `<span class="ann-badge ml-auto w-5 h-5 rounded-full gradient-brand text-white text-[10px] font-black flex items-center justify-center">${unreadAnns}</span>` : ''}
                    </a>
                    `).join('')}

                    <!-- Section Specific Menus (Ketua/Wakil/Bendahara/Koord) -->
                    ${positionMenuItems.map(section => `
                    <div class="pt-4 mt-4 border-t border-gray-100">
                        <p class="px-3 text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                            <i class="ph-fill ${section.icon} text-brand-500/60"></i> ${section.section}
                        </p>
                        ${section.items.map(item => `
                        <a data-view="${item.view}" href="javascript:void(0)"
                           class="student-nav flex items-center gap-3 px-3 py-3 rounded-xl text-gray-500 hover:text-brand-base hover:bg-brand-50 font-semibold text-sm transition-all group">
                            <i class="ph-fill ${item.icon} text-xl group-hover:scale-110 transition-transform flex-shrink-0"></i>
                            <span>${item.label}</span>
                        </a>
                        `).join('')}
                    </div>
                    `).join('')}

                    ${isWC && !isNonMember ? `
                    <div class="pt-4 mt-4 border-t border-gray-100">
                        <p class="px-3 text-[10px] font-black text-blue-500/60 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                            <i class="ph-fill ph-shield-check"></i> WE CARE
                        </p>
                        ${wecareMenuItems.map(item => `
                        <a data-view="${item.view}" href="javascript:void(0)"
                           class="student-nav flex items-center gap-3 px-3 py-3 rounded-xl text-gray-500 hover:text-blue-600 hover:bg-blue-50 font-semibold text-sm transition-all group">
                            <i class="ph-fill ${item.icon} text-xl group-hover:scale-110 transition-transform flex-shrink-0"></i>
                            <span>${item.label}</span>
                        </a>
                        `).join('')}
                    </div>
                    ` : ''}
                </nav>

                <div class="p-4 ${isWC ? 'border-t border-white/6' : 'border-t border-gray-100'} flex-shrink-0 space-y-2">
                    <div class="flex items-center gap-3 px-2 py-2 cursor-pointer hover:bg-gray-50 rounded-xl transition-all" onclick="window.StudentView.loadView('profile')">
                        <img src="${user.avatar || AVATAR_FALLBACK}" class="w-9 h-9 rounded-full object-cover border-2 border-gray-100 flex-shrink-0">
                        <div class="min-w-0">
                            <div class="text-gray-900 font-bold text-sm leading-none truncate">${user.name}</div>
                            <div class="text-gray-400 text-xs mt-0.5 truncate">${isNonMember ? 'Siswa Umum' : (isWC ? user.title : user.class)}</div>
                        </div>
                    </div>
                    <button id="logout-btn" class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl ${isWC ? 'text-gray-500 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20' : 'text-gray-500 hover:text-red-500 hover:bg-red-50'} font-semibold text-sm transition-all group">
                        <i class="ph-bold ph-sign-out text-lg group-hover:-translate-x-1 transition-transform"></i> Keluar
                    </button>
                </div>
            </aside>

            <!-- Main -->
            <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
                <header class="h-[72px] bg-white border-b border-gray-100 flex items-center justify-between px-6 gap-4 flex-shrink-0">
                    <div class="flex items-center gap-4">
                        <button id="mobile-sidebar-btn" class="lg:hidden p-2 rounded-xl hover:bg-gray-100">
                            <i class="ph-bold ph-list text-xl text-gray-600"></i>
                        </button>
                        <div>
                            <h1 class="font-heading font-black text-lg text-gray-900" id="page-title">Beranda</h1>
                            <p class="text-gray-400 text-xs font-medium" id="page-sub">Selamat datang kembali 👋</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-3">
                        ${isWC ? `
                        <span class="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold">
                            <i class="ph-fill ph-shield-check"></i> PJ WE CARE
                        </span>
                        ` : ''}
                        <div class="relative">
                            <button id="notif-btn" class="relative p-2.5 rounded-xl hover:bg-gray-50 border border-gray-100 transition-colors focus:ring-2 focus:ring-brand-500/20">
                                <i class="ph-fill ph-bell text-xl text-gray-500"></i>
                                ${unreadNotifs > 0 ? `<span class="header-badge absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full gradient-brand badge-pulse border border-white"></span>` : ''}
                            </button>

                            <!-- Web Notification Dropdown -->
                            <div id="notif-dropdown" class="hidden absolute right-0 mt-2 w-80 sm:w-[340px] bg-white rounded-2xl shadow-xl border border-gray-200 z-50 overflow-hidden flex flex-col max-h-[450px]">
                                <div class="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                                    <h3 class="font-bold text-gray-900 flex items-center gap-2"><i class="ph-fill ph-bell-ringing text-brand-500"></i> Notifikasi Baru</h3>
                                    ${myWebNotifs.filter(n => !n.isRead).length > 0 ? `<button id="notif-mark-read" class="text-xs font-semibold text-brand-600 hover:text-brand-700">Tandai Dibaca</button>` : ''}
                                </div>
                                <div class="flex-1 overflow-y-auto">
                                    ${myWebNotifs.length === 0 ? `<div class="p-8 text-center text-gray-400 text-sm">Belum ada notifikasi</div>` : ''}
                                    ${myWebNotifs.slice(0, 10).map(n => `
                                        <div class="p-4 border-b border-gray-50 hover:bg-gray-50/80 transition-colors ${!n.isRead ? 'bg-brand-50/30' : ''} cursor-pointer notif-item" data-id="${n.id}" data-link="${n.link || '#dashboard'}">
                                            <div class="flex items-start gap-3">
                                                <div class="w-8 h-8 rounded-full ${n.type==='success'?'bg-emerald-100 text-emerald-600':(n.type==='error'?'bg-red-100 text-red-600':(n.type==='warning'?'bg-amber-100 text-amber-600':'bg-indigo-100 text-indigo-600'))} flex items-center justify-center flex-shrink-0 mt-0.5">
                                                    <i class="ph-bold ${n.type==='success'?'ph-check':(n.type==='error'?'ph-warning-circle':(n.type==='warning'?'ph-warning':'ph-info'))} text-sm"></i>
                                                </div>
                                                <div class="flex-1">
                                                    <h4 class="text-sm font-bold text-gray-900 leading-tight mb-1 ${!n.isRead ? 'text-brand-700' : ''}">${n.title}</h4>
                                                    <p class="text-[11px] text-gray-500 leading-relaxed mb-1.5 line-clamp-2">${n.message}</p>
                                                    <span class="text-[10px] font-semibold text-gray-400 font-mono">${new Date(n.date).toLocaleString('id-ID', {day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit'})}</span>
                                                </div>
                                                ${!n.isRead ? `<div class="w-2 h-2 rounded-full bg-brand-500 flex-shrink-0 mt-2"></div>` : ''}
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                                <div class="p-2 border-t border-gray-100 text-center bg-gray-50/50">
                                    <a href="javascript:void(0)" onclick="document.querySelector('[data-view=\\'announcements\\']')?.click(); document.getElementById('notif-dropdown').classList.add('hidden');" class="text-xs font-bold text-gray-500 hover:text-gray-700 p-2 block w-full text-center">Buka Papan Pengumuman</a>
                                </div>
                            </div>
                        </div>
                        <div class="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" onclick="StudentView.loadView('profile')">
                            <img src="${user.avatar || AVATAR_FALLBACK}" class="w-9 h-9 rounded-full object-cover border-2 border-gray-100">
                        </div>
                    </div>
                </header>

                <main id="student-content" class="flex-1 overflow-y-auto p-6 space-y-6">
                </main>
            </div>
        </div>
        `;
    },

    async afterRender() {
        this.user = Auth.getCurrentUser();
        this.isWC = this.user.isWeCare || this.user.role === 'admin' || ['Sekretaris 1', 'Sekretaris 2', 'Ketua'].includes(this.user.position);
        if (this.isWC) {
            this.students = Store.getStudentsByClass(this.user.wecareClass || this.user.class || 'X-1');
        }
        this.currentView = 'home';
        this.setupListeners();
        window.StudentView = this;
        this.loadView('home');

        if (typeof gsap !== 'undefined') {
            gsap.fromTo('#sidebar', { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'power3.out' });
        }
    },

    setupListeners() {
        document.getElementById('mobile-sidebar-btn')?.addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('open');
            document.getElementById('sidebar-overlay').classList.toggle('show');
        });

        document.querySelectorAll('.student-nav').forEach(link => {
            link.addEventListener('click', () => {
                const viewTarget = link.dataset.view;
                
                if (viewTarget === 'ai_secretary') {
                    window.location.hash = '#ai_secretary';
                    return;
                }

                document.querySelectorAll('.student-nav').forEach(l => {
                    l.classList.remove('bg-brand-50', 'text-brand-base', 'border-r-4', 'border-brand-500', 'bg-blue-50', 'text-blue-600', 'border-blue-500', 'bg-white/10', 'text-white');
                });
                const isBlue = link.classList.contains('hover:text-blue-600');
                if (isBlue) {
                    link.classList.add('bg-blue-50', 'text-blue-600', 'border-r-4', 'border-blue-500');
                } else {
                    link.classList.add('bg-brand-50', 'text-brand-base', 'border-r-4', 'border-brand-500');
                }
                this.loadView(viewTarget);
                document.getElementById('sidebar').classList.remove('open');
                document.getElementById('sidebar-overlay').classList.remove('show');
            });
        });

        document.getElementById('logout-btn').addEventListener('click', () => {
            Swal.fire({ title: 'Konfirmasi', text: 'Yakin ingin keluar?', icon: 'question', showCancelButton: true, confirmButtonColor: this.isWC ? '#2563eb' : '#8B0000' })
                .then(r => { if (r.isConfirmed) { Auth.logout(); window.location.hash = '#login'; } });
        });

        document.getElementById('notif-btn')?.addEventListener('click', () => {
             document.getElementById('notif-dropdown')?.classList.toggle('hidden');
        });

        // Close dropdown when clicked outside
        window.addEventListener('click', (e) => {
            const btn = document.getElementById('notif-btn');
            const menu = document.getElementById('notif-dropdown');
            if (btn && menu && !btn.contains(e.target) && !menu.contains(e.target)) {
                menu.classList.add('hidden');
            }
        });

        // Handle Notif Actions
        document.getElementById('notif-mark-read')?.addEventListener('click', () => {
            const myID = this.user.isRohkrisAnggota ? (this.user.id || this.user.position || '') : '';
            const myNotifs = Store.getNotifications(myID);
            myNotifs.forEach(n => Store.markNotificationRead(n.id));
            window.location.reload();
        });

        document.querySelectorAll('.notif-item').forEach(el => {
            el.addEventListener('click', () => {
                const id = el.dataset.id;
                const link = el.dataset.link;
                Store.markNotificationRead(id);
                document.getElementById('notif-dropdown')?.classList.add('hidden');
                if (link && link !== window.location.hash) {
                    window.location.hash = link;
                    setTimeout(() => window.location.reload(), 100);
                } else {
                    el.classList.remove('bg-brand-50/30');
                    el.querySelector('.bg-brand-500')?.remove();
                }
            });
        });

        // Activate first nav
        const firstNav = document.querySelector('.student-nav');
        if (firstNav) {
            firstNav.classList.add('bg-brand-50', 'text-brand-base', 'border-r-4', 'border-brand-500');
        }
    },

    updateUnreadCounts() {
        if (!this.user) return;
        const isNonMember = this.user.isRohkrisAnggota === false;
        const unreadAnns = isNonMember ? 0 : Store.getAnnouncements().filter(a => !(a.readBy || []).includes(this.user.id)).length;
        
        let unreadNotifs = unreadAnns;
        if (!isNonMember) {
            const myWebNotifs = Store.getNotifications(this.user.isRohkrisAnggota ? (this.user.id || this.user.position || '') : '');
            unreadNotifs += myWebNotifs.filter(n => !n.isRead).length;
        }

        const annNav = document.querySelector('[data-view="announcements"]');
        if (annNav) {
            let badge = annNav.querySelector('.ann-badge');
            if (unreadAnns > 0) {
                if (!badge) {
                    badge = document.createElement('span');
                    badge.className = 'ann-badge ml-auto w-5 h-5 rounded-full gradient-brand text-white text-[10px] font-black flex items-center justify-center';
                    annNav.appendChild(badge);
                }
                badge.textContent = unreadAnns;
            } else if (badge) {
                badge.remove();
            }
        }
        
        const notifBtn = document.getElementById('notif-btn');
        if (notifBtn) {
            let dot = notifBtn.querySelector('.header-badge');
            if (unreadNotifs > 0) {
                if (!dot) {
                    dot = document.createElement('span');
                    dot.className = 'header-badge absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full gradient-brand badge-pulse border border-white';
                    notifBtn.appendChild(dot);
                }
            } else if (dot) {
                dot.remove();
            }
        }
    },

    loadView(view) {
        this.currentView = view;
        const content = document.getElementById('student-content');
        const titles = {
            home: 'Beranda', events: 'Jadwal & Acara', prayer: 'Pokok Doa', announcements: 'Pengumuman',
            attendance: 'Input Presensi Ibadah', history: 'Riwayat Presensi', stats: 'Statistik Kelas',
            monitoring: 'Monitoring Internal', approval: 'Pusat Approval Ketua', finance: 'Manajemen Keuangan', division: 'Manajemen Divisi',
            feedback: 'Surat Aspirasi & Saran', devotional: 'Renungan Harian', leave: 'Pengajuan Izin Tidak Hadir',
            documents: 'Dokumen Resmi', qris: 'Persembahan Digital',
            manageleaves: 'Kelola Pengajuan Izin', permohonan: 'Pengajuan',
            koord_approval: 'Approval Divisi (Koordinator)', permohonan_ketua: 'Ajukan ke Pembina',
            profile: 'Profil Saya',
        };
        const subs = {
            home: 'Selamat datang kembali 👋', events: 'Daftar ibadah dan kegiatan Rohkris', prayer: 'Sampaikan pergumulanmu', announcements: 'Informasi terkini dari pengurus',
            attendance: `Kelas ${this.user.wecareClass || this.user.class} · ${new Date().toLocaleDateString('id-ID', {weekday:'long', day:'numeric', month:'long', year:'numeric'})}`,
            history: `Kelas ${this.user.wecareClass || this.user.class}`,
            stats: `Kelas ${this.user.wecareClass || this.user.class}`,
            monitoring: 'Pantau kemajuan program kerja seluruh divisi',
            approval: 'Verifikasi permohonan berjenjang — kamu titik keputusan tertinggi',
            koord_approval: 'Verifikasi permohonan dari anggota divisimu',
            finance: 'Kelola laporan kas dan pengeluaran Rohkris',
            division: `Kelola program kerja dan tugas divisi ${this.user.division}`,
            gallery: 'Manajemen Album Foto Google Drive',
            feedback: 'Sampaikan kritik, saran, atau aspirasi ke pengurus',
            devotional: 'Bacaan rohani harian untuk pertumbuhan imanmu',
            leave: 'Ajukan izin tidak hadir secara resmi dan transparan',
            documents: 'Unduh dokumen keuangan, proker, dan administrasi resmi',
            qris: 'Berikan persembahan secara digital yang aman dan transparan',
            manageleaves: 'Kelola dan verifikasi pengajuan izin dari anggota kelasmu',
            permohonan: 'Pembuatan dan pengajuan surat atau proposal resmi manajemen BPH',
            permohonan_ketua: 'Eskalasikan permohonan BPH yang memerlukan persetujuan Pembina',
            scanner: 'Lakukan absensi mandiri dengan scan QR ibadah hari ini',
            profile: 'Atur identitas dan pantau statistikmu',
        };
        document.getElementById('page-title').textContent = titles[view] || 'Dashboard';
        document.getElementById('page-sub').textContent = subs[view] || '';

        switch (view) {
            case 'home':             this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderHome();             this.bindHomeEvents(); break;
            case 'events':           this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderEvents();           this.bindEventsEvents(); break;
            case 'prayer':           this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderPrayer();           this.bindPrayerEvents(); break;
            case 'announcements':    this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderAnnouncements();    this.bindAnnEvents(); break;
            case 'feedback':         this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderFeedback();         this.bindFeedbackEvents(); break;
            case 'devotional':       this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderDevotional();       this.bindDevotionalEvents(); break;
            case 'leave':            this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderLeave();            this.bindLeaveEvents(); break;
            case 'documents':        this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderDocuments();        break;
            case 'qris':             this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderQris();             this.bindQrisEvents(); break;
            case 'permohonan':       this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderPermohonan();       this.bindPermohonanEvents(); break;
            case 'scanner':          
                this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); 
                content.innerHTML = `<div class="max-w-2xl mx-auto mt-6">${AttendanceSystem.renderScannerView()}</div>`; 
                AttendanceSystem.startScanner((qrData) => {
                    const result = AttendanceSystem.processQrResult(qrData, this.user);
                    Swal.fire({
                        icon: result.success ? 'success' : 'error',
                        title: result.success ? 'Berhasil' : 'Gagal',
                        text: result.message,
                        confirmButtonColor: '#8B0000'
                    }).then(() => {
                        if(result.success) this.loadView('home');
                    });
                });
                break;
            // WE CARE views
            case 'attendance':       content.innerHTML = this.renderAttendance();    this.bindAttendanceEvents(); break;
            case 'history':          this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderHistory();          break;
            case 'stats':            this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderStats();            break;
            case 'manageleaves':     this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderManageLeaves();    this.bindManageLeavesEvents(); break;
            // Position-Based Views
            case 'monitoring':       this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderMonitoring();       this.bindMonitoringEvents(); break;
            case 'approval':         this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderApproval();         this.bindApprovalEvents(); break;
            case 'koord_approval':   this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderKoordApproval();   this.bindKoordApprovalEvents(); break;
            case 'permohonan_ketua': this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderPermohonanKetua(); this.bindPermohonanKetuaEvents(); break;
            case 'finance':          this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderFinance();          this.bindFinanceEvents(); break;
            case 'division':         this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderDivision();         this.bindDivisionEvents(); break;
            case 'gallery':          this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderGallery();          this.bindGalleryEvents(); break;
            case 'profile':          this._stopMiniQrGenerator(); AttendanceSystem.stopScanner(); content.innerHTML = this.renderProfile();          this.bindProfileEvents(); break;
        }

        if (typeof gsap !== 'undefined') {
            gsap.fromTo('#student-content > *', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.07, ease: 'power2.out' });
        }
    },

    // ===== HOME =====
    renderHome() {
        const user = this.user;
        const events = Store.getPublicEvents().slice(0, 2);
        const anns = Store.getAnnouncements().slice(0, 2);
        const allAttendance = Store.getAllAttendance();
        const attendanceRate = allAttendance.filter(r => (r.presentIds || []).includes(user.id)).length;
        const totalSessions = allAttendance.length;
        const rate = totalSessions ? Math.round((attendanceRate / totalSessions) * 100) : 0;

        return `
        <!-- Quick Actions / Layanan Cepat -->
        <div class="space-y-4">
            <h3 class="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
                <i class="ph-fill ph-circles-four text-brand-500"></i> Layanan Cepat
            </h3>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <button onclick="document.querySelector('[data-view=scanner]')?.click()" class="bg-white p-5 rounded-3xl border border-brand-50 shadow-card hover:border-brand-200 transition-all flex flex-col items-center justify-center text-center group">
                    <div class="w-12 h-12 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center text-2xl mb-3 group-hover:scale-110 transition-transform"><i class="ph-fill ph-camera"></i></div>
                    <span class="text-xs font-black text-gray-900 uppercase tracking-widest leading-none">Scan<br>Absen</span>
                </button>
                <button onclick="document.querySelector('[data-view=qris]')?.click()" class="bg-white p-5 rounded-3xl border border-indigo-50 shadow-card hover:border-indigo-200 transition-all flex flex-col items-center justify-center text-center group">
                    <div class="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center text-2xl mb-3 group-hover:scale-110 transition-transform"><i class="ph-fill ph-qr-code"></i></div>
                    <span class="text-xs font-black text-gray-900 uppercase tracking-widest leading-none">Persembahan</span>
                </button>
                <button onclick="document.querySelector('[data-view=leave]')?.click()" class="bg-white p-5 rounded-3xl border border-red-50 shadow-card hover:border-red-200 transition-all flex flex-col items-center justify-center text-center group">
                    <div class="w-12 h-12 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center text-2xl mb-3 group-hover:scale-110 transition-transform"><i class="ph-fill ph-calendar-x"></i></div>
                    <span class="text-xs font-black text-gray-900 uppercase tracking-widest leading-none">Izin<br>Sakit/Absen</span>
                </button>
                <button onclick="document.querySelectorAll('.student-nav').forEach(l=>l.classList.remove('bg-brand-50','text-brand-base','border-r-4','border-brand-500','bg-blue-50','text-blue-600','border-blue-500','bg-white/10','text-white')); window.StudentView.loadView('profile')" class="bg-white p-5 rounded-3xl border border-gold-50 shadow-card hover:border-gold-200 transition-all flex flex-col items-center justify-center text-center group">
                    <div class="w-12 h-12 bg-gold-50 text-gold-600 rounded-2xl flex items-center justify-center text-2xl mb-3 group-hover:scale-110 transition-transform"><i class="ph-fill ph-user-circle"></i></div>
                    <span class="text-xs font-black text-gray-900 uppercase tracking-widest leading-none">Profil<br>Saya</span>
                </button>
            </div>
        </div>

        <div class="grid md:grid-cols-2 gap-6 pb-8">
            <!-- Upcoming Events Preview -->
            <div class="bg-white rounded-3xl border border-gray-100 shadow-card overflow-hidden">
                <div class="flex justify-between items-center p-6 border-b border-gray-100">
                    <h3 class="font-black text-gray-900 flex items-center gap-2"><i class="ph-fill ph-calendar-star text-brand-base"></i> Agenda Mendatang</h3>
                    <button class="text-brand-base text-[10px] font-black uppercase tracking-widest hover:underline" onclick="document.querySelector('[data-view=events]').click()">Lihat Semua</button>
                </div>
                <div class="divide-y divide-gray-100">
                    ${events.length === 0 ? '<p class="p-8 text-center text-xs text-gray-400 font-bold">Belum ada agenda terdaftar.</p>' : events.map(ev => {
                        const d = new Date(ev.date);
                        const isReg = (ev.registeredUsers || []).includes(user.id);
                        return `
                        <div class="flex items-center gap-4 p-5 hover:bg-gray-50/50 transition-all">
                            <div class="w-14 h-14 rounded-2xl gradient-brand flex flex-col items-center justify-center flex-shrink-0 text-white shadow-lg">
                                <span class="text-[10px] font-black uppercase tracking-tighter">${d.toLocaleString('id-ID',{month:'short'})}</span>
                                <span class="font-heading font-black text-2xl leading-none">${d.getDate()}</span>
                            </div>
                            <div class="flex-1 min-w-0">
                                <p class="font-black text-gray-900 text-sm truncate uppercase tracking-tight">${ev.title}</p>
                                <p class="text-gray-400 text-[11px] font-bold flex items-center gap-1.5 mt-0.5"><i class="ph-bold ph-map-pin"></i> ${ev.location}</p>
                            </div>
                            <i class="ph-bold ph-caret-right text-gray-300"></i>
                        </div>`;
                    }).join('')}
                </div>
            </div>

            <!-- Recent Announcements Preview -->
            <div class="bg-white rounded-3xl border border-gray-100 shadow-card overflow-hidden">
                <div class="flex justify-between items-center p-6 border-b border-gray-100">
                    <h3 class="font-black text-gray-900 flex items-center gap-2"><i class="ph-fill ph-megaphone-simple text-blue-500"></i> Info & Kabar</h3>
                    <button class="text-brand-base text-[10px] font-black uppercase tracking-widest hover:underline" onclick="document.querySelector('[data-view=announcements]').click()">Lihat Semua</button>
                </div>
                <div class="divide-y divide-gray-100">
                    ${anns.length === 0 ? '<p class="p-8 text-center text-xs text-gray-400 font-bold">Tidak ada pengumuman baru.</p>' : anns.map(a => {
                        const isRead = (a.readBy || []).includes(user.id);
                        return `
                        <div class="flex items-start gap-4 p-5 ${!isRead ? 'bg-blue-50/20' : ''} hover:bg-gray-50 transition-all">
                            <div class="w-10 h-10 rounded-xl ${!isRead ? 'bg-blue-500 text-white shadow-glow-blue' : 'bg-gray-100 text-gray-400'} flex items-center justify-center flex-shrink-0 text-lg">
                                <i class="ph-fill ph-megaphone-simple"></i>
                            </div>
                            <div class="min-w-0">
                                <p class="font-black text-gray-900 text-sm truncate uppercase tracking-tight">${a.title}</p>
                                <p class="text-gray-400 text-[11px] font-bold line-clamp-1 mt-0.5">${a.content}</p>
                            </div>
                        </div>`;
                    }).join('')}
                </div>
            </div>
        </div>

        <!-- Spiritual Focus Section -->
        <div class="grid grid-cols-1 md:grid-cols-12 gap-6 pb-4">
             <div class="md:col-span-8 group relative overflow-hidden rounded-[2.5rem] p-10 cursor-pointer transition-all hover:shadow-2xl" 
                  style="background: linear-gradient(135deg, #1a0500 0%, #3B0000 100%);"
                  onclick="document.querySelector('[data-view=prayer]').click()">
                <div class="absolute -top-12 -right-12 w-48 h-48 bg-gold-400/10 rounded-full blur-[60px] group-hover:bg-gold-400/20 transition-all"></div>
                <div class="absolute -bottom-12 -left-12 w-32 h-32 bg-brand-base/20 rounded-full blur-[40px]"></div>
                
                <div class="relative z-10 flex flex-col h-full justify-between gap-8">
                    <div class="flex items-start justify-between w-full">
                        <div class="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl shadow-lg">
                            <i class="ph-fill ph-cross text-gold-400 animate-float"></i>
                        </div>
                        <span class="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[9px] font-black text-gold-400 uppercase tracking-widest">Ruang Pokok Doa</span>
                    </div>
                    <div>
                        <h3 class="font-heading font-black text-3xl text-white mb-2 italic">"Datanglah & Berdoalah"</h3>
                        <p class="text-white/40 text-sm font-medium leading-relaxed max-w-sm">Dunia mungkin berisik, tapi dalam doa ada ketenangan. Sampaikan pergumulanmu kepada Tuhan dan mari kita mendoakan bersama.</p>
                        <div class="mt-6 flex items-center gap-2 text-gold-500 font-black text-[10px] uppercase tracking-widest">
                            Mulai Menulis <i class="ph-bold ph-arrow-right group-hover:translate-x-1 transition-transform"></i>
                        </div>
                    </div>
                </div>
            </div>

            <div class="md:col-span-4 space-y-4">
                 <div class="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-card flex flex-col items-center justify-center text-center group active:scale-95 transition-all cursor-pointer h-full" onclick="window.StudentView.loadView('profile')">
                    <div class="w-20 h-20 rounded-full border-4 border-gray-50 p-1 mb-4 relative">
                        <img src="${user.avatar || AVATAR_FALLBACK}" class="w-full h-full rounded-full object-cover">
                        <div class="absolute -bottom-1 -right-1 w-7 h-7 bg-green-500 border-4 border-white rounded-full flex items-center justify-center"><i class="ph-fill ph-check text-[10px] text-white"></i></div>
                    </div>
                    <div class="space-y-1">
                        <h4 class="font-black text-gray-900 leading-tight">${user.name.split(' ')[0]}</h4>
                        <p class="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">${user.class || user.wecareClass || user.title || '-'}</p>
                    </div>
                    <div class="mt-6 pt-6 border-t border-gray-50 w-full">
                        <div class="flex justify-between items-center mb-1">
                            <span class="text-[9px] font-black text-gray-400 uppercase tracking-widest">Lvl. Impact</span>
                            <span class="text-[9px] font-black text-brand-600 uppercase tracking-widest">${user.attendanceCount || 0} Ibadah</span>
                        </div>
                        <div class="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                            <div class="bg-brand-500 h-full w-[${Math.min(100, (user.attendanceCount||0)*5)}%]"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        `;
    },

    bindHomeEvents() {},

    // ===== EVENTS =====
    renderEvents() {
        const events = Store.getPublicEvents();
        const user = this.user;

        if (events.length === 0) return `
        <div class="bg-white rounded-3xl border border-gray-100 shadow-card p-16 text-center">
            <div class="w-16 h-16 bg-brand-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <i class="ph-fill ph-calendar-star text-3xl text-brand-300"></i>
            </div>
            <p class="font-bold text-gray-600 mb-1">Belum ada agenda</p>
            <p class="text-gray-400 text-sm">Jadwal kegiatan akan muncul di sini.</p>
        </div>`;

        return `
        <div class="space-y-4">
            ${events.map(ev => {
                const d = new Date(ev.date);
                const isReg = (ev.registeredUsers || []).some(u => (typeof u === 'object' ? u.id : u) === user.id);
                const isFull = (ev.registeredUsers || []).length >= ev.maxCapacity;
                const typeColors = {
                    ibadah: 'from-brand-base to-brand-500',
                    retreat: 'from-gold-600 to-gold-400',
                    PA: 'from-blue-600 to-blue-400',
                    rapat: 'from-gray-700 to-gray-500'
                };
                const typeLabel = { ibadah:'Ibadah', retreat:'Retreat', PA:'Pendalaman Alkitab', rapat:'Rapat' };

                return `
                <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden hover-lift">
                    <div class="h-1.5 bg-gradient-to-r ${typeColors[ev.type] || typeColors.rapat}"></div>
                    <div class="p-6">
                        <div class="flex flex-col sm:flex-row sm:items-start gap-4">
                            <div class="flex items-start gap-4 flex-1">
                                <div class="w-14 h-14 rounded-2xl flex flex-col items-center justify-center flex-shrink-0 bg-gradient-to-br ${typeColors[ev.type]} text-white shadow">
                                    <span class="text-[10px] font-bold uppercase">${d.toLocaleString('id-ID',{month:'short'})}</span>
                                    <span class="font-heading font-black text-2xl leading-none">${d.getDate()}</span>
                                </div>
                                <div class="flex-1">
                                    <div class="flex items-center gap-2 flex-wrap mb-1">
                                        <h3 class="font-bold text-gray-900 text-lg">${ev.title}</h3>
                                        <span class="px-2 py-0.5 text-[10px] font-black rounded-full border ${isReg ? 'bg-green-50 text-green-600 border-green-200' : isFull ? 'bg-red-50 text-red-600 border-red-200' : 'bg-gray-50 text-gray-500 border-gray-200'}">${isReg ? '✓ Terdaftar' : isFull ? 'Penuh' : typeLabel[ev.type] || ev.type}</span>
                                    </div>
                                    <p class="text-gray-500 text-sm mb-3 line-clamp-2">${ev.description}</p>
                                    <div class="flex items-center gap-4 text-xs text-gray-400 font-medium flex-wrap">
                                        <span class="flex items-center gap-1"><i class="ph-fill ph-map-pin text-brand-base"></i>${ev.location}</span>
                                        <span class="flex items-center gap-1"><i class="ph-fill ph-clock text-blue-500"></i>${d.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})} WIB</span>
                                        <span class="flex items-center gap-1"><i class="ph-fill ph-users text-green-500"></i>${(ev.registeredUsers || []).length}/${ev.maxCapacity} Peserta</span>
                                    </div>
                                </div>
                            </div>
                            <!-- Buttons - rata kanan -->
                            <div class="flex sm:flex-col gap-2 flex-shrink-0 justify-end sm:justify-start">
                                <button class="detail-btn px-4 py-2.5 bg-gray-900 text-white font-bold text-xs rounded-xl hover:bg-black transition-all flex items-center gap-1.5" data-id="${ev.id}">
                                    <i class="ph-bold ph-info"></i> Detail
                                </button>
                                ${isReg
                                    ? `<button class="unregister-btn px-4 py-2.5 bg-gray-100 text-gray-700 font-bold text-xs rounded-xl hover:bg-red-50 hover:text-red-600 transition-colors flex items-center gap-1.5" data-id="${ev.id}">
                                            <i class="ph-bold ph-calendar-x"></i> Batalkan
                                       </button>`
                                    : isFull
                                    ? `<button class="px-4 py-2.5 bg-gray-100 text-gray-400 font-bold text-xs rounded-xl cursor-not-allowed" disabled>Penuh</button>`
                                    : `<button class="register-btn px-4 py-2.5 gradient-brand text-white font-bold text-xs rounded-xl hover:shadow-glow-red transition-all flex items-center gap-1.5" data-id="${ev.id}">
                                             <i class="ph-bold ph-calendar-check"></i> Daftar
                                       </button>`
                                }
                            </div>
                        </div>
                    </div>
                </div>
                `;
            }).join('')}
        </div>
        `;
    },

    bindEventsEvents() {
        const user = this.user;

        document.querySelectorAll('.register-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                btn.disabled = true;
                btn.innerHTML = '<i class="ph-bold ph-spinner animate-spin"></i>';
                setTimeout(() => {
                    const result = Store.registerForEvent(parseInt(btn.dataset.id), user.id);
                    if (result === 'success') {
                        Swal.fire({ icon: 'success', title: 'Pendaftaran Berhasil!', text: 'Kamu telah tercatat sebagai peserta.', confirmButtonColor: '#8B0000', timer: 2000, showConfirmButton: false });
                        setTimeout(() => this.loadView('events'), 2100);
                    } else {
                        Swal.fire({ icon: 'info', title: 'Info', text: result === 'full' ? 'Kapasitas acara sudah penuh.' : 'Kamu sudah mendaftar acara ini.', confirmButtonColor: '#8B0000' });
                        btn.disabled = false;
                        btn.innerHTML = '<i class="ph-bold ph-calendar-check"></i> Daftar 1 Klik';
                    }
                }, 600);
            });
        });

        document.querySelectorAll('.unregister-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                Swal.fire({
                    title: 'Batalkan Pendaftaran?',
                    text: 'Kamu akan dihapus dari daftar peserta acara ini.',
                    icon: 'warning', showCancelButton: true,
                    confirmButtonColor: '#dc2626', confirmButtonText: 'Ya, Batalkan'
                }).then(r => {
                    if (r.isConfirmed) {
                        Store.unregisterFromEvent(parseInt(btn.dataset.id), this.user.id);
                        this.loadView('events');
                    }
                });
            });
        });

        document.querySelectorAll('.detail-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.showEventDetails(parseInt(btn.dataset.id));
            });
        });
    },

    showEventDetails(eventId) {
        const ev = Store.getPublicEvents().find(e => e.id === eventId);
        if(!ev) return;
        const users = Store.getUsers();
        const registered = (ev.registeredUsers || []).map(id => users.find(u => u.id === id)).filter(Boolean);

        Swal.fire({
            title: ev.title,
            html: `
                <div class="text-left space-y-6">
                    <div class="p-5 bg-gray-50 rounded-[2rem] border border-gray-100">
                        <p class="text-xs text-gray-500 leading-relaxed font-bold italic">"${ev.description}"</p>
                    </div>
                    
                    <div>
                        <h4 class="text-[10px] font-black text-gray-900 uppercase tracking-widest mb-3 flex items-center gap-2">
                            <i class="ph-fill ph-users text-brand-600"></i> Daftar Peserta (${registered.length})
                        </h4>
                        <div class="max-h-60 overflow-y-auto pr-2 space-y-2">
                            ${registered.length === 0 ? '<p class="text-xs text-gray-400 text-center py-4 font-bold">Belum ada peserta terdaftar.</p>' : 
                                registered.map(r => `
                                <div class="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-2xl shadow-sm">
                                    <img src="${r.avatar || AVATAR_FALLBACK}" class="w-9 h-9 rounded-xl object-cover border border-gray-50">
                                    <div class="min-w-0">
                                        <p class="text-xs font-black text-gray-900 truncate">${r.name}</p>
                                        <p class="text-[9px] font-bold text-brand-600 uppercase tracking-tighter">${r.class || '-'}</p>
                                    </div>
                                </div>
                                `).join('')
                            }
                        </div>
                    </div>
                </div>
            `,
            confirmButtonText: 'Mengerti',
            confirmButtonColor: '#1f2937',
            width: '32rem'
        });
    },

    // ===== PRAYER =====
    renderPrayer() {
        const prayers = Store.getPrayers();
        const categories = ['Kesehatan', 'Keluarga', 'Studi', 'Pelayanan', 'Pergumulan Pribadi', 'Lainnya'];
        const canViewList = this.user.role === 'admin' || this.user.division === 'Diakonia' || this.user.position === 'Admin';
        return `
        <div class="max-w-2xl mx-auto space-y-5">
            <!-- Submit Form - Beautiful Redesign -->
            <div class="relative overflow-hidden rounded-3xl" style="background: linear-gradient(135deg, #0f0a00 0%, #1a0500 40%, #2d0800 70%, #1a1a0a 100%); border: 1px solid rgba(212,175,55,0.2);">
                <!-- Decorative elements -->
                <div class="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10" style="background: radial-gradient(circle, #D4AF37, transparent); transform: translate(30%, -30%);"></div>
                <div class="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-10" style="background: radial-gradient(circle, #8B0000, transparent); transform: translate(-30%, 30%);"></div>
                <div class="absolute top-1/2 right-8 text-7xl opacity-5 font-serif select-none" style="-webkit-text-fill-color: #D4AF37;">✝</div>

                <div class="relative z-10 p-6 sm:p-8">
                    <!-- Header -->
                    <div class="flex items-start gap-4 mb-6">
                        <div class="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0" style="background: linear-gradient(135deg, rgba(212,175,55,0.25), rgba(212,175,55,0.1)); border: 1px solid rgba(212,175,55,0.3);">
                            <i class="ph-bold ph-cross animate-float" style="color: #D4AF37;"></i>
                        </div>
                        <div>
                            <h3 class="font-heading font-black text-2xl text-white leading-tight">Sampaikan Pokok Doamu</h3>
                            <p class="text-sm mt-1" style="color: rgba(212,175,55,0.7);">
                                <i class="ph-fill ph-cross text-xs"></i>
                                &nbsp;Tim Rohkris mendoakanmu setiap hari
                            </p>
                        </div>
                    </div>

                    <!-- Bible verse -->
                    <div class="rounded-2xl p-4 mb-5" style="background: rgba(212,175,55,0.08); border: 1px solid rgba(212,175,55,0.15);">
                        <p class="text-sm italic leading-relaxed" style="color: rgba(255,255,255,0.7);">"Janganlah hendaknya kamu kuatir tentang apa pun juga, tetapi nyatakanlah dalam segala hal keinginanmu kepada Allah dalam doa dan permohonan dengan ucapan syukur."</p>
                        <p class="text-xs mt-2 font-bold" style="color: #D4AF37;">— Filipi 4:6</p>
                    </div>

                    <!-- Form -->
                    <form id="prayer-form" class="space-y-4">
                        <!-- Category Pills -->
                        <div>
                            <p class="text-xs font-bold uppercase tracking-widest mb-2" style="color: rgba(255,255,255,0.4);">Kategori Doa</p>
                            <div class="flex flex-wrap gap-2" id="prayer-categories">
                                ${categories.map((cat, i) => `
                                <button type="button" class="prayer-cat px-3 py-1.5 rounded-full text-xs font-bold transition-all ${i===0 ? 'cat-selected' : ''}" 
                                    style="${i===0 ? 'background: linear-gradient(135deg, #D4AF37, #EDD06B); color: #0f0a00;' : 'background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.6); border: 1px solid rgba(255,255,255,0.1);'}"
                                    data-cat="${cat}">${cat}</button>`).join('')}
                            </div>
                            <input type="hidden" id="prayer-category" value="${categories[0]}">
                        </div>

                        <!-- Textarea -->
                        <div class="relative">
                            <textarea id="prayer-text" rows="5" 
                                placeholder="Ceritakan pergumulan atau pokok doa yang ingin kamu sampaikan... Allah mendengar setiap doamu 🙏"
                                class="w-full px-4 py-4 rounded-2xl text-sm resize-none focus:outline-none transition-all"
                                style="background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.1); color: white;"
                                maxlength="500"
                                oninput="document.getElementById('prayer-char-count').textContent=this.value.length"></textarea>
                            <div class="absolute bottom-3 right-3 text-xs" style="color: rgba(255,255,255,0.3);">
                                <span id="prayer-char-count">0</span>/500
                            </div>
                        </div>

                        <!-- Anonymous toggle & Submit -->
                        <div class="flex items-center justify-between flex-wrap gap-3">
                            <label class="flex items-center gap-3 cursor-pointer group">
                                <div class="relative">
                                    <input type="checkbox" id="anonymous-check" class="sr-only">
                                    <div id="anon-toggle-track" class="w-11 h-6 rounded-full transition-all" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);">
                                        <div id="anon-toggle-thumb" class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300"></div>
                                    </div>
                                </div>
                                <span class="text-sm transition-colors" style="color: rgba(255,255,255,0.5);">
                                    <i class="ph-fill ph-user-minus text-xs mr-1"></i>Kirim Anonim
                                </span>
                            </label>
                            <button type="submit" class="flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-sm transition-all hover:-translate-y-0.5" style="background: linear-gradient(135deg, #D4AF37, #EDD06B); color: #0f0a00; box-shadow: 0 4px 20px rgba(212,175,55,0.3);">
                                <i class="ph-bold ph-paper-plane-tilt"></i> Kirim Pokok Doa
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            ${canViewList ? `
            <!-- Prayer Stats Bar (Hanya Admin / Diakonia) -->
            <div class="grid grid-cols-3 gap-3">
                ${[
                    { icon: 'ph-cross', val: prayers.length, label: 'Total Doa', color: '#D4AF37' },
                    { icon: 'ph-users-three', val: prayers.filter(p=>!p.isAnonymous).length, label: 'Pengirim', color: '#60a5fa' },
                    { icon: 'ph-shield-star', val: prayers.filter(p=>p.isAnonymous).length, label: 'Anonim', color: '#a78bfa' },
                ].map(s => `
                <div class="rounded-2xl p-4 text-center" style="background: white; border: 1px solid #f3f4f6; box-shadow: 0 4px 24px rgba(0,0,0,0.06);">
                    <div class="text-2xl mb-1" style="color:${s.color};"><i class="ph-fill ${s.icon}"></i></div>
                    <div class="font-heading font-black text-xl text-gray-900">${s.val}</div>
                    <div class="text-xs text-gray-400 font-medium mt-0.5">${s.label}</div>
                </div>`).join('')}
            </div>

            <!-- Prayer List (Hanya Admin / Diakonia) -->
            <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                <div class="p-5 border-b border-gray-100 flex items-center justify-between">
                    <h3 class="font-bold text-gray-900 flex items-center gap-2">
                        <i class="ph-fill ph-list-bullets text-brand-base"></i> Pokok Doa Bersama
                        <span class="w-6 h-6 rounded-full gradient-brand text-white text-xs flex items-center justify-center font-black">${prayers.length}</span>
                    </h3>
                    <span class="text-xs text-gray-400 font-medium">Semua doa sudah terjawab ✝</span>
                </div>
                <div class="divide-y divide-gray-100" id="prayer-list">
                    ${this.renderPrayerList(prayers)}
                </div>
            </div>
            ` : `
            <div class="text-center py-6">
                <p class="text-xs font-bold text-gray-400 uppercase tracking-widest"><i class="ph-fill ph-lock-key"></i> Daftar Doa Terjaga Privasinya</p>
                <p class="text-xs text-gray-500 mt-1">Hanya pengurus Divisi Diakonia dan Admin yang dapat melihat pokok doamu.</p>
            </div>
            `}
        </div>
        `;
    },

    renderPrayerList(prayers) {
        if (!prayers.length) return `
        <div class="p-12 text-center">
            <div class="w-16 h-16 rounded-full gradient-brand flex items-center justify-center text-3xl mx-auto mb-4 text-white">
                <i class="ph-bold ph-cross"></i>
            </div>
            <p class="font-bold text-gray-700 mb-1">Belum ada pokok doa</p>
            <p class="text-gray-400 text-sm">Jadilah yang pertama menyampaikan doamu! 🙏</p>
        </div>`;
        return prayers.map(p => `
        <div class="p-5 flex gap-4 hover:bg-gray-50 transition-colors">
            <div class="w-10 h-10 rounded-full gradient-brand flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                ${p.isAnonymous ? '<i class="ph-fill ph-user-minus text-xs"></i>' : p.name.charAt(0)}
            </div>
            <div>
                <p class="font-semibold text-gray-900 text-sm mb-0.5">${p.isAnonymous ? 'Anonim' : p.name}</p>
                <p class="text-gray-600 text-sm leading-relaxed">${p.request}</p>
                <p class="text-gray-400 text-xs mt-2">${new Date(p.createdAt).toLocaleDateString('id-ID', {dateStyle:'long'})}</p>
            </div>
        </div>
        `).join('');
    },

    bindPrayerEvents() {
        const user = this.user;

        // Category pill selection
        document.querySelectorAll('.prayer-cat').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.prayer-cat').forEach(b => {
                    b.style.background = 'rgba(255,255,255,0.08)';
                    b.style.color = 'rgba(255,255,255,0.6)';
                    b.style.border = '1px solid rgba(255,255,255,0.1)';
                });
                btn.style.background = 'linear-gradient(135deg, #D4AF37, #EDD06B)';
                btn.style.color = '#0f0a00';
                btn.style.border = 'none';
                document.getElementById('prayer-category').value = btn.dataset.cat;
            });
        });

        // Custom anonymous toggle
        const anonCheck = document.getElementById('anonymous-check');
        const anonTrack = document.getElementById('anon-toggle-track');
        const anonThumb = document.getElementById('anon-toggle-thumb');
        if (anonCheck && anonTrack && anonThumb) {
            const anonLabel = anonCheck.closest('label');
            anonLabel?.addEventListener('click', () => {
                anonCheck.checked = !anonCheck.checked;
                if (anonCheck.checked) {
                    anonTrack.style.background = 'linear-gradient(135deg, #D4AF37, #EDD06B)';
                    anonTrack.style.border = 'none';
                    anonThumb.style.transform = 'translateX(20px)';
                } else {
                    anonTrack.style.background = 'rgba(255,255,255,0.1)';
                    anonTrack.style.border = '1px solid rgba(255,255,255,0.2)';
                    anonThumb.style.transform = 'translateX(0)';
                }
            });
        }

        document.getElementById('prayer-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = document.getElementById('prayer-text').value.trim();
            const isAnonymous = document.getElementById('anonymous-check').checked;
            const category = document.getElementById('prayer-category')?.value || 'Lainnya';
            if (!text) {
                Swal.fire({ icon: 'warning', title: 'Isi pokok doa terlebih dahulu!', timer: 1500, showConfirmButton: false });
                return;
            }
            if (text.length < 10) {
                Swal.fire({ icon: 'warning', title: 'Doa terlalu singkat', text: 'Ceritakan lebih lengkap agar tim doa dapat mendoakanmu.', timer: 2000, showConfirmButton: false });
                return;
            }
            Store.addPrayerRequest({ userId: user.id, name: user.name, request: text, isAnonymous, category });
            document.getElementById('prayer-text').value = '';
            document.getElementById('prayer-char-count').textContent = '0';
            document.getElementById('prayer-list').innerHTML = this.renderPrayerList(Store.getPrayers());
            // Update stats
            const prayers = Store.getPrayers();
            Swal.fire({
                icon: 'success',
                title: 'Pokok Doa Terkirim! 🙏',
                html: `<p class="text-gray-600 text-sm">Tuhan Yesus mendengar doamu.<br>Tim doa Rohkris akan mendoakanmu dengan setia.</p>`,
                confirmButtonColor: '#8B0000',
                confirmButtonText: 'Amin 🙏',
                timer: 3000,
            });
        });
    },

    // ===== ANNOUNCEMENTS =====
    renderAnnouncements() {
        const anns = Store.getAnnouncements();
        const userId = this.user.id;
        return `
        <div class="space-y-3">
            ${anns.map(a => {
                const isRead = (a.readBy || []).includes(userId);
                return `
                <div class="bg-white rounded-2xl border ${!isRead ? 'border-brand-base/30 bg-brand-50/30' : 'border-gray-100'} shadow-card overflow-hidden">
                    <div class="p-5 flex gap-4">
                        <div class="w-10 h-10 rounded-xl ${!isRead ? 'gradient-brand' : 'bg-gray-100'} flex items-center justify-center flex-shrink-0">
                            <i class="ph-fill ${a.isPinned ? 'ph-push-pin' : 'ph-megaphone-simple'} ${!isRead ? 'text-white' : 'text-gray-400'} text-lg"></i>
                        </div>
                        <div class="flex-1 min-w-0">
                            <div class="flex items-center gap-2 flex-wrap mb-2">
                                ${a.isPinned ? '<span class="text-[10px] font-black px-2 py-0.5 gradient-brand text-white rounded-full uppercase tracking-wider">📌 Pin</span>' : ''}
                                ${!isRead ? '<span class="text-[10px] font-black px-2 py-0.5 bg-blue-600 text-white rounded-full uppercase">Baru</span>' : ''}
                                <span class="text-[10px] font-bold px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">${a.category}</span>
                            </div>
                            <h4 class="font-bold text-gray-900 mb-2">${a.title}</h4>
                            <p class="text-gray-600 text-sm leading-relaxed">${a.content}</p>
                            <div class="flex items-center justify-between mt-4 flex-wrap gap-2">
                                <p class="text-gray-400 text-xs">oleh <span class="font-semibold">${a.author}</span> · ${new Date(a.createdAt).toLocaleDateString('id-ID', {dateStyle:'medium'})}</p>
                            </div>
                        </div>
                    </div>
                </div>
                `;
            }).join('')}
        </div>
        `;
    },

    bindAnnEvents() {
        const userId = this.user.id;
        const hasUnread = Store.getAnnouncements().some(a => !(a.readBy || []).includes(userId));
        
        if (hasUnread) {
            Store.markAllAnnouncementsRead(userId);
            this.updateUnreadCounts();
        }
    },

    // ===== FEEDBACK (Surat Aspirasi) =====
    renderFeedback() {
        return `
        <div class="max-w-2xl mx-auto space-y-5">
            <div class="verse-banner rounded-2xl p-8" style="background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%);">
                <div class="relative z-10">
                    <div class="flex items-center gap-3 mb-5">
                        <div class="w-12 h-12 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-white text-2xl">
                            <i class="ph-fill ph-envelope-simple-open animate-float"></i>
                        </div>
                        <div>
                            <h3 class="font-heading font-black text-xl text-white">Kotak Kritik & Saran</h3>
                            <p class="text-blue-100 text-xs">Suaramu penting untuk kemajuan Rohkris SMANSA.</p>
                        </div>
                    </div>
                    <form id="feedback-form" class="space-y-4">
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="text-blue-100 text-xs font-bold mb-1 block">Kategori</label>
                                <select id="fb-category" class="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white text-sm focus:outline-none focus:border-white/50 form-select appearance-none">
                                    <option value="Acara" class="text-gray-900">Acara & Ibadah</option>
                                    <option value="Pelayanan" class="text-gray-900">Pelayanan Pengurus</option>
                                    <option value="Fasilitas" class="text-gray-900">Fasilitas & Media</option>
                                    <option value="Lainnya" class="text-gray-900">Lain-lain</option>
                                </select>
                            </div>
                        </div>
                        <textarea id="fb-text" rows="5" placeholder="Tuliskan aspirasi, kritik, atau saran yang membangun..."
                            class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-200 text-sm resize-none focus:outline-none focus:border-white/50 transition-colors"></textarea>
                        
                        <div class="flex items-center justify-between flex-wrap gap-3">
                            <label class="flex items-center gap-2 cursor-pointer text-blue-100 text-sm hover:text-white transition-colors">
                                <input type="checkbox" id="fb-anonymous" class="w-4 h-4 rounded accent-blue-500" checked>
                                <span>Kirim Anonim (Identitas Dirahasiakan)</span>
                            </label>
                            <button type="submit" class="flex items-center gap-2 px-6 py-2.5 bg-white text-blue-900 font-black text-sm rounded-xl shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
                                <i class="ph-bold ph-paper-plane-tilt"></i> Kirim Surat
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-card text-center">
                <i class="ph-fill ph-shield-check text-4xl text-green-500 mb-3 block"></i>
                <h4 class="font-bold text-gray-900 mb-2">Aman dan Rahasia</h4>
                <p class="text-gray-500 text-xs max-w-sm mx-auto leading-relaxed">
                    Setiap saran yang masuk melalui portal ini akan dibaca langsung oleh pembina dan pengurus inti untuk dievaluasi pada rapat bulanan.
                </p>
            </div>
            </div>
        </div>
        `;
    },

    bindFeedbackEvents() {
        document.getElementById('feedback-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = document.getElementById('fb-text').value.trim();
            if (!text) {
                Swal.fire({ icon: 'warning', title: 'Isi pesan terlebih dahulu!', timer: 1500, showConfirmButton: false });
                return;
            }
            
            // Simulasikan pengiriman ke server
            Swal.fire({
                title: 'Mengirim...',
                allowOutsideClick: false,
                didOpen: () => { Swal.showLoading(); }
            });

            setTimeout(() => {
                document.getElementById('fb-text').value = '';
                Swal.fire({ 
                    icon: 'success', 
                    title: 'Aspirasi Terkirim!', 
                    text: 'Terima kasih atas saran dan masukanmu untuk memajukan Rohkris SMANSA Batam. Tuhan Yesus memberkati!', 
                    confirmButtonColor: '#1e3a8a' 
                });
            }, 800);
        });
    },

    // ===================================================================
    //  WE CARE FEATURES — Only accessible if user.isWeCare === true
    // ===================================================================

    renderAttendance() {
        if (!this.isWC) return '<p class="text-gray-500">Anda tidak memiliki akses ke fitur ini.</p>';

        const targetClass = this.user.wecareClass || this.user.class;
        const todayStr = new Date().toISOString().split('T')[0];
        const existingRecord = Store.getAttendanceByClass(targetClass).find(a => a.date === todayStr);
        const alreadySubmitted = existingRecord && existingRecord.submittedBy !== 'System (QR)';
        const dateLabel = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

        // If already submitted – show summary + PDF download
        if (alreadySubmitted) {
            const absentNames = existingRecord.absentIds
                .map(id => this.students.find(s => s.id === id)?.name || '')
                .filter(Boolean);
            return AttendanceSystem.renderSubmittedState(targetClass, dateLabel, existingRecord, absentNames);
        }

        // Build tabbed UI
        const canGenerateQR = this.user.role === 'admin' || (this.user.position && this.user.position.includes('Sekretaris'));
        const classOptions = ['X','XI','XII'].map(grade => [1,2,3,4,5,6,7,8,9,10,11,12].map(c => `<option value="${grade}-${c}" ${targetClass === grade+'-'+c ? 'selected' : ''}>Kelas ${grade}-${c}</option>`).join('')).join('');

        return `
        <div class="space-y-5" id="wc-attendance-wrapper">

            <!-- Wecare Backup Selector -->
            ${canGenerateQR || this.user.position === 'Ketua' ? `
            <div class="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                <i class="ph-fill ph-users-three text-brand-500 text-3xl"></i>
                <div class="flex-1">
                    <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest">Panel Khusus Admin (Backup We Care)</p>
                    <select id="wecare-class-select" class="form-select w-full bg-gray-50 border-gray-200 rounded-xl text-sm font-bold py-2 mt-1">
                        <option value="" disabled>Pilih Kelas...</option>
                        ${classOptions}
                    </select>
                </div>
            </div>` : ''}

            <!-- Tab Buttons -->
            <div class="flex flex-wrap gap-2 p-1 bg-white rounded-2xl border border-gray-100 shadow-card">
                <button class="attn-tab flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all bg-blue-600 text-white shadow" data-tab="input">
                    <i class="ph-fill ph-check-square-offset"></i> <span class="hidden sm:inline">Input</span> Presensi
                </button>

                ${canGenerateQR ? `
                <button class="attn-tab flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all text-gray-500 hover:bg-gray-50" data-tab="generate">
                    <i class="ph-fill ph-projector-screen"></i> <span class="hidden sm:inline">Generate</span> QR Proyektor
                </button>` : ''}
            </div>

            <!-- Tab Content: Input Presensi -->
            <div id="tab-input" class="tab-content">
                ${AttendanceSystem.renderWecareAttendance(this.user, this.students)}
            </div>



            <!-- Tab Content: QR Generator for Projector -->
            <div id="tab-generate" class="tab-content hidden">
                <div class="max-w-lg mx-auto">
                    <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                        <div class="p-5 border-b border-gray-100">
                            <h4 class="font-bold text-gray-900 flex items-center gap-2">
                                <i class="ph-fill ph-projector-screen text-purple-500"></i> QR Code untuk Proyektor
                            </h4>
                            <p class="text-gray-400 text-xs mt-1">Tampilkan ini di layar proyektor — akan diperbarui otomatis setiap 15 detik</p>
                        </div>
                        <div class="p-6 text-center">
                            <!-- Progress bar -->
                            <div class="h-1.5 bg-gray-100 rounded-full mb-5 overflow-hidden">
                                <div id="gen-qr-progress" class="h-full rounded-full origin-left transition-transform duration-1000 ease-linear" style="transform: scaleX(1); background:linear-gradient(90deg,#8B0000,#D4AF37);"></div>
                            </div>
                            <!-- QR Image -->
                            <div class="relative inline-block p-4 rounded-2xl bg-gray-50 border-2 border-dashed border-gray-200 mb-4">
                                <img id="gen-qr-img" src="" alt="QR Code" class="w-48 h-48 object-contain">
                                <div id="gen-qr-loader" class="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm rounded-2xl">
                                    <i class="ph-bold ph-spinner-gap animate-spin text-3xl text-brand-base"></i>
                                </div>
                                <!-- Corners -->
                                <div class="absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 border-blue-500 rounded-tl-lg"></div>
                                <div class="absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 border-blue-500 rounded-tr-lg"></div>
                                <div class="absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 border-blue-500 rounded-bl-lg"></div>
                                <div class="absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 border-blue-500 rounded-br-lg"></div>
                            </div>
                            <div class="flex items-center justify-center gap-2 text-sm font-bold text-gray-400 mb-4">
                                <i class="ph-fill ph-clock-counter-clockwise text-brand-base"></i>
                                Kode baru dalam <span id="gen-qr-timer" class="text-brand-base w-5 text-left">15</span> detik
                            </div>
                            <div class="flex flex-col sm:flex-row items-center justify-center gap-3 mb-4 text-sm font-bold w-full">
                                <a href="#/qr-display" target="_blank" class="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all flex-1">
                                    <i class="ph-bold ph-arrow-square-out text-lg"></i> Mode Proyektor Penuh
                                </a>
                                <a id="gen-qr-download" href="#" target="_blank" class="inline-flex items-center justify-center gap-2 px-6 py-3 gradient-brand text-white rounded-xl hover:shadow-glow-red transition-all flex-1">
                                    <i class="ph-bold ph-download-simple text-lg"></i> Download QR
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        `;
    },

    toggleAbsent(btn, studentId) {
        const isChecked = btn.dataset.checked === 'true';
        btn.dataset.checked = (!isChecked).toString();
        const dot = btn.querySelector('.toggle-dot');
        if (!isChecked) {
            btn.classList.add('bg-red-500');
            btn.classList.remove('bg-gray-200');
            dot.style.transform = 'translateX(20px)';
            document.getElementById(`row-${studentId}`)?.classList.add('absent-row');
        } else {
            btn.classList.remove('bg-red-500');
            btn.classList.add('bg-gray-200');
            dot.style.transform = 'translateX(0)';
            document.getElementById(`row-${studentId}`)?.classList.remove('absent-row');
        }
        this.updatePresentCount();
    },

    updatePresentCount() {
        const absentCount = document.querySelectorAll('.toggle-btn[data-checked="true"]').length;
        const el = document.getElementById('present-count');
        if (el) el.textContent = this.students.length - absentCount;
    },

    bindAttendanceEvents() {
        window._studentView = this;
        window._wcAttendance = { downloadPdf: () => this._downloadCurrentPdf(), loadView: (v) => this.loadView(v) };

        document.getElementById('wecare-class-select')?.addEventListener('change', (e) => {
            this.user.wecareClass = e.target.value;
            this.students = Store.getStudentsByClass(e.target.value);
            this.loadView('attendance');
        });

        const switchTab = (tabName) => {
            document.querySelectorAll('.attn-tab').forEach(t => {
                const isActive = t.dataset.tab === tabName;
                t.className = `attn-tab flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
                    isActive ? 'bg-blue-600 text-white shadow' : 'text-gray-500 hover:bg-gray-50'}` ;
            });
            document.querySelectorAll('.tab-content').forEach(tc => tc.classList.add('hidden'));
            document.getElementById(`tab-${tabName}`)?.classList.remove('hidden');

            // Stop scanner if switching away
            if (tabName !== 'scanner') AttendanceSystem.stopScanner();

            // Start QR gen if switching to generate tab
            if (tabName === 'generate') this._startMiniQrGenerator();
            else this._stopMiniQrGenerator();
        };

        // Tab switching
        document.querySelectorAll('.attn-tab').forEach(tab => {
            tab.addEventListener('click', () => switchTab(tab.dataset.tab));
        });

        // --- Tab: Input Presensi ---
        AttendanceSystem.bindWecareAttendanceEvents(this.user, this.students);

        // --- Tab: QR Scanner ---
        document.getElementById('start-scanner-btn')?.addEventListener('click', () => {
            AttendanceSystem.startScanner((qrData) => {
                const result = AttendanceSystem.processQrResult(qrData, this.user);
                const el = document.getElementById('scanner-result');
                if (el) {
                    el.classList.remove('hidden');
                    if (result.success) {
                        el.className = 'p-3 rounded-xl text-sm font-bold text-center bg-green-50 border border-green-200 text-green-700';
                        el.innerHTML = `<i class="ph-fill ph-check-circle mr-1"></i>${result.message}`;
                        setTimeout(() => this.loadView('home'), 2500);
                    } else {
                        el.className = 'p-3 rounded-xl text-sm font-bold text-center bg-red-50 border border-red-200 text-red-700';
                        el.innerHTML = `<i class="ph-fill ph-warning-circle mr-1"></i>${result.message}`;
                        // Restart scanner after error
                        setTimeout(() => {
                            el.classList.add('hidden');
                            document.getElementById('start-scanner-btn')?.click();
                        }, 3000);
                    }
                }
            });
        });

        document.getElementById('stop-scanner-btn')?.addEventListener('click', () => {
            AttendanceSystem.stopScanner();
        });
    },

    _miniQrInterval: null,
    _startMiniQrGenerator() {
        const generateMiniQr = () => {
            const img = document.getElementById('gen-qr-img');
            const loader = document.getElementById('gen-qr-loader');
            if (!img) return;
            if (loader) loader.style.opacity = '1';
            const timestamp = Date.now();
            const token = btoa(`rohkris_smansa_checkin_${timestamp}`);
            const baseUrl = window.location.origin + window.location.pathname;
            const checkinUrl = `${baseUrl}#/checkin?token=${token}`;
            const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(checkinUrl)}&color=1a0000&bgcolor=ffffff&margin=10`;
            img.onload = () => { if (loader) loader.style.opacity = '0'; };
            img.src = qrUrl;
            
            const dlBtn = document.getElementById('gen-qr-download');
            if (dlBtn) {
                dlBtn.href = qrUrl;
                dlBtn.download = `QR_Absensi_${new Date().toISOString().split('T')[0]}.png`;
            }
        };
        generateMiniQr();
        let timeLeft = 15;
        this._miniQrInterval = setInterval(() => {
            timeLeft--;
            const el = document.getElementById('gen-qr-timer');
            const bar = document.getElementById('gen-qr-progress');
            if (el) el.textContent = timeLeft;
            if (bar) bar.style.transform = `scaleX(${(timeLeft / 15)})`;
            if (timeLeft <= 0) { timeLeft = 15; generateMiniQr(); }
        }, 1000);
    },

    _stopMiniQrGenerator() {
        if (this._miniQrInterval) {
            clearInterval(this._miniQrInterval);
            this._miniQrInterval = null;
        }
    },

    async _downloadCurrentPdf() {
        const targetClass = this.user.wecareClass || this.user.class;
        const todayStr = new Date().toISOString().split('T')[0];
        const record = Store.getAttendanceByClass(targetClass).find(a => a.date === todayStr);
        if (!record) { Swal.fire({ icon: 'error', title: 'Tidak ada data presensi hari ini', timer: 1500, showConfirmButton: false }); return; }
        Swal.fire({ title: 'Membuat PDF...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
        await AttendanceSystem.generatePdf(this.user, this.students, targetClass, record);
        Swal.close();
    },

    renderHistory() {
        if (!this.isWC) return '<p class="text-gray-500">Anda tidak memiliki akses ke fitur ini.</p>';

        const targetClass = this.user.wecareClass || this.user.class;
        const records = Store.getAttendanceByClass(targetClass);
        const allStudents = this.students;
        if (!records.length) return `<div class="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-card"><i class="ph-fill ph-clipboard-text text-5xl text-gray-200 mb-4 block"></i><p class="text-gray-400 font-medium">Belum ada riwayat presensi untuk kelas ${targetClass}.</p></div>`;

        return `
        <div class="space-y-4">
            <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                <div class="p-5 border-b border-gray-100"><h3 class="font-bold text-gray-900">Riwayat Presensi Kelas ${targetClass}</h3></div>
                ${records.map(r => {
                    const absent = r.absentIds.map(id => allStudents.find(s => s.id === id)?.name || '?');
                    const rate = Math.round((r.presentIds.length / (r.presentIds.length + r.absentIds.length)) * 100);
                    return `
                    <div class="p-5 border-b border-gray-100 last:border-0">
                        <div class="flex items-center justify-between mb-3 flex-wrap gap-3">
                            <div>
                                <p class="font-bold text-gray-900">${new Date(r.date).toLocaleDateString('id-ID', {weekday:'long', day:'numeric', month:'long', year:'numeric'})}</p>
                                <p class="text-gray-500 text-xs mt-0.5"><span class="text-green-600 font-bold">${r.presentIds.length} hadir</span> · <span class="text-red-500 font-bold">${r.absentIds.length} tidak hadir</span></p>
                            </div>
                            <div class="text-right">
                                <div class="font-heading font-black text-2xl ${rate >= 80 ? 'text-green-600' : rate >= 60 ? 'text-yellow-500' : 'text-red-500'}">${rate}%</div>
                                <div class="text-gray-400 text-xs">Kehadiran</div>
                            </div>
                        </div>
                        ${absent.length ? `<div class="flex flex-wrap gap-2">${absent.map(n => `<span class="px-2 py-1 bg-red-50 text-red-600 text-xs font-semibold rounded">${n}</span>`).join('')}</div>` : '<p class="text-green-600 text-sm font-semibold">Semua hadir!</p>'}
                    </div>
                    `;
                }).join('')}
            </div>
        </div>
        `;
    },

    renderStats() {
        if (!this.isWC) return '<p class="text-gray-500">Anda tidak memiliki akses ke fitur ini.</p>';

        const targetClass = this.user.wecareClass || this.user.class;
        const stats = Store.getAttendanceStats(targetClass);
        const records = Store.getAttendanceByClass(targetClass);
        const studentAttendance = this.students.map(s => {
            const presentCount = records.filter(r => (r.presentIds || []).includes(s.id)).length;
            const rate = records.length ? Math.round((presentCount / records.length) * 100) : 0;
            return { ...s, presentCount, rate };
        }).sort((a,b) => b.rate - a.rate);

        return `
        <div class="grid grid-cols-3 gap-4 mb-5">
            ${[
                { label: 'Total Ibadah Dicatat', val: stats.totalSessions, icon: 'ph-calendar-check', color: 'blue' },
                { label: 'Rata-rata Kehadiran', val: stats.rate + '%', icon: 'ph-chart-bar', color: 'green' },
                { label: 'Jumlah Siswa', val: this.students.length, icon: 'ph-users', color: 'purple' },
            ].map(c => {
                const colors = { blue: 'bg-blue-50 text-blue-600', green: 'bg-green-50 text-green-600', purple: 'bg-purple-50 text-purple-600' };
                return `<div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-card">
                    <div class="w-10 h-10 ${colors[c.color]} rounded-xl flex items-center justify-center text-xl mb-3"><i class="ph-fill ${c.icon}"></i></div>
                    <div class="font-heading font-black text-2xl text-gray-900">${c.val}</div>
                    <div class="text-gray-500 text-xs font-medium mt-1">${c.label}</div>
                </div>`;
            }).join('')}
        </div>
        <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div class="p-5 border-b border-gray-100"><h3 class="font-bold text-gray-900">Kehadiran per Siswa</h3></div>
            <div class="divide-y divide-gray-100">
                ${studentAttendance.map(s => `
                <div class="flex items-center gap-4 p-4">
                    <div class="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm flex-shrink-0">${s.name.charAt(0)}</div>
                    <div class="flex-1 min-w-0">
                        <p class="font-semibold text-gray-900 text-sm truncate">${s.name}</p>
                        <div class="progress-bar mt-2">
                            <div class="progress-bar-fill" style="background:${s.rate >= 80 ? '#16a34a' : s.rate >= 60 ? '#d97706' : '#dc2626'}; width:${s.rate}%"></div>
                        </div>
                    </div>
                    <div class="text-right flex-shrink-0">
                        <div class="font-black text-sm ${s.rate >= 80 ? 'text-green-600' : s.rate >= 60 ? 'text-yellow-600' : 'text-red-600'}">${s.rate}%</div>
                        <div class="text-gray-400 text-xs">${s.presentCount}/${stats.totalSessions} ibadah</div>
                    </div>
                </div>
                `).join('')}
            </div>
        </div>
        `;
    },


    // ===== MANAJEMEN KEUANGAN (Bendahara) =====
    renderFinance() {
        const finances = Store.getFinances().slice().reverse();
        const totalIncome = finances.filter(f => f.type === 'income').reduce((sum, f) => sum + f.amount, 0);
        const totalExpense = finances.filter(f => f.type === 'expense').reduce((sum, f) => sum + f.amount, 0);
        const balance = totalIncome - totalExpense;
        const cats = [...new Set(finances.map(f => f.category))];

        const fmt = n => n.toLocaleString('id-ID');
        return `
        <!-- Summary Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            <div class="rounded-3xl p-6 border border-green-100 bg-gradient-to-br from-green-50 to-emerald-50 shadow-card">
                <div class="w-12 h-12 bg-green-500/10 text-green-600 rounded-2xl flex items-center justify-center text-2xl mb-4"><i class="ph-fill ph-trend-up"></i></div>
                <div class="text-xs font-bold text-green-600 uppercase tracking-widest mb-1">Total Kas Masuk</div>
                <div class="text-2xl font-black text-green-700">Rp ${fmt(totalIncome)}</div>
                <div class="text-xs text-green-500 mt-1">${finances.filter(f=>f.type==='income').length} transaksi pemasukan</div>
            </div>
            <div class="rounded-3xl p-6 border border-red-100 bg-gradient-to-br from-red-50 to-rose-50 shadow-card">
                <div class="w-12 h-12 bg-red-500/10 text-red-600 rounded-2xl flex items-center justify-center text-2xl mb-4"><i class="ph-fill ph-trend-down"></i></div>
                <div class="text-xs font-bold text-red-600 uppercase tracking-widest mb-1">Total Kas Keluar</div>
                <div class="text-2xl font-black text-red-700">Rp ${fmt(totalExpense)}</div>
                <div class="text-xs text-red-500 mt-1">${finances.filter(f=>f.type==='expense').length} transaksi pengeluaran</div>
            </div>
            <div class="rounded-3xl p-6 border-t-4 ${balance >= 0 ? 'border-brand-500 bg-brand-50' : 'border-red-600 bg-red-50'} shadow-card text-center">
                <div class="text-xs font-bold ${balance >= 0 ? 'text-brand-500' : 'text-red-600'} uppercase tracking-widest mb-1">Saldo Akhir</div>
                <div class="text-3xl font-black ${balance >= 0 ? 'text-gray-900' : 'text-red-700'}">Rp ${fmt(Math.abs(balance))}</div>
                <div class="text-xs mt-2 font-medium ${balance >= 0 ? 'text-green-600' : 'text-red-500'}">${balance >= 0 ? '✓ Kas Positif' : '⚠ Kas Negatif'}</div>
            </div>
        </div>

        <!-- Bar Chart Visual -->
        <div class="bg-white rounded-2xl border border-gray-100 shadow-card p-6 mb-6">
            <h4 class="font-black text-gray-900 mb-4 text-sm uppercase tracking-wider">Distribusi per Kategori</h4>
            <div class="space-y-3">
                ${cats.map(cat => {
                    const catTotal = finances.filter(f=>f.category===cat).reduce((s,f)=>s+(f.type==='expense'?-f.amount:f.amount),0);
                    const pct = Math.min(100, Math.abs(catTotal) / (totalIncome || 1) * 100);
                    return `<div class="flex items-center gap-3">
                        <div class="w-24 text-xs font-bold text-gray-500 truncate">${cat}</div>
                        <div class="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                            <div class="h-3 rounded-full ${catTotal >= 0 ? 'bg-gradient-to-r from-green-400 to-emerald-500' : 'bg-gradient-to-r from-red-400 to-rose-500'} transition-all" style="width:${pct}%"></div>
                        </div>
                        <div class="text-xs font-black ${catTotal >= 0 ? 'text-green-600' : 'text-red-600'} w-24 text-right">${catTotal >= 0 ? '+' : '-'} ${fmt(Math.abs(catTotal))}</div>
                    </div>`;
                }).join('')}
            </div>
        </div>

        <!-- Transaction Log Table -->
        <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div class="p-6 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                    <h3 class="font-black text-gray-900">Log Transaksi Bendahara</h3>
                    <p class="text-xs text-gray-400 mt-0.5">${finances.length} total entri</p>
                </div>
                <button id="add-finance-btn" class="px-5 py-2.5 gradient-brand text-white text-xs font-black rounded-xl hover:shadow-glow-red transition-all flex items-center gap-2">
                    <i class="ph-bold ph-plus"></i> Catat Transaksi
                </button>
            </div>
            <div class="overflow-x-auto">
                <table class="data-table">
                    <thead>
                        <tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Tipe</th><th class="text-right">Jumlah (Rp)</th><th></th></tr>
                    </thead>
                    <tbody>
                        ${finances.map(f => `
                        <tr>
                            <td class="text-xs text-gray-500 whitespace-nowrap">${new Date(f.date).toLocaleDateString('id-ID', {day:'numeric',month:'short',year:'numeric'})}</td>
                            <td class="font-bold text-gray-900">${f.desc}</td>
                            <td><span class="px-2 py-0.5 bg-gray-50 text-gray-500 text-[10px] font-black rounded uppercase">${f.category || '-'}</span></td>
                            <td>
                                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black ${f.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}">
                                    <i class="ph-fill ${f.type === 'income' ? 'ph-arrow-down' : 'ph-arrow-up'} text-[9px]"></i>
                                    ${f.type === 'income' ? 'Masuk' : 'Keluar'}
                                </span>
                            </td>
                            <td class="text-right font-black ${f.type === 'income' ? 'text-green-600' : 'text-red-600'}">${f.type === 'income' ? '+' : '-'} ${f.amount.toLocaleString('id-ID')}</td>
                            <td>
                                <button class="delete-finance-btn text-gray-300 hover:text-red-500 transition-colors" data-id="${f.id}" title="Hapus">
                                    <i class="ph-bold ph-trash text-sm"></i>
                                </button>
                            </td>
                        </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
        `;
    },

    bindFinanceEvents() {
        // Add transaction modal
        document.getElementById('add-finance-btn')?.addEventListener('click', () => {
            Swal.fire({
                title: 'Catat Transaksi Baru',
                html: `
                    <div class="space-y-3 text-left">
                        <div>
                            <label class="text-xs font-bold text-gray-400 block mb-1">Keterangan *</label>
                            <input id="f-desc" class="form-input" placeholder="e.g. Pembelian perlengkapan ibadah">
                        </div>
                        <div class="grid grid-cols-2 gap-3">
                            <div>
                                <label class="text-xs font-bold text-gray-400 block mb-1">Jenis *</label>
                                <select id="f-type" class="form-input">
                                    <option value="income">➕ Kas Masuk</option>
                                    <option value="expense">➖ Kas Keluar</option>
                                </select>
                            </div>
                            <div>
                                <label class="text-xs font-bold text-gray-400 block mb-1">Jumlah (Rp) *</label>
                                <input id="f-amount" type="number" min="1" class="form-input" placeholder="0" step="1000">
                            </div>
                        </div>
                        <div class="grid grid-cols-2 gap-3">
                            <div>
                                <label class="text-xs font-bold text-gray-400 block mb-1">Kategori</label>
                                <input id="f-cat" class="form-input" placeholder="Kolekte / Konsumsi / ATK...">
                            </div>
                            <div>
                                <label class="text-xs font-bold text-gray-400 block mb-1">Tanggal</label>
                                <input id="f-date" type="date" class="form-input" value="${new Date().toISOString().split('T')[0]}">
                            </div>
                        </div>
                        <div id="f-preview" class="hidden rounded-xl p-3 text-center font-black text-lg mt-1"></div>
                    </div>`,
                confirmButtonColor: '#8B0000',
                confirmButtonText: '<i class="ph-bold ph-floppy-disk"></i> Simpan',
                showCancelButton: true,
                cancelButtonText: 'Batal',
                didOpen: () => {
                    const amtEl = document.getElementById('f-amount');
                    const typeEl = document.getElementById('f-type');
                    const preview = document.getElementById('f-preview');
                    const update = () => {
                        const v = parseInt(amtEl.value);
                        if (!isNaN(v) && v > 0) {
                            const isIn = typeEl.value === 'income';
                            preview.className = `rounded-xl p-3 text-center font-black text-lg mt-1 ${isIn ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`;
                            preview.textContent = `${isIn ? '+' : '-'} Rp ${v.toLocaleString('id-ID')}`;
                            preview.classList.remove('hidden');
                        } else {
                            preview.classList.add('hidden');
                        }
                    };
                    amtEl.addEventListener('input', update);
                    typeEl.addEventListener('change', update);
                },
                preConfirm: () => {
                    const desc = document.getElementById('f-desc').value.trim();
                    const amount = parseInt(document.getElementById('f-amount').value);
                    const type = document.getElementById('f-type').value;
                    const category = document.getElementById('f-cat').value.trim() || 'Umum';
                    const date = document.getElementById('f-date').value || new Date().toISOString().split('T')[0];
                    if (!desc) return Swal.showValidationMessage('Keterangan wajib diisi!');
                    if (isNaN(amount) || amount <= 0) return Swal.showValidationMessage('Jumlah harus lebih dari 0!');
                    return { desc, amount, type, category, date, createdBy: this.user.id };
                }
            }).then(r => {
                if (r.isConfirmed) {
                    Store.addFinance(r.value);
                    this.loadView('finance');
                    Swal.fire({ icon: 'success', title: 'Transaksi dicatat!', text: `Rp ${r.value.amount.toLocaleString('id-ID')} berhasil dicatat.`, timer: 2000, showConfirmButton: false });
                }
            });
        });

        // Delete buttons
        document.querySelectorAll('.delete-finance-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                Swal.fire({
                    title: 'Hapus transaksi ini?',
                    text: 'Data yang dihapus tidak bisa dikembalikan.',
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonColor: '#dc2626',
                    confirmButtonText: 'Ya, Hapus',
                    cancelButtonText: 'Batal',
                }).then(r => {
                    if (r.isConfirmed) {
                        Store.deleteFinance(parseInt(btn.dataset.id));
                        this.loadView('finance');
                    }
                });
            });
        });
    },

    // ===== RENDER & BIND PERMOHONAN (User Biasa/Anggota) =====
    renderPermohonan() {
        const approvals = Store.getApprovalsByUser(this.user.id);
        const formatRp = n => n.toLocaleString('id-ID');
        
        return `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <!-- Left: Form Pengajuan -->
            <div class="lg:col-span-5 space-y-6">
                <div class="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-card">
                    <div class="flex items-center gap-4 mb-8">
                        <div class="w-14 h-14 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center text-3xl shadow-sm"><i class="ph-fill ph-file-plus"></i></div>
                        <div>
                            <h3 class="text-xl font-black text-gray-900 leading-tight">Buat Pengajuan</h3>
                            <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Usulan & Permohonan Baru</p>
                        </div>
                    </div>

                    <div class="space-y-4">
                        <div class="space-y-1.5">
                            <label class="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Judul Pengajuan</label>
                            <input id="p-title" class="form-input" placeholder="Misal: Proposal Retreat 2026">
                        </div>

                        <div class="grid grid-cols-2 gap-4">
                            <div class="space-y-1.5">
                                <label class="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Kategori</label>
                                <select id="p-category" class="form-select bg-gray-50 border-gray-100 rounded-xl text-sm font-bold">
                                    <option value="Proposal">Proposal</option>
                                    <option value="Dana">Dana / Budget</option>
                                    <option value="Izin">Izin Kegiatan</option>
                                    <option value="Aset">Peminjaman Aset</option>
                                </select>
                            </div>
                            <div class="space-y-1.5">
                                <label class="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Skala / Level</label>
                                <select id="p-scale" class="form-select bg-gray-50 border-gray-100 rounded-xl text-sm font-bold">
                                    ${this.user.position !== 'Koordinator Divisi' ? '<option value="kecil">Kecil (Koordinator Divisi)</option>' : ''}
                                    <option value="besar" ${this.user.position === 'Koordinator Divisi' ? 'selected' : ''}>Besar (Ketua Utama)</option>
                                </select>
                            </div>
                        </div>

                        <div class="space-y-1.5">
                            <label class="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Estimasi Anggaran (Jika Ada)</label>
                            <div class="relative">
                                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">Rp</span>
                                <input id="p-amount" type="number" class="form-input pl-12" placeholder="0">
                            </div>
                        </div>

                        <div class="space-y-1.5">
                            <label class="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Deskripsi / Detail</label>
                            <textarea id="p-desc" rows="4" class="form-input resize-none py-4" placeholder="Jelaskan detail permohonan Anda..."></textarea>
                        </div>

                        <button id="p-submit-btn" class="w-full py-4 gradient-brand text-white font-black rounded-2xl shadow-xl hover:shadow-glow-red transform active:scale-95 transition-all flex items-center justify-center gap-3 mt-4">
                            <i class="ph-bold ph-paper-plane-tilt"></i> Kirim ke Pengurus
                        </button>
                    </div>
                </div>

                <div class="bg-blue-50 border border-blue-100 rounded-3xl p-6 flex gap-4">
                   <div class="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center text-xl shrink-0"><i class="ph-fill ph-info"></i></div>
                   <p class="text-xs text-blue-700 leading-relaxed font-bold">
                      Semua pengajuan akan diproses secara bertahap:<br>
                      <b>Anggota <i class="ph-bold ph-arrow-right mx-1"></i> Koordinator Divisi <i class="ph-bold ph-arrow-right mx-1"></i> Ketua Umum <i class="ph-bold ph-arrow-right mx-1"></i> Pembina</b>.
                   </p>
                </div>
            </div>

            <!-- Right: Tracking -->
            <div class="lg:col-span-7 space-y-6">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="font-black text-gray-900 uppercase tracking-widest text-xs">Riwayat Pengajuan</h3>
                    <span class="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-[10px] font-black">${approvals.length} TOTAL</span>
                </div>

                <div class="space-y-4">
                    ${approvals.length === 0 ? `
                        <div class="bg-white rounded-3xl border border-dashed border-gray-200 p-12 text-center">
                            <i class="ph-fill ph-folder-open text-gray-200 text-6xl mb-4 block"></i>
                            <p class="text-sm text-gray-400 font-bold">Anda belum pernah mengirim permohonan.</p>
                        </div>
                    ` : approvals.map(p => `
                        <div class="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                            ${p.status === 'approved' ? '<div class="absolute top-0 right-0 w-24 h-24 bg-green-500/5 rounded-full -mr-12 -mt-12 flex items-end justify-start p-8"><i class="ph-fill ph-check-circle text-green-500 text-3xl"></i></div>' : ''}
                            
                            <div class="flex justify-between items-start mb-4">
                                <div class="flex items-center gap-3">
                                    <div class="w-10 h-10 rounded-xl ${p.status === 'approved' ? 'bg-green-50 text-green-600' : p.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'} flex items-center justify-center text-xl">
                                        <i class="ph-bold ${p.status === 'approved' ? 'ph-check' : p.status === 'rejected' ? 'ph-x' : 'ph-clock'}"></i>
                                    </div>
                                    <div>
                                        <h4 class="font-black text-gray-900 group-hover:text-brand-600 transition-colors">${p.title}</h4>
                                        <p class="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">${new Date(p.date).toLocaleDateString('id-ID', {day:'numeric', month:'short', year:'numeric'})} · ${p.category}</p>
                                    </div>
                                </div>
                                <div class="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${p.status === 'approved' ? 'bg-green-100 text-green-700' : p.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}">
                                    ${p.status}
                                </div>
                            </div>
                            
                            <p class="text-sm text-gray-600 leading-relaxed mb-4">${p.description}</p>
                            
                            <div class="flex items-center justify-between pt-4 border-t border-gray-50">
                                <div class="flex items-center gap-2">
                                    <span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Level:</span>
                                    <span class="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[9px] font-black uppercase">${p.escalationLevel}</span>
                                </div>
                                ${p.amount > 0 ? `
                                <div class="text-right">
                                    <p class="text-[9px] font-bold text-gray-400 uppercase leading-none mb-1 text-right">Budget</p>
                                    <p class="text-sm font-black text-brand-600">Rp ${formatRp(p.amount)}</p>
                                </div>` : ''}
                            </div>
                            
                            ${p.history && p.history.length > 0 ? `
                            <div class="mt-4 p-3 bg-gray-50 rounded-2xl text-[10px] text-gray-500 font-medium">
                                <p class="font-black text-gray-400 uppercase tracking-tighter mb-1">Update Terakhir:</p>
                                <span class="text-gray-900 underline">${p.history[p.history.length-1].reviewer}</span>: "${p.history[p.history.length-1].note}"
                            </div>` : ''}
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
        `;
    },

    bindPermohonanEvents() {
        document.getElementById('p-submit-btn')?.addEventListener('click', () => {
             const title = document.getElementById('p-title').value.trim();
             const category = document.getElementById('p-category').value;
             const scale = document.getElementById('p-scale').value;
             const amount = parseInt(document.getElementById('p-amount').value) || 0;
             const desc = document.getElementById('p-desc').value.trim();

             if(!title || !desc) {
                 return Toast.fire({ icon: 'error', title: 'Judul dan Deskripsi wajib diisi!' });
             }
             if(amount < 0) {
                 return Swal.fire('Peringatan', 'Nominal tidak valid.', 'warning');
             }

             const isKetua = ['Ketua', 'Ketua Umum', 'Wakil Ketua Umum', 'Admin'].includes(this.user.position) || this.user.role === 'admin';
             const finalScale = isKetua ? 'pembina' : scale;

             const req = {
                 userId: this.user.id,
                 divisionName: this.user.division,
                 title: title,
                 category: category,
                 scale: finalScale,
                 amount: amount,
                 description: desc
             };

             Store.submitApproval(req);
             this.loadView('permohonan');

             Swal.fire({
                 icon: 'success',
                 title: 'Dokumen Terkirim!',
                 html: 'Dokumen resmi telah dibuat otomatis dan link-nya telah dikirimkan ke <b>' + (isKetua ? 'Pembina' : 'Ketua Umum') + '</b> via WhatsApp.',
                 confirmButtonColor: '#1f2937'
             });
        });
    },

    renderApproval() {
        const approvals = Store.getPendingApprovalsByLevel('besar').filter(p => p.userId !== this.user.id);
        const formatRp = n => n.toLocaleString('id-ID');

        return `
        <div class="max-w-4xl mx-auto space-y-8">
            <div class="bg-gradient-to-br from-gray-900 to-black rounded-[2.5rem] p-8 md:p-10 text-white relative overflow-hidden shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <!-- Abstract glowing blobs for premium aesthetic -->
                <div class="absolute -top-20 -right-20 w-80 h-80 bg-brand-500/10 rounded-full blur-[80px]"></div>
                <div class="absolute -bottom-20 left-1/3 w-64 h-64 bg-gold-500/10 rounded-full blur-[60px]"></div>

                <div class="relative z-10 flex-1">
                    <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-[10px] font-black uppercase tracking-widest text-gold-400 mb-4 shadow-sm backdrop-blur-md">
                        <i class="ph-fill ph-crown-simple text-xs"></i> Otoritas Ketua Umum
                    </div>
                    <h2 class="text-3xl font-black mb-2 text-white">Pusat Keputusan Strategis</h2>
                    <p class="text-gray-400 text-sm max-w-md font-medium leading-relaxed">Tinjau dan verifikasi setiap permohonan eksekutif berskala besar yang membutuhkan persetujuan final Anda.</p>
                </div>

                <div class="relative z-10 bg-white/5 backdrop-blur-xl border border-white/10 px-8 py-5 rounded-3xl text-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] min-w-[140px] flex flex-col items-center justify-center">
                    <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-3">Antrean Disetujui</p>
                    <div class="flex items-start gap-1 justify-center">
                        <p class="text-5xl font-black text-white leading-none tracking-tighter">${approvals.length}</p>
                        ${approvals.length > 0 ? '<div class="w-3 h-3 rounded-full bg-gold-400 animate-pulse shadow-glow-gold mt-1"></div>' : ''}
                    </div>
                </div>
            </div>

            <div class="space-y-4">
                ${approvals.length === 0 ? `
                   <div class="bg-white rounded-[2rem] p-12 border border-gray-100 shadow-card text-center">
                       <div class="w-20 h-20 bg-green-50 text-green-600 rounded-3xl flex items-center justify-center text-4xl mx-auto mb-4 animate-bounce-slow">
                           <i class="ph-fill ph-check-circle"></i>
                       </div>
                       <h3 class="text-lg font-black text-gray-900 mb-1">Meja Bersih!</h3>
                       <p class="text-sm text-gray-400 font-medium">Semua permohonan sudah Anda tinjau. Terima kasih Ketua!</p>
                   </div>
                ` : approvals.map(p => {
                    const req = Store.getUsers().find(u => u.id === p.userId) || { name: 'Siswa', class: 'SMANSA' };
                    return `
                    <div class="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-card hover:border-brand-100 transition-all group">
                        <div class="flex flex-col md:flex-row gap-6">
                            <div class="shrink-0 flex flex-col items-center gap-3">
                                <img src="${req.avatar || AVATAR_FALLBACK}" class="w-16 h-16 rounded-3xl object-cover ring-4 ring-gray-50 border-2 border-white shadow-sm">
                                <div class="bg-brand-50 text-brand-600 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-tighter">${req.class || 'Unknown'}</div>
                                <div class="h-full w-px bg-gray-100 my-2"></div>
                            </div>
                            
                            <div class="flex-1 space-y-4">
                                <div class="flex justify-between items-start flex-wrap gap-3">
                                    <div>
                                        <h4 class="text-xl font-black text-gray-900 group-hover:text-brand-600 transition-colors">${p.title}</h4>
                                        <p class="text-xs font-bold text-gray-400 uppercase tracking-tighter">Oleh: <span class="text-gray-700">${req.name}</span> · Divisi: <span class="text-gray-700">${p.divisionName}</span></p>
                                    </div>
                                    <div class="flex items-center gap-2">
                                         <span class="px-3 py-1 bg-red-50 text-brand-600 border border-brand-100 rounded-xl text-[10px] font-black uppercase tracking-widest">BESAR</span>
                                         <span class="px-3 py-1 bg-gray-100 text-gray-600 rounded-xl text-[10px] font-black uppercase tracking-widest">${p.category}</span>
                                    </div>
                                </div>
                                
                                <div class="p-6 bg-gray-50 rounded-3xl border border-gray-100 text-sm text-gray-700 leading-relaxed font-bold italic">
                                    "${p.description}"
                                </div>
                                
                                <div class="flex flex-wrap items-center justify-between gap-4 pt-2">
                                    <div class="flex items-center gap-6">
                                        <div class="flex items-center gap-2">
                                            <i class="ph-bold ph-calendar text-gray-400"></i>
                                            <span class="text-xs font-bold text-gray-500">${new Date(p.date).toLocaleDateString('id-ID', {day:'numeric', month:'long'})}</span>
                                        </div>
                                        ${p.amount > 0 ? `
                                        <div class="flex items-center gap-2">
                                            <i class="ph-bold ph-wallet text-red-500"></i>
                                            <span class="text-sm font-black text-brand-600">Rp ${formatRp(p.amount)}</span>
                                        </div>` : ''}
                                    </div>
                                    
                                    <div class="flex items-center gap-2 w-full md:w-auto mt-4 md:mt-0">
                                        <button class="approve-btn flex-1 md:flex-none px-6 py-2.5 bg-green-500 text-white font-black text-xs rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-95 transition-all" data-id="${p.id}"><i class="ph-bold ph-check mr-1"></i> Setujui</button>
                                        <button class="reject-btn flex-1 md:flex-none px-6 py-2.5 bg-red-100 text-red-600 font-black text-xs rounded-xl border border-red-200 hover:bg-red-200 transition-all" data-id="${p.id}"><i class="ph-bold ph-x mr-1"></i> Tolak</button>
                                        <button class="escalate-btn flex-1 md:flex-none px-6 py-2.5 bg-gray-900 text-white font-black text-xs rounded-xl shadow-lg hover:bg-black transition-all" data-id="${p.id}"><i class="ph-bold ph-arrow-bend-up-right mr-1"></i> Pembina</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    `;
                }).join('')}
            </div>
        </div>
        `;
    },

    bindApprovalEvents() {
        document.querySelectorAll('.approve-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                Store.processApproval(parseInt(btn.dataset.id), 'approve', 'Disetujui', 'Ketua');
                this.loadView('approval');
                Toast.fire({ icon: 'success', title: 'Permohonan disetujui' });
            });
        });

        document.querySelectorAll('.reject-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                Swal.fire({
                    title: 'Tolak Permohonan?',
                    input: 'textarea',
                    inputPlaceholder: 'Berikan alasan penolakan...',
                    showCancelButton: true,
                    confirmButtonText: 'Tolak',
                    confirmButtonColor: '#dc2626'
                }).then(r => {
                    if(r.isConfirmed && r.value) {
                         Store.processApproval(parseInt(btn.dataset.id), 'reject', r.value, 'Ketua');
                         this.loadView('approval');
                         Toast.fire({ icon: 'success', title: 'Permohonan ditolak' });
                    }
                });
            });
        });

        document.querySelectorAll('.escalate-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                 Store.processApproval(parseInt(btn.dataset.id), 'escalate', 'Eskalasi persetujuan ke Pembina', 'Ketua');
                 this.loadView('approval');
                 Swal.fire('Dieskalasi', 'Permohonan diteruskan ke Pembina', 'info');
            });
        });
    },

    renderKoordApproval() {
        const approvals = Store.getPendingApprovalsByLevel('kecil').filter(p => p.divisionName === this.user.division);
        const formatRp = n => n.toLocaleString('id-ID');

        return `
        <div class="max-w-3xl mx-auto space-y-6">
            <div class="gradient-brand p-8 rounded-[2rem] text-white shadow-xl relative overflow-hidden">
                <div class="absolute -bottom-8 -right-8 w-32 h-32 bg-white/10 rounded-full"></div>
                <h3 class="text-2xl font-black mb-1">Approval Divisi ${this.user.division}</h3>
                <p class="text-white/70 text-sm font-medium">Pastikan usulan anggota sudah sesuai rencana kerja divisi Anda.</p>
            </div>

            <div class="space-y-4">
                ${approvals.length === 0 ? `
                   <div class="bg-white rounded-3xl p-12 border border-gray-100 text-center">
                       <i class="ph-fill ph-check-square-offset text-gray-200 text-5xl mb-3 block"></i>
                       <p class="text-sm text-gray-400 font-bold">Tidak ada permohonan tertunda.</p>
                   </div>
                ` : approvals.map(p => {
                    const req = Store.getUsers().find(u => u.id === p.userId) || { name: 'Anggota' };
                    return `
                    <div class="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-card">
                        <div class="flex items-start gap-4 mb-4">
                            <div class="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center text-xl text-gray-400"><i class="ph-fill ph-file-text"></i></div>
                            <div class="flex-1">
                                <h4 class="font-black text-gray-900 leading-tight">${p.title}</h4>
                                <p class="text-[10px] text-brand-600 font-black uppercase mt-0.5">Oleh: ${req.name}</p>
                            </div>
                        </div>
                        
                        <div class="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-sm text-gray-700 mb-4">
                            "${p.description}"
                        </div>
                        
                        <div class="flex items-center justify-between mb-6">
                            <span class="bg-blue-50 text-blue-600 px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest">${p.category}</span>
                            ${p.amount > 0 ? `<p class="text-sm font-black text-brand-600">Rp ${formatRp(p.amount)}</p>` : ''}
                        </div>
                        
                        <div class="flex gap-2">
                             <button class="k-approve-btn flex-1 py-3 bg-green-500 text-white font-black text-xs rounded-xl shadow-lg hover:shadow-xl transition-all" data-id="${p.id}">TERIMA</button>
                             <button class="k-reject-btn flex-1 py-3 bg-red-100 text-red-600 font-black text-xs rounded-xl transition-all" data-id="${p.id}">TOLAK</button>
                             <button class="k-escalate-btn flex-1 py-3 bg-gray-900 text-white font-black text-xs rounded-xl transition-all" data-id="${p.id}">KETUA</button>
                        </div>
                    </div>
                    `;
                }).join('')}
            </div>
        </div>
        `;
    },

    bindKoordApprovalEvents() {
        document.querySelectorAll('.k-approve-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                Store.processApproval(parseInt(btn.dataset.id), 'approve', 'Disetujui', 'Koordinator Divisi');
                this.loadView('koord_approval');
                Toast.fire({ icon: 'success', title: 'Disetujui' });
            });
        });

        document.querySelectorAll('.k-reject-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                Store.processApproval(parseInt(btn.dataset.id), 'reject', 'Ditolak', 'Koordinator Divisi');
                this.loadView('koord_approval');
                Toast.fire({ icon: 'info', title: 'Ditolak' });
            });
        });

        document.querySelectorAll('.k-escalate-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                Store.processApproval(parseInt(btn.dataset.id), 'escalate', 'Dieskalasi ke Ketua', 'Koordinator Divisi');
                this.loadView('koord_approval');
                Toast.fire({ icon: 'info', title: 'Dilanjutkan ke Ketua' });
            });
        });
    },

    // ===== RENDER & BIND PERMOHONAN KETUA -> PEMBINA =====
    renderPermohonanKetua() {
        return `
        <div class="mb-8 border-b-2 border-brand-100 pb-4">
            <h2 class="text-2xl font-black text-gray-900 mb-2">Surat Permohonan ke Pembina</h2>
            <p class="text-sm text-gray-500">Kirim proposal atau permohonan tingkat organisasi via sistem.</p>
        </div>

        <div class="bg-white rounded-3xl p-8 border border-gray-100 shadow-card max-w-2xl mx-auto">
            <div class="space-y-4">
                <div>
                    <label class="text-xs font-bold text-gray-400 block mb-1">Perihal Permohonan</label>
                    <input id="pk-title" class="form-input" placeholder="e.g. Persetujuan Dana Paskah...">
                </div>
                <div>
                    <label class="text-xs font-bold text-gray-400 block mb-1">Isi Pesan/Deskripsi Kepada Pembina</label>
                    <textarea id="pk-desc" class="form-input" rows="5" placeholder="Shalom pembina, kami bermaksud..."></textarea>
                </div>
                <div>
                    <label class="text-xs font-bold text-gray-400 block mb-1">Total Estimasi Kas/Dana yang Diajukan (Rp)</label>
                    <input id="pk-amount" type="number" class="form-input" placeholder="0">
                </div>
                <button id="pk-submit" class="w-full py-3 font-black text-sm text-white gradient-brand rounded-xl hover:shadow-glow-red mt-4">
                    Kirim Permohonan ke Akun Pembina
                </button>
            </div>
        </div>
        `;
    },

    bindPermohonanKetuaEvents() {
        document.getElementById('pk-submit')?.addEventListener('click', () => {
            const title = document.getElementById('pk-title').value.trim();
            const desc = document.getElementById('pk-desc').value.trim();
            const amt = parseInt(document.getElementById('pk-amount').value) || 0;

            Store.submitApproval({
                 userId: this.user.id,
                 divisionName: 'BPH',
                 title: 'KEPADA PEMBINA: ' + title,
                 category: 'Tingkat Organisasi',
                 scale: 'besar',
                 amount: amt,
                 description: desc,
                 forceLevel: 'pembina' // khusus lgsg ke pembina
            });

            this.loadView('permohonan_ketua');
            
            // NOTIFIKASI WA UNTUK PEMBINA
            const config = JSON.parse(localStorage.getItem('rohkris_config') || '{}');
            let pembinaPhone = Array.isArray(config.botContacts) 
                ? (config.botContacts.find(c => c.id === 'pembina')?.phone || '')
                : (config.botContacts?.pembina || '');
                
            if (pembinaPhone) {
                const waMsg = `*[PERMOHONAN KE PEMBINA]*\n\nShalom Pembina,\nTerdapat permohonan tingkat organisasi baru dari BPH / Ketua:\n\n*Perihal:* ${title}\n*Pengaju:* ${this.user.name}\n\nMohon Bapak/Ibu Pembina untuk meninjau melalui sistem.\n\n_Pesan otomatis dari Web App Rohkris_`;
                
                import('../api/waha.js').then(module => {
                    const WhatsAppAPI = module.default;
                    WhatsAppAPI.sendMessage(pembinaPhone, waMsg)
                        .then(s => console.log('WA Notif Pembina Sent', s))
                        .catch(e => console.error('WA Notif Error', e));
                });
            }

            Swal.fire('Terkirim!', 'Permohonan telah masuk ke panel Pembina.', 'success');
        });
    },

    // ===== RENDER & BIND MONITORING KETUA =====
    renderMonitoring() {
        const users = Store.getUsers() || [];
        const finances = Store.getFinances() || [];
        const balance = finances.reduce((s,f) => f.type === 'income' ? s + f.amount : s - f.amount, 0);
        const approvals = JSON.parse(localStorage.getItem('rohkris_approvals')||'[]');
        const pendingCount = approvals.filter(a => a.status === 'pending').length;
        const allAttendance = Store.getAllAttendance() || [];
        const lastSession = allAttendance[allAttendance.length - 1];

        // Hitung rating aktivitas divisi dari penyelesaian proker sungguhan
        const tasks = Store.getTasks() || [];
        let activitySpeed = 'Rendah', activityColor = 'text-red-400';
        if (tasks.length > 0) {
            const pct = tasks.filter(t => t.status === 'done').length / tasks.length;
            if (pct >= 0.6) { activitySpeed = 'Tinggi'; activityColor = 'text-green-400'; }
            else if (pct >= 0.3) { activitySpeed = 'Sedang'; activityColor = 'text-yellow-400'; }
        } else {
            activitySpeed = 'N/A'; activityColor = 'text-gray-400';
        }

        return `
        <div class="space-y-8 animate-fade-in-up">
            <!-- Stats Overview -->
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div class="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-card group hover:scale-[1.02] transition-all">
                    <div class="w-12 h-12 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center text-2xl mb-4 group-hover:rotate-12 transition-transform"><i class="ph-fill ph-users"></i></div>
                    <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Total Anggota</p>
                    <h3 class="text-3xl font-black text-gray-900">${users.length}</h3>
                </div>
                <div class="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-card group hover:scale-[1.02] transition-all">
                    <div class="w-12 h-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center text-2xl mb-4 group-hover:rotate-12 transition-transform"><i class="ph-fill ph-wallet"></i></div>
                    <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Saldo Kas</p>
                    <h3 class="text-3xl font-black text-gray-900">Rp ${(balance/1000).toFixed(0)}K</h3>
                </div>
                <div class="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-card group hover:scale-[1.02] transition-all">
                    <div class="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center text-2xl mb-4 group-hover:rotate-12 transition-transform"><i class="ph-fill ph-file-text"></i></div>
                    <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Pending Approval</p>
                    <h3 class="text-3xl font-black text-gray-900">${pendingCount}</h3>
                </div>
                <div class="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-card group hover:scale-[1.02] transition-all">
                    <div class="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center text-2xl mb-4 group-hover:rotate-12 transition-transform"><i class="ph-fill ph-chart-bar"></i></div>
                    <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Session Ibadah</p>
                    <h3 class="text-3xl font-black text-gray-900">${allAttendance.length}</h3>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <!-- Left: Health & Tasks -->
                <div class="lg:col-span-8 space-y-8">
                    <div class="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-card">
                         <div class="flex items-center justify-between mb-8 pb-4 border-b border-gray-50">
                            <div>
                                <h3 class="text-xl font-black text-gray-900 leading-tight">Monitoring Presensi (Real-Time)</h3>
                                <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Data Sinkronisasi Google Sheets</p>
                            </div>
                            <span class="px-3 py-1 bg-green-50 text-green-600 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1">
                                <span class="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> LIVE SYNC
                            </span>
                        </div>
                        
                        ${lastSession ? `
                        <div class="space-y-6">
                            <div class="flex items-center gap-6 p-6 bg-gray-50 rounded-3xl border border-gray-100">
                                <div class="w-20 h-20 rounded-full border-4 border-brand-500 border-t-transparent animate-spin-slow flex items-center justify-center relative shadow-sm">
                                    <div class="absolute inset-0 flex items-center justify-center font-black text-sm text-brand-600">${Math.round((lastSession.presentIds.length / (users.length||1)) * 100)}%</div>
                                </div>
                                <div class="flex-1">
                                    <p class="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Sesi Terakhir: ${new Date(lastSession.date).toLocaleDateString('id-ID', {weekday:'long', day:'numeric', month:'short'})}</p>
                                    <h4 class="text-2xl font-black text-gray-900">${lastSession.presentIds.length} Siswa <span class="text-gray-400 text-sm font-bold">Hadir</span></h4>
                                </div>
                            </div>
                        </div>
                        ` : '<div class="p-12 text-center text-gray-400 font-bold text-sm">Belum ada data kehadiran terekam.</div>'}
                    </div>

                    <div class="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-card">
                        <h3 class="text-xl font-black text-gray-900 mb-6">Progres Divisi (Real-Time)</h3>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            ${(() => {
                                const divisions = [...new Set(tasks.map(t => t.division))];
                                if (divisions.length === 0) return '<p class="text-xs text-gray-400 font-bold">Belum ada proker tercatat.</p>';
                                return divisions.map(div => {
                                    const divTasks = tasks.filter(t => t.division === div);
                                    const completed = divTasks.filter(t => t.status === 'done').length;
                                    const progress = divTasks.length ? Math.round((completed / divTasks.length) * 100) : 0;
                                    const color = progress >= 75 ? 'bg-green-500' : (progress >= 30 ? 'bg-orange-500' : 'bg-red-500');
                                    return `
                                    <div class="space-y-2">
                                        <div class="flex justify-between items-center px-1">
                                            <span class="text-[10px] font-black text-gray-900 uppercase tracking-widest">${div.replace('Div. ', '')}</span>
                                            <span class="text-[10px] font-black font-mono text-gray-500">${completed}/${divTasks.length} task</span>
                                        </div>
                                        <div class="h-2.5 bg-gray-50 rounded-full overflow-hidden border border-gray-100 relative">
                                            <div class="${color} h-full transition-all duration-1000 shadow-sm" style="width:${progress}%"></div>
                                        </div>
                                    </div>`;
                                }).join('');
                            })()}
                        </div>
                    </div>
                </div>

                <!-- Right: Quick Summary -->
                <div class="lg:col-span-4 space-y-6">
                    <div class="bg-gradient-to-br from-gray-900 to-gray-800 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
                        <div class="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-md"></div>
                        <h4 class="text-sm font-bold text-gray-300 uppercase tracking-widest mb-1">Total Kas Rohkris</h4>
                        <h3 class="text-4xl font-black mb-6 text-white">Rp ${(balance/1000).toLocaleString('id-ID')}K</h3>
                        <div class="space-y-4">
                            <div class="flex justify-between text-xs font-bold py-2.5 border-b border-white/10">
                                <span class="text-gray-400">Rata-rata Kehadiran</span>
                                <span class="text-white">${allAttendance.length ? Math.round(allAttendance.reduce((s,a)=>s+a.presentIds.length, 0) / allAttendance.length) : 0} Org</span>
                            </div>
                            <div class="flex justify-between text-xs font-bold py-2.5 border-b border-white/10">
                                <span class="text-gray-400">Rata-rata Tasks Terselesaikan</span>
                                <span class="text-white font-mono">${tasks.length ? Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100) : 0}%</span>
                            </div>
                            <div class="flex justify-between text-xs font-bold py-2.5 border-b border-white/10">
                                <span class="text-gray-400">Aktivitas Progres Divisi</span>
                                <span class="${activityColor} font-black">${activitySpeed}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        `;
    },

    bindMonitoringEvents() {
        // ...
    },

    // ===== MANAJEMEN DIVISI (Koordinator & Anggota Divisi) =====
    renderDivision() {
        const division = this.user.division;
        const isKoord = this.user.position === 'Koordinator Divisi';
        
        const tasks = Store.getTasks().filter(t => t.division === division || t.division === 'Div. ' + division).map(t => ({
            id: t.id,
            title: t.title,
            assignedTo: t.assignee || 'Tim',
            deadline: t.dueDate,
            status: t.status === 'done' ? 'Selesai' : (t.status === 'inprogress' ? 'Berjalan' : 'Pending'),
            priority: t.priority || 'medium'
        }));
        
        const members = Store.getUsers().filter(u => u.division === division || u.division === 'Div. ' + division);
        const completedTasks = tasks.filter(t => t.status === 'Selesai').length;
        const progress = tasks.length > 0 ? Math.round((completedTasks/tasks.length)*100) : 0;

        return `
        <div class="space-y-8">
            <!-- Division Header Card -->
            <div class="relative overflow-hidden bg-white rounded-[2rem] p-8 border border-gray-100 shadow-card">
                <div class="absolute top-0 right-0 p-8 opacity-5">
                    <i class="ph-fill ph-users-four text-[10rem]"></i>
                </div>
                <div class="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div class="flex items-center gap-6">
                        <div class="w-20 h-20 gradient-brand rounded-3xl flex items-center justify-center text-4xl text-white shadow-glow-red">
                            <i class="ph-fill ph-users-three"></i>
                        </div>
                        <div>
                            <h2 class="text-3xl font-black text-gray-900 leading-tight">Divisi ${division}</h2>
                            <p class="text-gray-500 font-medium">Panel Manajemen Internal & Monitoring Kerja Tim</p>
                        </div>
                    </div>
                    
                    <div class="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                        <div class="text-right">
                            <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest">Progress Proker</p>
                            <p class="text-xl font-black text-brand-600">${progress}% <span class="text-xs text-gray-400 font-bold">Selesai</span></p>
                        </div>
                        <div class="w-12 h-12 rounded-full border-4 border-gray-200 border-t-brand-500 flex items-center justify-center text-[10px] font-black" style="transform: rotate(${progress * 3.6}deg)">
                            <span style="transform: rotate(-${progress * 3.6}deg)">${completedTasks}/${tasks.length}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <!-- Left: Tasks Managament -->
                <div class="lg:col-span-8 space-y-6">
                    <div class="bg-white rounded-3xl border border-gray-100 shadow-card overflow-hidden">
                        <div class="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                            <div>
                                <h3 class="font-black text-gray-900">Task Management</h3>
                                <p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Daftar Tugas & Tanggung Jawab</p>
                            </div>
                            ${isKoord ? `
                            <button id="add-task-btn" class="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white text-xs font-black rounded-xl hover:bg-black transition-all shadow-lg hover:shadow-xl active:scale-95">
                                <i class="ph-bold ph-plus-circle"></i> Delegasi Tugas
                            </button>` : ''}
                        </div>
                        
                        <div class="p-2">
                        ${tasks.length === 0 ? `
                            <div class="p-12 text-center">
                                <i class="ph-fill ph-notebook text-5xl text-gray-200 mb-3 block"></i>
                                <p class="text-sm text-gray-400 font-medium">Belum ada tugas yang tercatat untuk divisi ini.</p>
                            </div>
                        ` : `
                            <div class="grid gap-2">
                                ${tasks.map(t => `
                                <div class="p-4 bg-white rounded-2xl border border-gray-50 hover:border-brand-100 hover:shadow-sm transition-all group">
                                    <div class="flex items-start justify-between gap-4">
                                        <div class="flex gap-4">
                                            <div class="flex flex-col items-center">
                                                <div class="w-10 h-10 rounded-xl ${t.status === 'Selesai' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'} flex items-center justify-center text-xl shadow-sm">
                                                    <i class="ph-bold ${t.status === 'Selesai' ? 'ph-check-circle' : 'ph-clock'}"></i>
                                                </div>
                                                <div class="flex-1 w-px bg-gray-100 my-2"></div>
                                            </div>
                                            <div>
                                                <h4 class="font-black text-gray-900 group-hover:text-brand-600 transition-colors">${t.title}</h4>
                                                <div class="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                                                    <span class="text-[10px] font-bold text-gray-400 flex items-center gap-1"><i class="ph-bold ph-user"></i> PIC: <span class="text-gray-700">${t.assignedTo}</span></span>
                                                    <span class="text-[10px] font-bold text-gray-400 flex items-center gap-1"><i class="ph-bold ph-calendar"></i> Deadline: <span class="text-red-500">${t.deadline}</span></span>
                                                    <span class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${t.priority === 'high' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}">${t.priority}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div class="px-3 py-1 rounded-lg ${t.status === 'Selesai' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-500'} text-[10px] font-black uppercase tracking-tighter">
                                            ${t.status}
                                        </div>
                                    </div>
                                </div>
                                `).join('')}
                            </div>
                        `}
                        </div>
                    </div>

                    <!-- Additional Module Injection -->
                    ${division === 'Diakonia' ? this.renderDiakoniaModule() : ''}
                    ${isKoord ? this.renderPiketModule() : ''}
                </div>

                <!-- Right: Team Members -->
                <div class="lg:col-span-4 space-y-6">
                    <div class="bg-white rounded-3xl p-6 border border-gray-100 shadow-card">
                        <div class="flex items-center justify-between mb-6">
                            <h3 class="font-black text-gray-900 uppercase tracking-widest text-xs">Anggota Tim</h3>
                            <span class="bg-brand-50 text-brand-600 px-2 py-1 rounded-lg text-[10px] font-black">${members.length} Orang</span>
                        </div>
                        <div class="space-y-4">
                            ${members.map(m => `
                            <div class="flex items-center gap-4 p-2 rounded-2xl hover:bg-gray-50 transition-colors">
                                <div class="relative shrink-0">
                                    <img src="${m.avatar || AVATAR_FALLBACK}" class="w-12 h-12 rounded-2xl object-cover shadow-sm bg-gray-100">
                                    <div class="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${m.active ? 'bg-green-500' : 'bg-gray-300'}"></div>
                                </div>
                                <div class="min-w-0">
                                    <p class="text-sm font-black text-gray-900 truncate">${m.name}</p>
                                    <p class="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">${m.position || 'Anggota'}</p>
                                </div>
                            </div>
                            `).join('')}
                        </div>
                        
                        <div class="mt-8 pt-6 border-t border-dashed border-gray-100">
                            <button class="w-full py-3 bg-gray-50 text-gray-500 text-xs font-bold rounded-xl border border-gray-100 hover:bg-gray-100 transition-all flex items-center justify-center gap-2">
                                <i class="ph-bold ph-chats-circle"></i> Buka Chat Divisi
                            </button>
                        </div>
                    </div>
                    
                    <!-- Online Status Card (Preview for Requirement 9) -->
                    <div class="bg-gradient-to-br from-gray-900 to-black rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
                        <div class="absolute -top-4 -right-4 w-20 h-20 bg-white/5 rounded-full"></div>
                        <h4 class="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">Live Status</h4>
                        <div class="space-y-3">
                            <div class="flex items-center justify-between">
                                <span class="text-[10px] font-bold text-gray-400">Online Sekarang</span>
                                <span class="text-xs font-black text-green-400">${members.filter(m => m.active).length}</span>
                            </div>
                            <div class="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                                <div class="h-full bg-green-500" style="width: ${members.length > 0 ? (members.filter(m => m.active).length / members.length * 100) : 0}%"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        `;
    },

    bindDivisionEvents() {
        document.getElementById('add-task-btn')?.addEventListener('click', () => {
            const mems = Store.getUsers().filter(u => u.division === this.user.division).map(m => `<option value="${m.name}">${m.name}</option>`).join('');
            Swal.fire({
                title: 'Beri Tugas Baru',
                html: `
                    <div class="space-y-3 text-left">
                        <div><label class="text-xs font-bold text-gray-400 block mb-1">Judul Tugas</label><input id="t-title" class="form-input bg-gray-50" placeholder="Contoh: Beli perlengkapan..."></div>
                        <div class="grid grid-cols-2 gap-2">
                            <div><label class="text-xs font-bold text-gray-400 block mb-1">Tugaskan Kepada</label>
                                <select id="t-pic" class="form-input bg-gray-50"><option value="Tim">Seluruh Tim</option>${mems}</select>
                            </div>
                            <div><label class="text-xs font-bold text-gray-400 block mb-1">Prioritas</label>
                                <select id="t-prio" class="form-input bg-gray-50"><option value="high">Tinggi</option><option value="medium" selected>Sedang</option><option value="low">Rendah</option></select>
                            </div>
                        </div>
                        <div><label class="text-xs font-bold text-gray-400 block mb-1">Deadline</label><input id="t-date" type="date" class="form-input bg-gray-50"></div>
                        <div><label class="text-xs font-bold text-gray-400 block mb-1">Tags (Koma terpilih)</label><input id="t-tags" class="form-input bg-gray-50" placeholder="Logistik, Segera..."></div>
                    </div>`,
                confirmButtonColor: '#1f2937',
                confirmButtonText: 'Berikan Tugas',
                showCancelButton: true,
                preConfirm: () => {
                    const title = document.getElementById('t-title').value.trim();
                    const assignee = document.getElementById('t-pic').value;
                    const priority = document.getElementById('t-prio').value;
                    const dueDate = document.getElementById('t-date').value;
                    const tagsRaw = document.getElementById('t-tags').value.trim();
                    const tags = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : [];
                    
                    if (!title || !dueDate) { Swal.showValidationMessage('Judul dan Deadline wajib diisi'); return false; }
                    return { title, assignee, priority, dueDate, tags };
                }
            }).then(r => {
                if (r.isConfirmed) {
                    Store.addTask({
                        title: r.value.title,
                        division: this.user.division, // auto-assigned to this division
                        priority: r.value.priority,
                        dueDate: r.value.dueDate,
                        status: 'todo',
                        progress: 0,
                        assignee: r.value.assignee,
                        description: '',
                        tags: r.value.tags
                    });
                    this.loadView('division');
                    Toast.fire({ icon: 'success', title: 'Tugas diberikan!' });
                }
            });
        });

        // Event listener rilis surat syafaat (Diakonia)
        document.getElementById('syafaat-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const rawText = document.getElementById('sy-text').value.trim();
            if (!rawText) return Swal.fire('Error', 'Pokok doa masih kosong!', 'error');
            
            // Format to simple pseudo-PDF using html2pdf if available, else just simulate
            Swal.fire({
                title: 'Generate PDF & Kirim Email?',
                text: 'Ini akan mengunduh PDF Surat Syafaat dan membuka email klien.',
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#1e3a8a',
                confirmButtonText: 'Ya, Proses'
            }).then(r => {
                if (r.isConfirmed) {
                    const printArea = document.createElement('div');
                    printArea.innerHTML = `
                        <div style="padding:40px; font-family:sans-serif;">
                            <h1 style="color:#1e3a8a; text-align:center;">SURAT POKOK DOA SYAFAAT</h1>
                            <h3 style="text-align:center; color:#666;">Pelayanan Siswa Kristen SMAN 1 Batam</h3>
                            <hr style="margin:20px 0;">
                            <p><strong>Tanggal:</strong> ${new Date().toLocaleDateString('id-ID')}</p>
                            <p><strong>Oleh:</strong> ${this.user.name} (Divisi Diakonia)</p>
                            <div style="margin-top:30px; line-height:1.6; white-space:pre-wrap;">${rawText}</div>
                        </div>
                    `;
                    document.body.appendChild(printArea);

                    // If html2pdf is loaded in index.html
                    if (window.html2pdf) {
                        html2pdf().from(printArea).save('Surat_Syafaat_Rohkris.pdf').then(() => {
                            document.body.removeChild(printArea);
                            window.location.href = 'mailto:diakonia.rohkris.smansa@gmail.com?subject=Surat Syafaat Rohkris&body=Shalom, terlampir pokok doa syafaat minggu ini.';
                            document.getElementById('sy-text').value = '';
                        });
                    } else {
                        // Fallback purely simulate
                        document.body.removeChild(printArea);
                        Swal.fire('Berhasil', 'Simulasi: PDF dibuat & Email klien dibuka', 'success');
                        window.location.href = 'mailto:diakonia.rohkris.smansa@gmail.com?subject=Surat Syafaat Rohkris&body=Shalom, terlampir pokok doa syafaat minggu ini.';
                        document.getElementById('sy-text').value = '';
                    }
                }
            });
        });

        // Event listener tambah jadwal piket (Koord)
        document.getElementById('add-piket-btn')?.addEventListener('click', () => {
            const evTitle = document.getElementById('piket-event').value.trim();
            const evDate = document.getElementById('piket-date').value;
            const r1 = document.getElementById('role-1').value; const n1 = document.getElementById('name-1').value.trim();
            const r2 = document.getElementById('role-2').value; const n2 = document.getElementById('name-2').value.trim();
            const r3 = document.getElementById('role-3').value; const n3 = document.getElementById('name-3').value.trim();

            if (!evTitle || !evDate || !n1 || !n2 || !n3) {
                return Swal.fire('Error', 'Harap lengkapi semua isian', 'error');
            }

            Store.addSchedule({
                division: this.user.division,
                eventTitle: evTitle,
                eventDate: evDate,
                roles: [ { role: r1, personName: n1 }, { role: r2, personName: n2 }, { role: r3, personName: n3 } ]
            });
            this.loadView('division');
            Toast.fire({ icon: 'success', title: 'Jadwal piket disimpan!' });
        });
    },

    // ===== MODUL DIAKONIA (Surat Syafaat) =====
    renderDiakoniaModule() {
        const prayers = Store.getPrayers();
        const consolidated = prayers.map(p => `- [${p.isAnonymous ? 'Anonim' : p.name}] ${p.request}`).join('\\n');

        return `
        <div class="col-span-full mt-6 bg-white rounded-3xl p-6 border border-gray-100 shadow-card">
            <h3 class="font-black text-gray-900 mb-4 flex items-center gap-2"><i class="ph-fill ph-file-pdf text-red-500"></i> Generator Surat Syafaat</h3>
            <p class="text-sm text-gray-500 mb-4">Gabungkan pokok doa dari jemaat menjadi satu dokumen PDF untuk pelayan doa.</p>
            <form id="syafaat-form" class="space-y-4">
                <textarea id="sy-text" rows="8" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 font-mono">${consolidated}</textarea>
                <button type="submit" class="px-6 py-2.5 bg-red-600 text-white font-bold text-sm rounded-xl shadow-lg hover:bg-red-700 transition-colors flex items-center gap-2">
                    <i class="ph-bold ph-download-simple"></i> Download PDF & Kirim
                </button>
            </form>
        </div>
        `;
    },

    // ===== MODUL PIKET DIVISI (Koordinator) =====
    renderPiketModule() {
        const schedules = Store.getSchedulesByDivision(this.user.division);
        return `
        <div class="col-span-full mt-6 bg-white rounded-3xl p-6 border border-gray-100 shadow-card">
            <h3 class="font-black text-gray-900 mb-4 flex items-center gap-2"><i class="ph-fill ph-calendar-star text-blue-500"></i> Jadwal Piket Pelayanan</h3>
            
            <div class="grid md:grid-cols-2 gap-6">
                <div class="space-y-4 bg-gray-50 p-5 rounded-2xl border border-gray-100">
                    <h4 class="font-bold text-gray-900 text-sm">Buat Jadwal Baru</h4>
                    <div><label class="text-xs font-bold text-gray-500 block mb-1">Acara/Ibadah</label><input id="piket-event" class="form-input bg-white" placeholder="Contoh: Ibadah Jumat 12 April"></div>
                    <div><label class="text-xs font-bold text-gray-500 block mb-1">Tanggal</label><input id="piket-date" type="date" class="form-input bg-white"></div>
                    <div class="grid grid-cols-2 gap-2">
                        <input id="role-1" class="form-input bg-white text-xs font-bold" value="WL / MC">
                        <input id="name-1" class="form-input bg-white text-xs" placeholder="Nama Petugas">
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        <input id="role-2" class="form-input bg-white text-xs font-bold" value="Pemusik">
                        <input id="name-2" class="form-input bg-white text-xs" placeholder="Nama Petugas">
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        <input id="role-3" class="form-input bg-white text-xs font-bold" value="Kolektan">
                        <input id="name-3" class="form-input bg-white text-xs" placeholder="Nama Petugas">
                    </div>
                    <button id="add-piket-btn" class="w-full px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 transition-colors">Simpan Jadwal</button>
                </div>
                
                <div class="space-y-3">
                    <h4 class="font-bold text-gray-900 text-sm">Jadwal Terekam</h4>
                    ${schedules.length === 0 ? '<p class="text-xs text-gray-400">Belum ada jadwal.</p>' : ''}
                    ${schedules.map(s => `
                    <div class="bg-white border border-gray-200 p-4 rounded-xl relative group">
                        <button class="delete-piket-btn hover:text-red-500 text-gray-300 transition-colors absolute top-4 right-4 text-xs font-bold" data-id="${s.id}">
                            <i class="ph-fill ph-trash"></i>
                        </button>
                        <div class="flex justify-between items-start mb-2">
                            <div><p class="font-bold text-gray-900 text-sm">${s.eventTitle}</p><p class="text-[10px] text-gray-500">${new Date(s.eventDate).toLocaleDateString('id-ID', { weekday:'long', day:'numeric', month:'long' })}</p></div>
                        </div>
                        <div class="space-y-1 mt-2">
                            ${s.roles.map(r => `<div class="flex justify-between text-xs"><span class="font-bold text-gray-600">${r.role}</span><span class="text-gray-900">${r.personName}</span></div>`).join('')}
                        </div>
                    </div>
                    `).join('')}
                </div>
            </div>
        </div>
        `;
    },

    bindPiketEvents() {
        document.querySelectorAll('.delete-piket-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                Swal.fire({
                    title: 'Hapus jadwal piket?',
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonText: 'Ya, hapus',
                    confirmButtonColor: '#dc2626'
                }).then(r => {
                    if(r.isConfirmed) {
                        Store.deleteSchedule(id);
                        this.loadView('division');
                        Toast.fire({ icon: 'success', title: 'Jadwal dihapus' });
                    }
                });
            });
        });
    },

    // ===== GALLERY MANAGER FOR HUMAS =====
    renderGallery() {
        if (this.user.division !== 'Humas') return '<p>Akses ditolak.</p>';
        const gallery = Store.getGallery();
        return `
        <div class="flex justify-between items-center bg-white p-5 rounded-2xl border border-gray-100 shadow-sm mb-6">
            <div>
                <h2 class="font-bold text-gray-900 text-lg">Manajemen Galeri (Humas)</h2>
                <p class="text-gray-500 text-sm">Upload foto dokumentasi kegiatan (Maks 1MB per foto untuk menjaga kuota memori web).</p>
            </div>
            <button id="add-gallery-btn" class="flex items-center gap-2 px-4 py-2 gradient-brand text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all text-sm">
                <i class="ph-bold ph-plus"></i> Upload Foto
            </button>
        </div>

        <div class="grid md:grid-cols-3 gap-6">
            ${gallery.length === 0 ? '<div class="col-span-full text-center p-10"><p class="text-gray-400 font-bold">Belum ada foto galeri.</p></div>' : ''}
            ${gallery.map(g => `
            <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden group">
                <div class="relative h-48 bg-gray-100 overflow-hidden cursor-pointer" onclick="window.open('${g.thumbnail}', '_blank')">
                    <img src="${g.thumbnail || 'https://picsum.photos/400/300'}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                    <span class="absolute top-3 right-3 px-2 py-1 text-[10px] font-bold bg-black/60 text-white rounded-lg backdrop-blur-sm">${g.category}</span>
                </div>
                <div class="p-5 flex flex-col justify-between" style="min-h: 120px;">
                    <div>
                        <h3 class="font-bold text-gray-900 mb-1 line-clamp-1">${g.title}</h3>
                        <p class="text-xs text-gray-500 mb-4 line-clamp-2">${g.description}</p>
                    </div>
                    <div class="flex items-center justify-between mt-auto">
                        <span class="text-[10px] text-gray-400">${new Date(g.id).toLocaleDateString('id-ID')}</span>
                        <button class="delete-gallery-btn w-8 h-8 rounded-lg bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors" data-id="${g.id}">
                            <i class="ph-bold ph-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
            `).join('')}
        </div>
        `;
    },

    bindGalleryEvents() {
        document.getElementById('add-gallery-btn')?.addEventListener('click', () => {
            Swal.fire({
                title: 'Upload Foto Baru',
                html: `
                    <div class="space-y-3 text-left">
                        <input id="swal-g-title" class="form-input bg-gray-50 w-full mb-2" placeholder="Judul Foto (cth: Retreat 2024)">
                        <input id="swal-g-desc" class="form-input bg-gray-50 w-full mb-2" placeholder="Deskripsi Singkat">
                        <select id="swal-g-cat" class="form-input bg-gray-50 w-full mb-2">
                            <option value="Ibadah">Ibadah</option>
                            <option value="Retreat">Retreat</option>
                            <option value="Rapat">Rapat</option>
                            <option value="Dokumentasi">Dokumentasi</option>
                        </select>
                        <label class="text-xs font-bold text-gray-500 block">Pilih Gambar (Maks 1MB):</label>
                        <input type="file" id="swal-g-file" accept="image/*" class="w-full p-2 border border-gray-200 rounded-xl bg-gray-50 text-sm">
                    </div>
                `,
                focusConfirm: false,
                confirmButtonText: 'Upload',
                confirmButtonColor: '#8B0000',
                preConfirm: () => {
                    const title = document.getElementById('swal-g-title').value.trim();
                    const fileInput = document.getElementById('swal-g-file');
                    const file = fileInput.files[0];
                    if(!title || !file) { Swal.showValidationMessage('Judul dan Gambar wajib diisi'); return false;}
                    if(file.size > 2 * 1024 * 1024) { Swal.showValidationMessage('Ukuran gambar terlalu besar (Maks 2MB)'); return false;}

                    return new Promise((resolve) => {
                        const reader = new FileReader();
                        reader.onload = (e) => {
                            resolve({
                                title,
                                desc: document.getElementById('swal-g-desc').value.trim(),
                                cat: document.getElementById('swal-g-cat').value,
                                base64: e.target.result
                            });
                        };
                        reader.readAsDataURL(file);
                    });
                }
            }).then(r => {
                if(r.isConfirmed) {
                    const u = Auth.getCurrentUser();
                    Store.addGalleryItem({
                        title: r.value.title,
                        description: r.value.desc,
                        thumbnail: r.value.base64,
                        category: r.value.cat,
                        addedBy: u.id
                    });
                    this.loadView('gallery');
                    Swal.fire('Berhasil', 'Foto berhasil diunggah dan disimpan ke LocalStorage', 'success');
                }
            });
        });

        document.querySelectorAll('.delete-gallery-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                Swal.fire({ title: 'Hapus Album?', icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33' })
                    .then(r => { if(r.isConfirmed) { Store.deleteGalleryItem(id); this.loadView('gallery'); } });
            });
        });
    },

    // ===================================================================
    //  RENUNGAN HARIAN
    // ===================================================================
    renderDevotional() {
        const devs = Store.getDevotionals();
        const today = new Date().toISOString().split('T')[0];
        const isSaved = devs.some(d => d.date === today);
        const todayDev = isSaved ? devs.find(d => d.date === today) : Store.getTodaysDevotional();
        const others = devs.filter(d => d.id !== (todayDev?.id));
        const catColors = { Kasih: 'bg-red-100 text-red-700', Keberanian: 'bg-blue-100 text-blue-700', Syukur: 'bg-yellow-100 text-yellow-700', Iman: 'bg-purple-100 text-purple-700', Pengharapan: 'bg-green-100 text-green-700' };

        if (!todayDev) return `<div class="bg-white rounded-2xl p-12 text-center border border-gray-100"><i class="ph-fill ph-book-open-text text-5xl text-gray-200 mb-4 block"></i><p class="text-gray-400">Belum ada renungan hari ini.</p></div>`;

        return `
        <div class="space-y-6 max-w-4xl mx-auto">
            <!-- Main Devotional Card -->
            <div class="rounded-3xl overflow-hidden shadow-xl" style="background: linear-gradient(135deg, #0f0f0f 0%, #1a0000 40%, #3B0000 100%);">
                <div class="p-8 md:p-10">
                    <div class="flex items-center justify-between flex-wrap gap-3 mb-8">
                        <div class="flex items-center gap-3">
                            <div class="w-12 h-12 rounded-2xl bg-gold-500/20 border border-gold-500/30 flex items-center justify-center">
                                <i class="ph-fill ph-book-open-text text-2xl text-gold-500"></i>
                            </div>
                            <div>
                                <p class="text-gold-500 text-xs font-bold uppercase tracking-widest">Renungan Harian</p>
                                <p class="text-gray-400 text-xs">${new Date(todayDev.date + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            </div>
                        </div>
                        <span class="px-3 py-1 rounded-full text-xs font-bold ${catColors[todayDev.category] || 'bg-gray-100 text-gray-600'}">${todayDev.category}</span>
                    </div>

                    <h2 class="font-heading font-black text-3xl md:text-4xl text-white mb-6 leading-tight">${todayDev.title}</h2>

                    <!-- Verse Banner -->
                    <div class="bg-white/8 backdrop-blur-sm border border-white/10 rounded-2xl p-6 mb-8">
                        <p class="text-gold-400 text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2"><i class="ph-fill ph-cross"></i> ${todayDev.verse}</p>
                        <p class="text-white text-lg leading-relaxed italic font-light">${todayDev.verseText}</p>
                    </div>

                    <!-- Content -->
                    <div class="text-gray-300 leading-relaxed text-base space-y-4">
                        ${todayDev.content.split('\n\n').map(p => `<p>${p}</p>`).join('')}
                    </div>

                    <!-- Reflection & Prayer -->
                    <div class="grid md:grid-cols-2 gap-4 mt-8">
                        <div class="bg-white/6 rounded-2xl p-5 border border-white/8">
                            <p class="text-gold-500 text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2"><i class="ph-fill ph-lightbulb"></i> Pertanyaan Refleksi</p>
                            <p class="text-gray-300 text-sm leading-relaxed italic">${todayDev.reflection}</p>
                        </div>
                        <div class="bg-white/6 rounded-2xl p-5 border border-white/8">
                            <p class="text-gold-500 text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2"><i class="ph-bold ph-cross"></i> Doa</p>
                            <p class="text-gray-300 text-sm leading-relaxed italic">${todayDev.prayer}</p>
                        </div>
                    </div>
                    <p class="text-gray-600 text-xs text-right mt-6 flex items-center justify-end gap-1">
                        <i class="ph-fill ph-sparkle text-gold-500"></i> Ditulis oleh: ${todayDev.author} 
                    </p>
                </div>
                
                <!-- AI Loading Overlay (Hidden by Default) -->
                <div id="ai-dev-loader" class="hidden absolute inset-0 z-20 backdrop-blur-md bg-black/50 flex flex-col items-center justify-center text-white">
                    <i class="ph-fill ph-sparkle text-5xl text-gold-500 animate-pulse mb-4"></i>
                    <h3 class="font-bold text-lg">AI Sedang Menyusun Renungan...</h3>
                    <p class="text-sm text-gray-300 mt-1">Mengambil ayat dan refleksi hari ini</p>
                </div>
            </div>

            <!-- Archived Devotionals -->
            ${others.length ? `
            <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                <div class="p-5 border-b border-gray-100">
                    <h4 class="font-bold text-gray-900 flex items-center gap-2"><i class="ph-fill ph-archive text-brand-base"></i> Renungan Sebelumnya</h4>
                </div>
                <div class="divide-y divide-gray-50">
                    ${others.map(d => `
                    <div class="p-4 flex items-start gap-4 hover:bg-gray-50 transition-colors cursor-pointer group" onclick="window._studentView.showDevotionalDetail(${d.id})">
                        <div class="w-10 h-10 rounded-xl bg-brand-50 text-brand-base flex items-center justify-center flex-shrink-0 group-hover:bg-brand-base group-hover:text-white transition-all">
                            <i class="ph-fill ph-book-open-text text-lg"></i>
                        </div>
                        <div class="min-w-0 flex-1">
                            <p class="font-bold text-gray-900 text-sm group-hover:text-brand-base transition-colors">${d.title}</p>
                            <p class="text-gray-400 text-xs mt-0.5">${new Date(d.date + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} · ${d.verse}</p>
                        </div>
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${catColors[d.category] || 'bg-gray-100 text-gray-500'} flex-shrink-0">${d.category}</span>
                    </div>`).join('')}
                </div>
            </div>` : ''}
        </div>`;
    },

    showDevotionalDetail(id) {
        const dev = Store.getDevotionals().find(d => d.id === id);
        if (!dev) return;
        const catColors = { Kasih: '#dc2626', Keberanian: '#2563eb', Syukur: '#d97706', Iman: '#7c3aed', Pengharapan: '#16a34a' };
        Swal.fire({
            title: dev.title,
            html: `
            <div class="text-left space-y-4">
                <div class="p-4 bg-amber-50 rounded-xl border border-amber-100">
                    <p class="text-amber-800 text-xs font-bold uppercase tracking-wider mb-2">${dev.verse}</p>
                    <p class="text-amber-900 italic leading-relaxed text-sm">${dev.verseText}</p>
                </div>
                <div class="text-gray-600 text-sm leading-relaxed">${dev.content.split('\n\n').map(p => `<p class="mb-3">${p}</p>`).join('')}</div>
                <div class="p-3 bg-gray-50 rounded-xl">
                    <p class="text-xs font-bold text-gray-500 mb-2">💡 ${dev.reflection}</p>
                    <p class="text-xs text-gray-500 italic">🙏 ${dev.prayer}</p>
                </div>
            </div>`,
            confirmButtonColor: catColors[dev.category] || '#8B0000',
            confirmButtonText: 'Amin 🙏',
            width: '600px',
        });
    },

    bindDevotionalEvents() { 
        window._studentView = this; 
        
        // Check if we need to auto-generate AI devotional for today
        const today = new Date().toISOString().split('T')[0];
        const isSaved = Store.getDevotionals().some(d => d.date === today);
        const apiKey = Store.getConfig().geminiAPIKey;

        if (!isSaved && apiKey) {
            const loader = document.getElementById('ai-dev-loader');
            if (loader) {
                // Ensure card is relative for absolute overlay
                loader.parentElement.classList.add('relative');
                loader.classList.remove('hidden');
                
                Store.generateAIDevotional().then(aiDev => {
                    if (aiDev) {
                        Store.addDevotional(aiDev);
                        // Refresh view to show new AI devotional
                        setTimeout(() => this.loadView('devotional'), 500);
                    } else {
                        // Failed, just hide loader and fallback to static
                        loader.classList.add('hidden');
                        Toast.fire({ icon: 'warning', title: 'Gagal memuat AI, menggunakan renungan offline.' });
                    }
                });
            }
        }
    },

    // ===================================================================
    //  IZIN TIDAK HADIR
    // ===================================================================
    renderLeave() {
        const user = this.user;
        const myLeaves = Store.getLeavesByUser(user.id);
        const events = Store.getPublicEvents().filter(e => new Date(e.date) >= new Date()).slice(0, 8);
        const statusConfig = {
            pending: { bg: 'bg-yellow-50 border-yellow-200', badge: 'bg-yellow-100 text-yellow-700', label: 'Menunggu', icon: 'ph-clock' },
            approved: { bg: 'bg-green-50 border-green-200', badge: 'bg-green-100 text-green-700', label: 'Disetujui', icon: 'ph-check-circle' },
            rejected: { bg: 'bg-red-50 border-red-200', badge: 'bg-red-100 text-red-700', label: 'Ditolak', icon: 'ph-x-circle' },
        };

        return `
        <div class="grid lg:grid-cols-5 gap-6 max-w-6xl mx-auto">
            <!-- Form Pengajuan -->
            <div class="lg:col-span-2 space-y-5">
                <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                    <div class="p-5 border-b border-gray-100">
                        <h4 class="font-bold text-gray-900 flex items-center gap-2"><i class="ph-fill ph-calendar-x text-brand-base text-lg"></i> Ajukan Izin Baru</h4>
                        <p class="text-gray-400 text-xs mt-1">Isi formulir di bawah untuk mengajukan izin tidak hadir secara resmi.</p>
                    </div>
                    <form id="leave-form" class="p-5 space-y-4">
                        <div>
                            <label class="block text-xs font-bold text-gray-600 mb-1.5">Kegiatan yang Tidak Dihadiri *</label>
                            <select id="leave-event" class="input-field w-full" required>
                                <option value="">-- Pilih Kegiatan --</option>
                                <option value="Ibadah Jumat Rutin">Ibadah Jumat Rutin</option>
                                ${events.map(e => `<option value="${e.title}">${e.title} (${new Date(e.date).toLocaleDateString('id-ID', {day:'numeric', month:'short'})})</option>`).join('')}
                                <option value="Lainnya">Kegiatan Lainnya...</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-gray-600 mb-1.5">Tanggal Kegiatan *</label>
                            <input type="date" id="leave-date" class="input-field w-full" required min="${new Date().toISOString().split('T')[0]}">
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-gray-600 mb-1.5">Alasan Izin *</label>
                            <select id="leave-reason" class="input-field w-full" required>
                                <option value="">-- Pilih Alasan --</option>
                                <option>Sakit</option>
                                <option>Izin Keluarga</option>
                                <option>Kegiatan Sekolah Lain</option>
                                <option>Keperluan Darurat</option>
                                <option>Lainnya</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-gray-600 mb-1.5">Keterangan Tambahan</label>
                            <textarea id="leave-notes" rows="3" placeholder="Jelaskan secara singkat alasanmu..." class="input-field w-full resize-none text-sm"></textarea>
                        </div>
                        <button type="submit" class="w-full py-3.5 gradient-brand text-white font-bold rounded-xl hover:shadow-glow-red transition-all flex items-center justify-center gap-2">
                            <i class="ph-bold ph-paper-plane-tilt"></i> Kirim Pengajuan Izin
                        </button>
                        <p class="text-gray-400 text-[10px] text-center">Pengajuan akan diverifikasi oleh PJ WE CARE kelasmu dalam 1x24 jam.</p>
                    </form>
                </div>
            </div>

            <!-- Riwayat Izin -->
            <div class="lg:col-span-3">
                <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                    <div class="p-5 border-b border-gray-100">
                        <h4 class="font-bold text-gray-900 flex items-center gap-2"><i class="ph-fill ph-list-checks text-blue-600 text-lg"></i> Riwayat Pengajuan Izinmu</h4>
                    </div>
                    ${myLeaves.length === 0 ? `
                    <div class="p-12 text-center">
                        <i class="ph-fill ph-calendar-check text-5xl text-gray-200 mb-3 block"></i>
                        <p class="text-gray-400 font-medium">Belum ada pengajuan izin.</p>
                        <p class="text-gray-300 text-sm mt-1">Isi form di samping untuk membuat pengajuan baru.</p>
                    </div>` : `
                    <div class="divide-y divide-gray-50">
                        ${myLeaves.map(l => {
                            const cfg = statusConfig[l.status] || statusConfig.pending;
                            return `
                            <div class="p-4 ${cfg.bg} border-l-4">
                                <div class="flex items-start justify-between gap-3 flex-wrap">
                                    <div>
                                        <div class="flex items-center gap-2 mb-1">
                                            <span class="font-bold text-gray-900 text-sm">${l.eventName}</span>
                                            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg.badge} flex items-center gap-1"><i class="ph-fill ${cfg.icon}"></i>${cfg.label}</span>
                                        </div>
                                        <p class="text-gray-500 text-xs">${new Date(l.eventDate).toLocaleDateString('id-ID', {day:'numeric', month:'long', year:'numeric'})} · ${l.reason}</p>
                                        ${l.notes ? `<p class="text-gray-500 text-xs mt-1 italic">"${l.notes}"</p>` : ''}
                                        ${l.reviewNote ? `<div class="mt-2 p-2 bg-white/70 rounded-lg text-xs text-gray-600"><strong>Catatan WE CARE:</strong> ${l.reviewNote}</div>` : ''}
                                    </div>
                                    <p class="text-gray-400 text-[10px] flex-shrink-0">${new Date(l.submittedAt).toLocaleDateString('id-ID', {day:'numeric', month:'short'})}</p>
                                </div>
                            </div>`;
                        }).join('')}
                    </div>`}
                </div>
            </div>
        </div>`;
    },

    bindLeaveEvents() {
        document.getElementById('leave-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const eventName = document.getElementById('leave-event').value;
            const eventDate = document.getElementById('leave-date').value;
            const reason = document.getElementById('leave-reason').value;
            const notes = document.getElementById('leave-notes').value;
            if (!eventName || !eventDate || !reason) { Swal.fire({ icon: 'warning', title: 'Lengkapi form terlebih dahulu!', timer: 1500, showConfirmButton: false }); return; }
            
            Swal.fire({ title: 'Menyusun Surat Izin Resmi...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
            
            // Bypass local PDF generation for instant feedback!
            const submittedLeave = Store.submitLeave({ userId: this.user.id, userName: this.user.name, userClass: this.user.class, eventDate, eventName, reason, notes });
                
            // Blast WA ke Pembina / Admin secara langsung
            const config = JSON.parse(localStorage.getItem('rohkris_config') || '{}');
            let phone = Array.isArray(config.botContacts) 
                ? (config.botContacts.find(c => c.id === 'pembina')?.phone || '')
                : (config.botContacts?.pembina || '');
            
            // Fallback for user test:
            if (!phone) phone = '6285836064404'; // Explicit fallback based on user's message
                
            const reviewLink = window.location.origin + window.location.pathname + '#doc?id=DOC-LV-' + submittedLeave.id + '&v=' + submittedLeave.token;
            
            const msgBody = `📝 *PENGAJUAN IZIN TIDAK HADIR BARU*

Shalom Pembina / Pengurus,
Terdapat pengajuan izin baru dari anggota Rohkris:

👤 *Nama:* ${this.user.name}
📚 *Kelas:* ${this.user.class}
📅 *Kegiatan:* ${eventName}
⚠️ *Alasan:* ${reason}

Silakan buka tautan aman berikut untuk melihat detail dokumen asli dan memberikan persetujuan (Akses Otomatis tanpa Login):
🔗 ${reviewLink}

_Pesan otomatis dari Portal Rohkris SMANSA Batam_`;

            // Import WhatsAppAPI
            import('../api/waha.js').then(module => {
                const WhatsAppAPI = module.default;
                
                if (phone) {
                    WhatsAppAPI.sendMessage(phone, msgBody)
                        .then(s => {
                            if (!s) console.error("Izin Text Sent to Pembina FAILED");
                        })
                        .catch(e => console.error('WAHA Error Pembina', e));
                }
                
                // REQUIREMENT: Sick leave letter via WhatsApp to supervisor (dynamic from config)
                if (reason === 'Sakit') {
                    let supervisorPhone = Array.isArray(config.botContacts)
                        ? (config.botContacts.find(c => c.id === 'supervisor')?.phone || config.botContacts.find(c => c.id === 'pembina')?.phone || '')
                        : (config.botContacts?.supervisor || config.botContacts?.pembina || '');
                    if (!supervisorPhone) supervisorPhone = '6285836064404';
                    
                    if (supervisorPhone) {
                        const supervisorMsg = `🏥 *PEMBERITAHUAN SAKIT - ROHKRIS SMANSA*\n\nShalom Bapak/Ibu,\nSiswa a.n *${this.user.name}* dari Kelas *${this.user.class}* memohon izin tidak dapat mengikuti kegiatan *${eventName}* karena sedang sakit.\n\nSilakan tinjau surat keterangan sakit di portal resmi berikut:\n🔗 ${reviewLink}`;
                        
                        WhatsAppAPI.sendMessage(supervisorPhone, supervisorMsg)
                            .then(s => console.log("Sick Leave Text Sent to Supervisor", s))
                            .catch(e => console.error('WAHA Error Supervisor', e));
                    }
                }
            });

            Swal.close();
            setTimeout(() => {
                Swal.fire({ icon: 'success', title: 'Pengajuan Terkirim!', text: 'Surat Izin resmi telah dibentuk dan link tautan aman dikirim ke Pembina.', confirmButtonColor: '#8B0000' })
                    .then(() => this.loadView('leave'));
            }, 100);
        });
    },

    async generateLeavePdf(user, eventName, eventDate, reason, notes) {
        const dateFormatted = new Date(eventDate).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        
        // Base64 Logo (Fallback for html2pdf to avoid missing image CORS issues)
        const logoUrl = window.location.protocol === 'file:' 
            ? './assets/images/logo-leviel.png' 
            : window.location.origin + '/assets/images/logo-leviel.png';

        const pdfContent = `
        <div id="pdf-leave-content" style="font-family: 'Times New Roman', Times, serif; padding: 40px; width: 800px; margin: 0 auto; color: #000; background: #fff; line-height: 1.5; box-sizing: border-box;">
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

            <div style="text-align: center; margin-bottom: 30px;">
                <h3 style="margin: 0; font-size: 16px; text-decoration: underline; font-weight: bold;">SURAT PEMBERITAHUAN IZIN TIDAK HADIR</h3>
            </div>

            <p style="font-size: 14px; margin-bottom: 15px;">Shalom, dengan hormat,</p>
            <p style="font-size: 14px; margin-bottom: 15px;">Melalui surat ini, saya yang bertanda tangan di bawah ini:</p>
            
            <table style="width: 100%; margin-bottom: 20px; font-size: 14px; padding-left: 20px;">
                <tr><td style="width: 25%; padding: 4px 0;">Nama Lengkap</td><td style="width: 3%;">:</td><td><b>${user.name}</b></td></tr>
                <tr><td style="padding: 4px 0;">Kelas</td><td>:</td><td>${user.class}</td></tr>
            </table>

            <p style="font-size: 14px; margin-bottom: 15px; text-align: justify;">
                Memberitahukan bahwa saya <b>berhalangan hadir</b> pada kegiatan Rohkris:
            </p>

            <table style="width: 100%; margin-bottom: 20px; font-size: 14px; padding-left: 20px;">
                <tr><td style="width: 25%; padding: 4px 0;">Nama Kegiatan</td><td style="width: 3%;">:</td><td><b>${eventName}</b></td></tr>
                <tr><td style="padding: 4px 0;">Tanggal</td><td>:</td><td>${dateFormatted}</td></tr>
                <tr><td style="padding: 4px 0;">Alasan Izin</td><td>:</td><td><b>${reason}</b></td></tr>
                ${notes ? `<tr><td style="padding: 4px 0; vertical-align: top;">Keterangan Lengkap</td><td style="vertical-align: top;">:</td><td style="vertical-align: top;">${notes}</td></tr>` : ''}
            </table>

            <p style="font-size: 14px; margin-bottom: 60px; text-align: justify; line-height: 1.8;">
                Demikian surat pemberitahuan izin tidak hadir ini saya sampaikan dengan sebenar-benarnya dan penuh tanggung jawab. Atas perhatian dan pengertian dari Bapak/Ibu Pembina serta Pengurus Rohkris, saya ucapkan terima kasih. Tuhan Yesus Memberkati.
            </p>

            <table style="width: 100%; font-size: 14px; margin-top: 20px;">
                <tr>
                    <td style="width: 55%;"></td>
                    <td style="width: 45%; text-align: center;">
                        <p style="margin: 0 0 5px 0;">Batam, ${new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</p>
                        <p style="margin: 0 0 70px 0;">Hormat Saya,</p>
                        <p style="margin: 0; font-weight: bold; text-decoration: underline; text-transform: uppercase;">${user.name}</p>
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
                    filename: `Surat_Izin_${user.name.replace(/ /g,'_')}.pdf`,
                    image: { type: 'jpeg', quality: 1.0 },
                    html2canvas: { scale: 2, useCORS: false, letterRendering: true, allowTaint: true },
                    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
                };
                const worker = html2pdf().set(opt).from(container.firstChild);
                const base64str = await worker.outputPdf('datauristring');
                if (document.body.contains(container)) document.body.removeChild(container);
                return base64str;
            }
        } catch (error) { 
            console.error("PDF Generate Error:", error); 
        }

        if(document.body.contains(container)) document.body.removeChild(container);
        return null;
    },

    // ===================================================================
    //  DOKUMEN RESMI
    // ===================================================================
    renderDocuments() {
        const isWC = this.user.isWeCare;
        const isAdmin = this.user.role === 'admin';
        const docs = isAdmin || isWC ? Store.getDocuments() : Store.getPublicDocuments();
        const typeIcon = { pdf: 'ph-file-pdf', docx: 'ph-file-doc', xlsx: 'ph-file-xls', zip: 'ph-file-zip' };
        const typeColor = { pdf: 'text-red-500 bg-red-50', docx: 'text-blue-500 bg-blue-50', xlsx: 'text-green-500 bg-green-50' };

        return `
        <div class="space-y-5">
            <!-- Documents Grid -->
            <div id="docs-grid" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                ${docs.map(doc => `
                <div class="doc-card bg-white rounded-2xl border border-gray-100 shadow-card p-5 hover-lift flex flex-col" data-cat="${doc.category}">
                    <div class="flex items-start justify-between gap-3 mb-4">
                        <div class="w-12 h-12 rounded-xl ${typeColor[doc.fileType] || 'text-gray-500 bg-gray-100'} flex items-center justify-center flex-shrink-0">
                            <i class="ph-fill ${typeIcon[doc.fileType] || 'ph-file'} text-2xl"></i>
                        </div>
                        ${!doc.isPublic ? '<span class="px-2 py-0.5 bg-orange-100 text-orange-700 text-[10px] font-black rounded uppercase">Internal</span>' : ''}
                    </div>
                    <h3 class="font-bold text-gray-900 text-sm leading-tight mb-2 flex-1">${doc.title}</h3>
                    <p class="text-gray-400 text-xs leading-relaxed mb-4 line-clamp-2">${doc.description}</p>
                    <div class="flex items-center justify-between pt-3 border-t border-gray-50">
                        <div>
                            <span class="text-xs text-gray-400">${doc.fileSize} · ${doc.fileType.toUpperCase()}</span>
                            <span class="ml-3 text-xs text-gray-400"><i class="ph-fill ph-download-simple"></i> ${doc.downloads}</span>
                        </div>
                        <a href="${doc.fileUrl}" target="_blank" onclick="Store.incrementDocDownload(${doc.id})" class="flex items-center gap-1.5 px-4 py-2 gradient-brand text-white text-xs font-bold rounded-xl hover:shadow-glow-red transition-all">
                            <i class="ph-bold ph-download-simple"></i> Unduh
                        </a>
                    </div>
                </div>`).join('')}
            </div>

            ${docs.length === 0 ? `<div class="bg-white rounded-2xl p-12 text-center border border-gray-100"><i class="ph-fill ph-files text-5xl text-gray-200 mb-3 block"></i><p class="text-gray-400">Belum ada dokumen yang tersedia.</p></div>` : ''}
        </div>`;
    },



    // ===================================================================
    //  ABSENSI BUDI PEKERTI (WE CARE only)
    // ===================================================================
    renderBpAttendance() {
        if (!this.isWC) return '<p class="text-gray-500">Akses ditolak.</p>';
        const targetClass = this.user.wecareClass || this.user.class;
        const history = Store.getBpAttendanceByClass(targetClass);
        const todayStr = new Date().toISOString().split('T')[0];
        const todayRecord = history.find(r => r.date === todayStr);

        return `
        <div class="max-w-4xl mx-auto space-y-5">
            <!-- Header -->
            <div class="bg-gradient-to-r from-purple-600 to-purple-800 rounded-2xl p-6 text-white">
                <h3 class="font-heading font-black text-xl mb-1 flex items-center gap-2">
                    <i class="ph-fill ph-student"></i> Absensi Budi Pekerti
                </h3>
                <p class="text-purple-200 text-sm">Kelas ${targetClass} · ${new Date().toLocaleDateString('id-ID', {weekday:'long', day:'numeric', month:'long', year:'numeric'})}</p>
                <p class="text-purple-300 text-xs mt-2">Catat siswa yang <strong>TIDAK HADIR</strong> dalam kegiatan Budi Pekerti hari ini.</p>
            </div>

            ${todayRecord ? `
            <div class="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
                <i class="ph-fill ph-check-circle text-4xl text-green-500 mb-3 block"></i>
                <h3 class="font-bold text-green-700 mb-1">Absen BP Hari Ini Sudah Disubmit!</h3>
                <p class="text-green-600 text-sm">Tema/Mapel: ${todayRecord.subject} · ${todayRecord.presentCount}/${todayRecord.presentCount + todayRecord.absentCount} hadir</p>
            </div>` : `
            <form id="bp-attendance-form" class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                <div class="p-5 border-b border-gray-100 space-y-4">
                    <div class="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-xs font-bold text-gray-600 mb-1.5">Nama Guru / PIC *</label>
                            <input type="text" id="bp-teacher" placeholder="Contoh: Pak Budi Santoso" class="input-field w-full" required>
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-gray-600 mb-1.5">Tema/Topik Budi Pekerti *</label>
                            <input type="text" id="bp-subject" placeholder="Contoh: Kejujuran & Integritas" class="input-field w-full" required>
                        </div>
                    </div>
                </div>
                <div class="p-5">
                    <div class="flex items-center justify-between mb-4">
                        <p class="font-bold text-gray-700 text-sm">Daftar Siswa — Centang jika TIDAK HADIR</p>
                        <span class="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded">${this.students.length} siswa</span>
                    </div>
                    <div class="space-y-2">
                        ${this.students.map((s, i) => `
                        <label class="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all">
                            <input type="checkbox" name="bp-absent" value="${s.id}" class="w-4 h-4 rounded accent-purple-600">
                            <span class="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-sm flex-shrink-0">${s.name.charAt(0)}</span>
                            <span class="font-semibold text-gray-900 text-sm flex-1">${s.name}</span>
                            <span class="text-gray-400 text-xs">${String(i + 1).padStart(2, '0')}</span>
                        </label>`).join('')}
                    </div>
                </div>
                <div class="p-5 border-t border-gray-100 flex justify-end gap-3">
                    <button type="submit" class="px-8 py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 shadow-lg transition-all flex items-center gap-2">
                        <i class="ph-bold ph-paper-plane-tilt"></i> Simpan Absensi BP
                    </button>
                </div>
            </form>`}

            <!-- History -->
            ${history.length > 0 ? `
            <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                <div class="p-5 border-b border-gray-100">
                    <h4 class="font-bold text-gray-900">Riwayat Absensi Budi Pekerti</h4>
                </div>
                <div class="divide-y divide-gray-50">
                    ${history.slice(0, 5).map(r => {
                        const rate = Math.round((r.presentCount / (r.presentCount + r.absentCount)) * 100);
                        return `
                        <div class="p-4 flex items-center gap-4">
                            <div class="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex flex-col items-center justify-center flex-shrink-0 text-center">
                                <span class="text-[9px] font-black">${new Date(r.date).toLocaleString('id-ID', {month:'short'})}</span>
                                <span class="font-heading font-black text-lg leading-none">${new Date(r.date).getDate()}</span>
                            </div>
                            <div class="flex-1 min-w-0">
                                <p class="font-bold text-gray-900 text-sm truncate">${r.subject}</p>
                                <p class="text-gray-400 text-xs">Guru: ${r.teacher} · ${r.presentCount}/${r.presentCount + r.absentCount} hadir</p>
                            </div>
                            <div class="text-right">
                                <p class="font-black text-lg ${rate >= 80 ? 'text-green-600' : rate >= 60 ? 'text-yellow-600' : 'text-red-600'}">${rate}%</p>
                            </div>
                        </div>`;
                    }).join('')}
                </div>
            </div>` : ''}
        </div>`;
    },

    bindBpAttendanceEvents() {
        window._studentView = this;
        document.getElementById('bp-attendance-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const teacher = document.getElementById('bp-teacher').value.trim();
            const subject = document.getElementById('bp-subject').value.trim();
            if (!teacher || !subject) { Swal.fire({ icon: 'warning', title: 'Isi semua field!', timer: 1500, showConfirmButton: false }); return; }
            const absentIds = Array.from(document.querySelectorAll('input[name="bp-absent"]:checked')).map(i => parseInt(i.value));
            const presentCount = this.students.length - absentIds.length;
            const absentCount = absentIds.length;
            const className = this.user.wecareClass || this.user.class;
            
            const bpRecord = Store.submitBpAttendance({
                date: new Date().toISOString().split('T')[0],
                class: className,
                teacher, subject, absentIds,
                presentCount, absentCount,
                submittedBy: this.user.id,
            });

            // WA Notification to Pembina
            const config = Store.getConfig();
            let phone = Array.isArray(config.botContacts) 
                ? (config.botContacts.find(c => c.id === 'pembina')?.phone || '')
                : (config.botContacts?.pembina || '');
            if (!phone) phone = '6285836064404';

            const percentage = Math.round((presentCount / (presentCount + absentCount)) * 100);
            
            const pctColor = percentage > 80 ? 'color:#16a34a;' : (percentage > 50 ? 'color:#d97706;' : 'color:#dc2626;');
            const tokenId = 'BP' + Date.now().toString(36);
            let notHadirHtml = '<p style="color:#b91c1c; font-size:14px; margin:0; font-weight:500;">Puji Tuhan, semua siswa hadir! 🎉</p>';
            if (absentIds.length > 0) {
                const lis = absentIds.map(id => {
                    const stu = Store.getStudents().find(s => s.id === id);
                    return '<li style="margin-bottom:4px;">' + (stu ? stu.name : 'Unknown') + '</li>';
                }).join('');
                notHadirHtml = '<ul style="color:#b91c1c; font-size:14px; margin:0; padding-left:20px;">' + lis + '</ul>';
            }

            Store.addDocumentArchive({
                id: tokenId,
                type: 'Presentasi Laporan Absensi Budi Pekerti',
                token: tokenId,
                title: `Laporan ${className} (${percentage}% Hadir)`,
                content: `<div style="font-family:'Inter',sans-serif; text-align:center; padding: 40px 20px;">
                        <img src="https://smansabatam.sch.id/wp-content/uploads/2022/01/logo-SMANSA-1-P.png" alt="Logo" style="width:80px; margin:0 auto 20px;">
                        <h1 style="color:#111827; font-size:28px; font-weight:900; margin-bottom:5px;">LAPORAN BUDI PEKERTI</h1>
                        <p style="color:#6b7280; font-size:16px;">SMA Negeri 1 Batam &middot; Kelas ${className}</p>
                        
                        <div style="margin: 40px auto; max-width: 400px; background:#f9fafb; padding:30px; border-radius: 20px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); border: 1px solid #f3f4f6;">
                            <p style="font-size:14px; font-weight:bold; color:#9ca3af; text-transform:uppercase; letter-spacing:1px; margin-bottom:10px;">TINGKAT KEHADIRAN</p>
                            <h2 style="${pctColor} font-size: 64px; font-weight:900; line-height:1; margin-bottom:5px;">${percentage}%</h2>
                            <p style="color:#4b5563; font-size:16px; font-weight:600;">${presentCount} Hadir dari Total ${presentCount + absentCount} Siswa</p>
                            
                            <div style="margin-top:25px; padding-top:25px; border-top:2px dashed #e5e7eb; text-align:left;">
                                <p style="margin-bottom:8px;"><span style="color:#9ca3af; display:inline-block; width:60px;">Tema</span><strong style="color:#1f2937;">${subject}</strong></p>
                                <p style="margin-bottom:8px;"><span style="color:#9ca3af; display:inline-block; width:60px;">Guru</span><strong style="color:#1f2937;">${teacher}</strong></p>
                            </div>
                        </div>
                        
                        <div style="background:#fef2f2; border:1px solid #fee2e2; border-radius:12px; padding:20px; max-width:400px; margin:0 auto; text-align:left;">
                            <h4 style="color:#991b1b; font-weight:bold; margin-bottom:10px; font-size:13px; text-transform:uppercase;"><span style="margin-right:5px;">🔴</span> Siswa Tidak Hadir (${absentCount})</h4>
                            ${notHadirHtml}
                        </div>
                    </div>`,
                author: 'System Auto-Generated',
                date: new Date().toISOString()
            });

            const reviewLink = window.location.origin + window.location.pathname + '#doc=' + tokenId;
            
            const msgBody = `📊 *LAPORAN ABSENSI BUDI PEKERTI (REAL-TIME)*\n\nShalom Pembina,\nPengurus kelas *${className}* baru saja merampungkan absen Budi Pekerti hari ini.\n\n📚 *Tema:* ${subject}\n👨‍🏫 *Guru:* ${teacher}\n✅ *Tingkat Kehadiran:* ${percentage}% (${presentCount} dari ${presentCount + absentCount})\n\nSilakan klik link berikut untuk melihat Data Lengkap dan *Presentasi Grafis Kehadiran* secara mendalam:\n🔗 ${reviewLink}\n\n_Sistem Web Rohkris SMANSA_`;

            import('../api/waha.js').then(module => {
                module.default.sendMessage(phone, msgBody).catch(()=>{});
            }).catch(e => console.error('WAHA failed loading', e));

            Swal.fire({ icon: 'success', title: 'Absen Budi Pekerti Selesai!', text: 'Laporan sukses terkirim ke sistem dan WA Pembina.', timer: 2000, showConfirmButton: false });
            setTimeout(() => this.loadView('bpattendance'), 2100);
        });
    },

    // ===================================================================
    //  KELOLA IZIN (WE CARE — approve/reject leave requests)
    // ===================================================================
    renderManageLeaves() {
        if (!this.isWC) return '<p class="text-gray-500">Akses ditolak.</p>';
        const targetClass = this.user.wecareClass || this.user.class;
        // Get leaves for students in this WE CARE class
        const classStudentIds = this.students.map(s => s.id);
        // Get user IDs in our class from Store users
        const classUsers = Store.getUsers().filter(u => u.class === targetClass);
        const classUserIds = classUsers.map(u => u.id);
        const allLeaves = Store.getLeaves().filter(l => classUserIds.includes(l.userId) || l.userClass === targetClass);
        const pending = allLeaves.filter(l => l.status === 'pending');
        const reviewed = allLeaves.filter(l => l.status !== 'pending');
        const statusIcon = { approved: 'ph-check-circle text-green-500', rejected: 'ph-x-circle text-red-500', pending: 'ph-clock text-yellow-500' };
        const statusLabel = { approved: 'Disetujui', rejected: 'Ditolak', pending: 'Menunggu' };

        return `
        <div class="max-w-3xl mx-auto space-y-5">
            ${pending.length > 0 ? `
            <!-- Pending Reviews -->
            <div class="bg-white rounded-2xl border border-yellow-200 shadow-card overflow-hidden">
                <div class="p-5 border-b border-yellow-100 bg-yellow-50 flex items-center justify-between">
                    <h4 class="font-bold text-yellow-800 flex items-center gap-2"><i class="ph-fill ph-clock text-yellow-600"></i> Menunggu Review (${pending.length})</h4>
                    <span class="px-2 py-0.5 bg-yellow-400 text-white text-xs font-black rounded-full">${pending.length}</span>
                </div>
                <div class="divide-y divide-gray-50">
                    ${pending.map(l => `
                    <div class="p-4">
                        <div class="flex items-start justify-between gap-3 mb-3">
                            <div>
                                <p class="font-bold text-gray-900 text-sm">${l.userName} <span class="text-gray-400 font-normal text-xs">· Kelas ${l.userClass}</span></p>
                                <p class="text-gray-600 text-sm mt-0.5">${l.eventName}</p>
                                <p class="text-gray-400 text-xs">${new Date(l.eventDate).toLocaleDateString('id-ID', {day:'numeric', month:'long', year:'numeric'})} · Alasan: <strong>${l.reason}</strong></p>
                                ${l.notes ? `<p class="text-gray-500 text-xs mt-1 italic">"${l.notes}"</p>` : ''}
                            </div>
                            <p class="text-gray-400 text-[10px] flex-shrink-0">${new Date(l.submittedAt).toLocaleDateString('id-ID', {day:'numeric', month:'short'})}</p>
                        </div>
                        <div class="flex gap-2">
                            <button class="approve-leave-btn flex-1 py-2 bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 font-bold rounded-xl text-sm transition-colors" data-id="${l.id}">
                                <i class="ph-bold ph-check"></i> Setujui
                            </button>
                            <button class="reject-leave-btn flex-1 py-2 bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 font-bold rounded-xl text-sm transition-colors" data-id="${l.id}">
                                <i class="ph-bold ph-x"></i> Tolak
                            </button>
                        </div>
                    </div>`).join('')}
                </div>
            </div>` : `
            <div class="bg-green-50 border border-green-200 rounded-2xl p-8 text-center">
                <i class="ph-fill ph-check-circle text-4xl text-green-500 mb-2 block"></i>
                <p class="font-bold text-green-700">Tidak ada pengajuan yang pending!</p>
                <p class="text-green-600 text-sm mt-1">Semua pengajuan izin sudah diproses.</p>
            </div>`}

            <!-- Reviewed History -->
            ${reviewed.length > 0 ? `
            <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                <div class="p-5 border-b border-gray-100"><h4 class="font-bold text-gray-900">Riwayat Review (${reviewed.length})</h4></div>
                <div class="divide-y divide-gray-50">
                    ${reviewed.slice(0, 10).map(l => `
                    <div class="p-4 flex items-center gap-3">
                        <i class="ph-fill ${statusIcon[l.status]} text-xl flex-shrink-0"></i>
                        <div class="flex-1 min-w-0">
                            <p class="font-bold text-gray-900 text-sm">${l.userName} — ${l.eventName}</p>
                            <p class="text-gray-400 text-xs">${l.reason} · ${new Date(l.eventDate).toLocaleDateString('id-ID', {day:'numeric', month:'short', year:'numeric'})}</p>
                        </div>
                        <span class="text-xs font-bold text-gray-500">${statusLabel[l.status]}</span>
                    </div>`).join('')}
                </div>
            </div>` : ''}
        </div>`;
    },

    bindManageLeavesEvents() {
        window._studentView = this;
        document.querySelectorAll('.approve-leave-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const { value: note } = await Swal.fire({
                    title: 'Setujui Izin?',
                    input: 'text',
                    inputPlaceholder: 'Catatan (opsional, misal: semoga cepat sembuh)',
                    showCancelButton: true,
                    confirmButtonColor: '#16a34a',
                    confirmButtonText: 'Ya, Setujui!',
                    cancelButtonText: 'Batal',
                });
                if (note !== undefined) {
                    Store.reviewLeave(parseInt(btn.dataset.id), 'approved', note, this.user.id);
                    this.loadView('manageleaves');
                }
            });
        });

        document.querySelectorAll('.reject-leave-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const { value: note } = await Swal.fire({
                    title: 'Tolak Izin?',
                    input: 'text',
                    inputPlaceholder: 'Alasan penolakan...',
                    inputValidator: v => !v ? 'Wajib isi alasan penolakan!' : null,
                    showCancelButton: true,
                    confirmButtonColor: '#dc2626',
                    confirmButtonText: 'Ya, Tolak',
                    cancelButtonText: 'Batal',
                });
                if (note) {
                    Store.reviewLeave(parseInt(btn.dataset.id), 'rejected', note, this.user.id);
                    this.loadView('manageleaves');
                }
            });
        });
    },

    // ===== RENDER & BIND QRIS PERSEMBAHAN =====
    renderQris() {
        window._studentView = this;
        const canEdit = this.user.role === 'admin' || this.user.position === 'Bendahara 1';
        const currentQris = Store.getQrisImage() || 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIiB2aWV3Qm94PSIwIDAgMzAwIDMwMCI+PHJlY3QgZmlsbD0iI0YzRjRGNiIgd2lkdGg9IjMwMCIgaGVpZ2h0PSIzMDAiLz48dGV4dCBmaWxsPSIjOUNBM0FGIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNiIgZm9udC13ZWlnaHQ9ImJvbGQiIHg9IjUwJSIgeT0iNTAlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5RUklTIEJlbHVtIERpYXR1cjwvdGV4dD48L3N2Zz4=';
        
        return `
        <div class="max-w-4xl mx-auto space-y-6">
            <!-- Virtual Checkout Card (Online Shopping Motif) -->
            <div class="bg-white rounded-3xl border border-gray-100 shadow-card overflow-hidden">
                <div class="bg-gray-50/50 border-b border-gray-100 p-6 flex items-center justify-between">
                    <div>
                        <h2 class="font-black text-gray-900 text-2xl flex items-center gap-2">
                            Persembahan Kasih
                        </h2>
                        <p class="text-xs font-bold text-gray-500 mt-1 uppercase tracking-wider">Rohkris SMAN 1 Batam Official</p>
                    </div>
                </div>

                <div class="p-8 flex flex-col md:flex-row gap-12 items-center justify-center">
                    <!-- QR Box Side -->
                    <div class="flex flex-col items-center gap-6 shrink-0 z-10">
                        <div class="relative group">
                            <div class="bg-white p-6 rounded-3xl border-2 border-dashed border-gray-200 shadow-sm relative z-10 w-64 h-64 flex items-center justify-center">
                                <img src="${currentQris}" class="w-full h-full object-contain rounded-xl" id="qris-img-preview" alt="QR Code QRIS Persembahan">
                            </div>
                            <div class="absolute inset-0 bg-brand-500/10 rounded-3xl blur-2xl z-0 scale-105 group-hover:scale-110 group-hover:bg-brand-500/15 transition-all duration-500"></div>
                            <div class="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-white px-4 py-2 rounded-full border border-gray-100 shadow-card font-black text-brand-600 text-xs shadow-glow-red z-20 w-max">
                                SCAN DI SINI 👈
                            </div>
                        </div>
                        <a href="${currentQris}" download="QRIS_Persembahan.png" class="mt-2 px-6 py-2.5 bg-white text-brand-600 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-brand-50 transition-colors border border-gray-200 shadow-sm w-full">
                            <i class="ph-bold ph-download-simple text-lg"></i> Download QRIS
                        </a>
                    </div>

                    <!-- Checkout Instructions Side -->
                    <div class="flex-1 w-full max-w-sm space-y-6">
                        <div>
                            <h3 class="font-black text-gray-900 text-lg mb-4 hidden md:block border-b border-gray-100 pb-2">Instruksi Persembahan</h3>
                            <div class="space-y-5 relative before:absolute before:inset-y-0 before:left-[15px] before:w-[2px] before:bg-brand-100">
                                <!-- Step 1 -->
                                <div class="flex items-start gap-4 relative">
                                    <div class="w-8 h-8 rounded-full bg-brand-50 text-brand-base font-black text-sm flex items-center justify-center shadow-glow-red shrink-0 z-10 border border-brand-100">1</div>
                                    <div class="pt-1">
                                        <h4 class="font-bold text-gray-900 text-sm">Pilih Metode Persembahan</h4>
                                        <p class="text-xs font-medium text-gray-500 mt-1">Buka M-Banking favorit (BCA, Mandiri, dll) atau E-Wallet (Gopay, OVO, ShopeePay).</p>
                                        <div class="flex flex-wrap gap-2 mt-2">
                                            <span class="px-2 py-1 bg-gray-50 border border-gray-100 rounded text-[10px] font-black tracking-widest text-gray-400">GOPAY</span>
                                            <span class="px-2 py-1 bg-gray-50 border border-gray-100 rounded text-[10px] font-black tracking-widest text-gray-400">OVO</span>
                                            <span class="px-2 py-1 bg-gray-50 border border-gray-100 rounded text-[10px] font-black tracking-widest text-gray-400">DANA</span>
                                            <span class="px-2 py-1 bg-gray-50 border border-gray-100 rounded text-[10px] font-black tracking-widest text-gray-400">BCA/MANDIRI/DLL</span>
                                        </div>
                                    </div>
                                </div>
                                <!-- Step 2 -->
                                <div class="flex items-start gap-4 relative">
                                    <div class="w-8 h-8 rounded-full bg-brand-50 text-brand-base font-black text-sm flex items-center justify-center shadow-glow-red shrink-0 z-10 border border-brand-100">2</div>
                                    <div class="pt-1">
                                        <h4 class="font-bold text-gray-900 text-sm">Arahkan Scanner & Konfirmasi</h4>
                                        <p class="text-xs font-medium text-gray-500 mt-1">Gunakan scanner QR dari aplikasi tersebut ke gambar di samping. Masukkan nominal sukarela dan cocokkan nama pemilik ("Rohkris SMAN 1 Batam").</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="bg-gray-50/50 p-4 border-t border-gray-100 text-center flex items-center justify-center gap-2">
                     <i class="ph-fill ph-lock-key text-gray-400 text-lg"></i>
                     <span class="text-xs font-bold text-gray-500">Secured Transaction by Sistem Administrasi Web</span>
                </div>
            </div>

            <!-- Upload Area (For Admin or Bendahara 1 ONLY) -->
            ${canEdit ? `
            <div class="bg-white rounded-2xl p-6 border-2 border-brand-100 shadow-card flex flex-col md:flex-row gap-5 items-start md:items-center justify-between relative overflow-hidden">
                <div class="absolute -right-4 -top-4 w-24 h-24 bg-brand-50 rounded-full blur-2xl z-0 pointer-events-none"></div>
                <div class="relative z-10 w-full md:w-auto">
                    <div class="flex items-center gap-2 mb-1">
                        <i class="ph-fill ph-upload-simple text-brand-500 text-xl"></i>
                        <h3 class="font-black text-gray-900 text-sm uppercase tracking-wider">Upload Gambar Identitas QRIS</h3>
                    </div>
                    <p class="text-xs text-brand-700/80 font-semibold max-w-sm">Pilih gambar/foto QRIS dari perangkat Anda dan tekan Simpan.</p>
                </div>
                <div class="flex max-w-full group w-full md:w-auto relative z-10 items-center">
                    <input type="file" id="qris-upload-input" accept="image/*" class="flex-1 w-full sm:min-w-[250px] px-4 py-2 bg-gray-50 border border-gray-200 rounded-l-xl text-sm font-semibold focus:outline-none focus:border-brand-500 transition-all text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer">
                    <button id="qris-save-btn" class="px-5 py-3 h-[50px] gradient-brand hover:opacity-90 text-white font-black text-sm rounded-r-xl transition-all shadow-md shrink-0 focus:scale-95">Simpan Data</button>
                </div>
            </div>
            ` : ''}
        </div>
        `;
    },

    bindQrisEvents() {
        const fileInput = document.getElementById('qris-upload-input');
        const preview = document.getElementById('qris-img-preview');
        
        if (fileInput && preview) {
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => { preview.src = ev.target.result; };
                    reader.readAsDataURL(file);
                }
            });
        }

        const btn = document.getElementById('qris-save-btn');
        if (btn) {
            btn.addEventListener('click', () => {
                const file = fileInput?.files[0];
                
                if (!file) {
                    return Swal.fire('Error', 'Pilih gambar terlebih dahulu', 'error');
                }
                
                const reader = new FileReader();
                reader.onload = (e) => {
                    const dataUrl = e.target.result;
                    Store.setQrisImage(dataUrl);
                    Swal.fire({
                        icon: 'success',
                        title: 'QRIS Diupdate',
                        text: 'Gambar persembahan berhasil diubah secara publik.',
                        confirmButtonColor: '#8B0000'
                    });
                    
                    const preview = document.getElementById('qris-img-preview');
                    if (preview) preview.src = dataUrl;
                    
                    if (fileInput) fileInput.value = '';
                };
                reader.readAsDataURL(file);
            });
        }
    },

    renderProfile() {
        const user = this.user;
        let roleText = user.position || 'Anggota';
        if (user.position === 'Koordinator Divisi' && user.division) {
            roleText = 'Koordinator Divisi ' + user.division;
        } else if (user.position === 'Ketua' && user.division === 'BPH') {
            roleText = 'Ketua Umum';
        } else if (user.position === 'Wakil Ketua' && user.division === 'BPH') {
            roleText = 'Wakil Ketua Umum';
        } else if (user.position !== 'Pembina' && user.position !== 'Admin') {
            roleText = (user.position === 'Anggota' ? 'Anggota ' : user.position + ' ') + (user.division && user.division !== 'Umum' ? 'Divisi ' + user.division : '');
        }

        let genderText = 'Belum Diatur';
        if (user.gender) {
            const g = user.gender.toString().toLowerCase();
            if (g === 'male' || g === 'l' || g === 'laki-laki' || g === 'pria') genderText = 'Laki-laki';
            else if (g === 'female' || g === 'p' || g === 'perempuan' || g === 'wanita') genderText = 'Perempuan';
            else genderText = user.gender;
        }

        return `
        <div class="max-w-4xl mx-auto space-y-6 pb-12 animate-fade-in">
            <!-- Profile Card -->
            <div class="bg-white rounded-[2rem] border border-gray-100 shadow-card overflow-hidden relative">
                <!-- Banner Background -->
                <div class="h-40 sm:h-56 gradient-brand relative overflow-hidden">
                    <div class="absolute inset-0 bg-black/10"></div>
                    <!-- Decorative subtle shapes -->
                    <div class="absolute -bottom-10 -left-10 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl"></div>
                    <div class="absolute top-10 -right-10 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl"></div>
                </div>
                
                <div class="px-6 md:px-12 pb-10">
                    <div class="flex flex-col items-center -mt-20 sm:-mt-24 mb-6 relative z-10">
                        <!-- Avatar Stack -->
                        <div class="relative group">
                            <img src="${user.avatar || AVATAR_FALLBACK}" 
                                 class="w-32 h-32 sm:w-40 sm:h-40 rounded-full object-cover ring-[8px] sm:ring-[12px] ring-white shadow-2xl bg-white border border-gray-100" />
                            <label class="absolute bottom-1 right-1 sm:bottom-2 sm:right-2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-brand-600 shadow-xl flex items-center justify-center text-white hover:bg-brand-700 border-2 border-white transition-all transform hover:scale-110 cursor-pointer">
                                <i class="ph-bold ph-camera text-lg sm:text-xl"></i>
                                <input type="file" id="profile-avatar-input" class="hidden" accept="image/*">
                            </label>
                        </div>
                        
                        <!-- Name & Role -->
                        <div class="text-center mt-5">
                            <h2 class="text-3xl sm:text-4xl font-black text-gray-900 leading-tight tracking-tight">${user.name}</h2>
                            <p class="inline-flex items-center gap-2 mt-2 px-4 py-1.5 bg-brand-50 text-brand-700 font-bold uppercase tracking-widest text-[10px] sm:text-xs rounded-full border border-brand-100 shadow-sm">
                                <i class="ph-fill ph-shield-star text-brand-500 text-sm"></i> ${roleText}
                            </p>
                        </div>
                    </div>

                    <!-- Highlight Array / Ribbons -->
                    <div class="flex flex-wrap items-center justify-center gap-6 sm:gap-12 py-6 border-y border-gray-100 mb-8 bg-gray-50/50 rounded-3xl mx-auto max-w-2xl">
                        <div class="text-center px-4">
                            <div class="w-12 h-12 mx-auto rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xl mb-3 shadow-sm"><i class="ph-fill ph-calendar-check"></i></div>
                            <p class="text-3xl font-black text-gray-900 leading-none">${user.attendanceCount || 0}</p>
                            <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1.5">Ibadah Diikuti</p>
                        </div>
                        <div class="w-px h-16 bg-gray-200 hidden sm:block"></div>
                        <div class="text-center px-4">
                            <div class="w-12 h-12 mx-auto rounded-full bg-gray-100 text-gray-600 flex items-center justify-center text-xl mb-3 shadow-sm"><i class="ph-fill ph-identification-card"></i></div>
                            <p class="text-3xl font-black text-gray-900 leading-none">#${user.id}</p>
                            <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1.5">ID Anggota</p>
                        </div>
                    </div>

                    <!-- Account Details -->
                    <div class="max-w-2xl mx-auto space-y-5">
                         <h4 class="text-sm font-black text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <i class="ph-fill ph-user-circle-gear text-brand-500 text-xl"></i> Validasi Identitas
                         </h4>
                         
                         <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                             <!-- Info Box -->
                             <div class="p-4 bg-white border border-gray-100 rounded-2xl flex items-center gap-4 hover:shadow-card transition-all group">
                                 <div class="w-12 h-12 rounded-xl bg-gray-50 text-gray-500 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-brand-50 group-hover:text-brand-600 transition-all">
                                     <i class="ph-fill ph-at text-xl"></i>
                                 </div>
                                 <div>
                                     <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest">Username Akses</p>
                                     <p class="text-sm font-bold text-gray-900 mt-1">@${user.username}</p>
                                 </div>
                             </div>

                             <div class="p-4 bg-white border border-gray-100 rounded-2xl flex items-center gap-4 hover:shadow-card transition-all group">
                                 <div class="w-12 h-12 rounded-xl bg-gray-50 text-gray-500 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-brand-50 group-hover:text-brand-600 transition-all">
                                     <i class="ph-fill ph-envelope-simple text-xl"></i>
                                 </div>
                                 <div class="overflow-hidden">
                                     <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest">Alamat Email</p>
                                     <p class="text-sm font-bold text-gray-900 mt-1 truncate max-w-[150px] sm:max-w-full">${user.email || 'Belum ditambahkan'}</p>
                                 </div>
                             </div>

                             <div class="p-4 bg-white border border-gray-100 rounded-2xl flex items-center gap-4 hover:shadow-card transition-all group">
                                 <div class="w-12 h-12 rounded-xl bg-gray-50 text-gray-500 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-brand-50 group-hover:text-brand-600 transition-all">
                                     <i class="ph-fill ph-chalkboard-teacher text-xl"></i>
                                 </div>
                                 <div>
                                     <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest">Kelas / Tingkat</p>
                                     <p class="text-sm font-bold text-gray-900 mt-1">${user.class || '-'}</p>
                                 </div>
                             </div>

                             <div class="p-4 bg-white border border-gray-100 rounded-2xl flex items-center gap-4 hover:shadow-card transition-all group">
                                 <div class="w-12 h-12 rounded-xl bg-gray-50 text-gray-500 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-brand-50 group-hover:text-brand-600 transition-all">
                                     <i class="ph-fill ph-gender-intersex text-xl"></i>
                                 </div>
                                 <div>
                                     <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest">Gender</p>
                                     <p class="text-sm font-bold text-gray-900 mt-1 capitalize">${genderText}</p>
                                 </div>
                             </div>
                         </div>
                    </div>
                </div>
            </div>
        </div>
        `;
    },

    bindProfileEvents() {
        document.getElementById('profile-avatar-input')?.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if(!file) return;
            // File size validation max 2MB
            if (file.size > 2 * 1024 * 1024) {
                Swal.fire({ icon: 'error', title: 'Ukuran Terlalu Besar', text: 'Maksimal ukuran gambar adalah 2MB.', confirmButtonColor: '#8B0000' });
                e.target.value = '';
                return;
            }
            const reader = new FileReader();
            reader.onload = (event) => {
                const imageUrl = event.target.result;
                
                Swal.fire({
                    title: 'Crop Foto Profil',
                    html: `
                        <div style="max-height: 400px; width: 100%;" class="bg-gray-100 rounded-xl overflow-hidden shadow-inner flex items-center justify-center">
                            <img id="cropper-image" src="${imageUrl}" style="display:block; max-width: 100%; max-height: 400px;">
                        </div>
                    `,
                    width: '600px',
                    showCancelButton: true,
                    confirmButtonText: '<i class="ph-bold ph-crop"></i> Simpan Gambar',
                    cancelButtonText: 'Batal',
                    confirmButtonColor: '#8B0000',
                    cancelButtonColor: '#6B7280',
                    didOpen: () => {
                        const image = document.getElementById('cropper-image');
                        window.profileCropper = new Cropper(image, {
                            aspectRatio: 1, // enforce square profile picture
                            viewMode: 2, // restrict crop box to not exceed canvas
                            dragMode: 'move', // move canvas instead of crop box
                            autoCropArea: 0.9,
                            restore: false,
                            guides: true,
                            center: true,
                            highlight: false,
                            cropBoxMovable: true,
                            cropBoxResizable: true,
                            toggleDragModeOnDblclick: false,
                        });
                    },
                    willClose: () => {
                        if (window.profileCropper) {
                            window.profileCropper.destroy();
                            window.profileCropper = null;
                        }
                    },
                    preConfirm: () => {
                        if (window.profileCropper) {
                            // Produce a resized 300x300 image to save LocalStorage quota
                            return window.profileCropper.getCroppedCanvas({
                                width: 300,
                                height: 300,
                            }).toDataURL('image/jpeg', 0.85);
                        }
                    }
                }).then((result) => {
                    // Reset input so user can pick the exact same file again if they cancelled
                    e.target.value = '';
                    
                    if (result.isConfirmed && result.value) {
                        const dataUrl = result.value;
                        Store.updateUser(this.user.id, { avatar: dataUrl });
                        this.user.avatar = dataUrl;
                        this.loadView('profile');
                        window.Toast?.fire({ icon: 'success', title: 'Foto profil diperbarui' }) || Swal.fire('Berhasil', 'Foto profil diperbarui', 'success');
                        
                        // Update avatar universally in the DOM
                        document.querySelectorAll('img').forEach(img => {
                            if (img.classList.contains('rounded-full')) {
                                img.src = dataUrl;
                            }
                        });
                    }
                });
            };
            reader.readAsDataURL(file);
        });
    },

};

export default StudentView;
