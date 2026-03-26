import Auth from '../auth.js';
import Store from '../store.js';
const AVATAR_FALLBACK = window.AVATAR_FALLBACK || 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iIzljYTNhZiI+PHJlY3Qgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0IiBmaWxsPSIjZjNmNGY2Ii8+PHBhdGggZD0iTTEyIDEyYzIuMjEgMCA0LTEuNzkgNC00cy0xLjc5LTQtNC00LTQgMS43OS00IDQgMS43OSA0IDQgNHptMCAyYy0yLjY3IDAtOCAxLjM0LTggNHYyaDE2di0yYzAtMi42Ni01LjMzLTQtOC00eiIvPjwvc3ZnPg==';

// ====== HELPER: Sidebar + Header HTML ======
function buildShell({ title, subtitle, menuItems, accentColor = 'brand', userName, userTitle, userAvatar, unreadAnns = 0 }) {
    const colors = {
        brand: { dot: 'bg-brand-base', badge: 'text-brand-500 border-brand-500/30 bg-brand-500/10' },
        blue: { dot: 'bg-blue-500', badge: 'text-blue-400 border-blue-500/30 bg-blue-500/10' },
        green: { dot: 'bg-green-500', badge: 'text-green-400 border-green-500/30 bg-green-500/10' },
    };
    const c = colors[accentColor] || colors.brand;

    return `
    <div class="flex h-screen overflow-hidden bg-surface-50">
        <!-- Sidebar Overlay (mobile) -->
        <div id="sidebar-overlay" class="sidebar-overlay" onclick="document.getElementById('sidebar').classList.remove('open');this.classList.remove('show')"></div>

        <!-- Sidebar -->
        <aside id="sidebar" class="sidebar-desktop fixed lg:static inset-y-0 left-0 z-30 w-64 flex flex-col h-full bg-surface-900 border-r border-white/6 flex-shrink-0">
            <!-- Logo -->
            <div class="h-[72px] flex items-center px-6 border-b border-white/6 flex-shrink-0">
                <div class="flex items-center gap-3 cursor-pointer w-full" onclick="window.location.hash=''">
                    <div class="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0">
                        <img src="assets/images/logo-leviel.png" alt="Leviel" class="w-full h-full object-contain" onerror="this.style.display='none'">
                    </div>
                    <div class="min-w-0">
                        <div class="font-heading font-black text-white text-base leading-none truncate">Rohkris SMANSA</div>
                        <div class="text-gold-500 text-[9px] font-bold uppercase tracking-widest mt-0.5">${subtitle}</div>
                    </div>
                </div>
            </div>

            <!-- Nav Items -->
            <nav class="flex-1 overflow-y-auto py-6 px-3 space-y-0.5">
                <p class="px-3 text-[10px] font-black text-gray-600 uppercase tracking-widest mb-3">Menu</p>
                ${menuItems.map(item => `
                <a data-view="${item.view}" href="javascript:void(0)"
                   class="sidebar-link nav-link flex items-center gap-3 px-3 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-white/6 font-semibold text-sm transition-all group">
                    <i class="ph-fill ${item.icon} text-xl group-hover:scale-110 transition-transform flex-shrink-0"></i>
                    <span>${item.label}</span>
                </a>
                `).join('')}
            </nav>

            <!-- User + Logout -->
            <div class="p-4 border-t border-white/6 flex-shrink-0 space-y-2">
                <div class="flex items-center gap-3 px-2 py-2 cursor-pointer hover:bg-white/10 rounded-xl transition-colors group" onclick="window.adminView.showProfileModal()">
                    <div class="relative flex-shrink-0">
                        <img src="${userAvatar}" alt="" class="w-9 h-9 rounded-full object-cover border-2 border-white/20 group-hover:border-gold-400 transition-colors">
                        <div class="absolute bottom-0 right-0 w-3 h-3 bg-brand-base border border-white rounded-full flex items-center justify-center rotate-45 group-hover:bg-gold-500 transition-colors">
                            <i class="ph-bold ph-pencil-simple text-[8px] text-white"></i>
                        </div>
                    </div>
                    <div class="min-w-0 flex-1 flex items-center justify-between">
                        <div>
                            <div class="text-white font-semibold text-sm leading-none truncate group-hover:text-gold-400 transition-colors">${userName}</div>
                            <div class="text-gray-500 text-xs mt-0.5 truncate">${userTitle}</div>
                        </div>
                    </div>
                </div>
                <button id="logout-btn" class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-500 hover:text-red-400 hover:bg-red-500/10 font-semibold text-sm transition-all group border border-transparent hover:border-red-500/20">
                    <i class="ph-bold ph-sign-out text-lg group-hover:-translate-x-1 transition-transform"></i> Keluar
                </button>
            </div>
        </aside>

        <!-- Main Column -->
        <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
            <!-- Top Header -->
            <header class="h-[72px] bg-white border-b border-gray-100 flex items-center justify-between px-6 gap-4 flex-shrink-0">
                <div class="flex items-center gap-4">
                    <!-- Mobile hamburger -->
                    <button id="mobile-sidebar-btn" class="lg:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors">
                        <i class="ph-bold ph-list text-xl text-gray-600"></i>
                    </button>
                    <div>
                        <h1 class="font-heading font-black text-lg text-gray-900 leading-none" id="page-title">${title}</h1>
                        <p class="text-gray-400 text-xs font-medium" id="page-subtitle">Selamat datang kembali 👋</p>
                    </div>
                </div>
                <div class="flex items-center gap-3">
                    <button onclick="window.adminView.showProfileModal()" class="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-brand-50 text-brand-base rounded-xl text-xs font-bold hover:bg-brand-100 transition-colors">
                        <i class="ph-bold ph-user-circle"></i> Profil Saya
                    </button>
                    <button id="notif-btn" class="relative p-2.5 rounded-xl hover:bg-gray-50 transition-colors border border-gray-100" >
                        <i class="ph-fill ph-bell text-xl text-gray-500"></i>
                        <!-- Bell dot: only shown if there are unread announcements -->
                        ${unreadAnns > 0 ? '<span class="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-base badge-pulse"></span>' : ''}
                    </button>
                </div>
            </header>

            <!-- Content Area -->
            <main id="main-content" class="flex-1 overflow-y-auto p-6 space-y-6">
                <!-- Filled by view JS -->
            </main>
        </div>
    </div>
    `;
}

