import Store from '../store.js';
const AVATAR_FALLBACK = window.AVATAR_FALLBACK || 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iIzljYTNhZiI+PHJlY3Qgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0IiBmaWxsPSIjZjNmNGY2Ii8+PHBhdGggZD0iTTEyIDEyYzIuMjEgMCA0LTEuNzkgNC00cy0xLjc5LTQtNC00LTQgMS43OS00IDQgMS43OSA0IDQgNHptMCAyYy0yLjY3IDAtOCAxLjM0LTggNHYyaDE2di0yYzAtMi42Ni01LjMzLTQtOC00eiIvPjwvc3ZnPg==';

const PublicView = {
    _intervals: [],
    _animFrame: null,

    async render() {
        const events = Store.getPublicEvents().slice(0, 3);
        const nextEvent = events[0];
        const gallery = Store.getGallery().slice(0, 3);
        const config = Store.getConfig();

        return `
        <!-- ===== CANVAS PARTICLE BACKGROUND ===== -->
        <canvas id="public-canvas" class="fixed inset-0 w-full h-full" style="z-index:0; pointer-events:none; opacity:0.18;"></canvas>

        <!-- ===== NAVBAR ===== -->
        <nav id="navbar" class="fixed top-0 left-0 right-0 z-40 transition-all duration-500">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex items-center justify-between py-3">
                    <a href="#" onclick="window.location.hash=''" class="flex items-center gap-3 no-underline">
                        <div class="flex items-center gap-1.5 bg-white/10 p-1.5 rounded-2xl backdrop-blur-md border border-white/20">
                            <img src="assets/images/logo-leviel.png" alt="Leviel" class="h-9 w-auto object-contain drop-shadow-md" onerror="this.style.display='none'">
                        </div>
                        <div class="hidden sm:block">
                            <div class="font-heading font-extrabold text-white text-lg leading-none">Rohkris SMANSA</div>
                            <div class="text-gold-500 text-[10px] font-bold uppercase tracking-widest">Leviel 25/26 · Batam</div>
                        </div>
                    </a>

                    <div class="hidden md:flex items-center gap-8">
                        <a href="#tentang" class="text-gray-300 hover:text-white font-medium text-sm transition-colors">Tentang</a>
                        <a href="#kegiatan" class="text-gray-300 hover:text-white font-medium text-sm transition-colors">Kegiatan</a>
                        <a href="#renungan" class="text-gray-300 hover:text-white font-medium text-sm transition-colors">Renungan</a>
                        <a href="#kontak" class="text-gray-300 hover:text-white font-medium text-sm transition-colors">Kontak</a>
                        <a href="#login" class="px-5 py-2.5 gradient-brand text-white font-bold rounded-xl text-sm hover:shadow-glow-red transition-all hover:-translate-y-0.5 flex items-center gap-2">
                            <i class="ph-bold ph-sign-in"></i> Masuk Portal
                        </a>
                    </div>

                    <button id="mobile-menu-btn" class="md:hidden p-2 text-white">
                        <i class="ph-bold ph-list text-2xl"></i>
                    </button>
                </div>
            </div>

            <!-- Mobile Menu -->
            <div id="mobile-menu" class="hidden md:hidden glass-dark border-t border-white/10 px-6 py-4 space-y-3">
                <a href="#tentang" class="block text-gray-300 hover:text-white font-medium py-2">Tentang</a>
                <a href="#kegiatan" class="block text-gray-300 hover:text-white font-medium py-2">Kegiatan</a>
                <a href="#renungan" class="block text-gray-300 hover:text-white font-medium py-2">Renungan</a>
                <a href="#kontak" class="block text-gray-300 hover:text-white font-medium py-2">Kontak</a>
                <a href="#login" class="block text-center px-5 py-3 gradient-brand text-white font-bold rounded-xl mt-2">Masuk Portal</a>
            </div>
        </nav>

        <!-- ===== HERO ===== -->
        <section class="relative min-h-screen flex items-center overflow-hidden" style="background: radial-gradient(ellipse at 30% 50%, #2d0000 0%, #0a0a0a 65%); z-index:1;">
            <!-- Animated Blobs -->
            <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-base/20 rounded-full blur-[120px] animate-blob"></div>
            <div class="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gold-500/10 rounded-full blur-[100px] animate-blob animation-delay-2000"></div>
            <div class="absolute top-1/2 left-1/2 w-64 h-64 bg-brand-700/15 rounded-full blur-[80px] animate-blob animation-delay-4000"></div>
            <!-- Grid Pattern -->
            <div class="absolute inset-0 opacity-[0.04]" style="background-image: linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px); background-size: 40px 40px;"></div>

            <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 w-full">
                <div class="max-w-4xl">
                    <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gold-500/30 bg-gold-500/10 mb-8" id="hero-badge">
                        <div class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                        <span class="text-gold-400 text-sm font-semibold">Generasi Leviel 2025/2026 Aktif</span>
                    </div>

                    <h1 class="font-heading font-black text-5xl sm:text-6xl md:text-7xl text-white leading-[1.05]" id="hero-title">
                        Bertumbuh,<br>
                        <span class="gradient-text">Bersinar</span><br>
                        untuk Kristus.
                    </h1>

                    <p class="mt-8 text-gray-400 text-lg md:text-xl max-w-2xl leading-relaxed" id="hero-sub">
                        Platform digital Kerohanian Kristen SMA Negeri 1 Batam. Mengelola pelayanan, kehadiran, dan keuangan secara transparan dan profesional.
                    </p>

                    <div class="mt-10 flex flex-wrap gap-4" id="hero-btns">
                        <a href="#login" class="flex items-center gap-2 px-8 py-4 gradient-brand text-white font-bold rounded-2xl hover:shadow-glow-red transition-all hover:-translate-y-1 text-base">
                            Akses Portal <i class="ph-bold ph-arrow-right"></i>
                        </a>
                        <a href="#tentang" class="flex items-center gap-2 px-8 py-4 glass text-white font-bold rounded-2xl hover:bg-white/20 transition-all text-base">
                            Kenali Kami <i class="ph ph-info"></i>
                        </a>
                    </div>

                    <!-- Verse Slider -->
                    <div class="mt-14 verse-banner rounded-2xl p-6 max-w-2xl" id="hero-verse">
                        <p class="text-gold-400 text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                            <i class="ph-fill ph-book-open-text"></i> Ayat Inspirasi
                        </p>
                        <div id="verse-content" style="transition: opacity 0.5s ease;">
                            <p class="text-white font-medium text-base leading-relaxed italic" id="verse-text">
                                "Aku adalah pokok anggur yang benar... Tinggallah di dalam Aku dan Aku di dalam kamu."
                            </p>
                            <p class="text-gray-500 text-sm mt-3 font-semibold" id="verse-ref">— Yohanes 15:1,4</p>
                        </div>
                    </div>
                </div>

                <!-- Stats Row -->
                <div class="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4" id="hero-stats">
                    ${[
                        { num: '150+', label: 'Anggota Aktif', icon: 'ph-users-three' },
                        { num: '10', label: 'Divisi Aktif', icon: 'ph-star' },
                        { num: 'Leviel', label: 'Gen. 2025/2026', icon: 'ph-cross' },
                        { num: 'SMANSA', label: 'Batam', icon: 'ph-map-pin' },
                    ].map(s => `
                        <div class="glass-dark rounded-2xl p-5 border border-white/8 hover-lift cursor-default">
                            <i class="ph-fill ${s.icon} text-gold-500 text-2xl mb-2 block"></i>
                            <div class="font-heading font-black text-2xl text-white">${s.num}</div>
                            <div class="text-gray-500 text-xs font-medium">${s.label}</div>
                        </div>
                    `).join('')}
                </div>
                
                <!-- Scroll indicator (Moved here to prevent overlap on small screens) -->
                <div class="mt-20 flex flex-col items-center gap-2 text-gray-500 text-xs animate-bounce w-full mx-auto">
                    <span class="uppercase tracking-widest text-[10px]">Scroll</span>
                    <i class="ph-bold ph-caret-down text-lg"></i>
                </div>
            </div>
        </section>

        <!-- ===== COUNTDOWN ===== -->
        ${nextEvent ? `
        <section class="py-10 relative overflow-hidden" style="background: linear-gradient(135deg, #3B0000 0%, #8B0000 50%, #3B0000 100%); z-index:1;">
            <div class="absolute inset-0 opacity-5" style="background-image: url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ctext x=\'50%25\' y=\'50%25\' dominant-baseline=\'middle\' text-anchor=\'middle\' font-size=\'30\' fill=\'white\'%3E✝%3C/text%3E%3C/svg%3E'); background-size:60px 60px;"></div>
            <div class="max-w-5xl mx-auto px-4 text-center relative z-10">
                <p class="text-gold-400 text-sm font-bold uppercase tracking-widest mb-3 flex items-center justify-center gap-2">
                    <i class="ph-fill ph-calendar-check"></i> Acara Terdekat
                </p>
                <h2 class="font-heading font-bold text-2xl md:text-3xl text-white mb-6">${nextEvent.title}</h2>
                <div class="flex justify-center gap-6 md:gap-10 flex-wrap">
                    ${['hari', 'jam', 'menit', 'detik'].map(unit => `
                        <div class="text-center">
                            <div id="countdown-${unit}" class="font-heading font-black text-5xl md:text-6xl text-white leading-none">--</div>
                            <div class="text-gold-400 uppercase text-xs font-bold tracking-widest mt-2">${unit}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </section>
        ` : ''}

        <!-- ===== ABOUT ===== -->
        <section id="tentang" class="py-24 relative overflow-hidden" style="background: linear-gradient(180deg, #0d0000 0%, #110808 60%, #0a0a0a 100%); z-index:1;">
            <div class="absolute top-0 left-1/4 w-96 h-96 bg-brand-base/10 rounded-full blur-[120px] pointer-events-none"></div>
            <div class="absolute bottom-0 right-1/4 w-80 h-80 bg-gold-500/6 rounded-full blur-[100px] pointer-events-none"></div>
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div class="grid lg:grid-cols-2 gap-16 items-center">
                    <div>
                        <span class="text-gold-500 font-bold text-sm uppercase tracking-widest">Tentang Kami</span>
                        <h2 class="font-heading font-black text-4xl md:text-5xl text-white mt-3 mb-6">Rohkris SMANSA<br><span class="gradient-text">Batam</span></h2>
                        <p class="text-gray-400 text-lg leading-relaxed mb-6">
                            Kerohanian Kristen (Rohkris) SMA Negeri 1 Batam adalah organisasi rohani siswa Kristen yang berkomitmen membangun iman, karakter, dan persaudaraan di lingkungan sekolah untuk Generasi Leviel (2025/2026).
                        </p>
                        <p class="text-gray-500 leading-relaxed">
                            Kami percaya bahwa setiap siswa Kristen dipanggil untuk bertumbuh secara rohani, bersinar sebagai terang, dan memberikan dampak nyata di komunitas mereka.
                        </p>
                        <div class="mt-8 flex gap-4 flex-wrap">
                            <div class="px-5 py-3 rounded-xl border border-brand-base/30 bg-brand-base/10 text-brand-400 font-bold text-sm flex items-center gap-2">
                                <i class="ph-fill ph-cross-hairs text-lg"></i> Visi: Bertumbuh &amp; Bersinar
                            </div>
                            <div class="px-5 py-3 rounded-xl border border-gold-500/30 bg-gold-500/10 text-gold-400 font-bold text-sm flex items-center gap-2">
                                <i class="ph-fill ph-rainbow text-lg"></i> Misi: Melayani dengan Tulus
                            </div>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        ${[
                            { icon: 'ph-cross', gradient: 'from-red-900/50 to-red-800/20', border: 'border-red-700/30', icon_color: 'text-red-400', title: 'Kerohanian', desc: 'Ibadah, PA, dan renungan rutin mingguan untuk pertumbuhan iman.' },
                            { icon: 'ph-users-three', gradient: 'from-blue-900/50 to-blue-800/20', border: 'border-blue-700/30', icon_color: 'text-blue-400', title: 'Persekutuan', desc: 'WE CARE: sistem kepedulian antar anggota berbasis kelas.' },
                            { icon: 'ph-star', gradient: 'from-yellow-900/50 to-yellow-800/20', border: 'border-yellow-700/30', icon_color: 'text-gold-400', title: 'Pelayanan', desc: 'Tim musik, fotografer, dan divisi acara untuk setiap ibadah.' },
                            { icon: 'ph-wallet', gradient: 'from-green-900/50 to-green-800/20', border: 'border-green-700/30', icon_color: 'text-green-400', title: 'Transparansi', desc: 'Laporan keuangan terbuka, kolekte via QRIS modern dan akuntabel.' },
                        ].map(p => `
                        <div class="p-6 rounded-2xl border ${p.border} bg-gradient-to-br ${p.gradient} backdrop-blur-sm hover-lift cursor-default transition-all duration-300 hover:scale-[1.02]">
                            <div class="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl mb-4 ${p.icon_color}">
                                <i class="ph-fill ${p.icon}"></i>
                            </div>
                            <h3 class="font-bold text-white mb-2">${p.title}</h3>
                            <p class="text-gray-400 text-sm leading-relaxed">${p.desc}</p>
                        </div>`).join('')}
                    </div>
                </div>
            </div>
        </section>

        <!-- ===== QUOTES KRISTIANI (Auto-rotating) ===== -->
        <section class="py-16 relative overflow-hidden" style="background: linear-gradient(135deg, #0a0a0a 0%, #1a0000 50%, #0a0a0a 100%); z-index:1;">
            <div class="max-w-4xl mx-auto px-4 text-center">
                <span class="text-gold-500 font-bold text-xs uppercase tracking-widest">Inspirasi Harian</span>
                <div id="quote-display" class="mt-6" style="min-height:120px; transition: opacity 0.6s ease;">
                    <p class="text-white text-xl md:text-2xl font-light italic leading-relaxed" id="quote-text">
                        "Iman tanpa perbuatan adalah mati."
                    </p>
                    <p class="text-gold-500 font-bold mt-4 text-sm" id="quote-author">— Yakobus 2:26</p>
                </div>
                <div class="flex justify-center gap-2 mt-6" id="quote-dots">
                    ${[0,1,2,3,4].map((_, i) => `<div class="quote-dot w-2 h-2 rounded-full ${i===0 ? 'bg-gold-500' : 'bg-white/20'} transition-colors"></div>`).join('')}
                </div>
            </div>
        </section>

        <!-- ===== UPCOMING EVENTS ===== -->
        <section id="kegiatan" class="py-24 relative overflow-hidden" style="background:#080808; z-index:1;">
            <div class="absolute inset-0 opacity-[0.03]" style="background-image: linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px); background-size: 40px 40px;"></div>
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div class="text-center mb-14">
                    <span class="text-gold-500 font-bold text-sm uppercase tracking-widest">Jadwal Kegiatan</span>
                    <h2 class="font-heading font-black text-4xl text-white mt-3">Acara Mendatang</h2>
                    <p class="text-gray-500 mt-3">Bergabunglah dan jadilah bagian dari setiap momen pelayanan kami.</p>
                </div>
                <div class="grid md:grid-cols-3 gap-6">
                    ${events.map(ev => {
                        const d = new Date(ev.date);
                        const typeGrad = { ibadah: 'from-red-900 to-red-800', retreat: 'from-amber-900 to-amber-800', PA: 'from-blue-900 to-blue-800', rapat: 'from-gray-800 to-gray-700' };
                        const typeBorder = { ibadah: 'border-red-700/40', retreat: 'border-amber-700/40', PA: 'border-blue-700/40', rapat: 'border-gray-600/40' };
                        const typeLabels = { ibadah: 'Ibadah', retreat: 'Retreat', PA: 'Pendalaman Alkitab', rapat: 'Rapat' };
                        const typeIcon = { ibadah: 'ph-church', retreat: 'ph-tent', PA: 'ph-book-open', rapat: 'ph-users' };
                        return `
                        <div class="rounded-3xl overflow-hidden border ${typeBorder[ev.type] || 'border-gray-700/40'} bg-gradient-to-br ${typeGrad[ev.type] || typeGrad.rapat} hover-lift group transition-all duration-300">
                            <div class="p-7">
                                <div class="flex items-start justify-between mb-5">
                                    <div class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                                        <i class="ph-fill ${typeIcon[ev.type] || 'ph-calendar'} text-white text-lg"></i>
                                    </div>
                                    <div class="text-right">
                                        <div class="font-heading font-black text-3xl text-white leading-none">${d.getDate()}</div>
                                        <div class="text-xs text-white/60 font-semibold uppercase">${d.toLocaleString('id-ID', {month:'short'})}</div>
                                    </div>
                                </div>
                                <span class="px-3 py-1 text-xs font-bold rounded-full bg-white/10 text-white/80 uppercase tracking-wider">${typeLabels[ev.type] || ev.type}</span>
                                <h3 class="font-bold text-white text-xl mt-3 mb-2 group-hover:text-gold-400 transition-colors">${ev.title}</h3>
                                <p class="text-white/50 text-sm mb-5 line-clamp-2">${ev.description}</p>
                                <div class="flex items-center gap-4 text-xs text-white/40 font-medium mb-5">
                                    <span class="flex items-center gap-1"><i class="ph-fill ph-map-pin text-gold-500"></i> ${ev.location}</span>
                                    <span class="flex items-center gap-1"><i class="ph-fill ph-users text-white/50"></i> ${ev.registeredUsers.length}/${ev.maxCapacity}</span>
                                </div>
                                <a href="#" onclick="window.location.hash='#login'" class="block text-center py-3 bg-white/10 hover:bg-white/20 text-white text-sm font-bold rounded-xl border border-white/20 transition-all">
                                    Daftar Sekarang
                                </a>
                            </div>
                        </div>`;
                    }).join('')}
                </div>
            </div>
        </section>

        <!-- ===== LEADERSHIP ===== -->
        <section id="pengurus" class="py-24 relative overflow-hidden" style="background: linear-gradient(180deg, #0a0a0a 0%, #120000 50%, #0a0a0a 100%); z-index:1;">
            <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-brand-base/8 rounded-full blur-[120px] pointer-events-none"></div>
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div class="text-center mb-14">
                    <span class="text-gold-500 font-bold text-sm uppercase tracking-widest">Kepengurusan</span>
                    <h2 class="font-heading font-black text-4xl text-white mt-3">BPH Leviel 2025/2026</h2>
                    <p class="text-gray-500 mt-3 max-w-xl mx-auto">Dipilih untuk melayani, dipercaya untuk memimpin. Segenap hati bagi Rohkris SMANSA Batam.</p>
                </div>
                <div class="flex flex-wrap justify-center gap-6">
                    ${Store.getUsers()
                        .filter(u => u.isRohkrisAnggota && !u.disabled && !['Anggota','Siswa','Admin'].includes(u.position) && u.role !== 'pembina')
                        .sort((a, b) => {
                            const order = { 'Ketua': 1, 'Wakil Ketua': 2, 'Bendahara 1': 3, 'Koordinator Divisi': 4 };
                            return (order[a.position] || 99) - (order[b.position] || 99);
                        })
                        .map(p => `
                    <div class="group hover-lift cursor-default text-center">
                        <div class="relative inline-block">
                            <div class="w-28 h-28 rounded-3xl overflow-hidden border-2 border-white/10 group-hover:border-gold-500/50 transition-all duration-300 shadow-2xl">
                                <img src="${p.avatar || AVATAR_FALLBACK}" alt="${p.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                                <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            </div>
                            <div class="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl gradient-brand flex items-center justify-center shadow-glow-red">
                                <i class="ph-bold ph-cross text-white text-xs"></i>
                            </div>
                        </div>
                        <div class="mt-5">
                            <div class="font-bold text-white text-sm group-hover:text-gold-400 transition-colors">${p.name}</div>
                            <div class="text-brand-400 text-xs font-semibold mt-1 px-3 py-1 bg-brand-base/10 rounded-full border border-brand-base/20 inline-block">${p.title}</div>
                        </div>
                    </div>
                    `).join('')}
                </div>
            </div>
        </section>


        <!-- ===== GALLERY PREVIEW ===== -->
        ${gallery.length > 0 ? `
        <section id="galeri" class="py-24" style="background:#f9fafb; z-index:1; position:relative;">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="text-center mb-14">
                    <span class="text-brand-base font-bold text-sm uppercase tracking-widest">Dokumentasi</span>
                    <h2 class="font-heading font-black text-4xl text-gray-900 mt-3">Galeri Kegiatan</h2>
                    <p class="text-gray-500 mt-3">Momen berharga dari setiap pelayanan dan kegiatan Rohkris SMANSA.</p>
                </div>
                <div class="grid md:grid-cols-3 gap-6">
                    ${gallery.map(item => `
                    <div class="gallery-card group shadow-card" onclick="window.open('${item.driveUrl}', '_blank')">
                        <img src="${item.thumbnail}" alt="${item.title}" loading="lazy" onerror="this.src='https://picsum.photos/seed/${item.id}/400/300'">
                        <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <span class="inline-block px-2 py-0.5 text-[10px] font-bold bg-brand-base text-white rounded-full mb-2 w-fit">${item.category}</span>
                            <h4 class="font-bold text-white text-sm leading-tight mb-1">${item.title}</h4>
                            <div class="flex items-center gap-1 text-gold-400 text-xs font-semibold">
                                <i class="ph-bold ph-google-drive-logo"></i> Buka di Drive
                            </div>
                        </div>
                        <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-0">
                        </div>
                    </div>
                    `).join('')}
                </div>
                <div class="text-center mt-10">
                    <a href="#" onclick="window.location.hash='#login'" class="inline-flex items-center gap-2 px-8 py-3 border-2 border-brand-base text-brand-base font-bold rounded-2xl hover:bg-brand-base hover:text-white transition-all">
                        <i class="ph-bold ph-images"></i> Lihat Semua Galeri (Login)
                    </a>
                </div>
            </div>
        </section>
        ` : ''}

        <!-- ===== RENUNGAN HARIAN (Public Preview) ===== -->
        <section id="renungan" class="py-24 relative overflow-hidden" style="background: linear-gradient(135deg, #0f0f0f 0%, #1a0000 40%, #2a0000 100%); z-index:1;">
            <div class="absolute inset-0 opacity-5" style="background: radial-gradient(circle at 20% 50%, #D4AF37, transparent 50%);"></div>
            <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div class="text-center mb-14">
                    <span class="text-gold-500 font-bold text-sm uppercase tracking-widest">Bacaan Hari Ini</span>
                    <h2 class="font-heading font-black text-4xl md:text-5xl text-white mt-3">Renungan Harian</h2>
                    <p class="text-gray-500 mt-3 text-base max-w-lg mx-auto">Santapan rohani setiap hari untuk menguatkan imanmu dalam menjalani hidup bersama Kristus.</p>
                </div>
                ${(() => {
                    const dev = Store.getTodaysDevotional();
                    if (!dev) return `<div class="text-center text-gray-500">Belum ada renungan tersedia. Login untuk melihat arsip renungan.</div>`;
                    return `
                    <div class="relative group cursor-pointer hover-lift" onclick="window.location.hash='#login'">
                        <div class="rounded-3xl border border-white/10 p-8 md:p-12 hover:border-gold-500/30 transition-all duration-300" style="background: rgba(255,255,255,0.04);">
                            <div class="flex flex-wrap items-center justify-between gap-4 mb-8">
                                <div class="flex items-center gap-3">
                                    <div class="w-12 h-12 rounded-2xl bg-gold-500/20 border border-gold-500/30 flex items-center justify-center">
                                        <i class="ph-fill ph-book-open-text text-2xl text-gold-500"></i>
                                    </div>
                                    <div>
                                        <p class="text-gold-500 text-xs font-bold uppercase tracking-widest">Renungan Harian</p>
                                        <p class="text-gray-500 text-xs">${new Date(dev.date + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
                                    </div>
                                </div>
                                <span class="px-3 py-1 rounded-full bg-red-900/30 border border-red-800/30 text-red-400 text-xs font-bold">${dev.category}</span>
                            </div>
                            <h3 class="font-heading font-black text-2xl md:text-3xl text-white mb-5">${dev.title}</h3>
                            <div class="bg-white/6 rounded-2xl p-5 border border-white/8 mb-6">
                                <p class="text-gold-400 text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2"><i class="ph-fill ph-cross"></i> ${dev.verse}</p>
                                <p class="text-white text-base italic font-light leading-relaxed">${dev.verseText}</p>
                            </div>
                            <p class="text-gray-400 leading-relaxed line-clamp-3">${dev.content.split('\n\n')[0]}</p>
                            <div class="mt-6 flex items-center gap-3 text-gold-500 font-bold text-sm group-hover:gap-4 transition-all">
                                <span>Baca renungan lengkap</span>
                                <i class="ph-bold ph-arrow-right"></i>
                            </div>
                        </div>
                    </div>`;
                })()}
            </div>
        </section>


        <!-- ===== KONTAK & LOKASI ===== -->
        <section id="kontak" class="py-24 relative" style="background: linear-gradient(180deg, #0a0a0a, #111); z-index:1;">
            <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="text-center mb-14">
                    <span class="text-gold-500 font-bold text-sm uppercase tracking-widest">Hubungi Kami</span>
                    <h2 class="font-heading font-black text-4xl md:text-5xl text-white mt-3">Kontak &amp; Lokasi</h2>
                </div>
                <div class="grid md:grid-cols-2 gap-8">
                    <!-- Contact Info -->
                    <div class="space-y-6">
                        <div class="glass-dark rounded-2xl p-6 border border-white/8">
                            <p class="text-gold-500 font-bold text-xs uppercase tracking-widest mb-4">Informasi Kontak</p>
                            <div class="space-y-4">
                                <div class="flex items-start gap-4">
                                    <div class="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center flex-shrink-0"><i class="ph-fill ph-map-pin text-white text-lg"></i></div>
                                    <div>
                                        <p class="text-white font-semibold text-sm">Lokasi</p>
                                        <p class="text-gray-400 text-sm mt-0.5">${config.schoolName || 'SMA Negeri 1 Batam'}<br>${config.location || ''}</p>
                                    </div>
                                </div>
                                <div class="flex items-start gap-4">
                                    <div class="w-10 h-10 rounded-xl bg-green-600/80 flex items-center justify-center flex-shrink-0"><i class="ph-fill ph-whatsapp-logo text-white text-lg"></i></div>
                                    <div>
                                        <p class="text-white font-semibold text-sm">WhatsApp</p>
                                        <a href="tel:${(config.contactPhone || '').replace(/\\D/g, '')}" class="text-green-400 text-sm hover:text-green-300 transition-colors">${config.contactPhone || ''}</a>
                                    </div>
                                </div>
                                <div class="flex items-start gap-4">
                                    <div class="w-10 h-10 rounded-xl bg-purple-600/80 flex items-center justify-center flex-shrink-0"><i class="ph-fill ph-instagram-logo text-white text-lg"></i></div>
                                    <div>
                                        <p class="text-white font-semibold text-sm">Instagram</p>
                                        <a href="https://instagram.com/${(config.instagramHandle || '').replace('@', '')}" target="_blank" class="text-purple-400 text-sm hover:text-purple-300 transition-colors">${config.instagramHandle || ''}</a>
                                    </div>
                                </div>
                                <div class="flex items-start gap-4">
                                    <div class="w-10 h-10 rounded-xl bg-blue-600/80 flex items-center justify-center flex-shrink-0"><i class="ph-fill ph-envelope text-white text-lg"></i></div>
                                    <div>
                                        <p class="text-white font-semibold text-sm">Email</p>
                                        <a href="mailto:${config.contactEmail || ''}" class="text-blue-400 text-sm hover:text-blue-300 transition-colors">${config.contactEmail || ''}</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="glass-dark rounded-2xl p-6 border border-white/8">
                            <p class="text-gold-500 font-bold text-xs uppercase tracking-widest mb-3">Jadwal Ibadah Rutin</p>
                            <div class="flex items-center gap-3">
                                <i class="ph-fill ph-clock text-brand-base text-2xl"></i>
                                <div>
                                    <p class="text-white font-semibold">${config.worshipDay || 'Setiap Hari Jumat'}</p>
                                    <p class="text-gray-400 text-sm">${config.worshipTime || 'Pukul 07.00 WIB · GSG HKBP Palmarum'}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <!-- Maps -->
                    <div class="rounded-3xl overflow-hidden border border-white/10 shadow-2xl h-80 md:h-auto relative bg-[#0a0a0a]">
                        ${(() => {
                            let mapsUrl = config.mapsEmbedUrl || 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1994.4!2d103.9507!3d1.1144!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31d989e1d0e2b0a7%3A0x1234567890abcdef!2sSMA%20Negeri%201%20Batam!5e0!3m2!1sen!2sid!4v1700000000000!5m2!1sen!2sid';
                            if (mapsUrl.includes('<iframe')) {
                                const match = mapsUrl.match(/src=["']([^"']+)["']/);
                                if (match) mapsUrl = match[1];
                            }
                            
                            if (mapsUrl.includes('/embed') || mapsUrl.includes('output=embed')) {
                                return `
                                <iframe
                                    src="${mapsUrl}"
                                    width="100%" height="100%" style="border:0; min-height: 320px; position:absolute; top:0; left:0; width:100%; height:100%;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade">
                                </iframe>
                                `;
                            } else {
                                // Auto-generate an embed using the school's name and location as query
                                const query = encodeURIComponent((config.schoolName || 'SMA Negeri 1 Batam') + ' ' + (config.location || 'Batam'));
                                const fallbackEmbed = `https://maps.google.com/maps?q=${query}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
                                return `
                                <iframe
                                    src="${fallbackEmbed}"
                                    width="100%" height="100%" style="border:0; min-height: 320px; position:absolute; top:0; left:0; width:100%; height:100%;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade">
                                </iframe>
                                <div class="absolute bottom-2 left-2 right-2 bg-black/60 backdrop-blur-md rounded-lg p-2 flex items-center justify-between text-xs border border-white/10">
                                    <span class="text-white font-medium flex items-center gap-1"><i class="ph-fill ph-info text-gold-500"></i> Otorotasi Preview Maps</span>
                                    <a href="${mapsUrl}" target="_blank" class="text-brand-400 hover:text-brand-300 font-bold">Buka Link Asli &rarr;</a>
                                </div>
                                `;
                            }
                        })()}
                    </div>
                </div>
            </div>
        </section>

        <!-- ===== FAQ ===== -->
        <section class="py-24 relative overflow-hidden" style="background:#0a0a0a; z-index:1;">

            <div class="absolute inset-0 opacity-5" style="background: radial-gradient(circle at 60% 50%, #8B0000, transparent 60%);"></div>
            <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div class="text-center mb-14">
                    <span class="text-gold-500 font-bold text-sm uppercase tracking-widest">FAQ</span>
                    <h2 class="font-heading font-black text-4xl text-white mt-3">Pertanyaan Umum</h2>
                </div>
                <div class="space-y-3" id="faq-container">
                    ${[
                        { q: 'Siapa yang bisa bergabung ke Rohkris SMANSA?', a: 'Seluruh siswa Kristen SMA Negeri 1 Batam yang terdaftar sebagai anggota aktif di sekolah. Akun portal dibuat oleh Admin.' },
                        { q: 'Kapan ibadah rutin Rohkris diadakan?', a: 'Ibadah rutin diadakan setiap hari Jumat pukul 11.30 WIB di Ruang AVA, setelah jam pelajaran terakhir selesai.' },
                        { q: 'Bagaimana cara mendaftar ke portal ini?', a: 'Akun dibuat oleh Admin Rohkris. Hubungi Ketua atau salah satu BPH untuk mendapatkan akses login Anda.' },
                        { q: 'Apa itu Sistem WE CARE?', a: 'WE CARE adalah sistem pendataan kehadiran berbasis kelas. Setiap kelas memiliki PJ yang bertugas mencatat absensi anggota Rohkris setelah setiap ibadah.' },
                        { q: 'Apakah siswa non-anggota rohkris bisa login?', a: 'Ya! Siswa Kristen SMANSA yang belum menjadi anggota rohkris dapat login dan melihat jadwal kegiatan serta menyampaikan kritik & saran melalui portal khusus siswa umum.' },
                    ].map((item, i) => `
                    <div class="faq-item glass-dark rounded-2xl overflow-hidden border border-white/5">
                        <button class="faq-btn w-full text-left px-6 py-5 flex items-center justify-between gap-4 text-white font-semibold hover:text-gold-400 transition-colors" data-index="${i}">
                            <span>${item.q}</span>
                            <i class="ph-bold ph-caret-down text-gold-500 transition-transform flex-shrink-0 faq-icon"></i>
                        </button>
                        <div class="faq-content hidden px-6 pb-5 text-gray-400 text-sm leading-relaxed">
                            ${item.a}
                        </div>
                    </div>
                    `).join('')}
                </div>
            </div>
        </section>

        <!-- ===== KRITIK & SARAN (Publik) ===== -->
        <section class="py-20 relative overflow-hidden" style="background: linear-gradient(135deg, #1a0000 0%, #2d0000 40%, #1a0000 100%); z-index:1;">
            <div class="absolute inset-0 opacity-[0.04]" style="background-image: url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ctext x=\'50%25\' y=\'50%25\' dominant-baseline=\'middle\' text-anchor=\'middle\' font-size=\'30\' fill=\'white\'%3E✝%3C/text%3E%3C/svg%3E'); background-size:60px 60px;"></div>
            <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-base/20 rounded-full blur-[100px] pointer-events-none"></div>
            <div class="max-w-3xl mx-auto px-4 text-center relative z-10">
                <div class="w-16 h-16 rounded-2xl gradient-brand flex items-center justify-center text-3xl text-white mx-auto mb-6 shadow-glow-red">
                    <i class="ph-fill ph-envelope-simple-open"></i>
                </div>
                <span class="text-gold-500 font-bold text-xs uppercase tracking-widest">Suara Siswa</span>
                <h2 class="font-heading font-black text-4xl md:text-5xl text-white mt-3 mb-4">Kritik &amp; Saran</h2>
                <p class="text-gray-400 mb-10 text-lg max-w-xl mx-auto leading-relaxed">Suaramu penting untuk kemajuan Rohkris SMANSA. Setiap aspirasi didengar langsung oleh pembina dan pengurus inti.</p>
                <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <a href="#" onclick="window.location.hash='#login'" class="inline-flex items-center gap-3 px-10 py-4 gradient-brand text-white font-bold rounded-2xl hover:shadow-glow-red transition-all hover:-translate-y-1 text-base">
                        <i class="ph-bold ph-paper-plane-tilt"></i> Sampaikan Aspirasimu
                    </a>
                </div>
            </div>
        </section>

        <!-- ===== FOOTER ===== -->
        <footer class="relative" style="background:#050505; z-index:1;">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <!-- CTA Row -->
                <div class="verse-banner rounded-3xl p-10 mb-16 text-center">
                    <p class="text-gold-400 text-sm font-bold uppercase tracking-widest mb-3">Bergabunglah Bersama Kami</p>
                    <h2 class="font-heading font-black text-3xl md:text-4xl text-white mb-4">Sudah Punya Akun?</h2>
                    <p class="text-gray-400 mb-8">Masuk ke portal untuk melihat jadwal, mendaftar kegiatan, dan berinteraksi dengan komunitas Rohkris.</p>
                    <a href="#" onclick="window.location.hash='#login'" class="inline-flex items-center gap-2 px-10 py-4 gradient-brand text-white font-bold rounded-2xl hover:shadow-glow-red transition-all hover:-translate-y-1 text-base">
                        Masuk Sekarang <i class="ph-bold ph-arrow-right"></i>
                    </a>
                </div>

                <div class="flex flex-col md:flex-row justify-between items-center gap-6 border-t border-white/5 pt-8">
                    <div class="flex items-center gap-3">
                        <div class="flex items-center gap-1.5">
                            <img src="assets/images/logo-leviel.png" alt="Leviel" class="h-10 w-auto object-contain" onerror="this.style.display='none'">
                        </div>
                        <div>
                            <div class="text-white font-bold text-sm leading-tight">Rohkris SMANSA Batam</div>
                            <div class="text-gray-500 text-[10px] font-bold tracking-widest uppercase">Leviel 2025/2026</div>
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-6 text-gray-500 text-sm justify-center">
                        <a href="#renungan" class="hover:text-white transition-colors">Renungan</a>
                        <a href="#kontak" class="hover:text-white transition-colors">Kontak</a>
                        <a href="https://instagram.com/${(config.instagramHandle || '@rohkristsmansa').replace('@', '')}" target="_blank" class="hover:text-white transition-colors flex items-center gap-1">
                            <i class="ph-fill ph-instagram-logo"></i> ${config.instagramHandle || '@rohkristsmansa'}
                        </a>
                    </div>
                    <p class="text-gray-600 text-sm">© 2026 Rohkris SMANSA Batam. Dibangun dengan ❤️ untuk pelayanan.</p>
                </div>
            </div>
        </footer>
        `;
    },

    getCountdown(dateStr) {
        const target = new Date(dateStr);
        const now = new Date();
        const diff = target - now;
        if (diff <= 0) return null;
        return {
            days: Math.floor(diff / (1000*60*60*24)),
            hours: Math.floor((diff % (1000*60*60*24)) / (1000*60*60)),
            minutes: Math.floor((diff % (1000*60*60)) / (1000*60)),
            seconds: Math.floor((diff % (1000*60)) / 1000),
        };
    },

    async afterRender() {
        this._intervals = [];
        this._animFrame = null;

        // Canvas Particles
        this._initCanvas();

        // Navbar scroll
        const navbar = document.getElementById('navbar');
        const onScroll = () => {
            if (window.scrollY > 60) {
                navbar.classList.add('glass-dark', 'shadow-lg');
            } else {
                navbar.classList.remove('glass-dark', 'shadow-lg');
            }
        };
        window.addEventListener('scroll', onScroll);
        this._scrollHandler = onScroll;

        // Mobile menu
        document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
            document.getElementById('mobile-menu').classList.toggle('hidden');
        });

        // FAQ Accordion
        document.querySelectorAll('.faq-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const content = btn.nextElementSibling;
                const icon = btn.querySelector('.faq-icon');
                const isOpen = !content.classList.contains('hidden');
                document.querySelectorAll('.faq-content').forEach(c => c.classList.add('hidden'));
                document.querySelectorAll('.faq-icon').forEach(ic => ic.classList.remove('rotate-180'));
                if (!isOpen) {
                    content.classList.remove('hidden');
                    icon.classList.add('rotate-180');
                }
            });
        });

        // Countdown
        const evData = Store.getPublicEvents();
        if (evData.length > 0) {
            const nextE = evData[0];
            const tick = () => {
                const c = this.getCountdown(nextE.date);
                if (!c) return;
                const set = (id, val) => { const el = document.getElementById(`countdown-${id}`); if (el) el.textContent = String(val).padStart(2, '0'); };
                set('hari', c.days); set('jam', c.hours); set('menit', c.minutes); set('detik', c.seconds);
            };
            tick();
            this._intervals.push(setInterval(tick, 1000));
        }

        // GSAP Animations
        if (typeof gsap !== 'undefined') {
            gsap.fromTo('#hero-badge', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' });
            gsap.fromTo('#hero-title', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, delay: 0.1, ease: 'power3.out' });
            gsap.fromTo('#hero-sub',   { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, delay: 0.3, ease: 'power3.out' });
            gsap.fromTo('#hero-btns',  { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, delay: 0.45, ease: 'power3.out' });
            gsap.fromTo('#hero-verse', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, delay: 0.6, ease: 'power3.out' });
            gsap.fromTo('#hero-stats', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, delay: 0.75, ease: 'power3.out' });
        }

        // Verse Slider
        const verses = [
            { text: '"Aku adalah pokok anggur yang benar... Tinggallah di dalam Aku dan Aku di dalam kamu."', ref: 'Yohanes 15:1,4' },
            { text: '"Segala perkara dapat kutanggung di dalam Dia yang memberi kekuatan kepadaku."', ref: 'Filipi 4:13' },
            { text: '"Sebab Aku ini mengetahui rancangan-rancangan apa yang ada pada-Ku mengenai kamu... yaitu rancangan damai sejahtera."', ref: 'Yeremia 29:11' },
            { text: '"Karena begitu besar kasih Allah akan dunia ini, sehingga Ia telah mengaruniakan Anak-Nya yang tunggal."', ref: 'Yohanes 3:16' },
            { text: '"Janganlah hendaknya kamu kuatir tentang apapun juga, tetapi nyatakanlah dalam segala hal keinginanmu kepada Allah."', ref: 'Filipi 4:6' },
            { text: '"Kuatkan dan teguhkanlah hatimu, janganlah takut dan jangan gemetar karena mereka, sebab TUHAN, Allahmu, Dialah yang berjalan menyertai engkau."', ref: 'Ulangan 31:6' },
        ];
        let vIdx = 0;
        const vTextEl = document.getElementById('verse-text');
        const vRefEl = document.getElementById('verse-ref');
        const vContainer = document.getElementById('verse-content');
        if (vTextEl && vRefEl && vContainer) {
            this._intervals.push(setInterval(() => {
                vContainer.style.opacity = '0';
                setTimeout(() => {
                    vIdx = (vIdx + 1) % verses.length;
                    vTextEl.textContent = verses[vIdx].text;
                    vRefEl.textContent = '— ' + verses[vIdx].ref;
                    vContainer.style.opacity = '1';
                }, 500);
            }, 8000));
        }

        // Christian Quotes Rotator
        const quotes = [
            { text: '"Iman tanpa perbuatan adalah mati."', author: '— Yakobus 2:26' },
            { text: '"Bagi orang yang mengasihi Allah, segala sesuatu pada akhirnya bekerja bersama-sama untuk mendatangkan kebaikan."', author: '— Roma 8:28' },
            { text: '"Jadilah kuat dan berani. Jangan takut atau putus asa, sebab Tuhan menyertaimu ke mana pun kamu pergi."', author: '— Yosua 1:9' },
            { text: '"TUHAN adalah gembalaku, takkan kekurangan aku."', author: '— Mazmur 23:1' },
            { text: '"Kasihilah sesamamu manusia seperti dirimu sendiri."', author: '— Matius 22:39' },
        ];
        let qIdx = 0;
        const qTextEl = document.getElementById('quote-text');
        const qAuthorEl = document.getElementById('quote-author');
        const qDisplay = document.getElementById('quote-display');
        const qDots = document.querySelectorAll('.quote-dot');
        if (qTextEl && qAuthorEl) {
            const updateQuote = (idx) => {
                qDisplay.style.opacity = '0';
                setTimeout(() => {
                    qTextEl.textContent = quotes[idx].text;
                    qAuthorEl.textContent = quotes[idx].author;
                    qDots.forEach((d, i) => {
                        d.classList.toggle('bg-gold-500', i === idx);
                        d.classList.toggle('bg-white/20', i !== idx);
                    });
                    qDisplay.style.opacity = '1';
                }, 400);
            };
            this._intervals.push(setInterval(() => {
                qIdx = (qIdx + 1) % quotes.length;
                updateQuote(qIdx);
            }, 7000));
        }
    },

    _initCanvas() {
        const canvas = document.getElementById('public-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
        resize();
        window.addEventListener('resize', resize);

        const crosses = Array.from({ length: 25 }, () => ({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            size: 6 + Math.random() * 14,
            speed: 0.2 + Math.random() * 0.5,
            opacity: 0.05 + Math.random() * 0.2,
            drift: (Math.random() - 0.5) * 0.4,
        }));

        const drawFrame = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            crosses.forEach(p => {
                ctx.save();
                ctx.globalAlpha = p.opacity;
                ctx.fillStyle = '#D4AF37';
                ctx.translate(p.x, p.y);
                const s = p.size;
                ctx.fillRect(-s * 0.4, -s * 1.2, s * 0.8, s * 2.4);
                ctx.fillRect(-s * 1.2, -s * 0.3, s * 2.4, s * 0.6);
                ctx.restore();
                p.y -= p.speed;
                p.x += p.drift;
                if (p.y < -40) { p.y = canvas.height + 40; p.x = Math.random() * canvas.width; }
            });
            this._animFrame = requestAnimationFrame(drawFrame);
        };
        drawFrame();
    },

    cleanup() {
        this._intervals.forEach(id => clearInterval(id));
        if (this._animFrame) cancelAnimationFrame(this._animFrame);
        if (this._scrollHandler) window.removeEventListener('scroll', this._scrollHandler);
    }
};

export default PublicView;
