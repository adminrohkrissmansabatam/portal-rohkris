import Auth from '../auth.js';
import Store from '../store.js';
const AVATAR_FALLBACK = window.AVATAR_FALLBACK || 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iIzljYTNhZiI+PHJlY3Qgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0IiBmaWxsPSIjZjNmNGY2Ii8+PHBhdGggZD0iTTEyIDEyYzIuMjEgMCA0LTEuNzkgNC00cy0xLjc5LTQtNC00LTQgMS43OS00IDQgMS43OSA0IDQgNHptMCAyYy0yLjY3IDAtOCAxLjM0LTggNHYyaDE2di0yYzAtMi42Ni01LjMzLTQtOC00eiIvPjwvc3ZnPg==';

/**
 * Rohkris SMANSA - Pembina (Teacher/Advisor) Dashboard
 * Read-only access to monitor all divisions
 */

const PembinaView = {
    currentTab: 'overview',

    async render() {
        const user = Auth.getCurrentUser();
        const menuItems = [
            { view: 'overview', label: 'Ringkasan', icon: 'ph-chart-line-up' },
            { view: 'attendance', label: 'Laporan Absensi', icon: 'ph-clipboard-text' },
            { view: 'tasks', label: 'Progres Divisi', icon: 'ph-kanban' },
            { view: 'finance', label: 'Laporan Kas', icon: 'ph-wallet' },
            { view: 'leaves', label: 'Kelola Izin', icon: 'ph-calendar-x' },
            { view: 'schedules', label: 'Jadwal Piket', icon: 'ph-calendar-star' },
            { view: 'feedback', label: 'Aspirasi Siswa', icon: 'ph-envelope-simple-open' },
            { view: 'announcements', label: 'Pengumuman', icon: 'ph-megaphone-simple' },
        ];

        return `
        <div class="flex h-screen overflow-hidden" style="background:#f8fafc;">
            <div id="sidebar-overlay" class="sidebar-overlay" onclick="document.getElementById('sidebar').classList.remove('open');this.classList.remove('show')"></div>

            <!-- Sidebar -->
            <aside id="sidebar" class="sidebar-desktop fixed lg:static inset-y-0 left-0 z-30 w-64 flex flex-col h-full bg-surface-900 border-r border-white/6 flex-shrink-0">
                <div class="h-[72px] flex items-center px-6 border-b border-white/10 flex-shrink-0">
                    <div class="flex items-center gap-3 cursor-pointer w-full" onclick="window.location.hash=''">
                        <div class="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                            <i class="ph-bold ph-chalkboard-teacher text-white text-lg"></i>
                        </div>
                        <div class="min-w-0">
                            <div class="font-heading font-black text-white text-base leading-none truncate">${user?.name || 'User Pembina'}</div>
                            <div class="text-red-200 text-[9px] font-bold uppercase tracking-widest mt-0.5">${user?.title || user?.position || 'Guru Pendamping'}</div>
                        </div>
                    </div>
                </div>

                <nav class="flex-1 overflow-y-auto py-6 px-3 space-y-0.5">
                    <p class="px-3 text-[10px] font-black text-red-200/70 uppercase tracking-widest mb-3">Monitoring</p>
                    ${menuItems.map(item => `
                    <a data-view="${item.view}" href="javascript:void(0)"
                       class="pembina-nav flex items-center gap-3 px-3 py-3 rounded-xl text-red-100 hover:text-white hover:bg-white/15 font-semibold text-sm transition-all group">
                        <i class="ph-fill ${item.icon} text-xl group-hover:scale-110 transition-transform flex-shrink-0"></i>
                        <span>${item.label}</span>
                    </a>
                    `).join('')}
                </nav>

                <div class="p-4 border-t border-white/10 flex-shrink-0 space-y-2">
                    <div class="bg-white/5 rounded-2xl p-3 border border-white/10 flex items-center gap-3 cursor-pointer hover:bg-white/10 transition-colors" onclick="PembinaView.loadTab('profile')">
                        <img src="${user?.avatar || AVATAR_FALLBACK}" alt="" class="w-10 h-10 rounded-full object-cover border-2 border-gold-400 flex-shrink-0">
                        <div class="min-w-0 flex-1">
                            <div class="text-white font-bold text-sm leading-tight truncate">${user?.name || 'User Pembina'}</div>
                            <div class="text-brand-300 text-[10px] font-black uppercase tracking-wider mt-0.5 truncate">${user?.title || user?.position || 'Pembina Rohkris SMANSA'}</div>
                        </div>
                    </div>
                    <button id="logout-btn" class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-200 hover:text-red-300 hover:bg-red-500/10 font-semibold text-sm transition-all group">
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
                        <h1 class="font-heading font-black text-lg text-gray-900 leading-none" id="page-title">Ringkasan Rohkris</h1>
                        <p class="text-gray-400 text-xs font-medium" id="page-subtitle">${user?.name} (${user?.title || user?.position || 'Guru SMAN 1 Batam'})</p>
                    </div>
                </div>
                <div class="flex items-center gap-3">
                    <span class="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-brand-50 text-brand-base rounded-xl text-xs font-bold">
                        <i class="ph-fill ph-chalkboard-teacher"></i> Mode Pembina
                    </span>
                </div>
                </header>

                <main id="pembina-content" class="flex-1 overflow-y-auto p-6 space-y-6"></main>
            </div>
        </div>
        `;
    },

    async afterRender() {
        this.user = Auth.getCurrentUser();
        this.currentTab = 'overview';
        this.setupListeners();
        this.loadTab('overview');
        if (typeof gsap !== 'undefined') {
            gsap.fromTo('#sidebar', { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'power3.out' });
        }
    },

    setupListeners() {
        document.getElementById('mobile-sidebar-btn')?.addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('open');
            document.getElementById('sidebar-overlay').classList.toggle('show');
        });

        document.querySelectorAll('.pembina-nav').forEach(link => {
            link.addEventListener('click', () => {
                document.querySelectorAll('.pembina-nav').forEach(l => l.classList.remove('bg-brand-base/20', 'text-white', 'border-r-4', 'border-brand-500'));
                link.classList.add('bg-brand-base/20', 'text-white', 'border-r-4', 'border-brand-500');
                this.loadTab(link.dataset.view);
                document.getElementById('sidebar').classList.remove('open');
                document.getElementById('sidebar-overlay').classList.remove('show');
            });
        });

        document.getElementById('logout-btn').addEventListener('click', () => {
            Swal.fire({ title: 'Keluar?', icon: 'question', showCancelButton: true, confirmButtonColor: '#8B0000', cancelButtonText: 'Batal', confirmButtonText: 'Ya, Keluar' })
                .then(r => { if (r.isConfirmed) { Auth.logout(); window.location.hash = '#login'; } });
        });

        // Set first nav item as active
        document.querySelector('.pembina-nav')?.classList.add('bg-brand-base/20', 'text-white', 'border-r-4', 'border-brand-500');
    },

    loadTab(tab) {
        this.currentTab = tab;
        const content = document.getElementById('pembina-content');
        const titles = {
            overview: 'Ringkasan Rohkris', tasks: 'Progres Divisi', finance: 'Laporan Keuangan',
            schedules: 'Jadwal Piket', feedback: 'Aspirasi Siswa', announcements: 'Pengumuman',
            attendance: 'Laporan Absensi Ibadah',
        };
        document.getElementById('page-title').textContent = titles[tab] || 'Dashboard';

        switch(tab) {
            case 'overview': 
                content.innerHTML = this.renderOverview(); 
                setTimeout(() => this.renderFinanceChart(), 100);
                break;
            case 'tasks': content.innerHTML = this.renderTasks(); break;
            case 'finance': content.innerHTML = this.renderFinance(); break;
            case 'schedules': content.innerHTML = this.renderSchedules(); break;
            case 'feedback': content.innerHTML = this.renderFeedback(); break;
            case 'announcements': content.innerHTML = this.renderAnnouncements(); break;
            case 'attendance': content.innerHTML = this.renderAttendanceReports(); break;
            case 'leaves': content.innerHTML = this.renderLeaveManagement(); this.bindLeaveManagementEvents(); break;
        }

        if (typeof gsap !== 'undefined') {
            gsap.fromTo('#pembina-content > *', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: 'power2.out' });
        }
    },

    renderAttendanceReports() {
        const reports = JSON.parse(localStorage.getItem('rohkris_attendance_reports') || '[]');

        if (!reports.length) {
            return `
            <div class="bg-white rounded-2xl border border-gray-100 shadow-card p-12 text-center">
                <div class="w-20 h-20 bg-blue-50 text-blue-300 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-4">
                    <i class="ph-fill ph-clipboard-text"></i>
                </div>
                <h3 class="font-bold text-gray-600 text-lg mb-2">Belum Ada Laporan Absensi</h3>
                <p class="text-gray-400 text-sm">Laporan akan muncul di sini setelah WE CARE masing-masing kelas menginput presensi ibadah.</p>
            </div>`;
        }

        const unreads = reports.filter(r => !r.isRead).length;
        
        // Get today's 'Bolos' list for sweeping action
        const todayStr = new Date().toISOString().split('T')[0];
        const todayReports = reports.filter(r => r.date === todayStr);
        let bolosList = [];
        todayReports.forEach(r => {
            if (r.absentStudents) {
                const bolos = r.absentStudents.filter(s => s.reason === 'Bolos');
                bolos.forEach(b => bolosList.push({ ...b, class: r.class }));
            }
        });

        const sweepingPanel = bolosList.length > 0 ? `
        <div class="bg-red-50 rounded-2xl border-2 border-red-200 shadow-sm overflow-hidden mb-6">
            <div class="p-4 bg-red-100 border-b border-red-200 flex items-center justify-between gap-4 flex-wrap">
                <div class="flex items-center gap-2">
                    <div class="w-8 h-8 rounded-full bg-red-200 text-red-700 flex items-center justify-center animate-pulse"><i class="ph-fill ph-warning-octagon text-xl"></i></div>
                    <h3 class="font-black text-red-900 text-lg">Tindakan Sweeping Diperlukan!</h3>
                </div>
                <button onclick="Swal.fire({title:'Kirim Profil', text:'Daftar ini telah diteruskan otomatis ke Guru BK terkait.', icon:'success', confirmButtonColor:'#dc2626'})" class="px-4 py-2 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 shadow-md transition-all text-xs flex items-center gap-2">
                    <i class="ph-bold ph-paper-plane-tilt"></i> Kirim ke Guru BK
                </button>
            </div>
            <div class="p-5">
                <p class="text-red-700 text-sm mb-4 font-medium">Berdasarkan laporan We Care hari ini, terdapat <strong>${bolosList.length} siswa</strong> yang dilaporkan masuk ke sekolah namun cabut di jam ibadah Rohkris pertama:</p>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm">
                        <thead><tr class="text-red-800 font-black uppercase text-[10px] tracking-wider border-b border-red-200"><th class="pb-2">Nama Siswa</th><th class="pb-2">Kelas</th><th class="pb-2 text-right">Aksi Langsung</th></tr></thead>
                        <tbody class="divide-y divide-red-200/50">
                            ${bolosList.map(b => `
                            <tr>
                                <td class="py-3 font-bold text-gray-900">${b.name}</td>
                                <td class="py-3"><span class="px-2 py-0.5 bg-red-100 text-red-700 font-black text-xs rounded border border-red-200">${b.class}</span></td>
                                <td class="py-3 text-right">
                                    <button onclick="Swal.fire({title:'Sweeping', text:'Tindakan disiplin dicatat untuk ${b.name}', icon:'info', confirmButtonColor:'#1f2937'})" class="px-3 py-1.5 bg-white border border-red-200 text-red-600 hover:bg-red-50 rounded-lg text-xs font-bold transition-all"><i class="ph-bold ph-clipboard-text mr-1"></i> Beri Sanksi</button>
                                </td>
                            </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        ` : '';

        return `
        <div class="space-y-4">
            ${sweepingPanel}
            
            <!-- Summary + Unread -->  
            <div class="flex items-center justify-between flex-wrap gap-3">
                <div class="flex items-center gap-3">
                    <h3 class="font-bold text-gray-900">Laporan Masuk (${reports.length})</h3>
                    ${unreads > 0 ? `<span class="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">${unreads} Baru</span>` : ''}
                </div>
                <button onclick="localStorage.setItem('rohkris_attendance_reports', JSON.stringify(${JSON.stringify(reports).replace(/'/g, "&#39;")})); location.reload()" 
                    class="hidden text-xs text-gray-400 font-bold hover:text-gray-600">Tandai Semua Dibaca</button>
            </div>

            ${reports.map(r => {
                const dateFormatted = new Date(r.date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
                const submitTime = new Date(r.submittedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
                const rate = r.totalStudents > 0 ? Math.round((r.presentCount / r.totalStudents) * 100) : 0;
                const rateColor = rate >= 80 ? 'text-green-600' : rate >= 60 ? 'text-yellow-600' : 'text-red-600';
                const rateBg = rate >= 80 ? 'bg-green-50 border-green-100' : rate >= 60 ? 'bg-yellow-50 border-yellow-100' : 'bg-red-50 border-red-100';
                return `
                <div class="bg-white rounded-2xl border ${!r.isRead ? 'border-blue-200 ring-1 ring-blue-100' : 'border-gray-100'} shadow-card overflow-hidden">
                    <div class="p-5 flex flex-wrap items-start justify-between gap-4">
                        <div class="flex items-start gap-4">
                            <div class="w-12 h-12 rounded-2xl gradient-brand text-white flex flex-col items-center justify-center text-center flex-shrink-0">
                                <span class="text-[9px] font-black uppercase">${new Date(r.date).toLocaleString('id-ID', {month:'short'})}</span>
                                <span class="font-heading font-black text-lg leading-none">${new Date(r.date).getDate()}</span>
                            </div>
                            <div>
                                <div class="flex items-center gap-2 flex-wrap mb-1">
                                    <span class="font-black text-gray-900 text-base">Kelas ${r.class}</span>
                                    ${!r.isRead ? '<span class="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-black rounded uppercase">Baru</span>' : ''}
                                </div>
                                <p class="text-gray-400 text-xs font-medium">${dateFormatted} · ${submitTime} WIB</p>
                                <p class="text-gray-500 text-xs mt-0.5">Disubmit oleh: <strong>${r.submittedBy}</strong></p>
                            </div>
                        </div>
                        <div class="flex items-center gap-3">
                            <div class="text-right">
                                <div class="font-black text-lg ${rateColor}">${rate}%</div>
                                <div class="text-xs text-gray-400">${r.presentCount}/${r.totalStudents} hadir</div>
                            </div>
                        </div>
                    </div>

                    <!-- Stats row -->
                    <div class="px-5 pb-4">
                        <div class="grid grid-cols-3 gap-2 mb-3">
                            <div class="rounded-xl p-2.5 text-center bg-green-50 border border-green-100">
                                <div class="font-black text-green-700">${r.presentCount}</div>
                                <div class="text-[10px] text-green-600 font-bold">Hadir</div>
                            </div>
                            <div class="rounded-xl p-2.5 text-center bg-red-50 border border-red-100">
                                <div class="font-black text-red-700">${r.absentCount}</div>
                                <div class="text-[10px] text-red-600 font-bold">Tidak Hadir</div>
                            </div>
                            <div class="rounded-xl p-2.5 text-center ${rateBg} border">
                                <div class="font-black ${rateColor}">${rate}%</div>
                                <div class="text-[10px] ${rateColor} font-bold">Kehadiran</div>
                            </div>
                        </div>

                        ${r.absentStudents?.length ? `
                        <div class="bg-red-50 border border-red-100 rounded-xl p-3">
                            <p class="text-xs font-black text-red-600 mb-2 flex items-center gap-1">
                                <i class="ph-fill ph-user-minus"></i> Siswa Tidak Hadir:
                            </p>
                            <div class="flex flex-wrap gap-1.5">
                                ${r.absentStudents.map(s => `
                                <span class="px-2 py-1 bg-white border border-red-200 text-red-700 text-xs font-semibold rounded-lg">
                                    ${s.name} <span class="text-red-400">(${s.reason})</span>
                                </span>`).join('')}
                            </div>
                        </div>` : '<p class="text-xs text-green-600 font-bold">🎉 Semua siswa hadir!</p>'}
                    </div>
                </div>`;
            }).join('')}
        </div>`;
    },

    renderFinanceChart() {
        const ctx = document.getElementById('financeChartPembina');
        if (!ctx) return;
        const records = Store.getFinances().slice().sort((a,b) => new Date(a.date) - new Date(b.date)).slice(-10);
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
                scales: { x: { display: false }, y: { display: false, min: 0 } },
                interaction: { intersect: false, mode: 'index' }
            }
        });
    },

    renderOverview() {
        const users = Store.getUsers().filter(u => u.role === 'siswa');
        const tasks = Store.getTasks();
        const events = Store.getEvents();
        const { totalIncome, totalExpense, balance } = Store.getFinanceSummary();
        const doneCount = tasks.filter(t => t.status === 'done').length;
        const feedback = Store.getFeedback();

        return `
        <div class="grid md:grid-cols-4 gap-4">
            ${[
                { label: 'Total Anggota', value: users.length, icon: 'ph-users-three', color: 'bg-blue-50 text-blue-600' },
                { label: 'Task Selesai', value: `${doneCount}/${tasks.length}`, icon: 'ph-check-square', color: 'bg-green-50 text-green-600' },
                { label: 'Saldo Kas', value: 'Rp ' + (balance/1000).toFixed(0) + 'K', icon: 'ph-wallet', color: 'bg-yellow-50 text-yellow-600' },
                { label: 'Aspirasi Masuk', value: feedback.length, icon: 'ph-envelope', color: 'bg-purple-50 text-purple-600' },
            ].map(k => `
            <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-card hover-lift">
                <div class="w-11 h-11 rounded-xl ${k.color} flex items-center justify-center text-2xl mb-4">
                    <i class="ph-fill ${k.icon}"></i>
                </div>
                <div class="kpi-number text-gray-900">${k.value}</div>
                <div class="text-gray-500 text-sm mt-1 font-medium">${k.label}</div>
            </div>`).join('')}
        </div>

        <!-- Info Notice -->
        <div class="bg-blue-50 border border-blue-200 rounded-2xl p-5 flex items-start gap-4 mb-6">
            <i class="ph-fill ph-info text-blue-500 text-2xl flex-shrink-0 mt-0.5"></i>
            <div>
                <h3 class="font-bold text-blue-800 mb-1">Pusat Pemantauan Pembina</h3>
                <p class="text-blue-600 text-sm leading-relaxed">
                    Anda memiliki akses penuh untuk memantau seluruh aktivitas, perkembangan, dan pengajuan Rohkris SMANSA melalui panel pengawasan ini.
                </p>
            </div>
        </div>

        <div class="grid lg:grid-cols-2 gap-6">
            <!-- Financial Insights with Chart -->
            <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-card">
                <h3 class="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <i class="ph-fill ph-chart-line-up text-brand-base"></i> Grafik Keuangan
                </h3>
                <div class="space-y-4">
                    <div>
                        <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Saldo Kas</p>
                        <h4 class="font-heading font-black text-3xl text-gray-900 leading-none">Rp ${(balance || 0).toLocaleString('id-ID')}</h4>
                    </div>
                    <div class="relative w-full h-40">
                        <canvas id="financeChartPembina"></canvas>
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

            <!-- Recent Activity -->
            <div class="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
                <h3 class="font-bold text-gray-900 mb-4 flex items-center gap-2"><i class="ph-fill ph-calendar-star text-brand-base"></i> Kegiatan Mendatang</h3>
                <div class="space-y-3">
                    ${events.slice(0, 3).map(ev => {
                        const d = new Date(ev.date);
                        return `<div class="flex items-center gap-4 p-3 rounded-xl bg-gray-50">
                            <div class="w-10 h-10 rounded-xl gradient-brand flex flex-col items-center justify-center text-white flex-shrink-0">
                                <span class="text-[9px] font-bold">${d.toLocaleString('id-ID', {month:'short'}).toUpperCase()}</span>
                                <span class="font-heading font-black text-lg leading-none">${d.getDate()}</span>
                            </div>
                            <div>
                                <p class="font-bold text-gray-900 text-sm">${ev.title}</p>
                                <p class="text-gray-500 text-xs">${ev.location}</p>
                            </div>
                        </div>`;
                    }).join('')}
                </div>
            </div>
        </div>
        `;
    },

    renderTasks() {
        const tasks = Store.getTasks();
        const statusMap = { todo: 'bg-yellow-100 text-yellow-700', inprogress: 'bg-blue-100 text-blue-700', done: 'bg-green-100 text-green-700' };
        const prioMap = { high: 'bg-red-100 text-red-700', medium: 'bg-orange-100 text-orange-700', low: 'bg-gray-100 text-gray-600' };

        return `
        <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div class="p-6 border-b border-gray-100">
                <h3 class="font-bold text-gray-900">Progres Task Semua Divisi</h3>
                <p class="text-gray-400 text-xs mt-1">Pantau kemajuan setiap divisi secara real-time</p>
            </div>
            <div class="overflow-x-auto">
                <table class="data-table">
                    <thead><tr><th>Judul Task</th><th>Divisi</th><th>Prioritas</th><th>Status</th><th>Progress</th><th>Deadline</th></tr></thead>
                    <tbody>
                        ${tasks.map(t => `<tr>
                            <td class="font-semibold text-gray-900">${t.title}</td>
                            <td class="text-gray-500 text-xs">${t.division}</td>
                            <td><span class="px-2 py-1 rounded text-xs font-bold ${prioMap[t.priority] || prioMap.low}">${t.priority}</span></td>
                            <td><span class="px-2 py-1 rounded text-xs font-bold ${statusMap[t.status] || statusMap.todo}">${t.status}</span></td>
                            <td>
                                <div class="flex items-center gap-2">
                                    <div class="progress-bar flex-1 max-w-24"><div class="progress-bar-fill" style="width:${t.progress||0}%"></div></div>
                                    <span class="text-xs text-gray-400">${t.progress||0}%</span>
                                </div>
                            </td>
                            <td class="text-gray-500 text-xs">${t.dueDate}</td>
                        </tr>`).join('')}
                    </tbody>
                </table>
            </div>
        </div>
        `;
    },

    renderFinance() {
        const finances = Store.getFinances();
        const { totalIncome, totalExpense, balance } = Store.getFinanceSummary();
        return `
        <div class="grid grid-cols-3 gap-4 mb-6">
            ${[
                { label: 'Total Pemasukan', val: totalIncome, color: 'text-green-600', bg: 'bg-green-50', icon: 'ph-arrow-down-left' },
                { label: 'Total Pengeluaran', val: totalExpense, color: 'text-red-600', bg: 'bg-red-50', icon: 'ph-arrow-up-right' },
                { label: 'Saldo Bersih', val: balance, color: 'text-blue-700', bg: 'bg-blue-50', icon: 'ph-wallet' },
            ].map(c => `
            <div class="bg-white rounded-2xl p-5 border border-gray-100 shadow-card">
                <div class="w-10 h-10 ${c.bg} ${c.color} rounded-xl flex items-center justify-center text-xl mb-3">
                    <i class="ph-bold ${c.icon}"></i>
                </div>
                <div class="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">${c.label}</div>
                <div class="font-heading font-black text-xl text-gray-900">Rp ${c.val.toLocaleString('id-ID')}</div>
            </div>`).join('')}
        </div>
        <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div class="p-5 border-b border-gray-100 flex items-center gap-2">
                <h3 class="font-bold text-gray-900">Riwayat Transaksi</h3>
            </div>
            <div class="overflow-x-auto">
                <table class="data-table">
                    <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Jenis</th><th class="text-right">Jumlah</th></tr></thead>
                    <tbody>
                        ${finances.map(f => `<tr>
                            <td class="text-gray-500 text-xs">${f.date}</td>
                            <td class="font-semibold text-gray-900">${f.desc}</td>
                            <td><span class="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-bold">${f.category}</span></td>
                            <td><span class="px-2 py-1 rounded text-xs font-bold ${f.type==='income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}">${f.type==='income' ? 'Masuk' : 'Keluar'}</span></td>
                            <td class="text-right font-bold ${f.type==='income' ? 'text-green-600' : 'text-red-600'}">${f.type==='income' ? '+' : '-'} Rp ${f.amount.toLocaleString('id-ID')}</td>
                        </tr>`).join('')}
                    </tbody>
                </table>
            </div>
        </div>
        `;
    },

    renderSchedules() {
        const schedules = Store.getSchedules();
        if (!schedules.length) return `<div class="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">Belum ada jadwal piket yang diinput.</div>`;

        return `
        <div class="space-y-6">
            ${schedules.map(s => `
            <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                <div class="flex items-center justify-between p-5 border-b border-gray-100">
                    <div>
                        <h3 class="font-bold text-gray-900">${s.eventTitle}</h3>
                        <p class="text-gray-400 text-xs mt-0.5"><i class="ph-fill ph-calendar text-brand-base"></i> ${s.eventDate} · Divisi ${s.division}</p>
                    </div>
                    <span class="px-3 py-1 gradient-brand text-white text-xs font-bold rounded-full">${s.division}</span>
                </div>
                <div class="overflow-x-auto">
                    <table class="data-table">
                        <thead><tr><th>No</th><th>Peran / Posisi</th><th>Nama</th></tr></thead>
                        <tbody>
                            ${s.roles.map((r, i) => `<tr>
                                <td class="text-gray-400">${i+1}</td>
                                <td class="font-semibold text-gray-900">${r.role}</td>
                                <td class="text-gray-700">${r.personName}</td>
                            </tr>`).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
            `).join('')}
        </div>
        `;
    },

    renderFeedback() {
        const feedback = Store.getFeedback();
        const catColors = { Acara: 'bg-blue-100 text-blue-700', Pelayanan: 'bg-purple-100 text-purple-700', Fasilitas: 'bg-yellow-100 text-yellow-700', Lainnya: 'bg-gray-100 text-gray-600' };

        return `
        <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div class="p-5 border-b border-gray-100">
                <h3 class="font-bold text-gray-900">Kotak Aspirasi Siswa (${feedback.length})</h3>
                <p class="text-gray-400 text-xs mt-1">Kritik dan saran dari seluruh siswa — identitas tersembunyi</p>
            </div>
            ${feedback.length === 0 ? '<div class="p-12 text-center text-gray-400">Belum ada aspirasi yang masuk.</div>' : `
            <div class="divide-y divide-gray-100">
                ${feedback.map(f => `
                <div class="p-5 flex items-start gap-4 hover:bg-gray-50 transition-colors">
                    <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center flex-shrink-0">
                        <i class="ph-fill ph-envelope-simple-open text-lg"></i>
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2 mb-1 flex-wrap">
                            <span class="px-2 py-0.5 text-xs font-bold rounded ${catColors[f.category] || catColors.Lainnya}">${f.category}</span>
                            <span class="text-gray-400 text-xs">${new Date(f.submittedAt).toLocaleDateString('id-ID', {dateStyle:'medium'})}</span>
                            ${f.userClass ? `<span class="text-gray-400 text-xs">· Kelas ${f.userClass}</span>` : ''}
                        </div>
                        <p class="text-gray-700 text-sm leading-relaxed">${f.message}</p>
                    </div>
                </div>
                `).join('')}
            </div>
            `}
        </div>
        `;
    },

    renderAnnouncements() {
        const anns = Store.getAnnouncements();
        const catColors = { Penting: 'bg-red-100 text-red-700', Kegiatan: 'bg-blue-100 text-blue-700', Jadwal: 'bg-green-100 text-green-700' };
        return `
        <div class="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div class="p-5 border-b border-gray-100">
                <h3 class="font-bold text-gray-900">Semua Pengumuman (${anns.length})</h3>
            </div>
            <div class="divide-y divide-gray-100">
                ${anns.map(a => `
                <div class="flex items-start gap-4 p-5 hover:bg-gray-50 transition-colors">
                    <div class="w-10 h-10 rounded-xl bg-brand-50 text-brand-base flex items-center justify-center flex-shrink-0">
                        <i class="ph-fill ${a.isPinned ? 'ph-push-pin' : 'ph-megaphone-simple'} text-lg"></i>
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2 flex-wrap mb-1">
                            <h4 class="font-bold text-gray-900 text-sm">${a.title}</h4>
                            <span class="px-2 py-0.5 rounded text-[10px] font-bold ${catColors[a.category] || 'bg-gray-100 text-gray-600'}">${a.category}</span>
                        </div>
                        <p class="text-gray-500 text-xs line-clamp-2">${a.content}</p>
                        <p class="text-gray-400 text-xs mt-1">oleh ${a.author} · ${new Date(a.createdAt).toLocaleDateString('id-ID')}</p>
                    </div>
                </div>
                `).join('')}
            </div>
        </div>
        `;
    },

    renderLeaveManagement() {
        const leaves = Store.getLeaves().sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
        const pending = leaves.filter(l => l.status === 'pending');
        const statusColors = { pending: 'bg-yellow-100 text-yellow-700 border-yellow-200', approved: 'bg-green-100 text-green-700 border-green-200', rejected: 'bg-red-100 text-red-700 border-red-200' };
        const statusLabels = { pending: 'Menunggu', approved: 'Disetujui', rejected: 'Ditolak' };

        return `
        <div class="space-y-5">
            <div class="grid sm:grid-cols-3 gap-4">
                <div class="bg-yellow-50 border border-yellow-200 rounded-2xl p-5 text-center">
                    <p class="font-heading font-black text-3xl text-yellow-700">${pending.length}</p>
                    <p class="text-yellow-600 text-sm font-medium mt-1">Perlu Ditinjau</p>
                </div>
                <div class="bg-green-50 border border-green-200 rounded-2xl p-5 text-center">
                    <p class="font-heading font-black text-3xl text-green-700">${leaves.filter(l => l.status === 'approved').length}</p>
                    <p class="text-green-600 text-sm font-medium mt-1">Disetujui</p>
                </div>
                <div class="bg-red-50 border border-red-200 rounded-2xl p-5 text-center">
                    <p class="font-heading font-black text-3xl text-red-700">${leaves.filter(l => l.status === 'rejected').length}</p>
                    <p class="text-red-600 text-sm font-medium mt-1">Ditolak</p>
                </div>
            </div>

            <div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div class="p-5 border-b border-gray-100 flex items-center justify-between">
                    <h4 class="font-bold text-gray-900">Semua Pengajuan Izin (${leaves.length})</h4>
                    ${pending.length > 0 ? `<span class="px-2 py-0.5 bg-yellow-400 text-white text-xs font-black rounded-full">${pending.length} menunggu</span>` : ''}
                </div>
                <div class="divide-y divide-gray-50">
                    ${leaves.map(l => `
                    <div class="p-4">
                        <div class="flex items-start justify-between gap-3 flex-wrap mb-2">
                            <div>
                                <span class="font-bold text-gray-900 text-sm">${l.userName}</span>
                                <span class="text-gray-400 text-xs ml-2">· Kelas ${l.userClass}</span>
                                <div class="mt-1 text-sm text-gray-700">${l.eventName} — <span class="text-gray-500">${new Date(l.eventDate).toLocaleDateString('id-ID', {day:'numeric', month:'long', year:'numeric'})}</span></div>
                                <div class="text-xs text-gray-400 mt-0.5">Alasan: <strong>${l.reason}</strong>${l.notes ? ` · "${l.notes}"` : ''}</div>
                            </div>
                            <span class="px-3 py-1 rounded-full text-xs font-bold border ${statusColors[l.status] || statusColors.pending}">${statusLabels[l.status]}</span>
                        </div>
                        ${l.status === 'pending' ? `
                        <div class="flex gap-2 mt-3">
                            <button class="pem-approve-leave flex-1 py-2 bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 font-bold rounded-xl text-sm transition-colors" data-id="${l.id}">
                                <i class="ph-bold ph-check"></i> Setujui
                            </button>
                            <button class="pem-reject-leave flex-1 py-2 bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 font-bold rounded-xl text-sm transition-colors" data-id="${l.id}">
                                <i class="ph-bold ph-x"></i> Tolak
                            </button>
                        </div>` : l.reviewNote ? `<div class="mt-2 text-xs text-gray-500 italic bg-gray-50 rounded-lg px-3 py-2">Catatan: ${l.reviewNote}</div>` : ''}
                    </div>`).join('')}
                    ${leaves.length === 0 ? '<div class="p-12 text-center text-gray-400">Belum ada pengajuan izin.</div>' : ''}
                </div>
            </div>
        </div>`;
    },

    bindLeaveManagementEvents() {
        const user = Auth.getCurrentUser();
        document.querySelectorAll('.pem-approve-leave').forEach(btn => {
            btn.addEventListener('click', async () => {
                const { value: note } = await Swal.fire({ title: 'Catatan (opsional)', input: 'text', inputPlaceholder: 'Misal: Semoga cepat sembuh...', showCancelButton: true, confirmButtonColor: '#16a34a', confirmButtonText: 'Setujui' });
                if (note !== undefined) { Store.reviewLeave(parseInt(btn.dataset.id), 'approved', note, user.id); this.loadTab('leaves'); }
            });
        });
        document.querySelectorAll('.pem-reject-leave').forEach(btn => {
            btn.addEventListener('click', async () => {
                const { value: note } = await Swal.fire({ title: 'Alasan Penolakan', input: 'text', inputPlaceholder: 'Isi alasan...', inputValidator: v => !v ? 'Wajib isi alasan!' : null, showCancelButton: true, confirmButtonColor: '#dc2626', confirmButtonText: 'Tolak' });
                if (note) { Store.reviewLeave(parseInt(btn.dataset.id), 'rejected', note, user.id); this.loadTab('leaves'); }
            });
        });
    }
};

export default PembinaView;