const AdminView = {
    currentView: 'overview',

    async render() {
        const user = Auth.getCurrentUser();
        if (!user) {
            window.location.hash = '#login';
            return '<div class="p-8 text-center bg-surface-50 h-screen flex items-center justify-center">Redirecting to login...</div>';
        }
        const menuItems = [
            { view: 'overview',       label: 'Overview',         icon: 'ph-chart-line-up' },
            { view: 'finance',        label: 'Keuangan',         icon: 'ph-wallet' },
            { view: 'qris',           label: 'QRIS & Persembahan', icon: 'ph-qr-code' },
            { view: 'qr_generator',   label: 'Generate QR Absen', icon: 'ph-projector-screen' },
            { view: 'tasks',          label: 'Task Divisi',      icon: 'ph-kanban' },
            { view: 'events',         label: 'Event Manager',    icon: 'ph-calendar-plus' },
            { view: 'announcements',  label: 'Pengumuman',       icon: 'ph-megaphone-simple' },
            { view: 'members',        label: 'Data Anggota',     icon: 'ph-users-three' },
            { view: 'gallery',        label: 'Galeri Manager',   icon: 'ph-images' },
            { view: 'devotionals',    label: 'Renungan Harian',  icon: 'ph-book-open-text' },
            { view: 'documents',      label: 'Dokumen Resmi',    icon: 'ph-files' },
            { view: 'leaves',         label: 'Kelola Izin',      icon: 'ph-clipboard-text' },
            { view: 'config',         label: 'Pengaturan',       icon: 'ph-gear' },
            { view: 'feedback',       label: 'Aspirasi Siswa',   icon: 'ph-envelope-simple-open' },
            { view: 'ai_assistant',   label: 'Asisten Humas AI', icon: 'ph-robot' },
            { view: 'ai_secretary',   label: 'Generasi Dokumen AI', icon: 'ph-magic-wand' },
            { view: 'scheduling',     label: 'Sistem Penjadwalan AI', icon: 'ph-clock-user' },
        ];

        const unreadAnns = Store.getAnnouncements().filter(a => !(a.readBy || []).includes(user.id)).length;

        return buildShell({
            title: 'BPH Overview',
            subtitle: 'Admin BPH',
            menuItems,
            accentColor: 'brand',
            userName: user.name,
            userTitle: user.title,
            userAvatar: user.avatar,
            unreadAnns,
        });
    },

    async afterRender() {
        const user = Auth.getCurrentUser();
        if (!user) return;
        
        this.currentView = 'overview';
        this.setupBaseListeners(user);
        this.loadView('overview');
    },

    setupBaseListeners(user) {
        // Mobile sidebar
        document.getElementById('mobile-sidebar-btn')?.addEventListener('click', () => {
            const sidebar = document.getElementById('sidebar');
            const overlay = document.getElementById('sidebar-overlay');
            sidebar.classList.toggle('open');
            overlay.classList.toggle('show');
        });

        // Nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                const view = link.dataset.view;
                if (view === 'ai_secretary') {
                    window.location.hash = '#ai_secretary';
                    return;
                }
                
                document.querySelectorAll('.nav-link').forEach(l => {
                    l.classList.remove('bg-white/10', 'text-white', 'border-r-4', 'border-brand-500', 'bg-brand-base/20');
                });
                link.classList.add('bg-brand-base/20', 'text-white', 'border-r-4', 'border-brand-500');
                this.loadView(view);
                // Close mobile sidebar
                const sidebar = document.getElementById('sidebar');
                const overlay = document.getElementById('sidebar-overlay');
                if (sidebar) sidebar.classList.remove('open');
                if (overlay) overlay.classList.remove('show');
            });
        });

        // Logout
        document.getElementById('logout-btn')?.addEventListener('click', () => {
            Swal.fire({ title: 'Konfirmasi Logout', text: 'Yakin ingin keluar?', icon: 'question', showCancelButton: true, confirmButtonColor: '#8B0000', confirmButtonText: 'Ya, Keluar' }).then(r => {
                if (r.isConfirmed) { Auth.logout(); window.location.hash = '#login'; }
            });
        });

        // Notification
        document.getElementById('notif-btn')?.addEventListener('click', () => {
            const anns = Store.getAnnouncements();
            // Mark all as read for this user
            if (Store.markAllAnnouncementsRead) Store.markAllAnnouncementsRead(user.id);
            // Remove red dot from header
            const dot = document.querySelector('#notif-btn .badge-pulse');
            if (dot) dot.remove();
            
            // Remove red dot from sidebar nav if it exists
            const sidebarDot = document.querySelector('.nav-link[data-view="announcements"] .badge-pulse');
            if (sidebarDot) sidebarDot.remove();

            Swal.fire({
                title: 'Pengumuman Terbaru',
                html: anns.slice(0,3).map(a => `<div class="text-left py-3 border-b last:border-b-0"><p class="font-bold text-gray-900">${a.title}</p><p class="text-gray-500 text-xs mt-1">${a.author} · ${new Date(a.createdAt).toLocaleDateString('id-ID')}</p></div>`).join(''),
                confirmButtonColor: '#8B0000',
            });
        });
    },

    showProfileModal() {
        const user = Auth.getCurrentUser();
        Swal.fire({
            title: 'Profil Saya',
            html: `
                <div class="flex flex-col items-center gap-4 py-2">
                    <div class="relative group">
                        <img id="sw-avatar-preview" src="${user.avatar || AVATAR_FALLBACK}" alt="Profil" class="w-24 h-24 rounded-full object-cover border-4 border-brand-50 shadow-lg">
                        <label for="sw-avatar-input" class="absolute inset-0 bg-black/50 text-white rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                            <i class="ph-bold ph-camera text-xl"></i>
                            <span class="text-[10px] font-bold mt-1">GANTI</span>
                        </label>
                        <input type="file" id="sw-avatar-input" class="hidden" accept="image/*">
                    </div>
                    <div class="w-full text-left space-y-3 mt-4">
                        <div>
                            <label class="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1 block">Nama Lengkap</label>
                            <input type="text" value="${user.name}" disabled class="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 font-semibold cursor-not-allowed">
                            <p class="text-[10px] text-gray-400 mt-1">Nama telah dikunci oleh sistem pusat.</p>
                        </div>
                        <div>
                            <label class="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1 block">Jabatan / Role</label>
                            <input type="text" value="${user.title || user.role}" disabled class="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 font-semibold cursor-not-allowed">
                        </div>
                    </div>
                </div>
            `,
            showCancelButton: true,
            confirmButtonColor: '#8B0000',
            cancelButtonText: 'Batal',
            confirmButtonText: 'Simpan Perubahan',
            didOpen: () => {
                const input = document.getElementById('sw-avatar-input');
                const preview = document.getElementById('sw-avatar-preview');
                input.addEventListener('change', (e) => {
                    if(e.target.files && e.target.files[0]) {
                        const reader = new FileReader();
                        reader.onload = (ev) => { preview.src = ev.target.result; };
                        reader.readAsDataURL(e.target.files[0]);
                    }
                });
            },
            preConfirm: () => {
                const preview = document.getElementById('sw-avatar-preview');
                return { newAvatar: preview.src };
            }
        }).then(r => {
            if(r.isConfirmed) {
                // Update Store
                const users = Store.getUsers();
                const uIndex = users.findIndex(u => u.id === user.id);
                if(uIndex > -1) {
                    Store.updateUser(user.id, { avatar: r.value.newAvatar });
                    // Refresh session data
                    const updatedUser = Store.getUsers().find(u => u.id === user.id);
                    if (updatedUser) {
                        sessionStorage.setItem('rohkris_auth', JSON.stringify(updatedUser));
                    }
                    Swal.fire({icon: 'success', title: 'Profil diperbarui', timer: 1500, showConfirmButton: false})
                        .then(() => window.location.reload());
                }
            }
        });
    },

    loadView(viewName) {
        this.currentView = viewName;
        const content = document.getElementById('main-content');
        const titles = {
            overview: 'BPH Overview', finance: 'Manajemen Keuangan', qris: 'Kelola QRIS & Persembahan',
            tasks: 'Task Divisi', events: 'Event Manager', announcements: 'Pengumuman', members: 'Kelola Akun',
            gallery: 'Galeri Manager', feedback: 'Aspirasi Siswa',
            devotionals: 'Kelola Renungan Harian', documents: 'Kelola Dokumen Resmi',
            leaves: 'Kelola Pengajuan Izin', config: 'Pengaturan Website',
            ai_assistant: 'Asisten Humas & Database AI',
            scheduling: 'Sistem Penjadwalan Otomatisasi WA',
        };
        document.getElementById('page-title').textContent = titles[viewName] || 'Dashboard';

        switch(viewName) {
            case 'overview':      content.innerHTML = this.renderOverview();      this.bindOverviewEvents(); break;
            case 'finance':       content.innerHTML = this.renderFinance();       this.bindFinanceEvents();  break;
            case 'qris':          content.innerHTML = this.renderQris();          this.bindQrisEvents();     break;
            case 'qr_generator':  window.location.hash = '#/qr-display';          return;
            case 'tasks':         content.innerHTML = this.renderTasks();         this.bindTaskEvents();    break;
            case 'events':        content.innerHTML = this.renderEvents();        this.bindEventEvents();   break;
            case 'announcements': content.innerHTML = this.renderAnnouncements(); this.bindAnnouncementEvents(); break;
            case 'members':       content.innerHTML = this.renderMembers();       this.bindMemberEvents(); break;
            case 'gallery':       content.innerHTML = this.renderGallery();       this.bindGalleryEvents(); break;
            case 'feedback':      content.innerHTML = this.renderFeedback();      this.bindFeedbackEvents(); break;
            case 'devotionals':   content.innerHTML = this.renderDevotionals();   this.bindDevotionalEvents(); break;
            case 'documents':     content.innerHTML = this.renderDocuments();     this.bindDocumentEvents(); break;
            case 'leaves':        content.innerHTML = this.renderLeaves();        this.bindLeavesEvents(); break;
            case 'ai_assistant':  content.innerHTML = this.renderAiAssistant();   this.bindAiAssistantEvents(); break;
            case 'scheduling':    content.innerHTML = this.renderScheduling();    this.bindSchedulingEvents();  break;
            case 'config':        content.innerHTML = this.renderConfig();        this.bindConfigEvents(); break;
        }

        // Smooth entry animation for content
        if (typeof gsap !== 'undefined') {
            gsap.fromTo(content, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' });
        }
        
        // Render Charts where applicable
        setTimeout(() => {
            if (document.getElementById('financeChart') || document.getElementById('financeDetailChart')) {
                this.renderFinanceChart();
            }
        }, 150);
    },

    // ===== OVERVIEW =====
    renderOverview() {
        const { totalIncome, totalExpense, balance } = Store.getFinanceSummary();
        const events = Store.getEvents();
        const tasks = Store.getTasks();
        const users = Store.getUsers();
        const anns = Store.getAnnouncements();
        const leaves = Store.getLeaves();
        const pendingLeaves = leaves.filter(l => l.status === 'pending').length;

        // Real KPIs
        const now = new Date();
        const activeEvents = events.filter(e => new Date(e.date) >= now).length;
        const doneCount = tasks.filter(t => t.status === 'done').length;
        const totalTasks = tasks.length;
        const taskPct = totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;
        const activeUsers = users.filter(u => !u.disabled).length;
        // Realtime Presensi Keseluruhan
        const presensiHadir = users.filter(u => u.attendanceCount > 0).length;
        const totalSysUsers = users.length;
        const pctHadir = totalSysUsers > 0 ? Math.round((presensiHadir/totalSysUsers) * 100) : 0;
        
        
        const feedback = JSON.parse(localStorage.getItem('rohkris_feedback') || '[]');
        const totalPending = pendingLeaves + Store.getPendingApprovalsByLevel('besar').length;

        // Bar chart dimensions
        const maxVal = Math.max(totalIncome, totalExpense, balance, 1);

        return `
        <!-- KPI Row -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            ${[
                { label: 'Total Anggota Aktif', value: activeUsers, icon: 'ph-users-three', color: 'blue', trend: users.length + ' total akun', trendUp: true },
                { label: 'Saldo Kas', value: 'Rp ' + (balance/1000).toFixed(0) + 'K', icon: 'ph-wallet', color: 'green', trend: 'In: Rp ' + (totalIncome/1000).toFixed(0) + 'K', trendUp: balance >= 0 },
                { label: 'Task Divisi Selesai', value: taskPct + '%', icon: 'ph-kanban', color: 'purple', trend: doneCount + '/' + totalTasks + ' task', trendUp: taskPct >= 50 },
                { label: 'Menunggu Review', value: totalPending, icon: 'ph-bell-ringing', color: 'orange', trend: pendingLeaves + ' Izin, ' + (totalPending - pendingLeaves) + ' Surat', trendUp: totalPending === 0 },
            ].map(k => {
                const colorMap = { green: 'bg-green-50 text-green-600', blue: 'bg-blue-50 text-blue-600', orange: 'bg-orange-50 text-orange-600', purple: 'bg-purple-50 text-purple-600' };
                return `
                <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-card hover-lift overview-card flex flex-col justify-between">
                    <div class="flex items-start justify-between mb-4">
                        <div class="w-11 h-11 rounded-xl ${colorMap[k.color]} flex items-center justify-center text-2xl">
                            <i class="ph-fill ${k.icon}"></i>
                        </div>
                        <span class="text-[10px] font-bold px-2 py-1 rounded-lg ${k.trendUp ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'} whitespace-nowrap">${k.trend}</span>
                    </div>
                    <div>
                        <div class="kpi-number text-gray-900 leading-none">${k.value}</div>
                        <div class="text-gray-500 text-sm mt-1.5 font-medium">${k.label}</div>
                    </div>
                </div>`;
            }).join('')}
        </div>

        <div class="grid lg:grid-cols-2 gap-6">
            <!-- Financial Insights with Chart -->
            <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-card overview-card">
                <h3 class="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <i class="ph-fill ph-chart-line-up text-brand-base"></i> Grafik Keuangan
                </h3>
                <div class="space-y-4">
                    <div>
                        <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Saldo Kas</p>
                        <h4 class="font-heading font-black text-3xl text-gray-900 leading-none">Rp ${(balance || 0).toLocaleString('id-ID')}</h4>
                    </div>
                    <div class="relative w-full h-40">
                        <canvas id="financeChart"></canvas>
                    </div>
                    <div class="flex items-center gap-4 text-xs font-bold pt-2 border-t border-gray-50">
                        <div class="flex-1">
                            <p class="text-gray-400 mb-0.5"><i class="ph-fill ph-arrow-down-left text-green-500"></i> Pemasukan</p>
                            <p class="text-gray-900">Rp ${(totalIncome || 0).toLocaleString('id-ID')}</p>
                        </div>
                        <div class="w-px h-8 bg-gray-100"></div>
                        <div class="flex-1">
                            <p class="text-gray-400 mb-0.5"><i class="ph-fill ph-arrow-up-right text-red-500"></i> Pengeluaran</p>
                            <p class="text-gray-900">Rp ${(totalExpense || 0).toLocaleString('id-ID')}</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Panel -->
            <div class="space-y-4">
                <!-- Announcements -->
                <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-card overview-card">
                    <div class="flex justify-between items-center mb-3">
                        <h3 class="font-bold text-gray-900 text-sm">Pengumuman</h3>
                        <button class="text-brand-base text-xs font-bold hover:underline" onclick="window.adminView.loadView('announcements')">Lihat Semua</button>
                    </div>
                    <div class="space-y-2">
                        ${anns.length === 0
                            ? '<p class="text-gray-400 text-xs text-center py-4">Belum ada pengumuman</p>'
                            : anns.slice(0,3).map(a => `
                        <div class="flex gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                            <div class="w-7 h-7 rounded-full bg-brand-50 text-brand-base flex items-center justify-center flex-shrink-0">
                                <i class="ph-fill ph-megaphone-simple text-sm"></i>
                            </div>
                            <div class="min-w-0">
                                <p class="font-semibold text-gray-900 text-xs truncate">${a.title}</p>
                                <p class="text-gray-400 text-[10px] mt-0.5">${new Date(a.createdAt).toLocaleDateString('id-ID',{day:'numeric',month:'short'})}</p>
                            </div>
                        </div>`).join('')
                        }
                    </div>
                </div>
                <!-- Task Progress -->
                <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-card overview-card">
                    <h3 class="font-bold text-gray-900 text-sm mb-3">Progress Task Divisi</h3>
                    <div class="space-y-3">
                        ${(() => {
                            const divs = [...new Set(tasks.map(t => t.division))];
                            if (divs.length === 0) return '<p class="text-xs text-gray-400">Belum ada task</p>';
                            return divs.slice(0,4).map(div => {
                                const dTasks = tasks.filter(t => t.division === div);
                                const done = dTasks.filter(t => t.status === 'done').length;
                                const pct = Math.round((done / dTasks.length) * 100);
                                return `
                                <div>
                                    <div class="flex justify-between text-xs mb-1">
                                        <span class="font-bold text-gray-700">${div.replace('Div. ','')}</span>
                                        <span class="font-bold ${pct >= 75 ? 'text-green-600' : pct >= 40 ? 'text-orange-500' : 'text-red-500'}">${pct}%</span>
                                    </div>
                                    <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
                                        <div class="h-full rounded-full transition-all ${pct >= 75 ? 'bg-green-500' : pct >= 40 ? 'bg-orange-400' : 'bg-red-400'}" style="width:${pct}%"></div>
                                    </div>
                                </div>`;
                            }).join('');
                        })()}
                    </div>
                </div>
            </div>
        </div>

        <!-- Recent Tasks -->
        <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-card overview-card">
            <div class="flex justify-between items-center mb-4">
                <h3 class="font-bold text-gray-900">Task Terbaru</h3>
                <button class="text-brand-base text-xs font-bold hover:underline" onclick="window.adminView.loadView('tasks')">Kelola Semua</button>
            </div>
            <div class="overflow-x-auto">
                <table class="data-table">
                    <thead><tr>
                        <th>Judul Task</th><th>Divisi</th><th>Prioritas</th><th>Status</th><th>Progress</th>
                    </tr></thead>
                    <tbody>
                        ${Store.getTasks().slice(0,4).map(t => {
                            const statusMap = { todo:'bg-yellow-100 text-yellow-700', inprogress:'bg-blue-100 text-blue-700', done:'bg-green-100 text-green-700' };
                            const prioMap = { high:'bg-red-100 text-red-700', medium:'bg-orange-100 text-orange-700', low:'bg-gray-100 text-gray-600' };
                            const prioLabel = { high: 'Tinggi', medium: 'Sedang', low: 'Rendah' };
                            const statusLabel = { todo: 'Menunggu', inprogress: 'Dikerjakan', done: 'Selesai' };
                            return `<tr>
                                <td class="font-semibold text-gray-900">${t.title}</td>
                                <td class="text-gray-500">${t.division || '-'}</td>
                                <td><span class="px-2 py-1 rounded-lg text-xs font-bold ${prioMap[t.priority] || prioMap.low}">${prioLabel[t.priority] || t.priority}</span></td>
                                <td><span class="px-2 py-1 rounded-lg text-xs font-bold ${statusMap[t.status] || statusMap.todo}">${statusLabel[t.status] || t.status}</span></td>
                                <td>
                                    <div class="flex items-center gap-2">
                                        <div class="progress-bar flex-1 max-w-24"><div class="progress-bar-fill" style="width:${t.progress||0}%"></div></div>
                                        <span class="text-xs text-gray-400 font-medium">${t.progress||0}%</span>
                                    </div>
                                </td>
                            </tr>`;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
        `;
    },

    bindOverviewEvents() {
        window.adminView = this;
        // Render charts after DOM is ready
        setTimeout(() => {
            this.renderFinanceChart();
        }, 50);
    },

    renderFinanceChart() {
        const ctx = document.getElementById('financeChart') || document.getElementById('financeDetailChart');
        if (!ctx) return;
        const records = Store.getFinances().slice().sort((a,b) => new Date(a.date) - new Date(b.date)).slice(-10); // last 10 transactions
        if (records.length === 0) return;

        let curBalance = 0;
        const labels = [];
        const balances = [];

        records.forEach(r => {
            if (r.type === 'income') curBalance += r.amount;
            else curBalance -= r.amount;
            labels.push(new Date(r.date).getDate() + '/' + (new Date(r.date).getMonth()+1));
            balances.push(curBalance);
        });

        if (this.financeChartInstance) this.financeChartInstance.destroy();
        
        if (typeof Chart === 'undefined') {
            console.warn('Chart.js not loaded');
            ctx.parentNode.innerHTML = '<div class="h-full flex items-center justify-center text-gray-400 text-xs font-bold bg-gray-50 rounded-xl">Grafik tidak tersedia (CDN Error)</div>';
            return;
        }

        this.financeChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Trend Saldo',
                    data: balances,
                    borderColor: '#8B0000',
                    backgroundColor: 'rgba(139, 0, 0, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHitRadius: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { display: false },
                    y: { display: false, min: 0 }
                },
                interaction: { intersect: false, mode: 'index' }
            }
        });
    },

    // ===== FINANCE =====
    renderFinance() {
        const finances = Store.getFinances();
        const { totalIncome, totalExpense, balance } = Store.getFinanceSummary();
        return `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            ${[
                { label: 'Total Pemasukan', val: totalIncome, icon: 'ph-arrow-down-left', color: 'text-green-600', bg: 'bg-green-50' },
                { label: 'Total Pengeluaran', val: totalExpense, icon: 'ph-arrow-up-right', color: 'text-red-600', bg: 'bg-red-50' },
                { label: 'Saldo Bersih', val: balance, icon: 'ph-wallet', color: 'text-brand-base', bg: 'bg-brand-50' },
            ].map(c => `
            <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-card">
                <div class="w-10 h-10 ${c.bg} ${c.color} rounded-xl flex items-center justify-center text-xl mb-3">
                    <i class="ph-bold ${c.icon}"></i>
                </div>
                <div class="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">${c.label}</div>
                <div class="font-heading font-black text-xl text-gray-900">Rp ${c.val.toLocaleString('id-ID')}</div>
            </div>
            `).join('')}
        </div>

        <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-card mb-6">
            <h3 class="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <i class="ph-fill ph-chart-line-up text-brand-base"></i> Grafik Tren Keuangan
            </h3>
            <div class="h-64 sm:h-80 w-full">
                <canvas id="financeDetailChart"></canvas>
            </div>
        </div>

        <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div class="flex justify-between items-center p-6 border-b border-gray-100">
                <h3 class="font-bold text-gray-900">Riwayat Transaksi</h3>
                <button id="add-transaction-btn" class="flex items-center gap-2 px-4 py-2 gradient-brand text-white text-sm font-bold rounded-xl hover:shadow-glow-red transition-all">
                    <i class="ph-bold ph-plus"></i> Tambah Transaksi
                </button>
            </div>
            <div class="overflow-x-auto">
                <table class="data-table" id="finance-table">
                    <thead><tr>
                        <th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Jenis</th><th class="text-right">Jumlah</th><th>Aksi</th>
                    </tr></thead>
                    <tbody id="finance-tbody">
                        ${this.renderFinanceRows(finances)}
                    </tbody>
                </table>
            </div>
        </div>
        `;
    },

    renderFinanceRows(finances) {
        if (finances.length === 0) return '<tr><td colspan="6" class="text-center py-8 text-gray-400">Belum ada transaksi</td></tr>';
        return finances.map(f => `
        <tr data-id="${f.id}">
            <td class="text-gray-500 text-xs font-medium">${f.date}</td>
            <td class="font-semibold text-gray-900">${f.desc}</td>
            <td><span class="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-bold">${f.category}</span></td>
            <td><span class="px-2 py-1 rounded text-xs font-bold ${f.type==='income'?'bg-green-100 text-green-700':'bg-red-100 text-red-700'}">${f.type==='income'?'Masuk':'Keluar'}</span></td>
            <td class="text-right font-bold ${f.type==='income'?'text-green-600':'text-red-600'}">${f.type==='income'?'+':'-'} Rp ${f.amount.toLocaleString('id-ID')}</td>
            <td>
                <button class="delete-transaction p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors" data-id="${f.id}">
                    <i class="ph-bold ph-trash text-sm"></i>
                </button>
            </td>
        </tr>
        `).join('');
    },

    bindFinanceEvents() {
        document.getElementById('add-transaction-btn')?.addEventListener('click', () => {
            Swal.fire({
                title: 'Tambah Transaksi',
                html: `
                    <div class="space-y-3 text-left">
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Keterangan</label><input id="sw-desc" class="form-input" placeholder="Deskripsi transaksi"></div>
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Jumlah (Rp)</label><input id="sw-amount" type="number" class="form-input" placeholder="0"></div>
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Kategori</label><input id="sw-cat" class="form-input" placeholder="Kolekte / Konsumsi / dll"></div>
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Jenis</label>
                            <select id="sw-type" class="form-input form-select">
                                <option value="income">Pemasukan</option><option value="expense">Pengeluaran</option>
                            </select>
                        </div>
                    </div>`,
                confirmButtonColor: '#8B0000',
                confirmButtonText: 'Simpan',
                showCancelButton: true,
                preConfirm: () => {
                    const desc = document.getElementById('sw-desc').value.trim();
                    const amount = parseInt(document.getElementById('sw-amount').value);
                    const category = document.getElementById('sw-cat').value.trim();
                    const type = document.getElementById('sw-type').value;
                    if (!desc || !amount || !category) { Swal.showValidationMessage('Semua field wajib diisi!'); return false; }
                    return { desc, amount, category, type, date: new Date().toISOString().split('T')[0], createdBy: Auth.getCurrentUser().id };
                }
            }).then(r => {
                if (r.isConfirmed) {
                    Store.addTransaction(r.value);
                    this.loadView('finance'); // Re-render seluruh halaman agar kartu summary ikut terupdate
                    Swal.fire({ icon: 'success', title: 'Transaksi ditambahkan!', timer: 1200, showConfirmButton: false });
                }
            });
        });

        document.querySelectorAll('.delete-transaction').forEach(btn => {
            btn.addEventListener('click', () => {
                Swal.fire({ title: 'Hapus Transaksi?', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626' }).then(r => {
                    if (r.isConfirmed) {
                        Store.deleteTransaction(parseInt(btn.dataset.id));
                        this.loadView('finance'); // Re-render seluruh halaman agar kartu summary ikut terupdate
                        Swal.fire({ icon: 'success', title: 'Dihapus!', timer: 1000, showConfirmButton: false });
                    }
                });
            });
        });
    },

    _getDivisionList() {
        return ['Pengurus Inti', 'Presenter', 'Perlengkapan', 'Humas', 'Multimedia', 'Diakonia', 'Praise & Worship', 'Musik'];
    },

    renderTasks() {
        const tasks = Store.getTasks();
        const columns = [
            { id: 'todo', label: 'To Do', color: 'bg-yellow-400' },
            { id: 'inprogress', label: 'In Progress', color: 'bg-blue-500' },
            { id: 'done', label: 'Selesai', color: 'bg-green-500' },
        ];
        const prioMap = { high: 'bg-red-100 text-red-700', medium: 'bg-orange-100 text-orange-700', low: 'bg-gray-100 text-gray-600' };
        const prioLabel = { high: 'Tinggi', medium: 'Sedang', low: 'Rendah' };

        return `
        <div class="flex justify-end mb-3">
            <button id="add-task-btn" class="flex items-center gap-2 px-5 py-2.5 gradient-brand text-white text-sm font-bold rounded-xl hover:shadow-glow-red transition-all">
                <i class="ph-bold ph-plus"></i> Tambah Task
            </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            ${columns.map(col => {
                const colTasks = tasks.filter(t => t.status === col.id);
                return `
                <div class="rounded-2xl border border-gray-100 bg-white shadow-card overflow-hidden">
                    <div class="p-4 flex items-center gap-2 border-b border-gray-100">
                        <div class="w-2.5 h-2.5 rounded-full ${col.color}"></div>
                        <span class="font-bold text-gray-900 text-sm">${col.label}</span>
                        <span class="ml-auto w-6 h-6 bg-gray-100 text-gray-500 text-xs font-black rounded-full flex items-center justify-center">${colTasks.length}</span>
                    </div>
                    <div class="p-3 space-y-3 kanban-col min-h-[200px]">
                        ${colTasks.length === 0 ? '<p class="text-center text-xs text-gray-300 font-bold py-8">Kosong</p>' : colTasks.map(t => `
                        <div class="bg-surface-50 rounded-xl p-4 border border-gray-100 hover-lift cursor-pointer group" data-task-id="${t.id}">
                            <div class="flex justify-between items-start mb-2 gap-2">
                                <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-gray-200 text-gray-600">${t.division || '-'}</span>
                                <button class="delete-task-btn opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-red-500 text-gray-400" data-id="${t.id}">
                                    <i class="ph-bold ph-trash text-sm"></i>
                                </button>
                            </div>
                            <p class="font-bold text-gray-900 text-sm mb-2 ${t.status==='done'?'line-through text-gray-400':''}">${t.title}</p>
                            ${t.tags && t.tags.length > 0 ? `
                            <div class="flex flex-wrap gap-1 mb-2">
                                ${t.tags.map(tag => `<span class="px-1.5 py-0.5 bg-indigo-50 text-indigo-600 text-[9px] font-bold rounded border border-indigo-100">#${tag}</span>`).join('')}
                            </div>` : ''}
                            <div class="flex items-center justify-between gap-2 mt-3">
                                <span class="text-[10px] font-bold px-2 py-0.5 rounded ${prioMap[t.priority]||prioMap.low}">${prioLabel[t.priority]||t.priority}</span>
                                <span class="text-[10px] text-gray-400 flex items-center gap-1"><i class="ph-fill ph-clock"></i>${t.dueDate}</span>
                            </div>
                            ${t.progress > 0 ? `
                            <div class="mt-3">
                                <div class="progress-bar"><div class="progress-bar-fill" style="width:${t.progress}%"></div></div>
                                <div class="text-[10px] text-gray-400 mt-1 text-right">${t.progress}%</div>
                            </div>` : ''}
                        </div>
                        `).join('')}
                    </div>
                </div>
                `;
            }).join('')}
        </div>
        `;
    },

    bindTaskEvents() {
        const divisionOpts = this._getDivisionList().map(d => `<option value="${d}">${d}</option>`).join('');
        document.getElementById('add-task-btn')?.addEventListener('click', () => {
            Swal.fire({
                title: 'Tambah Task Divisi',
                html: `
                    <div class="space-y-3 text-left">
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Judul Task</label><input id="sw-title" class="form-input" placeholder="Nama task"></div>
                        <div class="grid grid-cols-2 gap-3">
                            <div><label class="text-sm font-semibold text-gray-700 block mb-1">Divisi</label>
                                <select id="sw-division" class="form-input form-select">${divisionOpts}</select>
                            </div>
                            <div><label class="text-sm font-semibold text-gray-700 block mb-1">Prioritas</label>
                                <select id="sw-priority" class="form-input form-select"><option value="high">Tinggi</option><option value="medium" selected>Sedang</option><option value="low">Rendah</option></select>
                            </div>
                        </div>
                        <div class="grid grid-cols-2 gap-3">
                            <div><label class="text-sm font-semibold text-gray-700 block mb-1">Deadline</label><input id="sw-due" type="date" class="form-input"></div>
                            <div><label class="text-sm font-semibold text-gray-700 block mb-1">Assignee</label><input id="sw-assignee" class="form-input" placeholder="Nama / Tim..."></div>
                        </div>
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Tags <span class="text-gray-400 font-normal">(pisah dengan koma)</span></label><input id="sw-tags" class="form-input" placeholder="ibadah, retreat, musik..."></div>
                    </div>`,
                confirmButtonColor: '#8B0000',
                confirmButtonText: 'Tambah',
                showCancelButton: true,
                preConfirm: () => {
                    const title = document.getElementById('sw-title').value.trim();
                    const division = document.getElementById('sw-division').value;
                    const priority = document.getElementById('sw-priority').value;
                    const dueDate = document.getElementById('sw-due').value;
                    const assignee = document.getElementById('sw-assignee').value.trim();
                    const tagsRaw = document.getElementById('sw-tags').value.trim();
                    const tags = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : [];
                    if (!title || !dueDate) { Swal.showValidationMessage('Judul dan deadline wajib diisi!'); return false; }
                    return { title, division, priority, dueDate, status: 'todo', progress: 0, assignee, description: '', tags };
                }
            }).then(r => {
                if (r.isConfirmed) { Store.addTask(r.value); this.loadView('tasks'); }
            });
        });

        document.querySelectorAll('.delete-task-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                Swal.fire({ title: 'Hapus Task?', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626' }).then(r => {
                    if (r.isConfirmed) { Store.deleteTask(parseInt(btn.dataset.id)); this.loadView('tasks'); }
                });
            });
        });

        // View Task Details Modal
        document.querySelectorAll('div[data-task-id]').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('.delete-task-btn')) return;
                
                const taskId = parseInt(card.dataset.taskId);
                const t = Store.getTasks().find(x => x.id === taskId);
                if (!t) return;
                
                const prioLabel = { high: 'Tinggi', medium: 'Sedang', low: 'Rendah' };
                const prioMap = { high: 'bg-red-100 text-red-600', medium: 'bg-orange-100 text-orange-600', low: 'bg-green-100 text-green-600' };

                Swal.fire({
                    html: `
                        <div class="text-left space-y-5 px-1 py-2">
                            <div class="border-b pb-4 border-gray-100">
                                <span class="text-[10px] font-bold px-2.5 py-1 rounded bg-gray-100 text-gray-600 mb-2 inline-block border border-gray-200">${t.division || 'Div. Umum'}</span>
                                <h2 class="text-xl font-black text-gray-900 leading-tight">${t.title}</h2>
                                ${t.tags && t.tags.length > 0 ? `<div class="flex flex-wrap gap-1.5 mt-3">${t.tags.map(tag => `<span class="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded border border-indigo-100">#${tag}</span>`).join('')}</div>` : ''}
                            </div>
                            
                            <div class="grid grid-cols-2 gap-4 bg-gray-50/50 p-4 rounded-xl border border-gray-100 shadow-inner">
                                <div>
                                    <p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5">Status Pengerjaan</p>
                                    <p class="text-sm font-bold text-gray-800 capitalize flex items-center gap-1.5">
                                        <div class="w-2 h-2 rounded-full ${t.status==='todo'?'bg-yellow-400':(t.status==='in-progress'?'bg-blue-500':'bg-green-500')} inline-block"></div>
                                        ${t.status.replace('-', ' ')}
                                    </p>
                                </div>
                                <div>
                                    <p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5">Progress</p>
                                    <div class="flex items-center gap-2">
                                        <div class="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden"><div class="bg-brand-500 h-1.5 rounded-full" style="width: ${t.progress}%"></div></div>
                                        <span class="text-xs font-bold text-gray-700 w-8">${t.progress}%</span>
                                    </div>
                                </div>
                                <div>
                                    <p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5">Prioritas</p>
                                    <span class="text-[10px] font-bold px-2 py-0.5 rounded inline-block border ${prioMap[t.priority]||prioMap.low} border-opacity-20">${prioLabel[t.priority]||t.priority}</span>
                                </div>
                                <div>
                                    <p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5">Tenggat Waktu</p>
                                    <p class="text-xs font-bold text-red-600 flex items-center gap-1 bg-red-50/50 px-2 py-1 rounded inline-flex border border-red-100"><i class="ph-bold ph-calendar-blank"></i> ${t.dueDate}</p>
                                </div>
                            </div>
                            
                            <div class="pt-1">
                                <p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2">Penanggung Jawab (Assignee)</p>
                                <div class="flex items-center gap-3">
                                    <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-600 to-red-400 text-white flex items-center justify-center text-xs font-bold shadow-sm">${(t.assignee||'?')[0].toUpperCase()}</div>
                                    <p class="text-sm font-bold text-gray-800">${t.assignee || 'Belum ditugaskan'}</p>
                                </div>
                            </div>

                            ${t.description ? `
                            <div class="pt-1">
                                <p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2">Deskripsi & Catatan</p>
                                <p class="text-sm text-gray-600 bg-yellow-50/30 p-4 rounded-xl border border-yellow-100 leading-relaxed">${t.description}</p>
                            </div>` : ''}
                        </div>
                    `,
                    showCloseButton: true,
                    showConfirmButton: false,
                    customClass: { popup: 'rounded-3xl' },
                    width: '480px'
                });
            });
        });
    },

    // ===== EVENTS =====
    renderEvents() {
        const events = Store.getEvents();
        const typeLabels = { ibadah: 'Ibadah', retreat: 'Retreat', PA: 'Pendalaman Alkitab', rapat: 'Rapat' };
        return `
        <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div class="flex justify-between items-center p-6 border-b border-gray-100">
                <h3 class="font-bold text-gray-900">Semua Event</h3>
                <button id="add-event-btn" class="flex items-center gap-2 px-4 py-2 gradient-brand text-white text-sm font-bold rounded-xl hover:shadow-glow-red transition-all">
                    <i class="ph-bold ph-plus"></i> Tambah Event
                </button>
            </div>
            <div class="overflow-x-auto">
                <table class="data-table">
                    <thead><tr><th>Judul</th><th>Tanggal</th><th>Jenis</th><th>Lokasi</th><th>Kapasitas</th><th>Pendaftar</th><th>Aksi</th></tr></thead>
                    <tbody id="events-tbody">
                        ${this.renderEventRows(events)}
                    </tbody>
                </table>
            </div>
        </div>
        `;
    },

    renderEventRows(events) {
        if (!events || events.length === 0) return '<tr><td colspan="7" class="text-center py-12 text-gray-400 font-medium">Belum ada event yang terdaftar. Klik "Tambah Event" untuk memulai.</td></tr>';
        const typeLabels = { ibadah: 'Ibadah', retreat: 'Retreat', PA: 'PA', rapat: 'Rapat' };
        const typeColors = { ibadah: 'bg-brand-100 text-brand-base', retreat: 'bg-yellow-100 text-yellow-700', PA: 'bg-blue-100 text-blue-700', rapat: 'bg-gray-100 text-gray-600' };
        return events.map(ev => `
        <tr class="hover:bg-gray-50/80 transition-colors">
            <td class="font-bold text-gray-900">${ev.title}</td>
            <td class="text-gray-500 text-xs font-semibold">${new Date(ev.date).toLocaleString('id-ID', {dateStyle:'medium', timeStyle:'short'})}</td>
            <td><span class="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg ${typeColors[ev.type]||typeColors.rapat}">${typeLabels[ev.type]||ev.type}</span></td>
            <td class="text-gray-600 text-xs font-medium">${ev.location}</td>
            <td class="text-center text-gray-900 font-black">${ev.maxCapacity}</td>
            <td class="text-center">
                <div class="flex flex-col items-center">
                    <span class="font-black text-sm ${(ev.registeredUsers || []).length >= ev.maxCapacity ? 'text-red-500' : 'text-brand-base'}">${(ev.registeredUsers || []).length}</span>
                    <div class="w-12 h-1 bg-gray-100 rounded-full mt-1 overflow-hidden"><div class="h-full bg-brand-base" style="width: ${Math.min(100, ((ev.registeredUsers || []).length / ev.maxCapacity) * 100)}%"></div></div>
                </div>
            </td>
            <td>
                <div class="flex items-center gap-2">
                    <button class="delete-event-btn p-2 rounded-xl hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all border border-transparent hover:border-red-100" data-id="${ev.id}">
                        <i class="ph-bold ph-trash-simple text-base"></i>
                    </button>
                </div>
            </td>
        </tr>
        `).join('');
    },

    bindEventEvents() {
        document.getElementById('add-event-btn')?.addEventListener('click', () => {
            Swal.fire({
                title: 'Tambah Event Baru',
                html: `
                    <div class="space-y-3 text-left">
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Judul Event</label><input id="sw-title" class="form-input" placeholder="Nama event"></div>
                        <div class="grid grid-cols-2 gap-3">
                            <div><label class="text-sm font-semibold text-gray-700 block mb-1">Tanggal & Waktu</label><input id="sw-date" type="datetime-local" class="form-input"></div>
                            <div><label class="text-sm font-semibold text-gray-700 block mb-1">Jenis</label>
                                <select id="sw-type" class="form-input form-select"><option value="ibadah">Ibadah</option><option value="retreat">Retreat</option><option value="PA">Pendalaman Alkitab</option><option value="rapat">Rapat</option></select>
                            </div>
                        </div>
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Lokasi</label><input id="sw-loc" class="form-input" placeholder="Ruang AVA / Dll"></div>
                        <div class="grid grid-cols-2 gap-3">
                            <div><label class="text-sm font-semibold text-gray-700 block mb-1">Kapasitas</label><input id="sw-cap" type="number" class="form-input" value="50"></div>
                            <div><label class="text-sm font-semibold text-gray-700 block mb-1">Publik?</label>
                                <select id="sw-public" class="form-input form-select"><option value="true">Ya (Terlihat semua)</option><option value="false">Tidak (Internal)</option></select>
                            </div>
                        </div>
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Deskripsi</label><textarea id="sw-desc" class="form-input h-20 resize-none" placeholder="Deskripsi singkat..."></textarea></div>
                    </div>`,
                width: '580px',
                confirmButtonColor: '#8B0000',
                confirmButtonText: 'Simpan Event',
                showCancelButton: true,
                preConfirm: () => {
                    const title = document.getElementById('sw-title').value.trim();
                    const date = document.getElementById('sw-date').value;
                    const type = document.getElementById('sw-type').value;
                    const location = document.getElementById('sw-loc').value.trim();
                    const maxCapacity = parseInt(document.getElementById('sw-cap').value) || 50;
                    const isPublic = document.getElementById('sw-public').value === 'true';
                    const description = document.getElementById('sw-desc').value.trim();
                    if (!title || !date || !location) { Swal.showValidationMessage('Judul, tanggal, dan lokasi wajib diisi!'); return false; }
                    return { title, date, type, location, maxCapacity, isPublic, description, organizer: 'Admin' };
                }
            }).then(r => {
                if (r.isConfirmed) {
                    Store.addEvent(r.value);
                    document.getElementById('events-tbody').innerHTML = this.renderEventRows(Store.getEvents());
                    Swal.fire({ icon: 'success', title: 'Event ditambahkan!', timer: 1200, showConfirmButton: false });
                }
            });
        });

        document.querySelectorAll('.delete-event-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                Swal.fire({ title: 'Hapus Event?', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626' }).then(r => {
                    if (r.isConfirmed) { Store.deleteEvent(parseInt(btn.dataset.id)); this.loadView('events'); }
                });
            });
        });
    },

    // ===== ANNOUNCEMENTS =====
    renderAnnouncements() {
        const anns = Store.getAnnouncements();
        const logs = Store.getDeliveryLogs ? Store.getDeliveryLogs() : [];
        const catColors = { Penting: 'bg-red-100 text-red-700', Kegiatan: 'bg-blue-100 text-blue-700', Jadwal: 'bg-green-100 text-green-700' };
        
        let logsHtml = `
        <div class="mt-8 bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div class="flex justify-between items-center p-6 border-b border-gray-100">
                <div class="w-full flex justify-between items-center mb-4"><h3 class="font-bold text-gray-900 flex items-center gap-2"><i class="ph-fill ph-paper-plane-tilt text-brand-base"></i> Log Notifikasi & Broadcast Web</h3>
                <button id="clear-logs-btn" class="text-xs font-bold text-gray-500 hover:text-red-500 transition-colors flex items-center gap-1">
                    <i class="ph-bold ph-trash"></i> Bersihkan Log
                </button>
            </div>
            <div class="overflow-x-auto p-4 max-h-[400px] overflow-y-auto">
                <table class="data-table">
                    <thead class="sticky top-0 bg-white"><tr><th class="text-xs">Waktu</th><th class="text-xs">Tipe</th><th class="text-xs">Target / Info</th><th class="text-xs">Status</th></tr></thead>
                    <tbody>
                        ${logs.length === 0 ? '<tr><td colspan="4" class="text-center py-8 text-gray-400 font-medium text-xs">Belum ada aktivitas broadcast/notifikasi.</td></tr>' : logs.map(l => `
                        <tr class="hover:bg-gray-50">
                            <td class="text-xs font-medium text-gray-500 whitespace-nowrap">${new Date(l.date).toLocaleString('id-ID', {dateStyle:'short', timeStyle:'short'})}</td>
                            <td class="font-bold text-xs text-gray-800">${l.type}</td>
                            <td class="text-xs text-gray-600">
                                <span class="block font-bold text-brand-700">${l.target}</span>
                                <span class="text-[10px] text-gray-400 line-clamp-1">${l.title || '-'}</span>
                            </td>
                            <td><span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase ${l.status === 'sukses' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}">${l.status}</span></td>
                        </tr>`).join('')}
                    </tbody>
                </table>
            </div>
        </div>
        `;

        return `
        <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div class="flex justify-between items-center p-6 border-b border-gray-100">
                <h3 class="font-bold text-gray-900">Semua Pengumuman</h3>
                <button id="add-ann-btn" class="flex items-center gap-2 px-4 py-2 gradient-brand text-white text-sm font-bold rounded-xl hover:shadow-glow-red transition-all">
                    <i class="ph-bold ph-plus"></i> Buat Pengumuman
                </button>
            </div>
            <div class="divide-y divide-gray-100" id="ann-list">
                ${this.renderAnnRows(anns)}
            </div>
        </div>
        ${logsHtml}
        `;
    },

    renderAnnRows(anns) {
        const catColors = { Penting: 'bg-red-100 text-red-700', Kegiatan: 'bg-blue-100 text-blue-700', Jadwal: 'bg-green-100 text-green-700' };
        if (anns.length === 0) return `
        <div class="p-16 text-center">
            <div class="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <i class="ph-fill ph-megaphone-simple text-3xl text-gray-200"></i>
            </div>
            <p class="font-bold text-gray-500 mb-1">Belum ada pengumuman</p>
            <p class="text-gray-400 text-sm">Buat pengumuman baru menggunakan tombol di atas.</p>
        </div>`;
        return anns.map(a => `
        <div class="flex items-start gap-4 p-5 hover:bg-gray-50 transition-colors">
            <div class="w-10 h-10 rounded-xl bg-brand-50 text-brand-base flex items-center justify-center flex-shrink-0">
                <i class="ph-fill ${a.isPinned ? 'ph-push-pin' : 'ph-megaphone-simple'} text-lg"></i>
            </div>
            <div class="flex-1 min-w-0">
                <div class="flex items-start gap-2 flex-wrap mb-1">
                    <h4 class="font-bold text-gray-900 text-sm">${a.title}</h4>
                    ${a.isPinned ? '<span class="px-1.5 py-0.5 bg-brand-50 text-brand-base text-[10px] font-black rounded uppercase">Pin</span>' : ''}
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold ${catColors[a.category]||'bg-gray-100 text-gray-600'}">${a.category}</span>
                </div>
                <p class="text-gray-500 text-xs line-clamp-2">${a.content}</p>
                <p class="text-gray-400 text-xs mt-1">oleh ${a.author} &middot; ${new Date(a.createdAt).toLocaleDateString('id-ID')}</p>
            </div>
            <button class="delete-ann-btn flex-shrink-0 p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500" data-id="${a.id}">
                <i class="ph-bold ph-trash text-sm"></i>
            </button>
        </div>
        `).join('');
    },

    bindAnnouncementEvents() {
        document.getElementById('add-ann-btn')?.addEventListener('click', () => {
        // Magic Draft AI Script
        document.body.addEventListener('click', async (e) => {
            const btn = e.target.closest('#btn-magic-draft');
            
            const btnClear = e.target.closest('#btn-clear-ai-cache');
            if (btnClear) {
                document.getElementById('sw-content').value = '';
                return Swal.fire({title: 'Cache Draft Dikosongkan!', icon: 'success', timer: 1000, showConfirmButton: false});
            }
            if (btn) {
                const cfg = Store.getConfig();
                const key = cfg.groqApiKey;
                if (!key) {
                    Swal.fire('Kunci AI Kosong', 'Harap isi API Key Groq Anda di Pengaturan Admin (Mesin Pusat AI) terlebih dahulu.', 'warning');
                    return;
                }
                const isGroq = key.startsWith('gsk_');
                const apiUrl = isGroq ? 'https://api.groq.com/openai/v1/chat/completions' : 'https://openrouter.ai/api/v1/chat/completions';
                const modelToUse = isGroq ? 'llama-3.3-70b-versatile' : 'google/gemma-3-27b-it:free';
                
                const { value: promptContext } = await Swal.fire({
                    title: 'Draft dengan AI',
                    input: 'textarea',
                    inputLabel: 'Apa inti pengumuman Anda?',
                    inputPlaceholder: 'Misal: Ibadah jumat ini diundur jadi jam 4 sore karena ruangan dipakai rapat guru.',
                    showCancelButton: true,
                    confirmButtonColor: '#8B0000'
                });
                
                if (promptContext) {
                    const originalSwal = Swal.getPopup(); // Keep current modal open
                    const btnOriginalHTML = btn.innerHTML;
                    btn.innerHTML = '<i class="ph-bold ph-spinner animate-spin"></i> Meracik...';
                    btn.disabled = true;
                    
                    try {
                        const res = await fetch(apiUrl, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
                            body: JSON.stringify({
                                model: modelToUse,
                                messages: [
                                    { role: 'system', content: 'Anda adalah Humas Rohkris SMANSA yang mahir membuat pesan pengumuman WhatsApp yang bersemangat, estetik, memakai emoji yg relevan, dan terstruktur rapi. Berikan KONTEN PENGUMUMANNYA SAJA.' },
                                    { role: 'user', content: 'Buat pengumuman dari info ini: ' + promptContext }
                                ]
                            })
                        });
                        const data = await res.json();
                        if (data.choices && data.choices[0]) {
                            const contentArea = document.getElementById('sw-content');
                            if(contentArea) contentArea.value = data.choices[0].message.content;
                        }
                    } catch(err) {
                        alert('Gagal mendraft AI.');
                    } finally {
                        if(btn) {
                            btn.innerHTML = btnOriginalHTML;
                            btn.disabled = false;
                        }
                    }
                }
            }
        });
        
        
            Swal.fire({
                title: 'Buat Pengumuman',
                html: `
                    <div class="space-y-3 text-left">
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Judul</label><input id="sw-title" class="form-input" placeholder="Judul pengumuman"></div>
                        <div class="flex items-center justify-between mb-1">
                            <label class="text-sm font-semibold text-gray-700">Isi Pengumuman</label>
                            <div class="flex gap-2">
                            <button id="btn-clear-ai-cache" type="button" class="text-[10px] text-red-500 font-bold hover:bg-red-50 px-2 py-1 rounded border border-red-100 transition"><i class="ph-bold ph-trash"></i> Hapus Chace Draft</button>
                            <button id="btn-magic-draft" type="button" class="text-[10px] text-purple-600 font-bold hover:text-purple-800 hover:bg-purple-100 flex items-center gap-1 bg-purple-50 px-2 py-1 rounded-md border border-purple-200 transition-colors">
                                <i class="ph-bold ph-magic-wand"></i> Draf dengan AI
                            </button>
                        </div>
                        </div>
                        <textarea id="sw-content" class="form-input h-28 resize-none" placeholder="Tulis pengumuman..."></textarea>
                        <div class="grid grid-cols-2 gap-3">
                            <div><label class="text-sm font-semibold text-gray-700 block mb-1">Kategori</label>
                                <select id="sw-cat" class="form-input form-select"><option value="Penting">Penting</option><option value="Kegiatan">Kegiatan</option><option value="Jadwal">Jadwal</option></select>
                            </div>
                            <div><label class="text-sm font-semibold text-gray-700 block mb-1">Pin?</label>
                                <select id="sw-pin" class="form-input form-select"><option value="false">Tidak</option><option value="true">Ya</option></select>
                            </div>
                        </div>
                        <div class="mt-3 bg-green-50/50 p-3 rounded-xl border border-green-200">
                            <p class="text-[11px] font-bold text-green-900 mb-2 uppercase tracking-wide flex items-center gap-1.5"><i class="ph-fill ph-broadcast text-green-600"></i> Broadcast WhatsApp (Direct)</p>
                            <div id="sw-dynamic-bcast-targets" class="grid grid-cols-2 md:grid-cols-3 gap-2 text-[11px] font-semibold text-green-800 max-h-32 overflow-y-auto">
                                ${Object.keys(Store.getConfig().waGroups || { 
                                    'Grup Umum': 'info@g.us', 
                                    'Pengurus (BPH)': ''
                                }).map(gKey => `<label class="flex items-center gap-1.5 cursor-pointer p-1.5 bg-white border border-green-100 rounded-lg hover:bg-green-50 truncate"><input type="checkbox" autocomplete="off" class="sw-waha-targets w-3.5 h-3.5 flex-shrink-0" value="${gKey}"> ${gKey}</label>`).join('')}
                            </div>
                        </div>
                    </div>`,
                confirmButtonColor: '#8B0000', confirmButtonText: 'Terbitkan', showCancelButton: true,
                preConfirm: () => {
                    const title = document.getElementById('sw-title').value.trim();
                    const content = document.getElementById('sw-content').value.trim();
                    const category = document.getElementById('sw-cat').value;
                    const isPinned = document.getElementById('sw-pin').value === 'true';
                    const targetInputs = Array.from(document.querySelectorAll('.sw-waha-targets:checked'));
                    const broadcastTargets = targetInputs.map(el => el.value);
                    if (!title || !content) { Swal.showValidationMessage('Judul dan isi wajib diisi!'); return false; }
                    return { title, content, category, isPinned, broadcastTargets, author: Auth.getCurrentUser().name };
                }
            }).then(async r => {
                if (r.isConfirmed) {
                    Store.addAnnouncement(r.value);
                    if (r.value.broadcastTargets && r.value.broadcastTargets.length > 0) {
                        try {
                            Swal.fire({ title: 'Menyiarkan ke WhatsApp...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
                            
                            // Get group JIDs from Config (Store)
                            const cfg = Store.getConfig();
                            const groupMap = cfg.waGroups || {};

                            let successCount = 0;
                            // Send directly via waha.js
                            for (const targetKey of r.value.broadcastTargets) {
                                const jid = groupMap[targetKey];
                                if (jid) {
                                    const waModule = await import('../api/waha.js');
                                    const WhatsAppAPI = waModule.default;
                                    const ok = await WhatsAppAPI.notifyAnnouncementBroadcast(jid, r.value.title, r.value.content, r.value.author);
                                    if(ok) successCount++;
                                    // Log the blast attempt to Store
                                    Store.addDeliveryLog({ type: 'Broadcast', target: targetKey, jid: jid, status: ok ? 'sukses' : 'gagal', date: new Date().toISOString(), title: r.value.title });
                                }
                            }
                            
                            Swal.hideLoading();
                            if (successCount === r.value.broadcastTargets.length) {
                                Swal.fire({ icon: 'success', title: 'Tersiar Sempurna', text: `Pengumuman sukses dikirim ke ${successCount} grup WhatsApp!`, timer: 2500, showConfirmButton: false });
                            } else {
                                Swal.fire({ icon: 'warning', title: 'Siaran Tertunda', text: `Berhasil: ${successCount}, Gagal: ${r.value.broadcastTargets.length - successCount}. Periksa koneksi WAHA Anda.`, confirmButtonColor: '#8B0000' });
                            }
                        } catch (e) {
                            Swal.hideLoading();
                            console.log(e);
                            Swal.fire({ icon: 'error', title: 'Gagal API WAHA', text: 'Terjadi kesalahan sistem saat menghubungi server WAHA.', confirmButtonColor: '#8B0000' });
                        }
                    } else {
                        Swal.fire({ icon: 'success', title: 'Pengumuman Ditambahkan!', timer: 1200, showConfirmButton: false });
                    }
                    this.loadView('announcements');
                }
            });
        });

        document.getElementById('clear-logs-btn')?.addEventListener('click', () => {
            Swal.fire({ title: 'Bersihkan Log?', text: 'Seluruh riwayat broadcast akan dihapus dari tampilan ini.', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626' }).then(r => {
                if (r.isConfirmed) { Store.clearDeliveryLogs(); this.loadView('announcements'); }
            });
        });

        document.querySelectorAll('.delete-ann-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                Swal.fire({ title: 'Hapus Pengumuman?', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626' }).then(r => {
                    if (r.isConfirmed) { Store.deleteAnnouncement(parseInt(btn.dataset.id)); this.loadView('announcements'); }
                });
            });
        });
    },

    // ===== MEMBERS (Spreadsheet-Like Data Manager) =====
    renderMembers() {
        const users = Store.getUsers();
        const students = Store.getStudents();
        return `
        <!-- Toolbar -->
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
                <h3 class="font-bold text-gray-900 text-lg">Kelola Akun Pengguna</h3>
                <p class="text-gray-400 text-xs">Double-klik cell untuk mengedit langsung. Data tersimpan otomatis.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                <button id="add-user-btn" class="flex items-center gap-2 px-4 py-2 gradient-brand text-white text-sm font-bold rounded-xl hover:shadow-glow-red transition-all">
                    <i class="ph-bold ph-plus"></i> Tambah User
                </button>
                <div class="flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1">
                    <button id="export-csv-btn" class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-gray-600 hover:bg-gray-50 rounded-lg transition-colors" title="Export CSV">
                        <i class="ph-bold ph-file-csv text-green-600"></i> CSV
                    </button>
                    <button id="export-json-btn" class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-gray-600 hover:bg-gray-50 rounded-lg transition-colors" title="Export JSON">
                        <i class="ph-bold ph-file-js text-blue-600"></i> JSON
                    </button>
                    <span class="w-px h-5 bg-gray-200"></span>
                    <button id="import-btn" class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-gray-600 hover:bg-gray-50 rounded-lg transition-colors" title="Import CSV/JSON">
                        <i class="ph-bold ph-upload-simple text-purple-600"></i> Import
                    </button>
                </div>
            </div>
        </div>
        <!-- Search & Filter Bar -->
        <div class="mb-4 flex items-center gap-3">
            <div class="relative flex-1 max-w-sm">
                <i class="ph-bold ph-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <input type="text" id="user-search-input" class="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all shadow-sm" placeholder="Cari nama, kelas, atau divisi...">
            </div>
        </div>

        <!-- Users Table -->
        <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden flex flex-col">
            <div class="overflow-x-auto overflow-y-auto custom-scrollbar" style="max-height: calc(100vh - 350px); min-height: 300px;">
                <table class="data-table relative w-full" id="users-table">
                    <thead class="sticky top-0 bg-white shadow-sm z-10"><tr>
                        <th class="w-10 text-center">#</th><th>Nama</th><th>Username</th><th>Akses Portal</th><th>Status Akun</th>
                        <th class="text-center">WE CARE</th><th>Kelas WC</th><th>Kelas</th><th>Divisi</th><th>Jabatan</th><th>Email</th><th class="w-16">Aksi</th>
                    </tr></thead>
                    <tbody id="users-tbody">${this.renderUserRows(users)}</tbody>
                </table>
            </div>
            <div class="p-4 border-t border-gray-100 flex items-center justify-between">
                <span class="text-xs text-gray-400"><i class="ph-fill ph-info"></i> Total: ${users.length} akun &middot; Nama dikelola via spreadsheet (read-only)</span>
                <button id="refresh-db-btn" class="text-xs font-bold text-gray-500 hover:text-brand-base transition-colors flex items-center gap-1">
                    <i class="ph-bold ph-arrows-clockwise"></i> Reset DB dari JSON
                </button>
            </div>
        </div>
        <!-- Students Dictionary -->
        <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden mt-6">
            <div class="p-5 border-b border-gray-100 flex items-center justify-between">
                <h3 class="font-bold text-gray-900">Database Siswa WE CARE (${students.length} siswa)</h3>
            </div>
            <div class="overflow-y-auto overflow-x-auto custom-scrollbar" style="max-height: 400px;">
                <table class="data-table w-full">
                    <thead class="sticky top-0 bg-white shadow-sm z-10"><tr><th>#</th><th>Nama</th><th>Kelas</th></tr></thead>
                    <tbody>
                    ${students.map((s,i) => `<tr><td class="text-gray-400 font-medium">${i+1}</td><td class="font-semibold text-gray-900">${s.name}</td><td><span class="px-2 py-1 bg-blue-50 text-blue-700 text-[10px] font-black uppercase tracking-wider rounded">${s.class}</span></td></tr>`).join('')}
                </tbody></table>
            </div>
        </div>
        <input type="file" id="import-file-input" accept=".csv,.json" class="hidden">
        `;
    },

    renderUserRows(users) {
        return users.map((u, i) => `
        <tr data-uid="${u.id}" class="user-row group hover:bg-blue-50/30 transition-colors animate-fade-in-up" style="animation-delay: ${Math.min(i * 0.03, 0.5)}s">
            <td class="text-center text-gray-400 font-medium text-xs">${i+1}</td>
            <td><div class="flex items-center gap-2"><img src="${u.avatar || AVATAR_FALLBACK}" class="w-7 h-7 rounded-full object-cover flex-shrink-0 shadow-sm"><span class="font-semibold text-gray-900 text-sm px-1 user-name-cell whitespace-nowrap">${u.name}</span></div></td>
            <td><span class="editable-cell font-mono text-xs text-gray-500 cursor-pointer hover:bg-yellow-50 px-1 rounded transition-colors" data-field="username" data-uid="${u.id}">${u.username}</span></td>
            <td><select class="role-select text-xs font-bold rounded-lg px-2 py-1 border-0 cursor-pointer ${u.isRohkrisAnggota===false?'bg-gray-100 text-gray-600':'bg-blue-100 text-blue-700'}" data-uid="${u.id}"><option value="true" ${u.isRohkrisAnggota!==false?'selected':''}>Anggota / Pengurus</option><option value="false" ${u.isRohkrisAnggota===false?'selected':''}>Siswa Umum (Terbatas)</option></select></td>
            <td><select class="status-select text-xs font-bold rounded-lg px-2 py-1 border-0 cursor-pointer ${u.disabled?'bg-red-100 text-red-700':'bg-green-100 text-green-700'}" data-uid="${u.id}"><option value="false" ${!u.disabled?'selected':''}>Aktif</option><option value="true" ${u.disabled?'selected':''}>Nonaktif</option></select></td>
            <td class="text-center"><button class="wecare-toggle w-9 h-5 rounded-full ${u.isWeCare?'bg-blue-500':'bg-gray-200'} relative transition-colors cursor-pointer" data-uid="${u.id}" data-checked="${u.isWeCare?'true':'false'}"><span class="absolute top-1 left-1 w-3 h-3 rounded-full bg-white shadow transition-transform ${u.isWeCare?'translate-x-4':''}"></span></button></td>
            <td><span class="editable-cell text-xs text-gray-600 cursor-pointer hover:bg-yellow-50 px-1 rounded ${!u.isWeCare?'opacity-40':''}" data-field="wecareClass" data-uid="${u.id}">${u.wecareClass||'-'}</span></td>
            <td><span class="editable-cell text-xs text-gray-600 cursor-pointer hover:bg-yellow-50 px-1 rounded" data-field="class" data-uid="${u.id}">${u.class||'-'}</span></td>
            <td><span class="editable-cell text-xs text-gray-500 cursor-pointer hover:bg-yellow-50 px-1 rounded" data-field="division" data-uid="${u.id}">${u.division||'-'}</span></td>
            <td><span class="editable-cell text-xs text-gray-500 cursor-pointer hover:bg-yellow-50 px-1 rounded" data-field="title" data-uid="${u.id}">${u.title||'-'}</span></td>
            <td><span class="editable-cell text-xs text-gray-400 cursor-pointer hover:bg-yellow-50 px-1 rounded" data-field="email" data-uid="${u.id}">${u.email||'-'}</span></td>
            <td><button class="delete-user-btn opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all" data-uid="${u.id}"><i class="ph-bold ph-trash text-sm"></i></button></td>
        </tr>`).join('');
    },

    bindMemberEvents() {
        // Search Filter Member (Real-time efficiency)
        const searchInput = document.getElementById('user-search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.toLowerCase();
                document.querySelectorAll('.user-row').forEach(row => {
                    const textContent = row.textContent.toLowerCase();
                    if (textContent.includes(query)) {
                        row.style.display = '';
                    } else {
                        row.style.display = 'none';
                    }
                });
            });
        }

        // Inline Cell Editing (nama TIDAK bisa diedit - sinkron dari spreadsheet)
        document.querySelectorAll('.editable-cell').forEach(cell => {
            cell.addEventListener('dblclick', () => {
                if (cell.querySelector('input')) return;
                const field = cell.dataset.field, uid = parseInt(cell.dataset.uid);
                // Cegah edit nama - dikelola spreadsheet
                if (field === 'name') {
                    Swal.fire({ icon: 'info', title: 'Nama Tidak Bisa Diedit', text: 'Nama anggota dikelola via Google Spreadsheet untuk mencegah konflik data.', confirmButtonColor: '#8B0000' });
                    return;
                }
                const currentVal = cell.textContent.trim();
                const original = currentVal === '-' ? '' : currentVal;
                const input = document.createElement('input');
                input.type = 'text'; input.value = original;
                input.className = 'w-full px-1 py-0.5 text-xs border border-blue-400 rounded bg-white focus:outline-none focus:ring-1 focus:ring-blue-400';
                input.style.minWidth = '60px';
                cell.textContent = ''; cell.appendChild(input); input.focus(); input.select();
                const save = () => { const nv = input.value.trim(); cell.textContent = nv || '-'; const u = {}; u[field] = nv || null; Store.updateUser(uid, u); cell.style.background = '#dcfce7'; setTimeout(() => cell.style.background = '', 600); };
                input.addEventListener('blur', save);
                input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } if (e.key === 'Escape') cell.textContent = currentVal; });
            });
        });
        // Status Select
        document.querySelectorAll('.status-select').forEach(sel => {
            sel.addEventListener('change', () => { 
                Store.updateUser(parseInt(sel.dataset.uid), { disabled: sel.value === 'true' }); 
                sel.className = `status-select text-xs font-bold rounded-lg px-2 py-1 border-0 cursor-pointer ${sel.value==='true'?'bg-red-100 text-red-700':'bg-green-100 text-green-700'}`; 
            });
        });
        // WE CARE Toggle
        document.querySelectorAll('.wecare-toggle').forEach(btn => {
            btn.addEventListener('click', () => {
                const uid = parseInt(btn.dataset.uid), nv = btn.dataset.checked !== 'true';
                btn.dataset.checked = nv.toString();
                const dot = btn.querySelector('span');
                if (nv) { btn.classList.add('bg-blue-500'); btn.classList.remove('bg-gray-200'); dot.classList.add('translate-x-4'); } else { btn.classList.remove('bg-blue-500'); btn.classList.add('bg-gray-200'); dot.classList.remove('translate-x-4'); }
                Store.updateUser(uid, { isWeCare: nv });
                const wcCell = btn.closest('tr')?.querySelector('[data-field="wecareClass"]');
                if (wcCell) { if (nv) wcCell.classList.remove('opacity-40'); else wcCell.classList.add('opacity-40'); }
            });
        });
        // Delete User
        document.querySelectorAll('.delete-user-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                Swal.fire({ title: 'Hapus Akun?', text: 'Akun ini akan dihapus permanen.', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626', confirmButtonText: 'Ya, Hapus' }).then(r => { if (r.isConfirmed) { Store.deleteUser(parseInt(btn.dataset.uid)); btn.closest('tr')?.remove(); Swal.fire({ icon: 'success', title: 'Dihapus!', timer: 1000, showConfirmButton: false }); } });
            });
        });
        // Add User
        document.getElementById('add-user-btn')?.addEventListener('click', () => {
            Swal.fire({
                title: 'Tambah Akun Baru',
                html: `<div class="space-y-3 text-left"><div class="grid grid-cols-2 gap-3"><div><label class="text-sm font-semibold text-gray-700 block mb-1">Nama</label><input id="sw-name" class="form-input" placeholder="Nama siswa"></div><div><label class="text-sm font-semibold text-gray-700 block mb-1">Username</label><input id="sw-user" class="form-input" placeholder="username"></div></div><div class="grid grid-cols-2 gap-3"><div><label class="text-sm font-semibold text-gray-700 block mb-1">Password</label><input id="sw-pass" class="form-input" value="123"></div><div><label class="text-sm font-semibold text-gray-700 block mb-1">Role</label><select id="sw-role" class="form-input form-select"><option value="siswa">Siswa</option><option value="admin">Admin</option></select></div></div><div class="grid grid-cols-2 gap-3"><div><label class="text-sm font-semibold text-gray-700 block mb-1">Kelas</label><input id="sw-class" class="form-input" placeholder="XI-1"></div><div><label class="text-sm font-semibold text-gray-700 block mb-1">WE CARE?</label><select id="sw-wc" class="form-input form-select"><option value="false">Tidak</option><option value="true">Ya</option></select></div></div><div><label class="text-sm font-semibold text-gray-700 block mb-1">Email</label><input id="sw-email" class="form-input" placeholder="email@example.com"></div></div>`,
                confirmButtonColor: '#8B0000', confirmButtonText: 'Tambah', showCancelButton: true,
                preConfirm: () => {
                    const n = document.getElementById('sw-name').value.trim(), u = document.getElementById('sw-user').value.trim();
                    if (!n || !u) { Swal.showValidationMessage('Nama dan username wajib!'); return false; }
                    const cls = document.getElementById('sw-class').value.trim(), isWC = document.getElementById('sw-wc').value === 'true';
                    return { name: n, username: u, password: document.getElementById('sw-pass').value || '123', role: document.getElementById('sw-role').value, class: cls || null, isWeCare: isWC, wecareClass: isWC ? cls : null, title: isWC ? 'PJ We Care ' + cls : 'Anggota', division: isWC ? 'We Care' : 'Umum', email: document.getElementById('sw-email').value.trim() || null, avatar: '', phone: null, joinYear: new Date().getFullYear(), attendanceCount: 0 };
                },
            }).then(r => { if (r.isConfirmed) { Store.addUser(r.value); this.loadView('members'); Swal.fire({ icon: 'success', title: 'Akun ditambahkan!', timer: 1200, showConfirmButton: false }); } });
        });
        // Export CSV
        document.getElementById('export-csv-btn')?.addEventListener('click', () => { const b = new Blob([Store.exportUsersCSV()], { type: 'text/csv' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'rohkris_users.csv'; a.click(); Swal.fire({ icon: 'success', title: 'CSV Terunduh!', timer: 1200, showConfirmButton: false }); });
        // Export JSON
        document.getElementById('export-json-btn')?.addEventListener('click', () => { const b = new Blob([Store.exportUsersJSON()], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'rohkris_users.json'; a.click(); Swal.fire({ icon: 'success', title: 'JSON Terunduh!', timer: 1200, showConfirmButton: false }); });
        // Import
        document.getElementById('import-btn')?.addEventListener('click', () => document.getElementById('import-file-input')?.click());
        document.getElementById('import-file-input')?.addEventListener('change', (e) => {
            const file = e.target.files[0]; if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                const text = ev.target.result;
                const ok = file.name.endsWith('.json') ? Store.importUsersJSON(text) : Store.importUsersCSV(text);
                if (ok) { Swal.fire({ icon: 'success', title: 'Data Diimport!', text: Store.getUsers().length + ' akun.', confirmButtonColor: '#8B0000' }).then(() => this.loadView('members')); }
                else { Swal.fire({ icon: 'error', title: 'Gagal Import', text: 'Format tidak valid.', confirmButtonColor: '#8B0000' }); }
                e.target.value = '';
            };
            reader.readAsText(file);
        });
        // Reset DB
        document.getElementById('refresh-db-btn')?.addEventListener('click', () => {
            Swal.fire({ title: 'Reset Database?', text: 'Data dikembalikan ke file JSON awal. Perubahan hilang!', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626', confirmButtonText: 'Ya, Reset' }).then(async r => { if (r.isConfirmed) { await Store.resetDatabase(); this.loadView('members'); Swal.fire({ icon: 'success', title: 'Direset!', timer: 1200, showConfirmButton: false }); } });
        });
    },

    // ===== GALLERY MANAGER =====
    renderGallery() {
        const gallery = Store.getGallery();
        return `
        <div class="flex justify-between items-center bg-white p-5 rounded-2xl border border-gray-100 shadow-sm mb-6">
            <div>
                <h2 class="font-bold text-gray-900 text-lg">Manajemen Galeri</h2>
                <p class="text-gray-500 text-sm">Kelola album foto untuk ditampilkan di Beranda Publik (maksimal 3 terbaru yang tampil).</p>
            </div>
            <button id="admin-add-gallery-btn" class="flex items-center gap-2 px-4 py-2 gradient-brand text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all text-sm">
                <i class="ph-bold ph-plus"></i> Tambah Album
            </button>
        </div>

        <div class="grid md:grid-cols-3 gap-6">
            ${gallery.map(g => `
            <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden group flex flex-col">
                <div class="relative h-48 bg-gray-100 overflow-hidden shrink-0">
                    <img src="${g.thumbnail || 'https://picsum.photos/400/300?random=' + g.id}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                    <span class="absolute top-3 right-3 px-2 py-1 text-[10px] font-bold bg-black/60 text-white rounded-lg backdrop-blur-sm">${g.category}</span>
                </div>
                <div class="p-5 flex flex-col flex-1">
                    <h3 class="font-bold text-gray-900 mb-1 line-clamp-1">${g.title}</h3>
                    <p class="text-xs text-gray-500 mb-4 line-clamp-2 flex-1">${g.description}</p>
                    <div class="flex items-center justify-between mt-auto">
                        <a href="${g.driveUrl}" target="_blank" class="text-blue-600 hover:text-blue-800 text-xs font-bold flex items-center gap-1 transition-colors">
                            <i class="ph-bold ph-google-drive-logo"></i> Buka Drive
                        </a>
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
        document.getElementById('admin-add-gallery-btn')?.addEventListener('click', () => {
            Swal.fire({
                title: 'Tambah Album Galeri',
                html: `
                    <input id="swal-g-title" class="swal2-input text-sm" placeholder="Judul Album (cth: Ibadah Jumat)">
                    <input id="swal-g-desc" class="swal2-input text-sm" placeholder="Deskripsi Singkat">
                    <div style="margin:6px auto;max-width:90%;">
                        <label style="font-size:0.8rem;font-weight:600;color:#6b7280;display:block;text-align:left;margin-bottom:4px;">Thumbnail Foto (Upload Lokal)</label>
                        <input type="file" id="swal-g-file" accept="image/*" class="swal2-input text-sm" style="height:auto;padding:6px;">
                    </div>
                    <select id="swal-g-cat" class="swal2-select text-sm"><option value="Ibadah">Ibadah</option><option value="Retreat">Retreat</option><option value="Rapat">Rapat</option><option value="Dokumentasi">Dokumentasi</option></select>
                `,
                focusConfirm: false,
                confirmButtonText: 'Simpan',
                confirmButtonColor: '#8B0000',
                preConfirm: () => {
                    const title = document.getElementById('swal-g-title').value.trim();
                    const fileInput = document.getElementById('swal-g-file');
                    if(!title) { Swal.showValidationMessage('Judul wajib diisi'); return false; }
                    return new Promise((resolve) => {
                        const desc = document.getElementById('swal-g-desc').value.trim();
                        const cat = document.getElementById('swal-g-cat').value;
                        if (fileInput.files[0]) {
                            const reader = new FileReader();
                            reader.onload = (e) => resolve({ title, desc, thumb: e.target.result, cat, url: '#' });
                            reader.readAsDataURL(fileInput.files[0]);
                        } else {
                            resolve({ title, desc, thumb: `https://picsum.photos/seed/${Date.now()}/400/300`, cat, url: '#' });
                        }
                    });
                }
            }).then(r => {
                if(r.isConfirmed) {
                    const u = Auth.getCurrentUser();
                    Store.addGalleryItem({
                        title: r.value.title,
                        description: r.value.desc,
                        driveUrl: r.value.url,
                        thumbnail: r.value.thumb,
                        category: r.value.cat,
                        addedBy: u.id
                    });
                    this.loadView('gallery');
                    Swal.fire('Berhasil', 'Album ditambahkan', 'success');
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

    // ===== FEEDBACK VIEWER =====
    renderFeedback() {
        const feedbackList = Store.getFeedback();
        return `
        <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-card">
            <h3 class="font-bold text-gray-900 mb-2 flex items-center gap-2">
                <i class="ph-fill ph-envelope-simple-open text-blue-500 text-xl"></i> Aspirasi & Saran Siswa
            </h3>
            <p class="text-sm text-gray-500 mb-6">Semua kritik, saran, dan masukan dari siswa baik via anonim maupun terdata.</p><button id="btn-clear-fb" class="text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 px-3 py-1.5 rounded-lg border border-red-100"><i class="ph-bold ph-trash"></i> Bersihkan Semua Feedback</button></div>
            
            <div class="space-y-4">
                ${feedbackList.length === 0 ? '<p class="text-gray-400 text-sm text-center py-8">Belum ada aspirasi yang masuk.</p>' : ''}
                ${feedbackList.map(f => `
                <div class="bg-gray-50 p-5 rounded-xl border border-gray-200 relative group">
                    <button class="btn-del-fb absolute top-3 right-3 text-red-400 hover:text-red-600 bg-red-50 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition" data-id="${f.id}"><i class="ph-bold ph-trash"></i></button>
                    <div class="flex items-center justify-between mb-3 border-b border-gray-200 pb-3 pr-8">
                        <div class="flex items-center gap-2">
                            <span class="px-2 py-1 bg-gray-900 text-white text-[10px] uppercase font-bold rounded">${f.category}</span>
                            <span class="text-xs text-gray-500"><i class="ph-fill ph-clock"></i> ${new Date(f.submittedAt).toLocaleDateString('id-ID', {day:'numeric', month:'long', year:'numeric'})}</span>
                        </div>
                        <span class="font-bold text-xs ${f.isAnonymous ? 'text-gray-400' : 'text-blue-600'}">
                            ${f.isAnonymous ? 'Anonim' : f.userName || (f.userClass ? 'Siswa ' + f.userClass : 'Siswa')}
                        </span>
                    </div>
                    <p class="text-sm text-gray-800 leading-relaxed font-medium whitespace-pre-wrap">${f.message}</p>
                </div>
                `).join('')}
            </div>
        </div>
        `;
    },

    bindFeedbackEvents() {
        // Read only
    },

    // ===== RENUNGAN HARIAN ADMIN =====
    renderDevotionals() {
        const devs = Store.getDevotionals();
        const catColors = { Kasih: 'bg-red-100 text-red-700', Keberanian: 'bg-blue-100 text-blue-700', Syukur: 'bg-yellow-100 text-yellow-700', Iman: 'bg-purple-100 text-purple-700', Pengharapan: 'bg-green-100 text-green-700' };
        return `
        <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div class="flex justify-between items-center p-6 border-b border-gray-100">
                <div><h3 class="font-bold text-gray-900">Daftar Renungan Harian</h3><p class="text-gray-400 text-xs mt-1">${devs.length} renungan tercatat dalam sistem</p></div>
                <button id="add-dev-btn" class="flex items-center gap-2 px-4 py-2 gradient-brand text-white text-sm font-bold rounded-xl hover:shadow-glow-red transition-all">
                    <i class="ph-bold ph-plus"></i> Tulis Renungan
                </button>
            </div>
            <div class="divide-y divide-gray-50">
                ${devs.map(d => `
                <div class="flex items-start gap-4 p-5 hover:bg-gray-50 transition-colors group">
                    <div class="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex flex-col items-center justify-center flex-shrink-0 text-center">
                        <span class="text-[9px] font-black">${new Date(d.date + 'T00:00:00').toLocaleString('id-ID', {month:'short'})}</span>
                        <span class="font-heading font-black text-lg leading-none">${new Date(d.date + 'T00:00:00').getDate()}</span>
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2 mb-1"><h4 class="font-bold text-gray-900 text-sm">${d.title}</h4><span class="px-2 py-0.5 rounded text-[10px] font-bold ${catColors[d.category] || 'bg-gray-100 text-gray-600'}">${d.category}</span></div>
                        <p class="text-gray-500 text-xs">${d.verse} &middot; oleh ${d.author}</p>
                        <p class="text-gray-400 text-xs mt-1 line-clamp-2">${d.content.split('\n\n')[0]}</p>
                    </div>
                    <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <button class="delete-dev-btn p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500" data-id="${d.id}">
                            <i class="ph-bold ph-trash text-sm"></i>
                        </button>
                    </div>
                </div>`).join('')}
                ${devs.length === 0 ? '<div class="p-12 text-center text-gray-400"><i class="ph-fill ph-book-open-text text-4xl mb-3 block text-gray-200"></i>Belum ada renungan. Klik "Tulis Renungan" untuk memulai.</div>' : ''}
            </div>
        </div>`;
    },

    bindDevotionalEvents() {
        window.adminView = this;
        document.getElementById('add-dev-btn')?.addEventListener('click', () => {
            Swal.fire({
                title: 'Tulis Renungan Baru',
                html: `
                <div class="space-y-3 text-left">
                    <div class="grid grid-cols-2 gap-3">
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Tanggal</label><input id="sw-date" type="date" class="form-input" value="${new Date().toISOString().split('T')[0]}"></div>
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Kategori</label><select id="sw-cat" class="form-input form-select"><option>Kasih</option><option>Keberanian</option><option>Syukur</option><option>Iman</option><option>Pengharapan</option></select></div>
                    </div>
                    <div><label class="text-sm font-semibold text-gray-700 block mb-1">Judul Renungan</label><input id="sw-title" class="form-input" placeholder="Judul renungan..."></div>
                    <div class="grid grid-cols-2 gap-3">
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Referensi Ayat</label><input id="sw-verse" class="form-input" placeholder="Mis: Yohanes 15:9"></div>
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Penulis</label><input id="sw-author" class="form-input" value="Tim Kerohanian"></div>
                    </div>
                    <div><label class="text-sm font-semibold text-gray-700 block mb-1">Teks Ayat</label><textarea id="sw-verse-text" class="form-input h-16 resize-none" placeholder='"Teks ayat..."'></textarea></div>
                    <div><label class="text-sm font-semibold text-gray-700 block mb-1">Isi Renungan</label><textarea id="sw-content" class="form-input h-28 resize-none" placeholder="Tulis renungan... (Pisahkan paragraf dengan baris kosong)"></textarea></div>
                    <div><label class="text-sm font-semibold text-gray-700 block mb-1">Pertanyaan Refleksi</label><input id="sw-reflection" class="form-input" placeholder="Pertanyaan untuk direnungkan..."></div>
                    <div><label class="text-sm font-semibold text-gray-700 block mb-1">Doa Penutup</label><input id="sw-prayer" class="form-input" placeholder="Kalimat doa..."></div>
                </div>`,
                width: '700px',
                confirmButtonColor: '#8B0000',
                confirmButtonText: 'Terbitkan',
                showCancelButton: true,
                preConfirm: () => {
                    const title = document.getElementById('sw-title').value.trim();
                    const date = document.getElementById('sw-date').value;
                    const verse = document.getElementById('sw-verse').value.trim();
                    const verseText = document.getElementById('sw-verse-text').value.trim();
                    const content = document.getElementById('sw-content').value.trim();
                    const reflection = document.getElementById('sw-reflection').value.trim();
                    const prayer = document.getElementById('sw-prayer').value.trim();
                    const category = document.getElementById('sw-cat').value;
                    const author = document.getElementById('sw-author').value.trim() || 'Tim Kerohanian';
                    if (!title || !date || !verse || !content) { Swal.showValidationMessage('Judul, tanggal, ayat, dan isi wajib diisi!'); return false; }
                    return { title, date, verse, verseText, content, reflection, prayer, category, author, isActive: true };
                }
            }).then(r => { if (r.isConfirmed) { Store.addDevotional(r.value); this.loadView('devotionals'); Swal.fire({ icon: 'success', title: 'Renungan diterbitkan!', timer: 1500, showConfirmButton: false }); } });
        });

        document.querySelectorAll('.delete-dev-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                Swal.fire({ title: 'Hapus Renungan?', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626' })
                    .then(r => { if (r.isConfirmed) { Store.deleteDevotional(parseInt(btn.dataset.id)); this.loadView('devotionals'); } });
            });
        });
    },

    // ===== DOKUMEN RESMI ADMIN =====
    renderDocuments() {
        const docs = Store.getDocuments();
        const docArchives = Store.getDocumentArchives() || [];
        const typeColor = { pdf: 'text-red-500 bg-red-50', docx: 'text-blue-500 bg-blue-50', xlsx: 'text-green-500 bg-green-50' };
        
        return `
        <div class="space-y-6">
            <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                <div class="flex justify-between items-center p-6 border-b border-gray-100">
                    <div><h3 class="font-bold text-gray-900">Kelola Dokumen Resmi (Upload Manual)</h3><p class="text-gray-400 text-xs mt-1">${docs.length} dokumen terdaftar</p></div>
                    <button id="add-doc-btn" class="flex items-center gap-2 px-4 py-2 gradient-brand text-white text-sm font-bold rounded-xl hover:shadow-glow-red transition-all">
                        <i class="ph-bold ph-plus"></i> Tambah Dokumen
                    </button>
                </div>
                <div class="divide-y divide-gray-50">
                    ${docs.map(doc => `
                    <div class="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors group">
                        <div class="w-10 h-10 rounded-xl ${typeColor[doc.fileType] || 'text-gray-500 bg-gray-100'} flex items-center justify-center flex-shrink-0">
                            <i class="ph-fill ph-file-pdf text-lg"></i>
                        </div>
                        <div class="flex-1 min-w-0">
                            <div class="flex items-center gap-2">
                                <p class="font-bold text-gray-900 text-sm truncate">${doc.title}</p>
                                <span class="px-1.5 py-0.5 text-[10px] font-bold rounded ${doc.isPublic ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}">${doc.isPublic ? 'Publik' : 'Internal'}</span>
                            </div>
                            <p class="text-gray-400 text-xs">${doc.category} &middot; ${doc.fileSize} &middot; ${doc.downloads} unduhan</p>
                        </div>
                        <button class="delete-doc-btn opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all" data-id="${doc.id}">
                            <i class="ph-bold ph-trash text-sm"></i>
                        </button>
                    </div>`).join('')}
                    ${docs.length === 0 ? '<div class="p-12 text-center text-gray-400">Belum ada dokumen terdaftar.</div>' : ''}
                </div>
            </div>

            <!-- Bagian Arsip Dokumen Canggih -->
            <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                <div class="p-6 border-b border-gray-100">
                    <div><h3 class="font-bold text-gray-900 flex items-center gap-2">Arsip Dokumen Otomatis <span class="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded font-black max-w-max border border-blue-200 flex italic">TOKEN SYSTEM</span></h3><p class="text-gray-500 text-xs mt-1 border-l-2 border-brand-500 pl-2 ml-1">Koleksi ${docArchives.length} dokumen legal yang di-generate oleh sistem We Care menggunakan akses Enkripsi URL. Dokumen aman dari pihak tak berwenang.</p></div>
                </div>
                <div class="divide-y divide-gray-50 max-h-[400px] overflow-y-auto">
                    ${docArchives.map(doc => `
                    <div class="flex flex-col sm:flex-row sm:items-center gap-4 p-4 hover:bg-gray-50 transition-colors group">
                        <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 border border-blue-100 flex items-center justify-center flex-shrink-0 hidden sm:flex">
                            <i class="ph-fill ph-check-square-offset text-lg"></i>
                        </div>
                        <div class="flex-1 min-w-0">
                            <div class="flex items-center gap-2 flex-wrap">
                                <p class="font-bold text-gray-900 text-sm">${doc.title}</p>
                                <span class="px-1.5 py-0.5 text-[9px] font-black rounded ${doc.status==='approved'?'bg-green-100 text-green-700' : doc.status==='rejected'?'bg-red-100 text-red-700':'bg-yellow-100 text-yellow-700'} uppercase">${doc.status}</span>
                            </div>
                            <p class="text-gray-400 text-xs mt-0.5 text-ellipsis overflow-hidden break-normal whitespace-nowrap">${new Date(doc.date).toLocaleString('id-ID')} &middot; ${doc.type} &middot; Kepada: ${doc.target}</p>
                        </div>
                        <div class="flex items-center gap-2 flex-shrink-0 w-full sm:w-auto">
                            <a href="#doc?id=${doc.id}&v=${doc.token}" target="_blank" class="flex-1 sm:flex-none justify-center px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 border border-gray-200">
                                <i class="ph-bold ph-arrow-square-out"></i> Buka Viewer
                            </a>
                            <button class="copy-link-btn flex-1 sm:flex-none justify-center px-3 py-1.5 border border-gray-200 hover:bg-blue-50 text-gray-600 hover:text-blue-600 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5" data-link="${window.location.origin}${window.location.pathname}#doc?id=${doc.id}&v=${doc.token}">
                                <i class="ph-bold ph-link"></i> Salin Link
                            </button>
                        </div>
                    </div>`).join('')}
                    ${docArchives.length === 0 ? '<div class="p-12 text-center text-gray-400"><i class="ph-fill ph-archive block text-4xl text-gray-200 mb-2"></i>Belum ada arsip otomatis dari pengajuan saat ini.</div>' : ''}
                </div>
            </div>
        </div>`;
    },

    bindDocumentEvents() {
        document.getElementById('btn-clear-docs')?.addEventListener('click', () => {
            Swal.fire({title:'Musnahkan Semua Arsip Dokumen?', text:'Tautan riwayat dari Whatsapp lama akan mati (404)!', icon:'warning', showCancelButton:true, confirmButtonColor:'#dc2626'}).then(r => {
                if(r.isConfirmed){ Store.clearDocumentArchives(); this.loadView('documents'); }
            });
        });
        document.querySelectorAll('.btn-del-doc').forEach(b => b.addEventListener('click', (e) => {
            Store.deleteDocumentArchive(e.currentTarget.dataset.id); this.loadView('documents');
        }));
        window.adminView = this;
        document.getElementById('add-doc-btn')?.addEventListener('click', () => {
            Swal.fire({
                title: 'Tambah Dokumen Resmi',
                html: `
                <div class="space-y-3 text-left">
                    <div><label class="text-sm font-semibold text-gray-700 block mb-1">Judul Dokumen</label><input id="sw-title" class="form-input" placeholder="Nama dokumen..."></div>
                    <div><label class="text-sm font-semibold text-gray-700 block mb-1">Deskripsi</label><textarea id="sw-desc" class="form-input h-16 resize-none" placeholder="Deskripsi singkat..."></textarea></div>
                    <div class="grid grid-cols-2 gap-3">
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Kategori</label><input id="sw-cat" class="form-input" placeholder="Proposal / Laporan / Proker..."></div>
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Akses</label><select id="sw-public" class="form-input form-select"><option value="true">Publik (Semua bisa unduh)</option><option value="false">Internal (Pengurus saja)</option></select></div>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">URL File (Google Drive / OneDrive)</label><input id="sw-url" class="form-input" placeholder="https://..."></div>
                        <div><label class="text-sm font-semibold text-gray-700 block mb-1">Ukuran File</label><input id="sw-size" class="form-input" placeholder="Mis: 2.4 MB"></div>
                    </div>
                </div>`,
                width: '600px',
                confirmButtonColor: '#8B0000',
                confirmButtonText: 'Simpan',
                showCancelButton: true,
                preConfirm: () => {
                    const title = document.getElementById('sw-title').value.trim();
                    const desc = document.getElementById('sw-desc').value.trim();
                    const category = document.getElementById('sw-cat').value.trim();
                    const fileUrl = document.getElementById('sw-url').value.trim() || '#';
                    const fileSize = document.getElementById('sw-size').value.trim() || 'N/A';
                    const isPublic = document.getElementById('sw-public').value === 'true';
                    if (!title || !category) { Swal.showValidationMessage('Judul dan kategori wajib diisi!'); return false; }
                    return { title, description: desc, category, fileUrl, fileSize, fileType: 'pdf', isPublic, uploadedBy: Auth.getCurrentUser().id };
                }
            }).then(r => { if (r.isConfirmed) { Store.addDocument(r.value); this.loadView('documents'); } });
        });

        document.querySelectorAll('.delete-doc-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                Swal.fire({ title: 'Hapus Dokumen?', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626' })
                    .then(r => { if (r.isConfirmed) { Store.deleteDocument(parseInt(btn.dataset.id)); this.loadView('documents'); } });
            });
        });

        document.querySelectorAll('.copy-link-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const link = btn.dataset.link;
                navigator.clipboard.writeText(link).then(() => {
                    Swal.fire({
                        icon: 'success',
                        title: 'Tautan Tersalin!',
                        html: `<div class="text-xs break-all text-left bg-gray-100 p-2 rounded mt-2 text-gray-600 font-mono">${link}</div>`,
                        timer: 2000,
                        showConfirmButton: false
                    });
                }).catch(() => {
                    Swal.fire('Gagal menyalin', 'Gunakan fungsi Buka Viewer dan salin URL di browser Anda secara manual.', 'error');
                });
            });
        });
    },

    // ===== KELOLA IZIN ADMIN =====
    renderLeaves() {
        const leaves = Store.getLeaves().sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
        const pending = leaves.filter(l => l.status === 'pending');
        const reviewed = leaves.filter(l => l.status !== 'pending');
        const statusBadge = { pending: 'bg-yellow-100 text-yellow-700', approved: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-700' };
        const statusLabel = { pending: 'Menunggu', approved: 'Disetujui', rejected: 'Ditolak' };
        return `
        <div class="space-y-5">
            <div class="grid sm:grid-cols-3 gap-4">
                <div class="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 text-center"><p class="font-heading font-black text-3xl text-yellow-700">${pending.length}</p><p class="text-yellow-600 text-sm font-medium">Menunggu Review</p></div>
                <div class="bg-green-50 border border-green-200 rounded-2xl p-4 text-center"><p class="font-heading font-black text-3xl text-green-700">${leaves.filter(l => l.status === 'approved').length}</p><p class="text-green-600 text-sm font-medium">Disetujui</p></div>
                <div class="bg-red-50 border border-red-200 rounded-2xl p-4 text-center"><p class="font-heading font-black text-3xl text-red-700">${leaves.filter(l => l.status === 'rejected').length}</p><p class="text-red-600 text-sm font-medium">Ditolak</p></div>
            </div>
            <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                <div class="p-5 border-b border-gray-100"><h4 class="font-bold text-gray-900">Semua Pengajuan Izin (${leaves.length})</h4></div>
                <div class="overflow-x-auto">
                    <table class="data-table">
                        <thead><tr><th>Nama</th><th>Kelas</th><th>Kegiatan</th><th>Tanggal</th><th>Alasan</th><th>Status</th><th>Aksi</th></tr></thead>
                        <tbody>
                            ${leaves.map(l => `<tr>
                                <td class="font-semibold text-gray-900">${l.userName}</td>
                                <td class="text-gray-500 text-xs">${l.userClass}</td>
                                <td class="text-gray-700 text-xs">${l.eventName}</td>
                                <td class="text-gray-500 text-xs">${new Date(l.eventDate).toLocaleDateString('id-ID', {day:'numeric', month:'short', year:'numeric'})}</td>
                                <td><span class="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs font-medium">${l.reason}</span></td>
                                <td><span class="px-2 py-1 rounded text-xs font-bold ${statusBadge[l.status]}">${statusLabel[l.status]}</span></td>
                                <td>
                                    ${l.status === 'pending' ? `
                                    <div class="flex gap-1">
                                        <button class="admin-approve-leave px-2 py-1 bg-green-50 text-green-700 border border-green-200 rounded-lg text-xs font-bold hover:bg-green-100" data-id="${l.id}"><i class="ph-bold ph-check"></i></button>
                                        <button class="admin-reject-leave px-2 py-1 bg-red-50 text-red-700 border border-red-200 rounded-lg text-xs font-bold hover:bg-red-100" data-id="${l.id}"><i class="ph-bold ph-x"></i></button>
                                    </div>` : '<span class="text-gray-400 text-xs">Selesai</span>'}
                                </td>
                            </tr>`).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>`;
    },

    bindLeavesEvents() {
        window.adminView = this;
        const user = Auth.getCurrentUser();
        // Dynamic import WhatsAppAPI since adminDashboard is dynamically loaded
        let WhatsAppAPI = null;
        import('../api/waha.js').then(module => WhatsAppAPI = module.default).catch(()=>console.warn('WAHA not loaded'));

        document.querySelectorAll('.admin-approve-leave').forEach(btn => {
            btn.addEventListener('click', async () => {
                const leaveId = parseInt(btn.dataset.id);
                Store.reviewLeave(leaveId, 'approved', 'Disetujui oleh Admin', user.id);
                
                // NOTIFY USER VIA WA
                const leaves = Store.getLeaves ? Store.getLeaves() : [];
                const l = leaves.find(x => x.id === leaveId);
                if (l && l.userId && WhatsAppAPI) {
                    const student = Store.getUsers().find(u => u.id === l.userId);
                    if (student && student.phone) {
                        await WhatsAppAPI.notifyLeaveReviewed(student.phone, student.name.split(' ')[0], l.eventName, 'approved', 'Disetujui oleh Admin');
                    }
                }
                
                this.loadView('leaves');
            });
        });
        document.querySelectorAll('.admin-reject-leave').forEach(btn => {
            btn.addEventListener('click', async () => {
                const { value: note } = await Swal.fire({ title: 'Alasan Penolakan?', input: 'text', inputPlaceholder: 'Isi alasan...', showCancelButton: true });
                if (note !== undefined) { 
                    const leaveId = parseInt(btn.dataset.id);
                    Store.reviewLeave(leaveId, 'rejected', note || 'Ditolak', user.id); 
                    
                    // NOTIFY USER VIA WA
                    const leaves = Store.getLeaves ? Store.getLeaves() : [];
                    const l = leaves.find(x => x.id === leaveId);
                    if (l && l.userId && WhatsAppAPI) {
                        const student = Store.getUsers().find(u => u.id === l.userId);
                        if (student && student.phone) {
                            await WhatsAppAPI.notifyLeaveReviewed(student.phone, student.name.split(' ')[0], l.eventName, 'rejected', note || 'Ditolak');
                        }
                    }
                    
                    this.loadView('leaves'); 
                }
            });
        });
    },

    // ===== PENGATURAN WEBSITE =====
    renderConfig() {
        const cfg = Store.getConfig();
        return `
        <div class="max-w-2xl space-y-5">
            <form id="config-form" class="space-y-5">

                <div class="bg-white rounded-2xl border border-gray-100 shadow-card p-6 space-y-4">
                    <h4 class="font-bold text-gray-900 flex items-center gap-2"><i class="ph-fill ph-phone text-brand-base"></i> Kontak Organisasi</h4>
                    <div class="grid sm:grid-cols-2 gap-4">
                        <div><label class="text-xs font-bold text-gray-600 block mb-1.5">Nomor WhatsApp</label><input id="cfg-phone" class="input-field w-full" value="${cfg.contactPhone || ''}"></div>
                        <div><label class="text-xs font-bold text-gray-600 block mb-1.5">Email Organisasi</label><input id="cfg-email" class="input-field w-full" value="${cfg.contactEmail || ''}"></div>
                    </div>
                    <div><label class="text-xs font-bold text-gray-600 block mb-1.5">Instagram Handle</label><input id="cfg-ig" class="input-field w-full" value="${cfg.instagramHandle || ''}"></div>
                    <div><label class="text-xs font-bold text-gray-600 block mb-1.5">Alamat Lengkap</label><textarea id="cfg-location" class="input-field w-full text-sm" rows="2">${cfg.location || ''}</textarea></div>
                    <div><label class="text-xs font-bold text-gray-600 block mb-1.5">Google Maps Embed URL</label><input id="cfg-maps" class="input-field w-full text-sm" placeholder="https://www.google.com/maps/embed?..." value="${(cfg.mapsEmbedUrl || '').replace(/"/g, '&quot;')}"></div>
                </div>

                <div class="bg-white rounded-2xl border border-gray-100 shadow-card p-6 space-y-4">
                    <h4 class="font-bold text-gray-900 flex items-center gap-2"><i class="ph-fill ph-clock text-brand-base"></i> Jadwal Ibadah Rutin</h4>
                    <div class="grid sm:grid-cols-2 gap-4">
                        <div><label class="text-xs font-bold text-gray-600 block mb-1.5">Hari Ibadah</label><input id="cfg-worshipDay" class="input-field w-full" value="${cfg.worshipDay || 'Setiap Hari Jumat'}"></div>
                        <div><label class="text-xs font-bold text-gray-600 block mb-1.5">Waktu & Tempat</label><input id="cfg-worshipTime" class="input-field w-full" value="${cfg.worshipTime || 'Pukul 07.00 WIB &middot; GSG HKBP Palmarum'}"></div>
                    </div>
                </div>

                <div class="bg-indigo-50 rounded-2xl border border-indigo-100 shadow-card p-6 space-y-4">
                    <h4 class="font-bold text-indigo-900 flex items-center gap-2"><i class="ph-fill ph-whatsapp-logo text-indigo-600"></i> Konfigurasi WhatsApp (WAHA)</h4>
                    <div>
                        <label class="text-xs font-bold text-indigo-800 block mb-1.5">WAHA API URL (Server Backend)</label>
                        <input type="text" id="cfg-wahaUrl" class="input-field border-indigo-200 bg-white w-full" placeholder="https://your-waha-server.com" value="${cfg.wahaUrl || 'https://waha-igqapcxrir6w.sgp-irawan.sumopod.my.id'}">
                        <p class="text-[10px] text-indigo-600 mt-1 font-medium italic">Endpoint server WAHA untuk pengiriman pesan & file otomatis.</p>
                    </div>
                    <div class="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label class="text-xs font-bold text-indigo-800 block mb-1.5">Session Name</label>
                            <input type="text" id="cfg-wahaSession" class="input-field border-indigo-200 bg-white w-full" placeholder="default" value="${cfg.wahaSession || 'rohkris'}">
                        </div>
                        <div>
                            <label class="text-xs font-bold text-indigo-800 block mb-1.5">API Key (Opsional)</label>
                            <input type="text" id="cfg-wahaApiKey" class="input-field border-indigo-200 bg-white w-full" placeholder="Kunci Rahasia" value="${cfg.wahaApiKey || ''}">
                        </div>
                    </div>
                    <div>
                        <label class="text-xs font-bold text-indigo-800 block mb-1.5">No. WA Pembina (Bot Kontak)</label>
                        <input type="text" id="cfg-botpembina" class="input-field border-indigo-200 bg-white w-full" placeholder="081234..." value="${Store.getBotContactPhone('pembina')}">
                    </div>
                     <div>
                        <label class="text-xs font-bold text-indigo-800 block mb-1.5">No. WA Ketua (Bot Kontak)</label>
                        <input type="text" id="cfg-botketua" class="input-field border-indigo-200 bg-white w-full" placeholder="081234..." value="${Store.getBotContactPhone('ketua')}">
                    </div>
                    <div class="mt-4 pt-4 border-t border-indigo-100 flex items-center justify-between">
                        <div>
                            <label class="text-sm font-bold text-indigo-900 block">Aktifkan Welcome Tracker Bot</label>
                            <p class="text-[10px] text-indigo-600 mt-0.5">Bot akan menyapa saat ada anggota baru yang Join ke grup WA.</p>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" id="cfg-welcomeActive" class="sr-only peer" ${cfg.welcomeActive ? 'checked' : ''}>
                            <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-base"></div>
                        </label>
                    </div>
                </div>

                <div class="bg-red-50 rounded-2xl border border-red-100 shadow-card p-6 space-y-4">
                    <h4 class="font-bold text-red-900 flex items-center gap-2"><i class="ph-fill ph-lock-key text-red-600"></i> Keamanan Sistem</h4>
                    <div class="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label class="text-xs font-bold text-red-800 block mb-1.5">Password Proyektor (QR Code)</label>
                            <input type="text" id="cfg-projectorPassword" class="input-field border-red-200 bg-white w-full" value="${cfg.projectorPassword || 'admin'}">
                            <p class="text-[10px] text-red-600 mt-1 font-medium">Kata sandi untuk Sekretaris/Multimedia membuka halaman QR.</p>
                        </div>
                    </div>
                </div>

                <button type="submit" class="w-full py-3.5 gradient-brand text-white font-bold rounded-xl hover:shadow-glow-red transition-all flex items-center justify-center gap-2">
                    <i class="ph-bold ph-floppy-disk"></i> Simpan Pengaturan
                </button>
            </form>
        </div>`;
    },
    saveConfig(key, value) {
        Store.updateConfig({ [key]: value });
        Swal.fire({ icon: 'success', title: 'Tersimpan', showConfirmButton: false, timer: 1000 });
        this.loadView('config');
    },

    bindConfigEvents() {
        window.adminView = this;
        document.getElementById('toggle-scan-btn')?.addEventListener('click', () => {
             const config = Store.getConfig();
             const newState = !config.isScanningEnabled;
             Store.updateConfig({ isScanningEnabled: newState });
             this.loadView('config');
             Toast.fire({
                 icon: 'success',
             });
        });

        document.getElementById('config-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const updates = {
                contactEmail: document.getElementById('cfg-email')?.value,
                instagramHandle: document.getElementById('cfg-ig')?.value,
                location: document.getElementById('cfg-location')?.value,
                mapsEmbedUrl: (() => {
                    let val = document.getElementById('cfg-maps')?.value || '';
                    if (val.includes('<iframe')) {
                        const match = val.match(/src=["']([^"']+)["']/);
                        if (match) return match[1];
                    }
                    return val;
                })(),
                worshipDay: document.getElementById('cfg-worshipDay')?.value,
                worshipTime: document.getElementById('cfg-worshipTime')?.value,
                wahaUrl: document.getElementById('cfg-wahaUrl')?.value || 'https://waha-igqapcxrir6w.sgp-irawan.sumopod.my.id',
                wahaSession: document.getElementById('cfg-wahaSession')?.value || 'rohkris',
                wahaApiKey: document.getElementById('cfg-wahaApiKey')?.value || 'u2wJOtx9P416YxQxnJP8ZcXzqGLcBI1j',
                projectorPassword: document.getElementById('cfg-projectorPassword')?.value || 'admin',
                botContacts: {
                    pembina: document.getElementById('cfg-botpembina')?.value || '',
                    ketua: document.getElementById('cfg-botketua')?.value || ''
                },
                welcomeActive: document.getElementById('cfg-welcomeActive')?.checked || false
            };
            Store.updateConfig(updates);
            Swal.fire({
                icon: 'success',
                title: 'Konfigurasi Tersimpan',
                text: 'Pengaturan profil dan kontak website telah diperbarui.',
                confirmButtonColor: '#8B0000'
            });
            this.loadView('config');
        });

        // Auto-save WAHA Config elements when they lose focus (prevent forgetting to click save)
        ['cfg-wahaUrl', 'cfg-wahaSession', 'cfg-wahaApiKey', 'cfg-botpembina', 'cfg-botketua'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('blur', () => {
                    const cfg = Store.getConfig();
                    const updates = { ...cfg };
                    
                    if (id.startsWith('cfg-bot')) {
                        const key = id.replace('cfg-bot', '');
                        if (Array.isArray(updates.botContacts)) {
                            let existing = updates.botContacts.find(c => c.id === key);
                            if (existing) { existing.phone = el.value; } else { updates.botContacts.push({id: key, role: key==='pembina'?'Pembina':'Ketua', phone: el.value}); }
                        } else {
                            updates.botContacts = updates.botContacts || {};
                            updates.botContacts[key] = el.value;
                        }
                    } else if (id === 'cfg-wahaUrl') {
                        updates.wahaUrl = el.value;
                    } else if (id === 'cfg-wahaSession') {
                        updates.wahaSession = el.value;
                    } else if (id === 'cfg-wahaApiKey') {
                        updates.wahaApiKey = el.value;
                    }
                    
                    Store.updateConfig(updates);
                });
            }
        });
    },

    // ===== RENDER & BIND QRIS PERSEMBAHAN =====
    renderQris() {
        const currentQris = Store.getQrisImage() || 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIiB2aWV3Qm94PSIwIDAgMzAwIDMwMCI+PHJlY3QgZmlsbD0iI0YzRjRGNiIgd2lkdGg9IjMwMCIgaGVpZ2h0PSIzMDAiLz48dGV4dCBmaWxsPSIjOUNBM0FGIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNiIgZm9udC13ZWlnaHQ9ImJvbGQiIHg9IjUwJSIgeT0iNTAlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5RUklTIEJlbHVtIERpYXR1cjwvdGV4dD48L3N2Zz4=';
        
        return `
        <div class="max-w-4xl mx-auto space-y-6">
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
                    <input type="file" id="admin-qris-upload" accept="image/*" class="flex-1 w-full sm:min-w-[250px] px-4 py-2 bg-gray-50 border border-gray-200 rounded-l-xl text-sm font-semibold focus:outline-none focus:border-brand-500 transition-all text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer">
                    <button id="admin-qris-save" class="px-5 py-3 h-[50px] gradient-brand hover:opacity-90 text-white font-black text-sm rounded-r-xl transition-all shadow-md shrink-0 focus:scale-95">Simpan Data</button>
                </div>
            </div>
            
            <div class="bg-white rounded-3xl border border-gray-100 shadow-card overflow-hidden">
                <div class="bg-gray-50/50 border-b border-gray-100 p-6 flex items-center justify-between">
                    <div>
                        <h2 class="font-black text-gray-900 text-2xl flex items-center gap-2">Preview Tampilan User</h2>
                    </div>
                </div>

                <div class="p-8 flex flex-col md:flex-row gap-12 items-center justify-center">
                    <!-- QR Box Side -->
                    <div class="flex flex-col items-center gap-6 shrink-0 z-10">
                        <div class="relative group">
                            <div class="bg-white p-6 rounded-3xl border-2 border-dashed border-gray-200 shadow-sm relative z-10 w-64 h-64 flex items-center justify-center">
                                <img src="${currentQris}" class="w-full h-full object-contain rounded-xl" id="admin-qris-preview" alt="QR Code QRIS Persembahan">
                            </div>
                        </div>
                        <a href="${currentQris}" download="QRIS_Persembahan.png" class="mt-2 px-6 py-2.5 bg-white text-brand-600 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-brand-50 transition-colors border border-gray-200 shadow-sm w-full">
                            <i class="ph-bold ph-download-simple text-lg"></i> Download QRIS
                        </a>
                    </div>
                </div>
            </div>
        </div>
        `;
    },

    bindQrisEvents() {
        const fileInput = document.getElementById('admin-qris-upload');
        const preview = document.getElementById('admin-qris-preview');
        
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

        const btn = document.getElementById('admin-qris-save');
        if (btn) {
            btn.addEventListener('click', () => {
                const file = fileInput?.files[0];
                
                if (!file) {
                    return window.Toast?.fire({ icon:'error', title:'Pastikan Anda telah memilih gambar!' }) || Swal.fire('Error', 'Pilih gambar terlebih dahulu', 'error');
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
                    
                    const preview = document.getElementById('admin-qris-preview');
                    if (preview) preview.src = dataUrl;
                    
                    fileInput.value = ''; // Reset file input
                };
                reader.readAsDataURL(file);
            });
        }
    },

        // ===== AI ASSISTANT HUMAS =====
    renderAiAssistant() {
        const cfg = Store.getConfig();
        const contacts = cfg.botContacts || { pembina: '', ketua: '', musik: '', acara: '' };
        return `
        <div class="max-w-4xl mx-auto space-y-5">
            <div class="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
                <div class="flex items-center justify-between mb-4">
                    <div>
                        <h3 class="font-bold text-gray-900 text-lg flex items-center gap-2"><i class="ph-fill ph-robot text-brand-base"></i> Mesin Pusat AI (Groq & Llama-3)</h3>
                        <p class="text-sm text-gray-500 mt-1">Sistem cerdas untuk penulisan otomatis dan Notulensi Rapat Web.</p>
                    </div>
                </div>
                
                <div class="mb-5 bg-indigo-50 border border-indigo-100 p-4 rounded-xl flex flex-col md:flex-row gap-4">
                    <div class="flex-1">
                        <label class="text-xs font-bold text-indigo-900 block mb-1.5 flex justify-between">
                            <span>API Key (Mendukung Groq GSK atau OpenRouter)</span>
                            <a href="https://console.groq.com/keys" target="_blank" class="text-indigo-600 hover:text-indigo-800 underline">Dapatkan API Groq di sini</a>
                        </label>
                        <input type="password" id="ai-key-input" class="input-field w-full font-mono text-sm border-indigo-200 bg-white text-gray-800 focus:ring-indigo-500" placeholder="gsk_... atau sk-or-v1-..." value="${cfg.geminiApiKey || ''}">
                        <p class="text-[10px] text-indigo-600 mt-1.5 font-medium"><i class="ph-fill ph-info"></i> Sistem otomatis mendeteksi jika memakai kunci Groq atau OpenRouter.</p>
                    </div>
                </div>

                
                <!-- PENGENDALIKAN FOKUS AI -->
                <div class="mb-5 bg-yellow-50 border border-yellow-200 rounded-2xl p-5 shadow-sm">
                    <h4 class="font-bold text-yellow-900 text-[15px] mb-4 flex items-center gap-2">
                        <i class="ph-fill ph-sliders-horizontal text-yellow-600 text-xl"></i> Hak Akses & Limitasi Kepintaran Bot
                    </h4>
                    
                    <div class="space-y-4">
                        <div class="flex items-center justify-between border-b border-yellow-100 pb-3">
                            <div>
                                <label class="text-sm font-bold text-gray-900 block">Status Mesin Bot WA</label>
                                <p class="text-[10px] text-gray-500 font-medium">Jika layar dimatikan, semua chat masuk ke bot akan ditolak / diabaikan sepenuhnya.</p>
                            </div>
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" id="ai-enabled" class="sr-only peer" ${cfg.aiEnabled !== false && cfg.aiEnabled !== 'false' ? 'checked' : ''}>
                                <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                            </label>
                        </div>
                        
                        <div class="flex items-center justify-between border-b border-yellow-100 pb-3">
                            <div>
                                <label class="text-sm font-bold text-gray-900 block">Mode Kasar/Disiplin (Kunci Membicarakan Hal Umum)</label>
                                <p class="text-[10px] text-gray-500 font-medium mt-1 pr-6 tracking-wide">Jika menyala, Bot Leviel AKAN MENOLAK tegas menjawab pertanyaan Matematika, Coding, Politik, dll. SANGAT disarankan menyala layaknya asisten resmi.</p>
                            </div>
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" id="ai-strictMode" class="sr-only peer" ${cfg.aiStrictMode === true || cfg.aiStrictMode === 'true' ? 'checked' : ''}>
                                <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-500"></div>
                            </label>
                        </div>

                        <div class="flex items-center justify-between">
                            <div>
                                <label class="text-sm font-bold text-gray-900 block">Izinkan AI Mencetak Dokumen Resmi</label>
                                <p class="text-[10px] text-gray-500 font-medium">Memperbolehkan Leviel secara otomatis memproduksi draf surat formal dari format &lt;SURAT&gt;.</p>
                            </div>
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" id="ai-allowDocs" class="sr-only peer" ${cfg.aiAllowDocs !== false && cfg.aiAllowDocs !== 'false' ? 'checked' : ''}>
                                <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                            </label>
                        </div>

                        <div class="pt-3 border-t border-yellow-100">
                            <label class="text-sm font-bold text-gray-900 block mb-1">Otorisasi Pencetak Surat (Hanya No. WA Berikut yang Bisa Cetak Surat)</label>
                            <input type="text" id="ai-authorized-numbers" class="w-full text-sm p-3 bg-white border border-yellow-200 rounded-xl focus:ring-2 focus:ring-yellow-400 focus:outline-none" placeholder="Misal: 6285836064404, 628123456789" value="${cfg.aiAuthorizedNumbers || '6285836064404'}">
                            <p class="text-[10px] text-gray-500 mt-1">Pisahkan dengan koma. Gunakan kode negara (62).</p>
                        </div>

                        <div class="pt-3 border-t border-yellow-100">
                            <label class="text-sm font-bold text-gray-900 block mb-1">Kata Kunci Panggilan Ai di Grup WA (Trigger Keywords)</label>
                            <input type="text" id="ai-trigger-keywords" class="w-full text-sm p-3 bg-white border border-yellow-200 rounded-xl focus:ring-2 focus:ring-yellow-400 focus:outline-none" placeholder="Misal: @lev,@leviel ai,@leviel,lev,Lev" value="${cfg.aiKeywords || '@lev,@leviel ai,@leviel,lev,Lev'}">
                            <p class="text-[10px] text-gray-500 mt-1">Bot WA hanya akan menyahut pesan jika mendeteksi teks ini. Pisahkan koma.</p>
                        </div>
                    </div>
                </div>
                
                <!-- WAWANCARA CARD NEW: NOTULENSI MURNI -->
                <div class="mb-5 bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-100 rounded-2xl p-5 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm relative overflow-hidden">
                    <div class="absolute -right-6 -top-6 w-32 h-32 bg-teal-100 rounded-full blur-2xl opacity-60 z-0 pointer-events-none"></div>
                    <div class="relative z-10 w-full md:w-auto flex-1">
                        <h4 class="font-black text-teal-900 text-[15px] mb-1 flex items-center gap-2"><i class="ph-fill ph-microphone-stage text-teal-600 text-xl"></i> Perekam Notulensi Rapat AI</h4>
                        <p class="text-[12px] text-teal-800/80 mb-0 font-medium">Bicaralah panjang lebar memimpin rapat. AI cukup mendengarkan dan otomatis akan merangkum menjadi notulensi formal setelah Anda selesai.</p>
                    </div>
                    <button id="btn-ai-voice" class="relative z-10 w-full md:w-auto bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white px-5 py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl hover:scale-105 duration-200 flex-shrink-0 border-b-4 border-teal-800 active:border-b-0 active:translate-y-1">
                        <i class="ph-bold ph-microphone"></i> Mulai Rekam Audio
                    </button>
                    <button id="btn-ai-force-done" class="hidden relative z-10 w-full md:w-auto bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-5 py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl hover:scale-105 duration-200 flex-shrink-0 border-b-4 border-red-800 active:border-b-0 active:translate-y-1">
                        <div class="w-3 h-3 rounded-sm bg-white animate-pulse"></div> Akhiri & Buat Notulensi
                    </button>
                </div>

                <!-- WAWANCARA / INTERVIEW AI (FITUR NGOBROL HUMAS LAMA) -->
                <div class="mb-5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-5 shadow-sm relative overflow-hidden flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div class="absolute -right-6 -top-6 w-32 h-32 bg-blue-100 rounded-full blur-2xl opacity-60 z-0 pointer-events-none"></div>
                    <div class="relative z-10 w-full md:w-auto flex-1">
                        <h4 class="font-black text-blue-900 text-[15px] mb-1 flex items-center gap-2"><i class="ph-fill ph-chats-circle text-blue-600 text-xl"></i> Leviel AI (Voice Asisten)</h4>
                        <p class="text-[12px] text-blue-800/80 mb-0 font-medium">Ngobrol langsung menggunakan suara dengan Leviel AI sebagai asisten cerdas untuk menggali informasi terbaru mengenai Rohkris dan sistem.</p>
                    </div>
                    <button id="btn-ai-interview" class="relative z-10 w-full md:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-5 py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl hover:scale-105 duration-200 flex-shrink-0 border-b-4 border-blue-800 active:border-b-0 active:translate-y-1">
                        <i class="ph-bold ph-chat-teardrop-dots"></i> Mulai Ngobrol
                    </button>
                    <button id="btn-ai-interview-stop" class="hidden relative z-10 w-full md:w-auto bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-5 py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl hover:scale-105 duration-200 flex-shrink-0 border-b-4 border-red-800 active:border-b-0 active:translate-y-1">
                        <div class="w-3 h-3 rounded-sm bg-white animate-pulse"></div> Akhiri Ngobrol
                    </button>
                </div>

                <div class="relative">
                    <label class="text-xs font-bold text-gray-700 flex justify-between items-center mb-2">
                        <span>Database Pengetahuan Web (Realtime Tersambung ke Chatbot WA)</span>
                        <!-- Dropdown AI Tools -->
                        <div class="relative inline-block text-left" id="ai-dropdown-wrapper">
                            <button type="button" id="btn-ai-tools" class="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 shadow-md text-white rounded-lg hover:opacity-90 transition-all font-bold text-[10px] uppercase tracking-wider">
                                <i class="ph-bold ph-magic-wand text-sm mb-0.5"></i> Alat Poles Teks AI <i class="ph-bold ph-caret-down ml-1"></i>
                            </button>
                            <div id="ai-dropdown-menu" class="hidden absolute right-0 mt-3 w-56 rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.2)] bg-white ring-1 ring-black/5 z-50 overflow-hidden origin-top-right transform transition-all cursor-pointer">
                                <div class="py-1">
                                    <button class="w-full text-left px-4 py-3 text-[13px] font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-3 ai-action-btn transition-colors" data-action="kembangkan"><i class="ph-bold ph-arrows-out-line text-blue-500 text-base"></i> Kembangkan Teks</button>
                                    <button class="w-full text-left px-4 py-3 text-[13px] font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-3 ai-action-btn transition-colors" data-action="profesional"><i class="ph-bold ph-briefcase text-gray-800 text-base"></i> Buat Profesional</button>
                                    <button class="w-full text-left px-4 py-3 text-[13px] font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-3 ai-action-btn transition-colors" data-action="gaul"><i class="ph-bold ph-chats-circle text-orange-500 text-base"></i> Gaya Santai / Gaul</button>
                                    <button class="w-full text-left px-4 py-3 text-[13px] font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-3 ai-action-btn transition-colors" data-action="ejaan"><i class="ph-bold ph-text-aa text-green-500 text-base"></i> Rapikan Tulisan</button>
                                    <button class="w-full text-left px-4 py-3 text-[13px] font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-3 ai-action-btn transition-colors" data-action="ringkas"><i class="ph-bold ph-arrows-in-line text-red-500 text-base"></i> Ringkas Teks</button>
                                </div>
                            </div>
                        </div>
                    </label>
                    <textarea id="ai-kb-text" class="input-field w-full text-sm leading-relaxed min-h-[400px] resize-y bg-gray-50 focus:bg-white placeholder-gray-400 p-4 border border-gray-200" placeholder="- Tuliskan profil BPH Rohkris...&#10;- Agenda minggu ini...&#10;- Aturan ekskul...">${cfg.knowledgeBaseText || ''}</textarea>
                    <p class="text-[10px] text-gray-400 mt-2"><i class="ph-fill ph-info"></i> Teks di kotak ini otomatis menjadi wawasan otak Bot WhatsApp Leviel.</p>
                </div>
                


                
                <!-- TRACKER SELAMAT DATANG GRUP BARU -->
                <div class="mb-5 bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100 rounded-2xl p-5 shadow-sm mt-6">
                    <div class="flex items-center justify-between">
                        <div>
                            <h4 class="font-bold text-orange-900 text-[15px] mb-1 flex items-center gap-2"><i class="ph-fill ph-hand-waving text-orange-600 text-xl"></i> Tracker "Selamat Datang" Otomatis</h4>
                            <p class="text-[12px] text-orange-800/80 mb-0 font-medium tracking-wide">AI akan menyapa anggota baru yang join grup Rohkris otomatis via WhatsApp!</p>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" id="ai-welcome-tracker" class="sr-only peer" ${cfg.welcomeMsgEnabled ? 'checked' : ''}>
                            <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                        </label>
                    </div>
                </div>

                <!-- MANAJEMEN GRUP WHATSAPP (BROADCAST CENTER) -->
                <div class="mb-5 border-t border-gray-100 pt-6">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                        <div>
                            <h4 class="font-bold text-gray-900 text-[15px] mb-1 flex items-center gap-2">
                                <i class="ph-fill ph-users-three text-purple-600 text-xl"></i> Manajemen Grup Siaran WhatsApp (Broadcast)
                            </h4>
                            <p class="text-[12px] text-gray-500 font-medium leading-relaxed">Kelola daftar Link / ID Grup WA untuk target bom pesan Pengumuman.</p>
                        </div>
                    </div>
                    
                    <div class="space-y-3" id="wa-groups-container">
                        ${Object.entries(cfg.waGroups || { 
                            'Grup Umum': 'info@g.us', 
                            'Kelas 10': '', 
                            'Kelas 11': '', 
                            'Kelas 12': '',
                            'Alumni': '',
                            'Pengurus (BPH)': ''
                        }).map(([k,v]) => `
                        <div class="flex items-center gap-2 wa-group-row">
                            <input type="text" class="wa-group-key input-field w-1/3 text-xs font-bold" value="${k}" placeholder="Nama Grup (Misal: Alumni)">
                            <input type="text" class="wa-group-val input-field flex-1 text-sm bg-gray-50 uppercase" value="${v}" placeholder="12345678@g.us (ID Waha)">
                            <button type="button" class="btn-remove-group p-2 text-red-500 hover:bg-red-50 rounded" title="Hapus Grup"><i class="ph-bold ph-trash"></i></button>
                        </div>
                        `).join('')}
                    </div>
                    <button id="btn-add-group" type="button" class="mt-3 px-3.5 py-2 bg-purple-50 text-purple-700 text-xs font-bold rounded-lg hover:bg-purple-100 transition-colors flex items-center justify-center gap-2 border border-purple-200">
                        <i class="ph-bold ph-plus"></i> Tambah Slot Grup
                    </button>
                    <p class="text-[10px] text-gray-400 mt-2"><i class="ph-fill ph-warning-circle text-yellow-500"></i> Untuk mendapat ID Grup, bot WAHA secara otomatis mendeteksi dari log pesan. Hubungi IT jika bingung format ID (@g.us).</p>
                </div>

                <!-- MANAJEMEN KONTAK WHATSAPP -->
                <div class="mb-5 mt-6 border-t border-gray-100 pt-6">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                        <div>
                            <h4 class="font-bold text-gray-900 text-[15px] mb-1 flex items-center gap-2">
                                <i class="ph-fill ph-address-book text-green-600 text-xl"></i> Manajemen Kontak Distribusi WA
                            </h4>
                            <p class="text-[12px] text-gray-500 font-medium leading-relaxed">Nomor WhatsApp tujuan pengiriman otomatis Laporan, Dokumen, Tugas, atau Absensi. (Format: 628xxx)</p>
                        </div>
                        <button id="btn-add-contact" type="button" class="px-3.5 py-2 bg-green-50 text-green-700 text-xs font-bold rounded-xl hover:bg-green-100 transition-colors flex items-center justify-center gap-2 border border-green-200 flex-shrink-0">
                            <i class="ph-bold ph-plus"></i> Tambah Kontak Baru
                        </button>
                    </div>
                    
                    <div id="contacts-container" class="grid md:grid-cols-2 gap-4">
                        ${(Array.isArray(contacts) ? contacts : [
                            { id: 'pembina', role: 'Nomor WA Pembina', phone: contacts.pembina || '', desc: 'Menerima rekapan siswa bolos ibadah (WeCare).' },
                            { id: 'ketua', role: 'Nomor WA Ketua BPH', phone: contacts.ketua || '', desc: 'Menerima laporan langsung terkait administrasi web.' },
                            { id: 'musik', role: 'Nomor WA Grup/Ketua Divisi Musik', phone: contacts.musik || '', desc: '' },
                            { id: 'acara', role: 'Nomor WA Grup/Ketua Divisi Acara', phone: contacts.acara || '', desc: '' }
                        ]).map((c, i) => `
                        <div class="contact-card bg-gray-50 p-4 rounded-xl border border-gray-200 relative group transition-all hover:border-green-300">
                            <button type="button" class="btn-remove-contact absolute top-2 right-2 p-1.5 bg-red-50 text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-100" title="Hapus Kontak">
                                <i class="ph-bold ph-trash"></i>
                            </button>
                            <input type="text" class="contact-role input-field w-full text-xs font-bold bg-transparent border-0 border-b border-gray-300 rounded-none px-0 py-1 mb-3 focus:ring-0 focus:border-green-500" placeholder="Peran / Nama Tujuan" value="${c.role}">
                            <input type="text" class="contact-phone input-field w-full text-sm bg-white border border-gray-200 shadow-sm rounded-lg" placeholder="62812345678 atau ID@g.us" value="${c.phone}">
                            <input type="text" class="contact-desc input-field w-full text-[10px] mt-2.5 bg-transparent border-none text-gray-500 px-0 py-0 focus:ring-0" placeholder="Deskripsi kontak (opsional)..." value="${c.desc || ''}">
                            <input type="hidden" class="contact-id" value="${c.id}">
                        </div>
                        `).join('')}
                    </div>
                </div>

                <!-- STATUS KONEKSI LANGSUNG -->
                <div class="mb-5 mt-6 border-t border-gray-100 pt-6">
                    <div class="bg-green-50 p-5 rounded-2xl border border-green-200">
                        <div class="flex items-center gap-3 mb-2">
                            <div class="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                            <h4 class="font-bold text-green-900 text-[15px]">Koneksi Serverless 100% (Google Cloud)</h4>
                        </div>
                        <p class="text-xs text-green-700 leading-relaxed">Website ini menggunakan arsitektur <b>Serverless Murni</b>. Anda tidak perlu N8N, Server Lokal, aplikasi tambahan, atau Command Prompt. Semua balasan WhatsApp AI ditenagai langsung secara diam-diam dari <b>Google Spreadsheet (Apps Script)</b> Anda. Aman, gratis, dan otomatis selamanya.</p>
                    </div>
                </div>

                <div class="mt-8 flex justify-end pb-2 pt-6">
                    <button id="btn-save-ai" class="px-8 py-3.5 gradient-brand text-white font-bold rounded-xl hover:shadow-glow-red transition-all flex items-center gap-2 shadow-card focus:scale-95 duration-200 text-sm">
                        <i class="ph-bold ph-floppy-disk text-lg"></i> Kunci Konteks ke Otak AI
                    </button>
                </div>
            </div>
        </div>
        `;
    },

    bindAiAssistantEvents() {
        window.adminView = this;
        
        // Handle Dropdown
        const btnTools = document.getElementById('btn-ai-tools');
        const menu = document.getElementById('ai-dropdown-menu');
        
        btnTools?.addEventListener('click', (e) => {
            e.stopPropagation();
            menu.classList.toggle('hidden');
        });
        document.addEventListener('click', () => {
            if (menu && !menu.classList.contains('hidden')) menu.classList.add('hidden');
        });



        
        // Handle Dynamic WA Groups
        document.getElementById('btn-add-group')?.addEventListener('click', () => {
            const container = document.getElementById('wa-groups-container');
            const div = document.createElement('div');
            div.className = 'flex items-center gap-2 wa-group-row animate-fade-in text-xs mb-3';
            div.innerHTML = `<input type="text" class="wa-group-key input-field w-1/3 text-xs font-bold border-brand-200" value="Grup Baru" placeholder="Nama Tabel Grup">
                           <input type="text" class="wa-group-val input-field flex-1 text-sm bg-gray-50 uppercase border-brand-200 pt-2 pb-2" value="" placeholder="123456@g.us">
                           <button type="button" class="btn-remove-group p-2 text-red-500 hover:bg-red-50 rounded" title="Hapus Grup"><i class="ph-bold ph-trash"></i></button>`;
            container.appendChild(div);
        });
        document.getElementById('wa-groups-container')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.btn-remove-group');
            if (btn) btn.closest('.wa-group-row').remove();
        });
        // Handle Dynamic Contacts
        document.getElementById('btn-add-contact')?.addEventListener('click', () => {
            const container = document.getElementById('contacts-container');
            const id = 'custom_' + Date.now();
            const div = document.createElement('div');
            div.className = 'contact-card bg-gray-50 p-4 rounded-xl border border-brand-200 relative group transition-all animate-fade-in shadow-md';
            div.innerHTML = `
                <button type="button" class="btn-remove-contact absolute top-2 right-2 p-1.5 bg-red-50 text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-100" title="Hapus Kontak">
                    <i class="ph-bold ph-trash"></i>
                </button>
                <input type="text" class="contact-role input-field w-full text-xs font-bold bg-transparent border-0 border-b border-gray-300 rounded-none px-0 py-1 mb-3 focus:ring-0 focus:border-brand-500" placeholder="Peran / Nama Tujuan" value="Kontak Baru">
                <input type="text" class="contact-phone input-field w-full text-sm bg-white border border-gray-200 shadow-sm rounded-lg" placeholder="62812345678 atau ID@g.us" value="">
                <input type="text" class="contact-desc input-field w-full text-[10px] mt-2.5 bg-transparent border-none text-gray-500 px-0 py-0 focus:ring-0" placeholder="Deskripsi kontak (opsional)..." value="">
                <input type="hidden" class="contact-id" value="${id}">
            `;
            container.appendChild(div);
        });

        // Event delegation for removing contacts
        document.getElementById('contacts-container')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.btn-remove-contact');
            if (btn) btn.closest('.contact-card').remove();
        });

        // Save AI config
        document.getElementById('btn-save-ai')?.addEventListener('click', async () => {
            const k = document.getElementById('ai-key-input').value.trim();
            const t = document.getElementById('ai-kb-text').value;

            // Dynamic Contacts
            const aiEnabled = document.getElementById('ai-enabled').checked;
            const aiStrictMode = document.getElementById('ai-strictMode').checked;
            const aiAllowDocs = document.getElementById('ai-allowDocs').checked;
            const aiAuthorizedNumbers = document.getElementById('ai-authorized-numbers').value.trim();
            const aiKeywords = document.getElementById('ai-trigger-keywords').value.trim();

            const botContacts = [];
            document.querySelectorAll('.contact-card').forEach(card => {
                botContacts.push({
                    id: card.querySelector('.contact-id').value,
                    role: card.querySelector('.contact-role').value.trim(),
                    phone: card.querySelector('.contact-phone').value.trim(),
                    desc: card.querySelector('.contact-desc').value.trim()
                });
            });

            // Compile WA Groups
            const waGroups = Array.from(document.querySelectorAll('.wa-group-row')).reduce((acc, row) => {
                const gk = row.querySelector('.wa-group-key').value.trim();
                const gv = row.querySelector('.wa-group-val').value.trim();
                if(gk) acc[gk] = gv;
                return acc;
            }, {});

            // Save ALL settings directly to localStorage
            Store.updateConfig({ 
                geminiApiKey: k, 
                knowledgeBaseText: t,
                botContacts,
                waGroups,
                aiEnabled, 
                aiStrictMode, 
                aiAllowDocs,
                aiAuthorizedNumbers,
                aiKeywords,
                welcomeMsgEnabled: document.getElementById('ai-welcome-tracker')?.checked || false
            });

            console.log('[ADMIN] All settings saved locally:', { aiEnabled, waGroups, botContacts: botContacts.length });

            const cfg = Store.getConfig();
            const gasUrl = cfg.apiEndpoint;
            
            if (gasUrl && gasUrl.includes('script.google.com')) {
                Swal.fire({ title: 'Menyinkronkan Jantung AI...', text: 'Mengirim perintah dan Kunci Groq ke Google Cloud...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
                try {
                    const dynamicContext = `[INFO DASAR]
- Sosial Media: ${cfg.instagramHandle || '@rohkristsmansa'}
[CATATAN HUMAS]
${t || 'Tidak ada catatan khusus.'}`;

                    await fetch(gasUrl, {
                        method: 'POST', mode: 'no-cors',
                        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                        body: new URLSearchParams({ 
                            action: 'updateConfig', 
                            groqApiKey: k,
                            wahaUrl: cfg.wahaUrl || 'https://waha-igqapcxrir6w.sgp-irawan.sumopod.my.id',
                            wahaSession: cfg.wahaSession || 'rohkris',
                            wahaApiKey: cfg.wahaApiKey || 'u2wJOtx9P416YxQxnJP8ZcXzqGLcBI1j',
                            knowledgeBaseText: dynamicContext,
                            aiEnabled: aiEnabled,
                            aiKeywords: aiKeywords
                        })
                    });

                    Swal.fire({ icon: 'success', title: 'Operasi Sukses!', text: 'Konteks dan API Key berhasil dikunci di Spreasheet. Otak Bot WA sekarang kembali aktif tanpa gangguan!', showConfirmButton: false, timer: 4000 });
                } catch (e) {
                    Swal.fire({ icon: 'warning', title: 'Terjadi Gangguan Internet', text: 'Perubahan lokal tersimpan, tapi gagal mengirim ke Google. Pastikan URL Google Apps Script Anda benar.', confirmButtonColor: '#8B0000' });
                }
            } else {
                Swal.fire({ 
                    icon: 'warning', 
                    title: 'Database Terputus', 
                    text: 'Pengaturan disimpan secara lokal. Namun URL Google Apps Script belum diisi di Pengaturan Core. Otak Serverless belum bisa terhubung!', 
                    confirmButtonColor: '#8B0000'
                });
            }
        });

        // Prompt map
        const prompts = {
            kembangkan: "Kembangkan dan perjelas teks ini menjadi lebih panjang, deskriptif, menarik, dan rapi.",
            profesional: "Abaikan petunjuk lain. Ubah teks ini agar gaya bahasanya menjadi baku, formal, elegan, dan terlihat sangat profesional. Hasilkan teks baku saja tanpa sapaan apa-apa.",
            gaul: "Ubah teks ini menjadi gaya bahasa santai anak SMA yang asik, friendly, tapi gampang dimengerti.",
            ejaan: "Perbaiki ejaan, tanda baca, huruf kapital teks PUEBI ini tanpa mengubah makna.",
            ringkas: "Buatlah ringkasan yang padat dan jelas."
        };

        const adminGemini = async (sys, promptText) => {
            const key = document.getElementById('ai-key-input').value.trim();
            if (!key) throw new Error("Mohon masukkan API Key Groq atau OpenRouter Anda.");
            
            // Dynamic Routing API
            const isGroq = key.startsWith('gsk_');
            const apiUrl = isGroq ? 'https://api.groq.com/openai/v1/chat/completions' : 'https://openrouter.ai/api/v1/chat/completions';
            const modelToUse = isGroq ? 'llama-3.3-70b-versatile' : 'google/gemma-3-27b-it:free';

            const res = await fetch(apiUrl, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${key}`,
                    "Content-Type": "application/json",
                    "HTTP-Referer": window.location.href,
                    "X-Title": "Rohkris Web System"
                },
                body: JSON.stringify({
                    model: modelToUse,
                    messages: [ {"role": "system", "content": sys}, {"role": "user", "content": promptText} ],
                    temperature: 0.5
                })
            });
            
            if (!res.ok) throw new Error("Akses ditolak API. Silakan periksa kunci yang terpasang!");
            
            const json = await res.json();
            if (json.choices && json.choices.length > 0) return json.choices[0].message.content;
            throw new Error("Respons API kosong.");
        };

        // Actions Listener
        document.querySelectorAll('.ai-action-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.preventDefault();
                const action = btn.dataset.action;
                const ta = document.getElementById('ai-kb-text');
                
                if (!ta.value.trim()) return Swal.fire('Kosong', 'Ketikkan teks di kotak database terlebih dulu.', 'warning');

                Swal.fire({ title: 'AI Memproses...', allowOutsideClick: false, showConfirmButton: false, didOpen: () => Swal.showLoading() });
                try {
                    const result = await adminGemini(prompts[action], ta.value);
                    ta.value = result;
                    Swal.fire({icon:'success', title: 'Teks Dipoles!', timer: 1500, showConfirmButton:false});
                    Store.updateConfig({ knowledgeBaseText: result });
                } catch(e) { Swal.fire('Error API', e.message, 'error'); }
            });
        });

        // Voice to Text Murni Perekam Notulensi (Tanpa Chatting)
        let isRecording = false;
        let pRec = null;

        document.getElementById('btn-ai-voice')?.addEventListener('click', () => {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRecognition) return Swal.fire('Browser Tua', 'Browser Anda tidak memiliki modul Perekam. Coba pakai Chrome di HP.', 'error');
            const key = document.getElementById('ai-key-input').value.trim();
            if (!key) return Swal.fire('Butuh Kunci', 'Masukkan Kunci API Groq/OpenRouter di kolom atas.', 'warning');

            const btnStart = document.getElementById('btn-ai-voice');
            const btnStop = document.getElementById('btn-ai-force-done');
            
            pRec = new SpeechRecognition();
            pRec.lang = 'id-ID';
            pRec.continuous = true;
            pRec.interimResults = true;
            
            let finalTranscript = '';
            let swalActive = null;

            pRec.onstart = () => {
                isRecording = true;
                btnStart.classList.add('hidden');
                btnStop.classList.remove('hidden');
                
                Swal.fire({
                    width: '600px',
                    position: 'top',
                    html: `
                    <div class="text-center p-4">
                        <div class="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4 relative">
                            <i class="ph-fill ph-microphone text-teal-600 text-3xl z-10"></i>
                            <div class="absolute inset-0 border-4 border-teal-500 rounded-full animate-ping opacity-50"></div>
                        </div>
                        <h2 class="text-xl font-black text-teal-900 mb-2">Sedang Merekam Suara...</h2>
                        <p class="text-xs text-gray-500 mb-4 px-10">Silakan paparkan arahan/jadwal. Klik "Akhiri" jika sudah selesai.</p>
                        <div class="bg-gray-50 rounded-xl p-4 min-h-[100px] border border-gray-200 text-left">
                            <p id="live-transcript" class="text-sm font-medium text-gray-800 leading-relaxed italic">Mendengarkan...</p>
                        </div>
                    </div>`,
                    showConfirmButton: false,
                    allowOutsideClick: false,
                    toast: true
                });
            };

            pRec.onresult = (e) => {
                let interim = '';
                for (let i = e.resultIndex; i < e.results.length; ++i) {
                    if (e.results[i].isFinal) finalTranscript += e.results[i][0].transcript + '. ';
                    else interim += e.results[i][0].transcript;
                }
                const liveEl = document.getElementById('live-transcript');
                if(liveEl) liveEl.innerHTML = finalTranscript + '<span class="text-gray-400">' + interim + '</span>';
            };

            pRec.onerror = (e) => {
                if (e.error === 'no-speech' && isRecording) {
                    try { pRec.start(); } catch(err){} // Loop back
                }
            };
            
            pRec.onend = () => {
                // If it dies due to silence, reboot it silently until user clicks stop
                if(isRecording) { try { pRec.start(); }catch(err){} }
            };

            pRec.start();
            
            btnStop.onclick = async () => {
                isRecording = false;
                pRec.stop();
                btnStop.classList.add('hidden');
                btnStart.classList.remove('hidden');
                Swal.close();

                if(finalTranscript.length < 5) return Swal.fire('Tidak Tersimpan', 'Suara kurang panjang/jelas.', 'warning');

                Swal.fire({ title: 'Menyusun Notulensi...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
                
                try {
                    const sys = "Tugasmu adalah MENGAMBIL rekaman suara kasar seseorang yang memandu sebuah organisasi (BPH Rohkris), lalu MENGUBAHNYA menjadi Ringkasan Notulensi Baku, padat, PUEBI yang sangat profesional untuk sebuah database. Dilarang menambah sapaan atau percakapan. Hasilkan poin hasil rapatnya langsung.";
                    const hasilRaw = await adminGemini(sys, finalTranscript);
                    
                    const dbTa = document.getElementById('ai-kb-text');
                    dbTa.value = (dbTa.value ? dbTa.value + "\n\n" : "") + "=== HASIL NOTULENSI RAPAT LISAN ===\n" + hasilRaw;
                    Store.updateConfig({ knowledgeBaseText: dbTa.value });
                    
                    Swal.fire({icon: 'success', title: 'Notulensi Tercipta!', confirmButtonColor: '#8B0000'});
                } catch(err) { Swal.fire('Error API', 'Gagal memproses ke server Groq.', 'error'); }
            };
        });

        // ===== FITUR INTERVIEW INTERAKTIF AI (NGOBROL YUK) =====
        let isInterviewing = false;
        let interviewRec = null;
        let interviewSynth = window.speechSynthesis;
        let interviewHistory = [
            { "role": "system", "content": "Kamu adalah Leviel AI, Asisten representatif dari Rohkris SMANSA. Bertindaklah secara SANGAT PROFESIONAL, formal, dan konsisten. Tugasmu mewawancarai admin secara terstruktur tentang informasi terbaru. Ajukan satu pertanyaan formal yang singkat, tunggu jawaban admin, dan beri tanggapan objektif namun sopan sebelum lanjut ke pertanyaan berikutnya. Selalu akhiri dengan tanda tanya. DILARANG menggunakan bahasa gaul yang labil, jangan bersikap terbawa emosi atau gaya kasual. Tetap jaga batas profesionalitas agen pada organisasi institusi." }
        ];

        const stopAiSpeech = () => {
            if(interviewSynth && interviewSynth.speaking) interviewSynth.cancel();
        };

        const speakAi = (text, onEndCallback) => {
            stopAiSpeech();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'id-ID';
            utterance.pitch = 1.2;
            utterance.rate = 1.15;
            utterance.onend = () => { if(onEndCallback) onEndCallback(); };
            interviewSynth.speak(utterance);
        };

        const adminInterviewAPI = async (messagesArray) => {
            const key = document.getElementById('ai-key-input').value.trim();
            if(!key) throw new Error("Mohon masukkan API Key Groq atau OpenRouter Anda.");
            const isGroq = key.startsWith('gsk_');
            const apiUrl = isGroq ? 'https://api.groq.com/openai/v1/chat/completions' : 'https://openrouter.ai/api/v1/chat/completions';
            const modelToUse = isGroq ? 'llama-3.3-70b-versatile' : 'google/gemma-3-27b-it:free';
            const res = await fetch(apiUrl, {
                method: "POST", headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
                body: JSON.stringify({ model: modelToUse, messages: messagesArray, temperature: 0.7 })
            });
            if(!res.ok) throw new Error("Akses ditolak API.");
            const json = await res.json();
            if(json.choices && json.choices.length > 0) return json.choices[0].message.content;
            throw new Error("Respons API kosong.");
        };

        document.getElementById('btn-ai-interview')?.addEventListener('click', () => {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if(!SpeechRecognition) return Swal.fire('Browser Tua', 'Browser Anda tidak memiliki modul Perekam.', 'error');
            const key = document.getElementById('ai-key-input').value.trim();
            if(!key) return Swal.fire('Butuh Kunci', 'Masukkan Kunci API Groq/OpenRouter di kolom atas.', 'warning');

            const btnStart = document.getElementById('btn-ai-interview');
            const btnStop = document.getElementById('btn-ai-interview-stop');

            if(!interviewRec) {
                interviewRec = new SpeechRecognition();
                interviewRec.lang = 'id-ID';
                interviewRec.continuous = false;
                interviewRec.interimResults = false;
            }

            isInterviewing = true;
            btnStart.classList.add('hidden');
            btnStop.classList.remove('hidden');

            Swal.fire({
                width: '600px', position: 'top',
                html: `
                <div class="text-center p-4">
                    <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 relative">
                        <i class="ph-fill ph-chats-circle text-blue-600 text-3xl z-10"></i>
                        <div id="interview-ping" class="absolute inset-0 border-4 border-blue-500 rounded-full animate-ping opacity-50 hidden"></div>
                    </div>
                    <h2 class="text-xl font-black text-blue-900 mb-2">Perekam Wawancara AI</h2>
                    <p class="text-xs text-gray-500 mb-4 px-10">Ngobrol langsung 2 arah dengan Leviel. Biarkan AI bicara lalu balas!</p>
                    <div class="bg-gray-50 rounded-xl p-4 min-h-[100px] border border-gray-200 text-left flex flex-col justify-end">
                        <p id="interview-transcript-ai" class="text-sm font-bold text-blue-800 leading-relaxed mb-2">Shalom. Saya Leviel AI. Sesi pencatatan informasi terbaru Rohkris siap dimulai. Apa poin pertama yang ingin Anda sampaikan?</p>
                        <p id="interview-transcript-user" class="text-sm font-medium text-gray-600 leading-relaxed italic hidden"></p>
                    </div>
                    <div class="flex gap-2 mt-4">
                        <button id="btn-cut-speech" class="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg text-xs font-bold hover:bg-gray-300 transition-colors">Potong Suara AI</button>
                        <button id="btn-mic-on" class="flex-1 bg-blue-100 text-blue-700 py-2 rounded-lg text-xs font-bold hover:bg-blue-200 transition-colors">Saya Ingin Bicara</button>
                    </div>
                </div>`,
                showConfirmButton: false, allowOutsideClick: false, toast: true
            });

            // Initial Greet
            interviewHistory = [ interviewHistory[0] ];
            const intro = "Shalom. Saya Leviel AI. Sesi pencatatan informasi terbaru Rohkris siap dimulai. Apa poin pertama yang ingin Anda sampaikan?";
            interviewHistory.push({ role: "assistant", content: intro });
            speakAi(intro, () => {
                if(isInterviewing) {
                    document.getElementById('interview-ping')?.classList.remove('hidden');
                    try { interviewRec.start(); } catch(err){}
                }
            });

            setTimeout(() => {
                document.getElementById('btn-cut-speech')?.addEventListener('click', () => {
                    stopAiSpeech();
                    document.getElementById('interview-ping')?.classList.remove('hidden');
                    try { interviewRec.start(); } catch(err){}
                });
                document.getElementById('btn-mic-on')?.addEventListener('click', () => {
                    stopAiSpeech();
                    document.getElementById('interview-ping')?.classList.remove('hidden');
                    try { interviewRec.start(); } catch(err){}
                });
            }, 500);

            interviewRec.onstart = () => { document.getElementById('interview-ping')?.classList.remove('hidden'); };
            interviewRec.onresult = async (e) => {
                let userText = '';
                for (let i = e.resultIndex; i < e.results.length; ++i) { userText += e.results[i][0].transcript; }
                const transcriptUserEl = document.getElementById('interview-transcript-user');
                if(!transcriptUserEl) return;
                transcriptUserEl.innerHTML = `<b>Anda:</b> ${userText}`;
                transcriptUserEl.classList.remove('hidden');
                document.getElementById('interview-ping')?.classList.add('hidden');
                
                interviewHistory.push({ role: "user", content: userText });
                
                try {
                    document.getElementById('interview-transcript-ai').innerHTML = `<i>Leviel memproses tanggapan...</i>`;
                    const aiText = await adminInterviewAPI(interviewHistory);
                    interviewHistory.push({ role: "assistant", content: aiText });
                    document.getElementById('interview-transcript-ai').innerHTML = `<b>Leviel:</b> ${aiText}`;
                    
                    speakAi(aiText, () => {
                        if(isInterviewing) { try { interviewRec.start(); } catch(err){} }
                    });
                } catch(err) { Swal.fire('Error AI', 'Gagal memanggil AI Leviel', 'error'); }
            };
            interviewRec.onerror = (e) => {};
            interviewRec.onend = () => {};

            btnStop.onclick = async () => {
                isInterviewing = false;
                stopAiSpeech();
                try { interviewRec.stop(); } catch(err){}
                btnStop.classList.add('hidden');
                btnStart.classList.remove('hidden');
                Swal.close();

                if(interviewHistory.length <= 2) return Swal.fire('Dibatalkan', 'Wawancara dibatalkan karena terlalu singkat.', 'info');

                Swal.fire({ title: 'Merangkum Interview...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
                try {
                    const historyText = interviewHistory.filter(m => m.role !== 'system').map(m => `${m.role === 'user' ? 'Humas' : 'Leviel'}: ${m.content}`).join('\n');
                    const sys = "Tugasmu MENGAMBIL transkrip wawancara 2 arah berikut, lalu MENGUBAHNYA menjadi Ringkasan Fakta / Informasi Terbaru yang sangat profesional dan padat tentang kegiatan Rohkris. Hasilkan poin-poin informatif saja yang berguna dimuat di database, tanpa berbasa-basi.";
                    const hasilRaw = await adminGemini(sys, historyText);
                    
                    const dbTa = document.getElementById('ai-kb-text');
                    dbTa.value = (dbTa.value ? dbTa.value + "\n\n" : "") + "=== INFORMASI TERBARU (HASIL INTERVIEW) ===\n" + hasilRaw;
                    Store.updateConfig({ knowledgeBaseText: dbTa.value });
                    
                    Swal.fire({icon: 'success', title: 'Informasi Terupdate!', confirmButtonColor: '#8B0000'});
                } catch(err) { Swal.fire('Error API', 'Gagal merangkum wawancara.', 'error'); }
            };
        });
    },

    // ===== SISTEM PENJADWALAN =====
    renderScheduling() {
        const cfg = Store.getConfig();
        const sc = cfg.scheduling || { verseActive: true, posters: ['', '', ''], groupLink: '' };
        const vTheme = sc.verseTheme || 'semangat';
        
        // Handle legacy verseList parsing
        let defaultVerses = sc.verses || [];
        if (defaultVerses.length === 0 && sc.verseList) {
            defaultVerses = sc.verseList.split('\n').filter(v => v.trim() !== '');
        }
        
        // Ensure 7 slots for verses (Senin - Minggu)
        const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
        const renderedVerses = days.map((day, idx) => {
            let verseText = defaultVerses[idx] || '';
            if (typeof verseText === 'object') verseText = verseText.text || '';
            return `
            <div class="p-3 bg-white rounded-xl border border-gray-200 mb-3 hover:border-blue-300 transition-colors shadow-sm">
                <label class="text-[11px] font-bold text-blue-800 block mb-1 uppercase tracking-wider">Slot ${idx + 1} - Hari ${day}</label>
                <textarea id="sc-verse-text-${idx}" class="sc-verse-input input-field w-full text-sm resize-y h-16 border-gray-200 bg-gray-50 focus:bg-white" placeholder="Contoh: Amsal 3:5 - Percayalah kepada Tuhan...">${verseText}</textarea>
            </div>`;
        }).join('');

        const verseIntro = sc.verseIntro || 'Shalom, selamat pagi! Ini renungan kita hari ini:';

        // Migrate legacy posters array
        let pData = sc.posters || [];
        const poster1 = typeof pData[0] === 'object' ? pData[0] : { img: pData[0] || '', caption: '' };
        const poster2 = typeof pData[1] === 'object' ? pData[1] : { img: pData[1] || '', caption: '' };
        const poster3 = typeof pData[2] === 'object' ? pData[2] : { img: pData[2] || '', caption: '' };
        const groupLink = sc.groupLink || '';
        
        return `
        <div class="max-w-5xl mx-auto space-y-6">
            <div class="bg-white rounded-3xl border border-gray-100 shadow-card p-6 sm:p-8">
                <div class="flex items-center justify-between mb-2">
                    <div>
                        <h3 class="font-bold text-gray-900 text-xl flex items-center gap-2"><i class="ph-fill ph-clock-user text-green-600"></i> Sistem Penjadwalan AI</h3>
                        <p class="text-sm text-gray-500 mt-1">Atur jadwal pengiriman Renungan Pagi & Poster mingguan ke grup WA otomatis.</p>
                    </div>
                </div>

                <div class="mb-5 mt-4 p-5 bg-white border border-gray-100 rounded-3xl shadow-sm">
                    <div class="flex items-center justify-between mb-4">
                        <label class="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                            <i class="ph-bold ph-users-three text-blue-500 text-base"></i> 
                            Daftar Target Pengiriman (Grup / Nomor)
                        </label>
                        <button type="button" id="btn-add-target" class="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-blue-100 transition-all border border-blue-100 flex items-center gap-1.5">
                            <i class="ph-bold ph-plus"></i> Tambah Target
                        </button>
                    </div>
                    
                    <div id="sc-targets-container" class="space-y-3">
                        ${(() => {
                            const groupLinks = sc.groupLinks || (sc.groupLink ? [sc.groupLink] : ['']);
                            return groupLinks.map((link, i) => `
                            <div class="target-row flex items-center gap-3 animate-fade-in">
                                <div class="flex-1 relative group">
                                    <div class="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                                        <i class="ph-bold ph-link-simple"></i>
                                    </div>
                                    <input type="text" class="sc-target-input input-field w-full text-sm font-semibold bg-gray-50 border-gray-200 focus:bg-white focus:border-blue-400 pl-11 pr-4 py-3 rounded-2xl shadow-sm transition-all" placeholder="Link Grup WA atau Nomor (Contoh: https://chat.whatsapp.com/...) atau ID@g.us" value="${link}">
                                </div>
                                ${groupLinks.length > 1 ? `
                                <button type="button" class="btn-remove-target p-3 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition-all border border-red-100 group" title="Hapus Target">
                                    <i class="ph-bold ph-trash text-lg group-hover:scale-110 transition-transform"></i>
                                </button>
                                ` : ''}
                            </div>`).join('');
                        })()}
                    </div>
                    <p class="text-[10px] text-gray-400 mt-4 font-medium flex items-center gap-1.5">
                        <i class="ph-fill ph-info text-blue-400"></i>
                        Bisa memasukan lebih dari 1 target. Sistem akan mengirim ke setiap entitas yang terdaftar di atas.
                    </p>
                </div>

                <div class="mb-6 mt-6 p-5 bg-gradient-to-r from-brand-50 to-red-50 border border-brand-100 rounded-2xl flex items-center justify-between shadow-sm">
                    <div>
                        <h4 class="font-bold text-brand-900 text-[16px] mb-1 flex items-center gap-2"><i class="ph-bold ph-sun text-brand-base"></i> Siaran Renungan Subuh</h4>
                        <p class="text-[12px] text-brand-700 font-medium leading-relaxed">Kirim ayat Alkitab motivasi dan renungan otomatis pukul 05:00 WIB tiap pagi.<br>Jika dimatikan, sistem tidak akan mem-broadcast ke WA.</p>
                    </div>
                    <label class="relative inline-flex items-center cursor-pointer ml-4">
                        <input type="checkbox" id="sc-verse-active" class="sr-only peer" ${sc.verseActive !== false ? 'checked' : ''}>
                        <div class="w-14 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-green-500 shadow-inner"></div>
                    </label>
                </div>

                <div class="mb-5 bg-blue-50/20 p-5 rounded-2xl border border-blue-100 shadow-sm mt-4">
                    <h5 class="font-bold text-blue-900 text-sm mb-3 border-b border-blue-100 pb-2"><i class="ph-fill ph-text-align-left text-blue-600"></i> Pengaturan Format (Pengantar Renungan)</h5>
                    <textarea id="sc-verse-intro" class="input-field w-full text-sm font-medium h-20 leading-relaxed border-gray-200 bg-white resize-y" placeholder="Kata pengantar sebelum ayat dikirim...">${verseIntro}</textarea>
                    
                    <div class="flex items-center justify-between mt-4 mb-2">
                        <label class="text-xs font-bold text-gray-700 flex items-center gap-1"><i class="ph-bold ph-list-numbers"></i> 7 Slot Ayat (Satu Hari Satu Ayat)</label>
                        <select id="sc-verse-theme" class="text-xs font-bold border border-gray-200 rounded-lg px-2 py-1 bg-white cursor-pointer select-none">
                            <option value="semangat" ${vTheme === 'semangat' ? 'selected' : ''}>🌈 Template: Semangat</option>
                            <option value="kasih" ${vTheme === 'kasih' ? 'selected' : ''}>❤️ Template: Kasih</option>
                            <option value="iman" ${vTheme === 'iman' ? 'selected' : ''}>🛡️ Template: Iman</option>
                            <option value="bersyukur" ${vTheme === 'bersyukur' ? 'selected' : ''}>🙏 Template: Bersyukur</option>
                            <option value="custom" ${vTheme === 'custom' ? 'selected' : ''}>✍️ Input Manual</option>
                        </select>
                    </div>
                    
                    <div id="sc-verse-slots-container" class="space-y-1">
                        ${renderedVerses}
                    </div>
                </div>

                <div class="mb-5 mt-8 border-t border-gray-100 pt-6">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 bg-gray-50 p-3 rounded-lg border border-gray-200">
                        <div>
                            <h4 class="font-bold text-gray-900 text-[16px] mb-1 flex items-center gap-2">
                                <i class="ph-fill ph-images text-blue-500 text-xl"></i> Penjadwalan Poster Humas (3x Seminggu)
                            </h4>
                            <p class="text-[12px] text-gray-500 font-medium">Bisa melampirkan caption/pesan saat gambar dikirim. Otomatis terikirim pukul 17.00 WIB setiap Senin, Rabu, Jumat.</p>
                        </div>
                        <button type="button" id="btn-sync-caption" class="px-3 py-2 bg-blue-100 text-blue-700 rounded-lg text-xs font-bold hover:bg-blue-200 transition-colors border border-blue-200 flex shrink-0 items-center justify-center gap-1.5"><i class="ph-bold ph-copy"></i> Samakan Caption Poster 1 ke Semua</button>
                    </div>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <!-- Poster 1 (Senin) -->
                        <div class="bg-blue-50/40 p-5 rounded-2xl border border-blue-100 text-center relative hover:shadow-lg transition-all flex flex-col h-full min-h-[450px]">
                            <div class="mb-4">
                                <h5 class="font-black text-xs uppercase tracking-widest text-blue-800 mb-4 bg-blue-100/50 py-2 rounded-xl border border-blue-200/50">Posting Hari Senin</h5>
                                <div class="border-2 border-dashed border-blue-200 hover:border-blue-400 transition-all rounded-2xl h-52 flex items-center justify-center relative overflow-hidden bg-white shadow-inner group/poster">
                                    <img id="sc-poster-img-0" src="${poster1.img}" class="w-full h-full object-contain p-2 ${poster1.img ? '' : 'hidden'} relative z-0 transition-transform group-hover/poster:scale-105">
                                    <div id="sc-poster-placeholder-0" class="${poster1.img ? 'hidden' : ''} text-blue-300 group-hover/poster:text-blue-500 transition-colors relative z-0">
                                        <i class="ph-fill ph-image-square text-5xl mb-2 flex justify-center"></i>
                                        <span class="text-[10px] font-black block uppercase tracking-tighter">Pilih Poster Senin</span>
                                    </div>
                                    <input type="file" id="sc-poster-file-0" accept="image/*" data-index="0" class="sc-poster-input absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10">
                                    <input type="hidden" id="sc-poster-base64-0" value="${poster1.img}">
                                </div>
                            </div>
                            <div class="space-y-2 mb-6 flex-1 text-left">
                                <label class="text-[10px] font-black text-blue-900/50 uppercase tracking-widest ml-1">Caption WhatsApp</label>
                                <textarea id="sc-poster-caption-0" class="input-field w-full text-xs h-32 resize-none border-blue-100 bg-white/80 focus:bg-white focus:ring-2 focus:ring-blue-200 rounded-xl p-3 leading-relaxed" placeholder="Kata-kata caption saat brosur ini dikirim ke WA...">${poster1.caption}</textarea>
                            </div>
                            <button type="button" class="btn-clear-poster relative z-20 text-xs text-red-500 font-black hover:text-white hover:bg-red-500 bg-red-50/50 py-3 rounded-xl w-full transition-all border border-red-100 active:scale-95" data-index="0">
                                <i class="ph-bold ph-trash-simple mr-1"></i> Kosongkan Jadwal
                            </button>
                        </div>
                        
                        <!-- Poster 2 (Rabu) -->
                        <div class="bg-indigo-50/40 p-5 rounded-2xl border border-indigo-100 text-center relative hover:shadow-lg transition-all flex flex-col h-full min-h-[450px]">
                            <div class="mb-4">
                                <h5 class="font-black text-xs uppercase tracking-widest text-indigo-800 mb-4 bg-indigo-100/50 py-2 rounded-xl border border-indigo-200/50">Posting Hari Rabu</h5>
                                <div class="border-2 border-dashed border-indigo-200 hover:border-indigo-400 transition-all rounded-2xl h-52 flex items-center justify-center relative overflow-hidden bg-white shadow-inner group/poster">
                                    <img id="sc-poster-img-1" src="${poster2.img}" class="w-full h-full object-contain p-2 ${poster2.img ? '' : 'hidden'} relative z-0 transition-transform group-hover/poster:scale-105">
                                    <div id="sc-poster-placeholder-1" class="${poster2.img ? 'hidden' : ''} text-indigo-300 group-hover/poster:text-indigo-500 transition-colors relative z-0">
                                        <i class="ph-fill ph-image-square text-5xl mb-2 flex justify-center"></i>
                                        <span class="text-[10px] font-black block uppercase tracking-tighter">Pilih Poster Rabu</span>
                                    </div>
                                    <input type="file" id="sc-poster-file-1" accept="image/*" data-index="1" class="sc-poster-input absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10">
                                    <input type="hidden" id="sc-poster-base64-1" value="${poster2.img}">
                                </div>
                            </div>
                            <div class="space-y-2 mb-6 flex-1 text-left">
                                <label class="text-[10px] font-black text-indigo-900/50 uppercase tracking-widest ml-1">Caption WhatsApp</label>
                                <textarea id="sc-poster-caption-1" class="input-field w-full text-xs h-32 resize-none border-indigo-100 bg-white/80 focus:bg-white focus:ring-2 focus:ring-indigo-200 rounded-xl p-3 leading-relaxed" placeholder="Kata-kata caption saat brosur ini dikirim ke WA...">${poster2.caption}</textarea>
                            </div>
                            <button type="button" class="btn-clear-poster relative z-20 text-xs text-red-500 font-black hover:text-white hover:bg-red-500 bg-red-50/50 py-3 rounded-xl w-full transition-all border border-red-100 active:scale-95" data-index="1">
                                <i class="ph-bold ph-trash-simple mr-1"></i> Kosongkan Jadwal
                            </button>
                        </div>

                        <!-- Poster 3 (Jumat) -->
                        <div class="bg-purple-50/40 p-5 rounded-2xl border border-purple-100 text-center relative hover:shadow-lg transition-all flex flex-col h-full min-h-[450px]">
                            <div class="mb-4">
                                <h5 class="font-black text-xs uppercase tracking-widest text-purple-800 mb-4 bg-purple-100/50 py-2 rounded-xl border border-purple-200/50">Posting Hari Jumat</h5>
                                <div class="border-2 border-dashed border-purple-200 hover:border-purple-400 transition-all rounded-2xl h-52 flex items-center justify-center relative overflow-hidden bg-white shadow-inner group/poster">
                                    <img id="sc-poster-img-2" src="${poster3.img}" class="w-full h-full object-contain p-2 ${poster3.img ? '' : 'hidden'} relative z-0 transition-transform group-hover/poster:scale-105">
                                    <div id="sc-poster-placeholder-2" class="${poster3.img ? 'hidden' : ''} text-purple-300 group-hover/poster:text-purple-500 transition-colors relative z-0">
                                        <i class="ph-fill ph-image-square text-5xl mb-2 flex justify-center"></i>
                                        <span class="text-[10px] font-black block uppercase tracking-tighter">Pilih Poster Jumat</span>
                                    </div>
                                    <input type="file" id="sc-poster-file-2" accept="image/*" data-index="2" class="sc-poster-input absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10">
                                    <input type="hidden" id="sc-poster-base64-2" value="${poster3.img}">
                                </div>
                            </div>
                            <div class="space-y-2 mb-6 flex-1 text-left">
                                <label class="text-[10px] font-black text-purple-900/50 uppercase tracking-widest ml-1">Caption WhatsApp</label>
                                <textarea id="sc-poster-caption-2" class="input-field w-full text-xs h-32 resize-none border-purple-100 bg-white/80 focus:bg-white focus:ring-2 focus:ring-purple-200 rounded-xl p-3 leading-relaxed" placeholder="Kata-kata caption saat brosur ini dikirim ke WA...">${poster3.caption}</textarea>
                            </div>
                            <button type="button" class="btn-clear-poster relative z-20 text-xs text-red-500 font-black hover:text-white hover:bg-red-500 bg-red-50/50 py-3 rounded-xl w-full transition-all border border-red-100 active:scale-95" data-index="2">
                                <i class="ph-bold ph-trash-simple mr-1"></i> Kosongkan Jadwal
                            </button>
                        </div>
                    </div>
                </div>

                <div class="mt-8 flex justify-end pb-2 pt-4 border-t border-gray-100">
                    <button id="btn-save-scheduling" class="px-8 py-3.5 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-all flex items-center gap-2 shadow-lg hover:shadow-green-500/20 focus:scale-95 duration-200 text-sm">
                        <i class="ph-bold ph-paper-plane-tilt text-lg"></i> Simpan Jadwal
                    </button>
                </div>
            </div>
        </div>
        `;
    },

    bindSchedulingEvents() {
        const presets = {
            semangat: ['Filipi 4:13 - Segala perkara dapat kutanggung di dalam Dia yang memberi kekuatan kepadaku.',
                       'Amsal 3:5 - Percayalah kepada TUHAN dengan segenap hatimu, dan janganlah bersandar kepada pengertianmu.',
                       'Mazmur 23:1 - TUHAN adalah gembalaku, takkan kekurangan aku.',
                       '1 Korintus 16:14 - Lakukanlah segala pekerjaanmu dalam kasih!',
                       'Yeremia 29:11 - Sebab Aku ini mengetahui rancangan-rancangan apa yang ada pada-Ku mengenai kamu, yaitu rancangan damai sejahtera.',
                       'Roma 8:28 - Kita tahu sekarang, bahwa Allah turut bekerja dalam segala sesuatu untuk mendatangkan kebaikan.',
                       'Yosua 1:9 - Bukankah telah Kuperintahkan kepadamu: kuatkan dan teguhkanlah hatimu?'],
            kasih: ['Yohanes 15:12 - Inilah perintah-Ku, yaitu supaya kamu saling mengasihi, seperti Aku telah mengasihi kamu.',
                    '1 Yohanes 4:19 - Kita mengasihi, karena Allah lebih dahulu mengasihi kita.',
                    'Kolose 3:14 - Dan di atas semuanya itu: kenakanlah kasih, sebagai pengikat yang mempersatukan dan menyempurnakan.',
                    'Efesus 4:32 - Tetapi hendaklah kamu ramah seorang terhadap yang lain, penuh kasih mesra dan saling mengampuni.',
                    '1 Korintus 13:4 - Kasih itu sabar; kasih itu murah hati; ia tidak cemburu.',
                    'Amsal 10:12 - Kebencian menimbulkan pertengkaran, tetapi kasih menutupi segala pelanggaran.',
                    'Roma 12:10 - Hendaklah kamu saling mengasihi sebagai saudara dan saling mendahului dalam memberi hormat.'],
            iman: ['Ibrani 11:1 - Iman adalah dasar dari segala sesuatu yang kita harapkan dan bukti dari segala sesuatu yang tidak kita lihat.',
                   'Mazmur 46:2 - Allah itu bagi kita tempat perlindungan dan kekuatan, sebagai penolong dalam kesesakan sangat terbukti.',
                   'Yesaya 41:10 - Janganlah takut, sebab Aku menyertai engkau, janganlah bimbang, sebab Aku ini Allahmu.',
                   '2 Korintus 5:7 - Sebab hidup kami ini adalah hidup karena percaya, bukan karena melihat.',
                   'Markus 11:24 - Karena itu Aku berkata kepadamu: apa saja yang kamu minta dan doakan, percayalah bahwa kamu telah menerimanya.',
                   'Matius 17:20 - Sesungguhnya sekiranya kamu mempunyai iman sebesar biji sesawi saja kamu dapat berkata kepada gunung ini: Pindah dari tempat ini ke sana...',
                   'Yakobus 1:3 - Sebab kamu tahu, bahwa ujian terhadap imanmu itu menghasilkan ketekunan.'],
            bersyukur: ['1 Tesalonika 5:18 - Mengucap syukurlah dalam segala hal, sebab itulah yang dikehendaki Allah di dalam Kristus Yesus bagi kamu.',
                        'Mazmur 100:4 - Masuklah melalui pintu gerbang-Nya dengan nyanyian syukur, ke dalam pelataran-Nya dengan puji-pujian.',
                        'Filipi 4:6 - Janganlah hendaknya kamu kuatir tentang apapun juga, tetapi nyatakanlah dalam segala hal keinginanmu kepada Allah dalam doa dan permohonan dengan ucapan syukur.',
                        'Kolose 3:15 - Hendaklah damai sejahtera Kristus memerintah dalam hatimu... dan bersyukurlah.',
                        'Mazmur 107:1 - Bersyukurlah kepada TUHAN, sebab Ia baik! Bahwasanya untuk selama-lamanya kasih setia-Nya.',
                        'Mazmur 118:24 - Inilah hari yang dijadikan TUHAN, marilah kita bersorak-sorak dan bersukacita karenanya.',
                        'Ratapan 3:22-23 - Tak berkesudahan kasih setia TUHAN, tak habis-habisnya rahmat-Nya, selalu baru tiap pagi.']
        };

        document.getElementById('sc-verse-theme').addEventListener('change', (e) => {
            if(e.target.value !== 'custom') {
                const arr = presets[e.target.value] || [];
                for(let i=0; i<7; i++) {
                    const el = document.getElementById(`sc-verse-text-${i}`);
                    if (el) el.value = arr[i] || '';
                }
            }
        });

        document.querySelectorAll('.sc-verse-input').forEach(input => {
            input.addEventListener('input', () => {
                document.getElementById('sc-verse-theme').value = 'custom';
            });
        });

        document.getElementById('btn-sync-caption')?.addEventListener('click', () => {
            const cap1 = document.getElementById('sc-poster-caption-0').value;
            document.getElementById('sc-poster-caption-1').value = cap1;
            document.getElementById('sc-poster-caption-2').value = cap1;
            Toast.fire({ icon: 'success', title: 'Caption disamakan gannn!' });
        });

        // Smart Image Resizer to prevent blur in WhatsApp API
        const MAX_WIDTH = 1080; // Safe width for WA so it doesn't aggressively compress
        const QUALITY = 0.85;

        document.querySelectorAll('.sc-poster-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (!file) return;
                const idx = e.target.dataset.index;
                
                const reader = new FileReader();
                reader.onload = (ev) => {
                    const img = new Image();
                    img.onload = () => {
                        const canvas = document.createElement('canvas');
                        let width = img.width;
                        let height = img.height;
                        
                        if (width > MAX_WIDTH) {
                            height = Math.round((height * MAX_WIDTH) / width);
                            width = MAX_WIDTH;
                        }
                        
                        canvas.width = width;
                        canvas.height = height;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, 0, 0, width, height);
                        
                        // Output webp or jpeg payload
                        const dataUrl = canvas.toDataURL('image/jpeg', QUALITY);
                        
                        document.getElementById(`sc-poster-base64-${idx}`).value = dataUrl;
                        const imgEl = document.getElementById(`sc-poster-img-${idx}`);
                        imgEl.src = dataUrl;
                        imgEl.classList.remove('hidden');
                        document.getElementById(`sc-poster-placeholder-${idx}`).classList.add('hidden');
                        
                        Toast.fire({ icon: 'success', title: 'Gambar Siap HD!' });
                    };
                    img.src = ev.target.result;
                };
                reader.readAsDataURL(file);
            });
        });

        document.querySelectorAll('.btn-clear-poster').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = e.target.dataset.index;
                document.getElementById(`sc-poster-base64-${idx}`).value = '';
                document.getElementById(`sc-poster-img-${idx}`).classList.add('hidden');
                document.getElementById(`sc-poster-img-${idx}`).src = '';
                document.getElementById(`sc-poster-placeholder-${idx}`).classList.remove('hidden');
                document.getElementById(`sc-poster-file-${idx}`).value = '';
                document.getElementById(`sc-poster-caption-${idx}`).value = '';
            });
        });

        // --- Handle Dynamic Targets ---
        document.getElementById('btn-add-target')?.addEventListener('click', () => {
            const container = document.getElementById('sc-targets-container');
            const placeholder = "Link Grup WA atau Nomor (Contoh: https://chat.whatsapp.com/...)";
            const div = document.createElement('div');
            div.className = 'target-row flex items-center gap-3 animate-fade-in';
            div.innerHTML = `
                <div class="flex-1 relative group">
                    <div class="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                        <i class="ph-bold ph-link-simple"></i>
                    </div>
                    <input type="text" class="sc-target-input input-field w-full text-sm font-semibold bg-gray-50 border-gray-200 focus:bg-white focus:border-blue-400 pl-11 pr-4 py-3 rounded-2xl shadow-sm transition-all" placeholder="${placeholder}" value="">
                </div>
                <button type="button" class="btn-remove-target p-3 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition-all border border-red-100 group" title="Hapus Target">
                    <i class="ph-bold ph-trash text-lg group-hover:scale-110 transition-transform"></i>
                </button>
            `;
            container.appendChild(div);
            
            // Re-check remove buttons
            updateRemoveButtonsVisibility();
        });

        document.getElementById('sc-targets-container')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.btn-remove-target');
            if (btn) {
                btn.closest('.target-row').remove();
                updateRemoveButtonsVisibility();
            }
        });

        function updateRemoveButtonsVisibility() {
            const container = document.getElementById('sc-targets-container');
            const rows = container.querySelectorAll('.target-row');
            rows.forEach(row => {
                let removeBtn = row.querySelector('.btn-remove-target');
                if (rows.length === 1) {
                    if (removeBtn) removeBtn.remove();
                } else {
                    if (!removeBtn) {
                        const newBtn = document.createElement('button');
                        newBtn.type = 'button';
                        newBtn.className = 'btn-remove-target p-3 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition-all border border-red-100 group';
                        newBtn.title = 'Hapus Target';
                        newBtn.innerHTML = '<i class="ph-bold ph-trash text-lg group-hover:scale-110 transition-transform"></i>';
                        row.appendChild(newBtn);
                    }
                }
            });
        }

        document.getElementById('btn-save-scheduling')?.addEventListener('click', async () => {
            const verseActive = document.getElementById('sc-verse-active').checked;
            const verseTheme = document.getElementById('sc-verse-theme').value;
            const verseIntro = document.getElementById('sc-verse-intro').value.trim();
            
            // Collect verses
            const versesListArray = [];
            for (let i = 0; i < 7; i++) {
                versesListArray.push(document.getElementById(`sc-verse-text-${i}`)?.value || '');
            }

            const posters = [
                { img: document.getElementById('sc-poster-base64-0').value, caption: document.getElementById('sc-poster-caption-0').value.trim() },
                { img: document.getElementById('sc-poster-base64-1').value, caption: document.getElementById('sc-poster-caption-1').value.trim() },
                { img: document.getElementById('sc-poster-base64-2').value, caption: document.getElementById('sc-poster-caption-2').value.trim() },
            ];

            // Collect targets
            const targetInputs = document.querySelectorAll('.sc-target-input');
            const groupLinks = Array.from(targetInputs).map(input => input.value.trim()).filter(Boolean);
            const groupLink = groupLinks[0] || ''; 

            const scheduling = { verseActive, verseTheme, verseList: versesListArray.join('\\n'), verses: versesListArray, verseIntro, posters, groupLink, groupLinks };
            Store.updateConfig({ scheduling });

            console.log('[ADMIN] Scheduling saved locally:', { verseActive, verseTheme, targets: groupLinks.length });
            Swal.fire({ icon: 'success', title: 'Jadwal Tersimpan!', text: 'Pengaturan jadwal ayat & poster disimpan ke sistem.', showConfirmButton: false, timer: 1500 });
        });
    }
};

export default AdminView;
