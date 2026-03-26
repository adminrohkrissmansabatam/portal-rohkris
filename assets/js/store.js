/**
 * Rohkris SMANSA - Mock Store v4.0
 * Phase 4: Gallery, Schedules, Feedback, Pembina support
 */

import SheetsAPI from './api/sheets.js';
import WhatsAppAPI from './api/waha.js';

const Store = {
    _safeParse(key, fallback = []) {
        try {
            const data = localStorage.getItem(key);
            if (!data) return fallback;
            const parsed = JSON.parse(data);
            return parsed === null ? fallback : parsed;
        } catch (e) {
            console.warn(`Store: Parsing error for key "${key}"`, e);
            return fallback;
        }
    },

    async init() {
        // Always try to sync from remote first for fresh login data
        try {
            const remoteUsers = await SheetsAPI.getUsers();
            if (remoteUsers && Array.isArray(remoteUsers)) {
                console.log('✅ Data synced from Google Sheets');
                localStorage.setItem('rohkris_users', JSON.stringify(remoteUsers));
                const { default: Auth } = await import('./auth.js');
                if (Auth.isAuthenticated()) Auth.refreshSession();
            }
        } catch (e) {
            console.warn('⚠️ Remote sync failed, using local data');
        }

        // Seed DB if not initialized
        if (!localStorage.getItem('rohkris_initialized_v6')) {
            await this.seedDatabase();
            localStorage.setItem('rohkris_initialized_v6', 'true');
        }

        // FEATURE: Ensure "Ibadah Budi Pekerti" is present for tomorrow's countdown (2026-03-20)
        let evs = this.getEvents();
        if (!evs.find(e => e.title === 'Ibadah Budi Pekerti')) {
            evs.push({ id: Date.now(), title: 'Ibadah Budi Pekerti', date: '2026-03-20T07:00:00', endDate: null, type: 'ibadah', location: 'GSG HKBP Palmarum', description: 'Ibadah rutin mingguan untuk meningkatkan budi pekerti seluruh anggota Rohkris SMANSA.', organizer: 'BPH', registeredUsers: [], maxCapacity: 200, isPublic: true });
            localStorage.setItem('rohkris_events', JSON.stringify(evs));
        }
    },

    async seedDatabase() {
        // --- Users: Fetch from external JSON file ---
        try {
            const response = await fetch('./assets/data/users.json');
            if (!response.ok) throw new Error('HTTP ' + response.status);
            const users = await response.json();
            localStorage.setItem('rohkris_users', JSON.stringify(users));
        } catch (err) {
            console.error('Failed to load users.json:', err);
            const fallback = [
                { id: 1, username: 'admin_rohkris', password: 'adminwebrkleviel26', role: 'admin', name: 'Admin Utama', position: 'Admin', division: 'BPH', class: null, isWeCare: false, wecareClass: null, isRohkrisAnggota: true, title: 'Developer Portal', avatar: '', phone: '08123456789', email: 'admin@rohkris.org', joinYear: 2025, disabled: false },
                { id: 11, username: 'pak_budi', password: 'pembina2026', role: 'pembina', name: 'Budi Santoso, S.Pd.', position: 'Pembina', division: 'Pembina', class: null, isWeCare: false, wecareClass: null, isRohkrisAnggota: true, title: 'Pembina Rohkris SMANSA', avatar: '', phone: '08901234567', email: 'budi.santoso@sman1batam.sch.id', joinYear: 2020, disabled: false },
            ];
            localStorage.setItem('rohkris_users', JSON.stringify(fallback));
        }

        // --- Students Dictionary (for We Care attendance) ---
        if (!localStorage.getItem('rohkris_students')) {
            const students = [
                { id: 101, name: 'Michael Chen', class: 'XI-1' },
                { id: 102, name: 'Jessica Margaretha', class: 'XI-1' },
                { id: 103, name: 'Kevin Sanjaya', class: 'XI-1' },
                { id: 104, name: 'Grace Natalia', class: 'XI-1' },
                { id: 105, name: 'Roni Pasanghan', class: 'XI-1' },
                { id: 106, name: 'Olivia Putri', class: 'XI-1' },
                { id: 201, name: 'Stefanus Budi', class: 'XI-2' },
                { id: 202, name: 'Christina Lim', class: 'XI-2' },
                { id: 203, name: 'Andreas Sitorus', class: 'XI-2' },
                { id: 204, name: 'Yolanda Simanjuntak', class: 'XI-2' },
            ];
            localStorage.setItem('rohkris_students', JSON.stringify(students));
        }

        // --- Helper for Dynamic Dates ---
        const today = new Date();
        const getNextDayStr = (dayOfWeek, weeksAhead = 0) => {
            const resultDate = new Date(today);
            resultDate.setDate(today.getDate() + (dayOfWeek + 7 - today.getDay()) % 7 + (weeksAhead * 7));
            return resultDate.toISOString().split('T')[0];
        };

        // --- Events ---
        if (!localStorage.getItem('rohkris_events')) {
            const nextFriday = getNextDayStr(5); // 5 = Friday
            const nextSat = getNextDayStr(6); // 6 = Saturday
            const nextWednesday = getNextDayStr(3); // 3 = Wednesday
            const nextMonth = getNextDayStr(5, 4); // 4 weeks ahead
            
            const events = [
                { id: 2, title: 'Rapat BPH Bulanan', date: nextSat + 'T15:00:00', endDate: null, type: 'rapat', location: 'Selter Bawah', description: 'Rapat evaluasi bulanan dan perencanaan kegiatan April.', organizer: 'Admin', registeredUsers: [], maxCapacity: 20, isPublic: false },
                { id: 3, title: 'Retreat Rohkris Leviel', date: '2026-06-20T08:00:00', endDate: '2026-06-22T15:00:00', type: 'retreat', location: 'Bukit Senyum, Batam', description: 'Retreat tahunan Rohkris Leviel 25/26. Tema: "Tumbuh Bersama dalam Firman". Daftarkan dirimu sekarang!', organizer: 'Div. Acara', registeredUsers: [], maxCapacity: 80, isPublic: true },
                { id: 4, title: 'Pendalaman Alkitab Siklus II', date: nextFriday + 'T15:00:00', endDate: null, type: 'PA', location: 'Kelas XII-IPA-1', description: 'Pendalaman Alkitab siklus kedua. Membawa Alkitab masing-masing.', organizer: 'Div. Kerohanian', registeredUsers: [], maxCapacity: 30, isPublic: true },
            ];
            localStorage.setItem('rohkris_events', JSON.stringify(events));
        }

        // --- Finances ---
        if (!localStorage.getItem('rohkris_finances')) {
            const finances = [
                { id: 1, date: '2026-03-01', desc: 'Saldo Awal Bulan Maret', amount: 2500000, type: 'income', category: 'Saldo', createdBy: 1 },
                { id: 2, date: '2026-03-06', desc: 'Kolekte Ibadah Jumat (06/03)', amount: 450000, type: 'income', category: 'Kolekte', createdBy: 1 },
                { id: 3, date: '2026-03-08', desc: 'Pembelian Air Mineral (2 Dus)', amount: 100000, type: 'expense', category: 'Konsumsi', createdBy: 1 },
                { id: 4, date: '2026-03-13', desc: 'Kolekte Ibadah Jumat (13/03)', amount: 380000, type: 'income', category: 'Kolekte', createdBy: 1 },
                { id: 5, date: '2026-03-10', desc: 'Pembelian ATK (Spidol, Kertas)', amount: 75000, type: 'expense', category: 'Perlengkapan', createdBy: 1 },
            ];
            localStorage.setItem('rohkris_finances', JSON.stringify(finances));
        }

        // --- Tasks ---
        if (!localStorage.getItem('rohkris_tasks')) {
            const tasks = [
                { id: 1, title: 'Mencari pembicara untuk Retreat', division: 'Div. Acara', status: 'todo', dueDate: '2026-04-01', priority: 'high', assignee: 'Tim Acara', progress: 0, description: 'Hubungi minimal 3 calon pembicara untuk retreat Juni.' },
                { id: 2, title: 'Cek sound system AVA', division: 'Div. Perlengkapan', status: 'todo', dueDate: '2026-03-25', priority: 'medium', assignee: 'Kevin', progress: 45, description: 'Pastikan mikrofon dan speaker AVA berfungsi optimal.' },
                { id: 3, title: 'Buat poster pendaftaran Retreat', division: 'Div. Humas', status: 'done', dueDate: '2026-03-10', priority: 'high', assignee: 'Grace', progress: 100, description: 'Desain poster untuk dipublikasi di Instagram.' },
                { id: 4, title: 'Follow up sponsorship ke gereja', division: 'Div. Dana', status: 'todo', dueDate: '2026-04-01', priority: 'high', assignee: 'Admin', progress: 20, description: 'Ajukan proposal sponsorship kepada 3 gereja mitra.' },
                { id: 5, title: 'Siapkan materi PA Siklus II', division: 'Div. Kerohanian', status: 'inprogress', dueDate: '2026-03-25', priority: 'medium', assignee: 'David', progress: 60, description: 'Buat panduan PA berdasarkan kitab Yohanes pasal 15.' },
            ];
            localStorage.setItem('rohkris_tasks', JSON.stringify(tasks));
        }

        // --- Attendance Records (Class based WE CARE) ---
        if (!localStorage.getItem('rohkris_attendance')) {
            const attendance = [
                { id: 1, date: '2026-03-06', class: 'XI-1', presentIds: [101, 102, 103, 104], absentIds: [105, 106], submittedBy: 5 },
                { id: 2, date: '2026-03-13', class: 'XI-1', presentIds: [101, 102, 103, 105, 106], absentIds: [104], submittedBy: 5 },
            ];
            localStorage.setItem('rohkris_attendance', JSON.stringify(attendance));
        }

        // --- Personal Church Attendance (QR Code) ---
        if (!localStorage.getItem('rohkris_church_attendance')) {
            localStorage.setItem('rohkris_church_attendance', JSON.stringify([]));
        }

        // --- Announcements ---
        if (!localStorage.getItem('rohkris_announcements')) {
            const announcements = [
                { id: 1, title: 'Ibadah Jumat 20 Maret - WAJIB HADIR', content: 'Seluruh anggota Rohkris diwajibkan hadir pada ibadah Jumat tanggal 20 Maret 2026. Kita akan ada sharing spesial dari alumni Rohkris batch 2024 yang sudah kuliah. Jangan sampai absen ya! Shalom 🙏', category: 'Penting', author: 'David Alexander', createdAt: '2026-03-17T09:00:00', isPinned: true, readBy: [] },
                { id: 2, title: 'Pendaftaran Retreat Leviel Sudah Dibuka!', content: 'Heyy anggota Rohkris! Retreat Leviel 25/26 sudah resmi dibuka pendaftarannya. Tema tahun ini adalah "Tumbuh Bersama dalam Firman". Tempat terbatas hanya 80 orang, jadi segera daftar ya!', category: 'Kegiatan', author: 'Div. Acara', createdAt: '2026-03-15T14:00:00', isPinned: false, readBy: [] },
                { id: 3, title: 'Jadwal Piket Musik Bulan Maret', content: 'Berikut adalah jadwal piket tim musik untuk bulan Maret 2026. Pastikan hadir 30 menit sebelum ibadah dimulai untuk soundcheck.', category: 'Jadwal', author: 'Div. Musik', createdAt: '2026-03-14T10:00:00', isPinned: false, readBy: [] },
            ];
            localStorage.setItem('rohkris_announcements', JSON.stringify(announcements));
        }

        // --- Prayer Requests ---
        if (!localStorage.getItem('rohkris_prayers')) {
            const prayers = [
                { id: 1, userId: 6, name: 'Michael Chen', request: 'Doakan UN saya ya, butuh kekuatan dan kebijaksanaan dari Tuhan.', isAnonymous: false, createdAt: '2026-03-10T08:00:00' },
                { id: 2, userId: null, name: 'Anonim', request: 'Doakan keluarga saya yang sedang menghadapi cobaan berat. Kiranya Tuhan memberikan kekuatan.', isAnonymous: true, createdAt: '2026-03-14T15:00:00' },
            ];
            localStorage.setItem('rohkris_prayers', JSON.stringify(prayers));
        }

        // --- Gallery (NEW in Phase 4) ---
        if (!localStorage.getItem('rohkris_gallery')) {
            const gallery = [
                { id: 1, title: 'Ibadah Jumat Spesial - Maret 2026', driveUrl: 'https://drive.google.com/drive/folders/example1', thumbnail: 'https://picsum.photos/seed/ibadah1/400/300', description: 'Dokumentasi ibadah Jumat 13 Maret 2026 dengan tema Kasih yang Melimpah.', category: 'Ibadah', addedBy: 7, addedAt: '2026-03-14T10:00:00' },
                { id: 2, title: 'Latihan Musik Tim Rohkris', driveUrl: 'https://drive.google.com/drive/folders/example2', thumbnail: 'https://picsum.photos/seed/musik1/400/300', description: 'Sesi latihan band dan choir untuk persiapan ibadah bulan Maret.', category: 'Dokumentasi', addedBy: 8, addedAt: '2026-03-12T16:00:00' },
                { id: 3, title: 'Rapat Perdana BPH Leviel 25/26', driveUrl: 'https://drive.google.com/drive/folders/example3', thumbnail: 'https://picsum.photos/seed/rapat1/400/300', description: 'Foto-foto rapat perdana BPH di awal kepengurusan Leviel 2025/2026.', category: 'Rapat', addedBy: 1, addedAt: '2026-03-01T12:00:00' },
            ];
            localStorage.setItem('rohkris_gallery', JSON.stringify(gallery));
        }

        // --- Service Schedules / Piket (NEW in Phase 4) ---
        if (!localStorage.getItem('rohkris_schedules')) {
            const schedules = [
                {
                    id: 1,
                    division: 'Musik',
                    eventDate: '2026-03-20',
                    eventTitle: 'Ibadah Jumat 20 Maret',
                    roles: [
                        { role: 'Worship Leader', personName: 'Kevin Sanjaya', personId: 8 },
                        { role: 'Gitaris 1', personName: 'Andreas Sitorus', personId: 10 },
                        { role: 'Gitaris 2', personName: 'Michael Chen', personId: 6 },
                        { role: 'Keyboardist', personName: 'Grace Natalia', personId: 7 },
                        { role: 'Drummer', personName: 'David Alexander', personId: 2 },
                        { role: 'Vocalist 1', personName: 'Sarah Wijaya', personId: 3 },
                        { role: 'Vocalist 2', personName: 'Jessica Margaretha', personId: 9 },
                    ],
                    submittedBy: 8,
                    createdAt: '2026-03-15T09:00:00'
                },
                {
                    id: 2,
                    division: 'Praise & Worship',
                    eventDate: '2026-03-20',
                    eventTitle: 'Ibadah Jumat 20 Maret',
                    roles: [
                        { role: 'Pemimpin Pujian', personName: 'Andreas Sitorus', personId: 10 },
                        { role: 'Doa Pembuka', personName: 'Sarah Wijaya', personId: 3 },
                        { role: 'Firman', personName: 'David Alexander', personId: 2 },
                        { role: 'Doa Penutup', personName: 'Wangelina Sari', personId: 5 },
                    ],
                    submittedBy: 10,
                    createdAt: '2026-03-15T10:00:00'
                },
                {
                    id: 3,
                    division: 'Humas',
                    eventDate: '2026-03-20',
                    eventTitle: 'Ibadah Jumat 20 Maret',
                    roles: [
                        { role: 'Penerima Tamu', personName: 'Bunga Lestari', personId: 11 },
                        { role: 'Penerima Tamu', personName: 'Reza Rahadian', personId: 12 },
                        { role: 'Perekap Presensi', personName: 'Chelsea Islan', personId: 13 },
                    ],
                    submittedBy: 11,
                    createdAt: '2026-03-16T08:30:00'
                },
                {
                    id: 4,
                    division: 'Multimedia',
                    eventDate: '2026-03-20',
                    eventTitle: 'Ibadah Jumat 20 Maret',
                    roles: [
                        { role: 'Operator LCD/PPT', personName: 'Nicholas Saputra', personId: 14 },
                        { role: 'Operator Sound', personName: 'Iqbaal Ramadhan', personId: 15 },
                        { role: 'Fotografer', personName: 'Dian Sastrowardoyo', personId: 16 },
                    ],
                    submittedBy: 14,
                    createdAt: '2026-03-16T09:15:00'
                }
            ];
            localStorage.setItem('rohkris_schedules', JSON.stringify(schedules));
        } else {
            // Auto-migrate for existing browsers
            const existing = JSON.parse(localStorage.getItem('rohkris_schedules'));
            if (existing && existing.length <= 2) {
                const newData = [
                    { id: 3, division: 'Humas', eventDate: '2026-03-20', eventTitle: 'Ibadah Jumat 20 Maret', roles: [{role:'Penerima Tamu',personName:'Bunga Lestari'}, {role:'Perekap Presensi',personName:'Chelsea Islan'}], submittedBy: 11, createdAt: '2026-03-16' },
                    { id: 4, division: 'Multimedia', eventDate: '2026-03-20', eventTitle: 'Ibadah Jumat 20 Maret', roles: [{role:'Operator LCD',personName:'Nicholas'}, {role:'Fotografer',personName:'Dian'}], submittedBy: 14, createdAt: '2026-03-16' }
                ];
                localStorage.setItem('rohkris_schedules', JSON.stringify([...existing, ...newData]));
            }
        }

        // --- Feedback / Kritik & Saran (NEW in Phase 4) ---
        if (!localStorage.getItem('rohkris_feedback')) {
            const feedback = [
                { id: 1, category: 'Acara', message: 'Ibadah jumat minggu lalu sangat berkat! Semoga tema-tema selanjutnya juga sebaik ini.', isAnonymous: true, submittedAt: '2026-03-14T08:00:00', userClass: 'XI-1' },
                { id: 2, category: 'Fasilitas', message: 'Sound system di AVA masih sering feedback. Tolong dicek sebelum ibadah dimulai.', isAnonymous: true, submittedAt: '2026-03-13T15:00:00', userClass: 'XII-2' }
            ];
            localStorage.setItem('rohkris_feedback', JSON.stringify(feedback));
        }

        // Force-inject correct WAHA backend credentials on every page load
        if (localStorage.getItem('rohkris_config')) {
            let conf = JSON.parse(localStorage.getItem('rohkris_config') || '{}');
            let needsUpdate = false;
            
            // Fix if URL points to N8N webhook or Railway (wrong backends)
            if (!conf.wahaUrl || conf.wahaUrl.includes('webhook') || conf.wahaUrl.includes('.n8n.cloud') || conf.wahaUrl.includes('railway.app')) {
                conf.wahaUrl = 'https://waha-igqapcxrir6w.sgp-irawan.sumopod.my.id';
                needsUpdate = true;
            }
            // Fix if session is 'default' instead of 'rohkris'
            if (!conf.wahaSession || conf.wahaSession === 'default') {
                conf.wahaSession = 'rohkris';
                needsUpdate = true;
            }
            // Fix if API key is missing
            if (!conf.wahaApiKey) {
                conf.wahaApiKey = 'u2wJOtx9P416YxQxnJP8ZcXzqGLcBI1j';
                needsUpdate = true;
            }
            // FORCED INJECTION: AUTO-CONFIG USER REQUESTED DEFAULTS
            if (!conf.apiEndpoint || conf.apiEndpoint !== 'https://script.google.com/macros/s/AKfycbxPGKBra-H39ZNEXsL8K0iFSJcSU67j1MaGsZC1D-bE7DB6gs_fOTiICB2sd8D1HidXKA/exec') {
                conf.apiEndpoint = 'https://script.google.com/macros/s/AKfycbxPGKBra-H39ZNEXsL8K0iFSJcSU67j1MaGsZC1D-bE7DB6gs_fOTiICB2sd8D1HidXKA/exec';
                needsUpdate = true;
            }
            if (!conf.geminiApiKey || conf.geminiApiKey !== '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') {
                conf.geminiApiKey = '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';
                needsUpdate = true;
            }

            if (needsUpdate) {
                localStorage.setItem('rohkris_config', JSON.stringify(conf));
                console.log('[Store] Automatically injected hardcoded defaults for WAHA, GAS, and GROQ');
            }
        }

        // --- Config ---
        if (!localStorage.getItem('rohkris_config')) {
            const config = {
                diakoniaEmail: 'diakonia.rohkris.smansa@gmail.com',
                schoolName: 'SMA Negeri 1 Batam',
                rohkrisName: 'Rohkris Leviel 2025/2026',
                instagramHandle: '@rohkristsmansa',
                qrisImageUrl: '',
                qrisBankName: 'BCA',
                qrisAccountName: 'Rohkris SMANSA Batam',
                contactPhone: '0812-3456-7890',
                contactEmail: 'rohkris.smansa@gmail.com',
                location: 'Jl. Teuku Umar, Lubuk Baja, Batam, Kepulauan Riau',
                mapsEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.794!2d104.015!3d1.1455!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zSMSKhjE!5e0!3m2!1sid!2sid!4v1',
                isScanningEnabled: false, // [Requirement 3] New flag for admin control
                projectorPassword: 'admin',
                knowledgeBaseText: 'INFO DASAR:\nLeviel bukan sekadar ekskul, melainkan adalah Organisasi Pengurus (BPH - Badan Pengurus Harian) Kerohanian Kristen di SMA Negeri 1 Batam.\nTugas utama: Melayani ibadah, memonitor absensi (We Care), dan mendidik karakter anggota.',
                botContacts: { pembina: '', ketua: '', musik: '', acara: '' },
                apiEndpoint: 'https://script.google.com/macros/s/AKfycbxPGKBra-H39ZNEXsL8K0iFSJcSU67j1MaGsZC1D-bE7DB6gs_fOTiICB2sd8D1HidXKA/exec',
                sheetsWebAppUrl: 'https://script.google.com/macros/s/AKfycbxPGKBra-H39ZNEXsL8K0iFSJcSU67j1MaGsZC1D-bE7DB6gs_fOTiICB2sd8D1HidXKA/exec',
                geminiApiKey: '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',
                wahaUrl: 'https://waha-igqapcxrir6w.sgp-irawan.sumopod.my.id',
                wahaSession: 'rohkris',
                wahaApiKey: 'u2wJOtx9P416YxQxnJP8ZcXzqGLcBI1j'
            };
            localStorage.setItem('rohkris_config', JSON.stringify(config));
        }

        // --- Leave Requests (Izin Tidak Hadir) ---
        if (!localStorage.getItem('rohkris_leaves')) {
            const leaves = [
                { id: 1, userId: 3, userName: 'Sarah Wijaya', userClass: 'XI-1', eventDate: '2026-03-06', eventName: 'Ibadah Jumat Rutin', reason: 'Sakit', notes: 'Demam tinggi, ada surat sakit dari dokter.', status: 'approved', submittedAt: '2026-03-05T18:00:00', reviewedBy: 1, reviewedAt: '2026-03-06T08:00:00', reviewNote: 'Semoga cepat sembuh. GBU!' },
                { id: 2, userId: 4, userName: 'Wangelina Sari', userClass: 'XI-2', eventDate: '2026-03-13', eventName: 'Ibadah Jumat Rutin', reason: 'Izin Keluarga', notes: 'Ada acara keluarga, sudah izin ke orang tua.', status: 'pending', submittedAt: '2026-03-12T20:00:00', reviewedBy: null, reviewedAt: null, reviewNote: '' },
            ];
            localStorage.setItem('rohkris_leaves', JSON.stringify(leaves));
        }

        // --- Devotionals (Renungan Harian) ---
        if (!localStorage.getItem('rohkris_devotionals')) {
            const devotionals = [
                { id: 1, date: '2026-03-18', title: 'Tinggal dalam Kasih-Nya', verse: 'Yohanes 15:9', verseText: '"Seperti Bapa telah mengasihi Aku, demikianlah juga Aku telah mengasihi kamu; tinggallah di dalam kasih-Ku itu."', content: 'Kasih Allah bukanlah perasaan sesaat. Itu adalah komitmen kekal yang ditunjukkan lewat pengorbanan Kristus di kayu salib. Hari ini, mari kita renungkan: apakah kita sungguh-sungguh "tinggal" di dalam kasih-Nya, atau hanya mampir sesekali? Tinggal berarti hidup di sana, menjadikannya rumah, menjadikannya napas kita setiap hari.\n\nSalah satu cara kita tinggal dalam kasih-Nya adalah dengan taat kepada perintah-Nya. Bukan karena terpaksa, tetapi karena kita mengerti bahwa perintah-Nya adalah jalan terbaik untuk hidup. Kasih yang sejati bukan hanya dirasakan, tetapi dinyatakan lewat tindakan nyata kepada sesama.', reflection: 'Apakah ada satu area hidupmu yang kamu belum bawa ke hadirat kasih Allah hari ini?', prayer: 'Tuhan, ajarlah aku untuk tinggal di dalam kasih-Mu setiap hari, bukan hanya saat aku membutuhkan-Mu. Amen.', author: 'Tim Kerohanian', category: 'Kasih', isActive: true },
                { id: 2, date: '2026-03-17', title: 'Keberanian Iman', verse: 'Yosua 1:9', verseText: '"Kuatkan dan teguhkanlah hatimu, janganlah takut dan jangan gemetar, sebab TUHAN, Allahmu, menyertai engkau ke mana pun engkau pergi."', content: 'Ketika Yosua diangkat menjadi pemimpin menggantikan Musa, pasti ada rasa takut yang luar biasa. Tugas yang besar, harapan yang tinggi, dan ancaman musuh di depan. Namun Allah memberikan janji yang kuat: "Aku menyertaimu ke mana pun kamu pergi."\n\nIman bukan berarti tidak ada rasa takut. Iman berarti melangkah maju meskipun ada rasa takut, karena kita tahu siapa yang berjalan bersama kita. Hari ini, tantangan apa yang kamu hadapi? Ingatlah: kamu tidak sendirian.', reflection: 'Apa yang paling kamu takutkan hari ini, dan bagaimana iman bisa mengubah perspektifmu tentang itu?', prayer: 'Tuhan, berikan aku keberanian untuk menghadapi setiap tantangan hari ini dengan keyakinan bahwa Engkau menyertaiku. Amen.', author: 'Tim Kerohanian', category: 'Keberanian', isActive: true },
                { id: 3, date: '2026-03-16', title: 'Hati yang Bersyukur', verse: 'Filipi 4:6-7', verseText: '"Janganlah hendaknya kamu kuatir tentang apapun juga, tetapi nyatakanlah dalam segala hal keinginanmu kepada Allah dalam doa dan permohonan dengan ucapan syukur."', content: 'Kekhawatiran adalah pencuri sukacita terbesar. Firman Tuhan dengan tegas mengatakan: jangan kuatir. Bukan karena masalahmu tidak nyata, tetapi karena ada yang lebih besar dari masalahmu: Allah yang mendengar doa.\n\nKunci dari ayat ini adalah "ucapan syukur". Bahkan dalam doa permohonan, kita diajak untuk bersyukur. Ini mengubah cara kita melihat situasi kita dari perspektif kekurangan ke perspektif anugerah.', reflection: 'Tuliskan tiga hal yang kamu syukuri hari ini, bahkan di tengah kesulitanmu.', prayer: 'Tuhan, ajari aku untuk melihat anugerah-Mu dalam setiap keadaan. Dadaku penuh syukur karena Engkau selalu baik. Amen.', author: 'Tim Kerohanian', category: 'Syukur', isActive: true },
            ];
            localStorage.setItem('rohkris_devotionals', JSON.stringify(devotionals));
        }

        // --- Official Documents ---
        if (!localStorage.getItem('rohkris_documents')) {
            const documents = [
                { id: 1, title: 'Proposal Retreat Leviel 2026', category: 'Proposal', fileUrl: '#', fileSize: '2.4 MB', fileType: 'pdf', uploadedBy: 1, uploadedAt: '2026-03-10T10:00:00', isPublic: false, downloads: 12, description: 'Dokumen proposal resmi retreat tahunan Rohkris Leviel 2025/2026.' },
                { id: 2, title: 'Laporan Keuangan Triwulan I 2026', category: 'Laporan Keuangan', fileUrl: '#', fileSize: '1.1 MB', fileType: 'pdf', uploadedBy: 1, uploadedAt: '2026-03-15T09:00:00', isPublic: true, downloads: 28, description: 'Laporan keuangan resmi periode Jan-Mar 2026.' },
                { id: 3, title: 'Struktur Organisasi Leviel 25/26', category: 'Administrasi', fileUrl: '#', fileSize: '0.8 MB', fileType: 'pdf', uploadedBy: 1, uploadedAt: '2026-02-01T08:00:00', isPublic: true, downloads: 45, description: 'Bagan organisasi resmi Rohkris SMANSA Leviel 2025/2026.' },
                { id: 4, title: 'Tata Tertib Anggota Rohkris', category: 'Administrasi', fileUrl: '#', fileSize: '0.5 MB', fileType: 'pdf', uploadedBy: 1, uploadedAt: '2026-02-01T08:00:00', isPublic: true, downloads: 67, description: 'Dokumen tata tertib dan kewajiban seluruh anggota Rohkris SMANSA.' },
                { id: 5, title: 'Program Kerja Divisi 2025/2026', category: 'Proker', fileUrl: '#', fileSize: '3.2 MB', fileType: 'pdf', uploadedBy: 1, uploadedAt: '2026-02-05T09:00:00', isPublic: false, downloads: 19, description: 'Daftar lengkap program kerja semua divisi periode Leviel 2025/2026.' },
            ];
            localStorage.setItem('rohkris_documents', JSON.stringify(documents));
        }

        // --- Budi Pekerti Attendance (sekolah) ---
        if (!localStorage.getItem('rohkris_bp_attendance')) {
            localStorage.setItem('rohkris_bp_attendance', JSON.stringify([]));
        }

        // --- Approvals / Permohonan (NEW) ---
        if (!localStorage.getItem('rohkris_approvals')) {
            const approvals = [
                { id: 1, userId: 10, divisionName: 'Praise & Worship', title: 'Pembelian Kabel Jack', category: 'Dana', description: 'Kabel jack gitar 2 meter rusak, minta izin beli baru', amount: 120000, escalationLevel: 'kecil', status: 'pending', date: '2026-03-10T08:00:00', history: [] },
                { id: 2, userId: 2, divisionName: 'Kerohanian', title: 'Pembicara Paskah', category: 'Kegiatan', description: 'Dana transport untuk Pdt. Sitorus', amount: 1500000, escalationLevel: 'pembina', status: 'pending', date: '2026-03-14T10:00:00', history: [] }
            ];
            localStorage.setItem('rohkris_approvals', JSON.stringify(approvals));
        }

        // --- Document Archives (NEW for Token Viewer) ---
        if (!localStorage.getItem('rohkris_doc_archive')) {
            localStorage.setItem('rohkris_doc_archive', JSON.stringify([]));
        }
    },

    // ==================== CONFIG ====================
    getConfig() { return this._safeParse('rohkris_config', {}); },
    updateConfig(updates) {
        const config = this.getConfig();
        // Deep merge: for nested objects, merge instead of replacing
        const merged = { ...config };
        for (const key of Object.keys(updates)) {
            if (updates[key] !== null && typeof updates[key] === 'object' && !Array.isArray(updates[key])
                && config[key] !== null && typeof config[key] === 'object' && !Array.isArray(config[key])) {
                // Deep merge nested object (e.g., botContacts, scheduling)
                merged[key] = { ...config[key], ...updates[key] };
            } else {
                merged[key] = updates[key];
            }
        }
        localStorage.setItem('rohkris_config', JSON.stringify(merged));
    },
    getBotContactPhone(role) {
        const config = this.getConfig();
        if (!config.botContacts) return '';
        if (Array.isArray(config.botContacts)) {
            const entry = config.botContacts.find(c => c.id === role);
            if (entry && entry.phone) return entry.phone;
            if (config.botContacts[role]) return config.botContacts[role]; // fallback fallback
            return '';
        }
        return config.botContacts[role] || '';
    },

    // ==================== DOCUMENT ARCHIVE (NEW) ====================
    getDocumentArchives() { return this._safeParse('rohkris_doc_archive'); },
    getDocumentArchiveByToken(token) { return this.getDocumentArchives().find(d => d.token === token); },
    addDocumentArchive(doc) {
        const docs = this.getDocumentArchives();
        docs.unshift(doc);
        localStorage.setItem('rohkris_doc_archive', JSON.stringify(docs));
    },
    updateDocumentArchiveStatus(refId, contentType, newStatus) {
        const docs = this.getDocumentArchives();
        const docIdx = docs.findIndex(d => d.refId === refId && d.contentType === contentType);
        if (docIdx !== -1) {
            docs[docIdx].status = newStatus;
            docs[docIdx].contentData.status = newStatus;
            localStorage.setItem('rohkris_doc_archive', JSON.stringify(docs));
        }
    },

    // ==================== GETTERS ====================
    getUsers() { return this._safeParse('rohkris_users'); },
    getUserById(id) { return this.getUsers().find(u => u.id === id); },
    getStudents() { return this.getUsers().filter(u => u.class && u.role !== 'admin' && u.role !== 'pembina'); },
    getStudentsByClass(className) { return this.getStudents().filter(s => s.class === className); },
    getAllClasses() { return [...new Set(this.getStudents().map(s => s.class).filter(Boolean))]; },
    getEvents() { return this._safeParse('rohkris_events'); },
    getPublicEvents() { 
        const now = new Date();
        return this.getEvents()
            .filter(e => e.isPublic && new Date(e.date) > now)
            .sort((a, b) => new Date(a.date) - new Date(b.date)); 
    },
    getEventById(id) { return this.getEvents().find(e => e.id === id); },
    getFinances() { return this._safeParse('rohkris_finances'); },
    getTasks() { return this._safeParse('rohkris_tasks'); },
    getTasksByDivision(division) { return this.getTasks().filter(t => t.division === division); },
    getAttendanceByClass(className) { return this._safeParse('rohkris_attendance').filter(a => a.class === className); },
    getAllAttendance() { return this._safeParse('rohkris_attendance'); },

    // Personal Church Attendance (QR)
    getChurchCheckins() { return this._safeParse('rohkris_church_attendance'); },

    getAnnouncements() { return this._safeParse('rohkris_announcements'); },
    getPrayers() { return this._safeParse('rohkris_prayers'); },

    // Gallery
    getGallery() { return this._safeParse('rohkris_gallery'); },
    addGalleryItem(item) {
        const gallery = this.getGallery();
        item.id = Date.now();
        item.addedAt = new Date().toISOString();
        gallery.unshift(item);
        localStorage.setItem('rohkris_gallery', JSON.stringify(gallery));
        return item;
    },
    deleteGalleryItem(id) {
        const gallery = this.getGallery().filter(g => g.id !== id);
        localStorage.setItem('rohkris_gallery', JSON.stringify(gallery));
    },

    // Schedules / Piket
    getSchedules() { return this._safeParse('rohkris_schedules'); },
    getSchedulesByDivision(division) { return this.getSchedules().filter(s => s.division === division).sort((a,b) => new Date(b.eventDate) - new Date(a.eventDate)); },
    addSchedule(schedule) {
        const schedules = this.getSchedules();
        schedule.id = Date.now();
        schedule.createdAt = new Date().toISOString();
        schedules.unshift(schedule);
        localStorage.setItem('rohkris_schedules', JSON.stringify(schedules));
        return schedule;
    },
    deleteSchedule(id) {
        const schedules = this.getSchedules().filter(s => s.id !== id);
        localStorage.setItem('rohkris_schedules', JSON.stringify(schedules));
    },

    // Feedback
    getFeedback() { return this._safeParse('rohkris_feedback'); },
    addFeedback(item) {
        const feedback = this.getFeedback();
        item.id = Date.now();
        item.submittedAt = new Date().toISOString();
        feedback.unshift(item);
        localStorage.setItem('rohkris_feedback', JSON.stringify(feedback));
        return item;
    },
    deleteFeedback(id) {
        let fb = this.getFeedback();
        fb = fb.filter(f => f.id !== id);
        localStorage.setItem('rohkris_feedback', JSON.stringify(fb));
    },
    clearFeedback() {
        localStorage.setItem('rohkris_feedback', JSON.stringify([]));
    },

    // Leave Requests (Izin Tidak Hadir)
    getLeaves() { return JSON.parse(localStorage.getItem('rohkris_leaves')) || []; },
    getLeavesByUser(userId) { return this.getLeaves().filter(l => l.userId === userId).sort((a,b) => new Date(b.submittedAt) - new Date(a.submittedAt)); },
    getPendingLeaves() { return this.getLeaves().filter(l => l.status === 'pending'); },
    cancelLeave(id, userName) {
        let leaves = this.getLeaves();
        const leave = leaves.find(l => l.id === id);
        if(leave) {
            leave.status = 'cancelled';
            leave.reviewNote = 'Dibatalkan sendiri oleh siswa';
            localStorage.setItem('rohkris_leaves', JSON.stringify(leaves));
            
            // Sync doc archive
            const archives = this.getDocumentArchives();
            const docIdx = archives.findIndex(a => a.refId === id && a.contentType === 'leave');
            if (docIdx > -1) {
                archives[docIdx].status = 'cancelled';
                localStorage.setItem('rohkris_doc_archives', JSON.stringify(archives));
            }
            return leave;
        }
        return null;
    },
    submitLeave(leave) {
        leave = this._sanitize(leave);
        const leaves = this.getLeaves();
        leave.id = Date.now();
        leave.status = 'pending';
        leave.submittedAt = new Date().toISOString();
        
        // --- NEW: Generate Document Viewer Link Token ---
        leave.token = Math.random().toString(36).substring(2, 12) + Math.random().toString(36).substring(2, 12);
        
        this.addDocumentArchive({
            id: 'DOC-LV-' + leave.id,
            type: 'Surat Izin Tidak Hadir',
            title: `Surat Izin - ${leave.userName}`,
            target: leave.targetArea || 'Pembina / Pengurus',
            date: leave.submittedAt,
            token: leave.token,
            status: 'pending',
            refId: leave.id,
            contentType: 'leave',
            contentData: { ...leave }
        });

        leaves.unshift(leave);
        localStorage.setItem('rohkris_leaves', JSON.stringify(leaves));
        return leave;
    },
    reviewLeave(id, status, reviewNote, reviewedBy) {
        const leaves = this.getLeaves();
        const idx = leaves.findIndex(l => l.id === id);
        if (idx !== -1) {
            leaves[idx].status = status;
            leaves[idx].reviewNote = reviewNote || '';
            leaves[idx].reviewedBy = reviewedBy;
            leaves[idx].reviewedAt = new Date().toISOString();
            localStorage.setItem('rohkris_leaves', JSON.stringify(leaves));
            
            // Sync doc archive
            this.updateDocumentArchiveStatus(id, 'leave', status);

            // Web Notification ke Pemohon
            this.addNotification({
                userId: leaves[idx].userId,
                title: status === 'approved' ? '✅ Izin Disetujui' : '❌ Izin Ditolak',
                message: `Pengajuan izin untuk "${leaves[idx].eventName}" ${status === 'approved' ? 'telah disetujui' : 'ditolak'}. Catatan: ${reviewNote || '-'}`,
                link: '#dashboard',
                type: status === 'approved' ? 'success' : 'error'
            });

            // WA Notifikasi ke Pemohon
            const users = this.getUsers();
            const requester = users.find(u => u.id === leaves[idx].userId);
            const leavePhone = (requester && requester.phone) ? requester.phone : '6285836064404';
            console.log('[STORE] WA Leave Review to:', leavePhone);
            WhatsAppAPI.notifyLeaveReviewed(leavePhone, leaves[idx].userName, leaves[idx].eventName, status, reviewNote)
                .then(ok => console.log('[STORE] WA Leave Review sent:', ok))
                .catch(e => console.error('[STORE] WA Leave Review error:', e));

            return true;
        }
        return false;
    },

    // Devotionals (Renungan Harian)
    getDevotionals() { return JSON.parse(localStorage.getItem('rohkris_devotionals')) || []; },
    getTodaysDevotional() {
        const today = new Date().toISOString().split('T')[0];
        const devs = this.getDevotionals();
        const todayDev = devs.find(d => d.date === today);
        if (todayDev) return todayDev;

        // Auto-generation (Zero Server Load) based on date hash
        const baseDevotions = [
            { title: 'Kekuatan dalam Kelemahan', verse: '2 Korintus 12:9', verseText: '"Cukuplah kasih karunia-Ku bagimu, sebab justru dalam kelemahanlah kuasa-Ku menjadi sempurna."', content: 'Seringkali kita merasa tidak mampu menghadapi tantangan hidup. Namun, Rasul Paulus mengingatkan kita bahwa ketika kita lemah, kasih karunia Tuhan justru bekerja paling kuat. Jangan sembunyikan kelemahanmu dari Tuhan; berikan itu kepada-Nya agar kuasa-Nya dinyatakan.', reflection: 'Kelemahan apa yang perlu kamu serahkan kepada Tuhan hari ini?', prayer: 'Tuhan, aku bersyukur karena Engkau bekerja dalam kelemahanku. Jadilah kekuatanku hari ini. Amin.', author: 'AI Tim Kerohanian', category: 'Kekuatan' },
            { title: 'Terang dan Garam', verse: 'Matius 5:14', verseText: '"Kamu adalah terang dunia... hendaknya terangmu bercahaya di depan orang, supaya mereka melihat perbuatanmu yang baik."', content: 'Dunia membutuhkan terang kita. Sekolah, keluarga, dan lingkungan pertemanan kita adalah tempat di mana Tuhan menempatkan kita untuk bersinar. Terang tidak perlu berteriak; ia hanya perlu bersinar. Jadilah teladan dalam perkataan, tingkah laku, dan kasih.', reflection: 'Bagaimana kamu bisa menjadi terang bagi teman di dekatmu hari ini?', prayer: 'Tuhan, bantu aku untuk memancarkan kasih-Mu agar orang lain bisa melihat kebaikan-Mu dalam hidupku. Amin.', author: 'AI Tim Kerohanian', category: 'Pelayanan' },
            { title: 'Tinggal dalam Kasih-Nya', verse: 'Yohanes 15:9', verseText: '"Seperti Bapa telah mengasihi Aku, demikianlah juga Aku telah mengasihi kamu; tinggallah di dalam kasih-Ku itu."', content: 'Kasih Allah bukanlah perasaan sesaat. Itu adalah komitmen kekal. Hari ini, mari kita renungkan: apakah kita sungguh-sungguh "tinggal" di dalam kasih-Nya? Tinggal berarti hidup di sana, menjadikannya rumah, menjadikannya napas kita setiap hari.', reflection: 'Apakah ada satu area hidupmu yang kamu belum bawa ke hadirat kasih Allah hari ini?', prayer: 'Tuhan, ajarlah aku untuk tinggal di dalam kasih-Mu setiap hari. Amin.', author: 'AI Tim Kerohanian', category: 'Kasih' },
            { title: 'Keberanian Iman', verse: 'Yosua 1:9', verseText: '"Kuatkan dan teguhkanlah hatimu, janganlah takut dan jangan gemetar, sebab TUHAN, Allahmu, menyertai engkau ke mana pun engkau pergi."', content: 'Iman bukan berarti tidak ada rasa takut. Iman berarti melangkah maju meskipun ada rasa takut, karena kita tahu siapa yang berjalan bersama kita. Ingatlah: kamu tidak sendirian.', reflection: 'Apa yang paling kamu takutkan hari ini, dan bagaimana iman bisa mengubah perspektifmu tentang itu?', prayer: 'Tuhan, berikan aku keberanian untuk menghadapi setiap tantangan hari ini dengan keyakinan bahwa Engkau menyertaiku. Amin.', author: 'AI Tim Kerohanian', category: 'Keberanian' },
            { title: 'Hati yang Bersyukur', verse: 'Filipi 4:6', verseText: '"Janganlah hendaknya kamu kuatir tentang apapun juga, tetapi nyatakanlah dalam segala hal keinginanmu kepada Allah dalam doa."', content: 'Kekhawatiran adalah pencuri sukacita terbesar. Kunci untuk melawannya adalah "ucapan syukur". Bahkan dalam doa permohonan, kita diajak untuk bersyukur. Ini mengubah cara kita melihat situasi kita dari perspektif kekurangan ke perspektif anugerah.', reflection: 'Tuliskan tiga hal yang kamu syukuri hari ini, bahkan di tengah kesulitanmu.', prayer: 'Tuhan, ajari aku untuk melihat anugerah-Mu dalam setiap keadaan. Dadaku penuh syukur karena Engkau selalu baik. Amin.', author: 'AI Tim Kerohanian', category: 'Syukur' },
            { title: 'Waktu yang Berharga', verse: 'Efesus 5:16', verseText: '"Dan pergunakanlah waktu yang ada, karena hari-hari ini adalah jahat."', content: 'Waktu adalah anugerah Tuhan yang tidak bisa diulang. Seringkali kita menyia-nyiakan waktu dengan hal-hal yang kurang bermanfaat. Kita diajak untuk bijaksana menggunakan setiap kesempatan yang Tuhan berikan hari ini, baik untuk belajar, melayani, atau mengasihi.', reflection: 'Bagaimana kamu menggunakan waktumu hari ini? Apakah sudah memuliakan Tuhan?', prayer: 'Tuhan, ajar aku menghargai setiap detik yang Kau beri dan memakainya untuk kemuliaan-Mu. Amin.', author: 'AI Tim Kerohanian', category: 'Hikmat' },
            { title: 'Menjaga Perkataan', verse: 'Amsal 15:1', verseText: '"Jawaban yang lemah lembut meredakan kegeraman, tetapi perkataan yang pedas membangkitkan marah."', content: 'Kata-kata memiliki kekuatan untuk membangun atau menghancurkan. Di tengah tekanan tugas atau sekolah, mudah bagi kita untuk marah atau berkata kasar. Firman Tuhan mengingatkan kita untuk melembutkan hati dan menjaga lidah kita agar menjadi berkat bagi orang lain.', reflection: 'Adakah perkataanmu akhir-akhir ini yang menyakiti teman atau keluarga?', prayer: 'Tuhan, jaga mulut dan hatiku hari ini. Biarlah perkataanku membawa damai dan bukan permusuhan. Amin.', author: 'AI Tim Kerohanian', category: 'Karakter' }
        ];

        let hash = 0;
        for (let i = 0; i < today.length; i++) {
            hash = today.charCodeAt(i) + ((hash << 5) - hash);
        }
        const index = Math.abs(hash) % baseDevotions.length;
        return { ...baseDevotions[index], date: today, id: today };
    },
    addDevotional(dev) {
        dev = this._sanitize(dev);
        const devs = this.getDevotionals();
        dev.id = Date.now();
        devs.unshift(dev);
        localStorage.setItem('rohkris_devotionals', JSON.stringify(devs));
        return dev;
    },
    updateDevotional(id, updates) {
        const devs = this.getDevotionals();
        const idx = devs.findIndex(d => d.id === id);
        if (idx !== -1) { devs[idx] = { ...devs[idx], ...this._sanitize(updates) }; localStorage.setItem('rohkris_devotionals', JSON.stringify(devs)); return true; }
        return false;
    },
    deleteDevotional(id) {
        const devs = this.getDevotionals().filter(d => d.id !== id);
        localStorage.setItem('rohkris_devotionals', JSON.stringify(devs));
    },
    async generateAIDevotional() {
        const config = this.getConfig();
        const apiKey = config.geminiAPIKey;
        if (!apiKey) return null;

        const dateStr = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        const prompt = `Buatlah satu renungan harian Kristen singkat untuk pelajar SMA pada hari ${dateStr}.
Fokus pada kehidupan remaja, tantangan sekolah, pergaulan, atau masa depan.
Gunakan sumber Alkitab yang nyata (TIDAK BOLEH MENGARANG AYAT).
Kembalikan HANYA dalam format JSON dengan struktur:
{
  "title": "Judul Renungan",
  "verse": "Kitab Pasal:Ayat",
  "verseText": "Teks ayat sebenarnya dari terjemahan LAI (Lembaga Alkitab Indonesia).",
  "content": "Isi renungan 2-3 paragraf. Gunakan bahasa yang relevan untuk anak muda.",
  "reflection": "Satu pertanyaan refleksi atau tantangan aplikasi praktis.",
  "prayer": "Doa singkat 1-2 kalimat.",
  "category": "Pilih salah satu: Kasih, Keberanian, Syukur, Iman, Pengharapan, Hikmat, Karakter"
}
Jangan tambahkan format markdown \`\`\`json atau teks apapun selain JSON murni.`;

        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { temperature: 0.7 }
                })
            });
            const data = await response.json();
            if (data && data.candidates && data.candidates.length > 0) {
                let textResult = data.candidates[0].content.parts[0].text.trim();
                // strip markdown if it accidentally wraps it
                if (textResult.startsWith('\`\`\`json')) textResult = textResult.substring(7);
                if (textResult.startsWith('\`\`\`')) textResult = textResult.substring(3);
                if (textResult.endsWith('\`\`\`')) textResult = textResult.substring(0, textResult.length - 3);

                const devObj = JSON.parse(textResult.trim());
                devObj.author = 'Gemini AI (Tim Kerohanian)';
                const today = new Date().toISOString().split('T')[0];
                devObj.date = today;
                devObj.id = today;
                return devObj;
            }
        } catch (err) {
            console.error('Gemini AI Fetch Error:', err);
        }
        return null;
    },

    // Official Documents
    getDocuments() { return JSON.parse(localStorage.getItem('rohkris_documents')) || []; },
    getPublicDocuments() { return this.getDocuments().filter(d => d.isPublic); },
    addDocument(doc) {
        doc = this._sanitize(doc);
        const docs = this.getDocuments();
        doc.id = Date.now();
        doc.uploadedAt = new Date().toISOString();
        doc.downloads = 0;
        docs.unshift(doc);
        localStorage.setItem('rohkris_documents', JSON.stringify(docs));
        return doc;
    },
    incrementDocDownload(id) {
        const docs = this.getDocuments();
        const idx = docs.findIndex(d => d.id === id);
        if (idx !== -1) { docs[idx].downloads = (docs[idx].downloads || 0) + 1; localStorage.setItem('rohkris_documents', JSON.stringify(docs)); }
    },
    deleteDocument(id) {
        const docs = this.getDocuments().filter(d => d.id !== id);
        localStorage.setItem('rohkris_documents', JSON.stringify(docs));
    },

    // Budi Pekerti Attendance
    getBpAttendance() { return JSON.parse(localStorage.getItem('rohkris_bp_attendance')) || []; },
    getBpAttendanceByClass(className) { return this.getBpAttendance().filter(r => r.class === className).sort((a,b) => new Date(b.date) - new Date(a.date)); },
    submitBpAttendance(record) {
        const records = this.getBpAttendance();
        record.id = Date.now();
        records.unshift(record);
        localStorage.setItem('rohkris_bp_attendance', JSON.stringify(records));

        // Sync to Google Sheets
        SheetsAPI.recordAttendance({
            ...record,
            source: 'Budi Pekerti Attendance'
        }).catch(err => console.warn('BP Sheets sync failed:', err));

        return record;
    },

    // Finance summary calculations
    getFinanceSummary() {
        const finances = this.getFinances();
        const totalIncome = finances.filter(f => f.type === 'income').reduce((s, f) => s + f.amount, 0);
        const totalExpense = finances.filter(f => f.type === 'expense').reduce((s, f) => s + f.amount, 0);
        return { totalIncome, totalExpense, balance: totalIncome - totalExpense };
    },

    // Attendance stats
    getAttendanceStats(className) {
        const records = this.getAllAttendance().filter(a => a.class === className).sort((a,b) => new Date(b.date) - new Date(a.date));
        const students = this.getStudentsByClass(className);
        if (!records.length || !students.length) return { rate: 0, totalSessions: 0 };
        const totalPresent = records.reduce((s, r) => s + (r.presentIds || []).length, 0);
        const totalPossible = records.length * students.length;
        return { rate: Math.round((totalPresent / totalPossible) * 100), totalSessions: records.length };
    },

    // Approvals / Permohonan
    getApprovals() { return JSON.parse(localStorage.getItem('rohkris_approvals')) || []; },
    getApprovalsByUser(userId) { return this.getApprovals().filter(a => a.userId === userId).sort((a,b) => new Date(b.date) - new Date(a.date)); },
    getPendingApprovalsByLevel(level) { return this.getApprovals().filter(a => a.status === 'pending' && a.escalationLevel === level).sort((a,b) => new Date(a.date) - new Date(b.date)); },

    // Document Archives (Secure Viewer Links)
    getDocumentArchives() { return JSON.parse(localStorage.getItem('rohkris_doc_archives')) || []; },
    getDocumentArchiveByToken(token) { return this.getDocumentArchives().find(d => d.token === token) || null; },
    addDocumentArchive(doc) {
        const archives = this.getDocumentArchives();
        // Avoid duplicates by id
        const existing = archives.findIndex(a => a.id === doc.id);
        if (existing > -1) { archives[existing] = doc; } else { archives.unshift(doc); }
        localStorage.setItem('rohkris_doc_archives', JSON.stringify(archives));
        return doc;
    },
    deleteDocumentArchive(id) {
        let archives = this.getDocumentArchives();
        archives = archives.filter(d => d.id !== id);
        localStorage.setItem('rohkris_doc_archives', JSON.stringify(archives));
    },
    clearDocumentArchives() {
        localStorage.setItem('rohkris_doc_archives', JSON.stringify([]));
    },
    // Schedules (Piket Pelayanan)
    getSchedules() { return JSON.parse(localStorage.getItem('rohkris_schedules')) || []; },

    // ==================== MUTATIONS ====================

    // Helper to parse JSON from localStorage safely
    _safeParse(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch(e) { /* corrupted */ return []; }
    },

    _sanitize(obj) {
        return obj;
    },

    // Finance
    addTransaction(transaction) {
        transaction = this._sanitize(transaction);
        const finances = this.getFinances();
        transaction.id = Date.now();
        finances.push(transaction);
        localStorage.setItem('rohkris_finances', JSON.stringify(finances));
    },
    deleteTransaction(id) {
        const finances = this.getFinances().filter(f => f.id !== id);
        localStorage.setItem('rohkris_finances', JSON.stringify(finances));
    },

    // Events
    addEvent(event) {
        event = this._sanitize(event);
        const events = this.getEvents();
        event.id = Date.now();
        event.registeredUsers = [];
        events.push(event);
        localStorage.setItem('rohkris_events', JSON.stringify(events));
        return event;
    },
    updateEvent(id, updates) {
        updates = this._sanitize(updates);
        const events = this.getEvents();
        const idx = events.findIndex(e => e.id === id);
        if (idx > -1) {
            events[idx] = { ...events[idx], ...updates };
            localStorage.setItem('rohkris_events', JSON.stringify(events));
            return true;
        }
        return false;
    },
    // Notifikasi Web (Universal)
    getNotifications(userId) {
        try {
            const notifs = JSON.parse(localStorage.getItem('rohkris_notifications') || '[]');
            if (!userId) return notifs;
            const uid = String(userId);
            return notifs.filter(n => {
                if (!n || !n.userId) return false;
                const nid = String(n.userId);
                if (nid === uid) return true;
                if (nid === 'ALL_PENGURUS') return true;
                // ALL_PEMBINA and ALL_KETUA only for those roles
                const user = this._currentSessionUser;
                if (nid === 'ALL_PEMBINA' && user && user.role === 'pembina') return true;
                if (nid === 'ALL_KETUA' && user && ['Ketua', 'Ketua Umum', 'Wakil Ketua Umum'].includes(user.position)) return true;
                // KOORD_ only for matching division coordinators
                if (nid.startsWith('KOORD_') && user && user.position === 'Koordinator Divisi') {
                    const divName = nid.replace('KOORD_', '');
                    return !divName || divName === user.division;
                }
                return false;
            });
        } catch (e) {
            console.warn('[Store] getNotifications error:', e);
            return [];
        }
    },
    addNotification(notif) {
        try {
            const notifs = JSON.parse(localStorage.getItem('rohkris_notifications') || '[]');
            const entry = {
                id: Date.now() + Math.random().toString(36).substr(2, 5),
                date: new Date().toISOString(),
                isRead: false,
                userId: notif.userId || 'ALL_PENGURUS',
                title: String(notif.title || '').substring(0, 100),
                message: String(notif.message || '').substring(0, 300),
                link: String(notif.link || '#dashboard'),
                type: String(notif.type || 'info')
            };
            notifs.unshift(entry);
            localStorage.setItem('rohkris_notifications', JSON.stringify(notifs.slice(0, 100)));
        } catch(e) {
            console.warn('[Store] addNotification error:', e);
        }
    },
    markNotificationRead(id) {
        try {
            const notifs = JSON.parse(localStorage.getItem('rohkris_notifications') || '[]');
            const n = notifs.find(x => String(x.id) === String(id));
            if (n) { n.isRead = true; localStorage.setItem('rohkris_notifications', JSON.stringify(notifs)); }
        } catch(e) {}
    },
    // Store the current session user reference (set on login)
    _currentSessionUser: null,

    // Budi Pekerti
    updateBpAttendance(id, record) {
        const records = this.getBpAttendance();
        const idx = records.findIndex(r => r.id === parseInt(id));
        if (idx !== -1) {
            records[idx] = { ...records[idx], ...record };
            localStorage.setItem('rohkris_bp_attendance', JSON.stringify(records));
        }
    },

    // Approvals / Permohonan
    submitApproval(appr) {
        appr = this._sanitize(appr);
        const approvals = this.getApprovals();
        appr.id = Date.now();
        appr.escalationLevel = appr.forceLevel || appr.scale || 'kecil';
        appr.status = 'pending';
        appr.date = new Date().toISOString();
        if (!appr.history) appr.history = [];
        approvals.unshift(appr);
        localStorage.setItem('rohkris_approvals', JSON.stringify(approvals));

        // --- Auto-generate Secure Document & Link ---
        const tokenId = Math.random().toString(36).substring(2, 12);
        const docId = 'DOC-PRP-' + appr.id;
        const levelTarget = (appr.escalationLevel === 'pembina') ? 'Pembina Rohkris' : 
                            (appr.escalationLevel === 'besar') ? 'Ketua Umum' : 'Koordinator Divisi';

        this.addDocumentArchive({
            id: docId,
            type: (appr.category || 'PENGAJUAN').toUpperCase() + ' - PENGURUS',
            title: appr.title,
            target: levelTarget,
            date: appr.date,
            token: tokenId,
            status: 'pending',
            refId: appr.id,
            contentType: 'approval',
            contentData: appr
        });

        // Build secure link (works both on localhost and production)
        const baseUrl = window.location.origin + window.location.pathname;
        const docLink = baseUrl + '#doc?id=' + docId + '&v=' + tokenId;
        appr._docLink = docLink; // attach to returned obj

        // Web Notification untuk Peninjau
        let reviewerWebId = (appr.escalationLevel === 'pembina') ? 'ALL_PEMBINA' : (appr.escalationLevel === 'besar' ? 'ALL_KETUA' : 'KOORD_' + (appr.divisionName || (this.getUsers().find(u => u.id === appr.userId)?.division || '')));
        this.addNotification({
            userId: reviewerWebId,
            title: '📝 Permohonan Baru: ' + appr.title,
            message: `Menunggu tinjauan Anda. Diajukan oleh ID: ${appr.userId}`,
            link: `#dashboard`,
            type: 'warning'
        });

        // [Requirement 5 & 7] Notify appropriate reviewer via WA
        const config = this.getConfig();
        const users = this.getUsers();
        const requester = users.find(u => u.id === appr.userId) || { name: 'Unknown' };
        const FALLBACK_PHONE = '6285836064404'; // Admin fallback

        if (appr.escalationLevel === 'besar' || appr.escalationLevel === 'pembina') {
            const roleKey = appr.escalationLevel === 'pembina' ? 'pembina' : 'ketua';
            let phone = this.getBotContactPhone(roleKey);
            
            if (!phone) {
                const reviewer = users.find(u => (appr.escalationLevel === 'pembina' ? u.role === 'pembina' : (['Ketua', 'Ketua Umum'].includes(u.position) || u.role === 'admin')));
                phone = (reviewer && reviewer.phone) ? reviewer.phone : FALLBACK_PHONE;
            }
            console.log(`[STORE] Sending BPH approval WA to ${roleKey}:`, phone);
            WhatsAppAPI.notifyNewApproval(requester.name, appr.title, roleKey === 'pembina' ? 'Pembina' : 'Ketua', phone, docLink, appr.category, appr.description)
                .then(ok => console.log('[STORE] WA Pengajuan BPH sent:', ok))
                .catch(e => console.error('[STORE] WA Pengajuan BPH error:', e));
        } else if (appr.escalationLevel === 'kecil') {
            const koord = users.find(u => u.division === (appr.divisionName || requester.division) && u.position === 'Koordinator Divisi');
            const phone = (koord && koord.phone) ? koord.phone : FALLBACK_PHONE;
            console.log('[STORE] Sending Koord approval WA to:', phone);
            WhatsAppAPI.notifyNewApproval(requester.name, appr.title, koord ? koord.name : 'Koordinator', phone, docLink, appr.category, appr.description)
                .then(ok => console.log('[STORE] WA Pengajuan Koord sent:', ok))
                .catch(e => console.error('[STORE] WA Pengajuan Koord error:', e));
        }

        return appr;
    },

    processApproval(id, status, note, reviewerName, newLevel = null) {
        let approvals = this.getApprovals();
        let idx = approvals.findIndex(a => a.id === parseInt(id));
        if (idx > -1) {
            let item = approvals[idx];
            item.status = status;
            const oldLevel = item.escalationLevel;
            if (newLevel) item.escalationLevel = newLevel;

            item.history.push({
                date: new Date().toISOString(),
                status: status,
                reviewer: reviewerName,
                note: note || '',
                newLevel: newLevel || item.escalationLevel
            });
            localStorage.setItem('rohkris_approvals', JSON.stringify(approvals));

            // [Requirement 7] Notify Requester of outcome or next level of escalation
            const users = this.getUsers();
            const requester = users.find(u => u.id === item.userId);
            
            const FALLBACK_PHONE2 = '6285836064404';
            if (status === 'approved' || status === 'rejected') {
                const requesterPhone = (requester && requester.phone) ? requester.phone : FALLBACK_PHONE2;
                console.log(`[STORE] WA Status Update (${status}) to:`, requesterPhone);
                WhatsAppAPI.notifyStatusUpdate(requesterPhone, item.title, status, reviewerName, note)
                    .then(ok => console.log('[STORE] WA Status Update sent:', ok))
                    .catch(e => console.error('[STORE] WA Status Update error:', e));
            } else if (status === 'escalated' && newLevel) {
                const roleKey = newLevel === 'pembina' ? 'pembina' : 'ketua';
                let phone = this.getBotContactPhone(roleKey);
                if (!phone) {
                    const target = users.find(u => (newLevel === 'pembina' ? u.role === 'pembina' : ['Ketua', 'Ketua Umum'].includes(u.position)));
                    phone = (target && target.phone) ? target.phone : FALLBACK_PHONE2;
                }
                console.log(`[STORE] WA Eskalasi ke ${roleKey}:`, phone);
                WhatsAppAPI.notifyNewApproval(`${reviewerName} (Eskalasi)`, item.title, roleKey === 'pembina' ? 'Pembina' : 'Ketua', phone, item._docLink || '', item.category || 'PENGAJUAN', item.description || '')
                    .then(ok => console.log('[STORE] WA Eskalasi sent:', ok))
                    .catch(e => console.error('[STORE] WA Eskalasi error:', e));
            }

            // Web Notification untuk Perubahan Status
            this.addNotification({
                userId: item.userId,
                title: `Persuratan ${status === 'approved' ? 'Disetujui' : (status === 'escalated' ? 'Dieskalasi' : 'Ditolak')}`,
                message: `Permohonan "${item.title}" ${status === 'approved' ? 'telah disetujui' : (status === 'escalated' ? 'telah diteruskan ke level atas' : 'ditolak')} oleh ${reviewerName}.`,
                link: `#dashboard`,
                type: status === 'approved' ? 'success' : (status === 'escalated' ? 'info' : 'error')
            });
        }
    },
    deleteEvent(id) {
        const events = this.getEvents().filter(e => e.id !== id);
        localStorage.setItem('rohkris_events', JSON.stringify(events));
    },
    registerForEvent(eventId, userId) {
        const events = this.getEvents();
        const event = events.find(e => e.id === eventId);
        if (event && !(event.registeredUsers || []).includes(userId)) {
            if (event.maxCapacity && event.registeredUsers.length >= event.maxCapacity) return 'full';
            event.registeredUsers.push(userId);
            localStorage.setItem('rohkris_events', JSON.stringify(events));
            return 'success';
        }
        return event ? 'already' : 'notfound';
    },
    unregisterFromEvent(eventId, userId) {
        const events = this.getEvents();
        const event = events.find(e => e.id === eventId);
        if (event) {
            event.registeredUsers = event.registeredUsers.filter(id => id !== userId);
            localStorage.setItem('rohkris_events', JSON.stringify(events));
            return true;
        }
        return false;
    },

    // Tasks
    addTask(task) {
        task = this._sanitize(task);
        const tasks = this.getTasks();
        task.id = Date.now();
        task.progress = task.progress || 0;
        tasks.push(task);
        localStorage.setItem('rohkris_tasks', JSON.stringify(tasks));
        return task;
    },
    updateTask(id, updates) {
        updates = this._sanitize(updates);
        const tasks = this.getTasks();
        const idx = tasks.findIndex(t => t.id === id);
        if (idx > -1) {
            tasks[idx] = { ...tasks[idx], ...updates };
            localStorage.setItem('rohkris_tasks', JSON.stringify(tasks));
            return true;
        }
        return false;
    },
    deleteTask(id) {
        const tasks = this.getTasks().filter(t => t.id !== id);
        localStorage.setItem('rohkris_tasks', JSON.stringify(tasks));
    },

    // Attendance
    submitAttendance(record) {
        const attendance = this.getAllAttendance();
        record.id = Date.now();
        attendance.push(record);
        localStorage.setItem('rohkris_attendance', JSON.stringify(attendance));

        // Update individual user attendance counts
        const users = this.getUsers();
        record.presentIds.forEach(pid => {
            const u = users.find(u => u.id === pid);
            if (u) u.attendanceCount = (u.attendanceCount || 0) + 1;
        });
        localStorage.setItem('rohkris_users', JSON.stringify(users));

        // Real-time sync to Google Sheets — send detail per student
        import('./api/sheets.js').then(module => {
            const SheetsAPI = module.default;
            
            // 1. Send summary row  
            SheetsAPI.recordAttendance({
                ...record,
                source: 'We Care Attendance'
            }).catch(err => console.warn('Sheets sync summary failed:', err));
            
            // 2. Send individual student rows for granular tracking
            const allStudents = users.filter(u => u.class === record.class && u.role === 'siswa');
            const submitter = users.find(u => u.id === record.submittedBy);
            const batchData = allStudents.map(s => {
                const isPresent = (record.presentIds || []).includes(s.id);
                const reason = isPresent ? 'Hadir' : (record.notes?.[s.id] || 'Alfa');
                return {
                    userId: s.id,
                    userName: s.name,
                    userClass: record.class,
                    date: record.date,
                    status: reason,
                    submittedBy: submitter?.name || record.submittedBy,
                    source: 'We Care Detail'
                };
            });
            
            // Send batch in one call to avoid spamming the API
            SheetsAPI.recordAttendance({
                source: 'We Care Batch',
                class: record.class,
                date: record.date,
                submittedBy: submitter?.name || record.submittedBy,
                batch: batchData,
                totalPresent: (record.presentIds || []).length,
                totalAbsent: (record.absentIds || []).length
            }).catch(err => console.warn('Sheets batch sync failed:', err));
        });
    },

    updateAttendance(id, updates) {
        let attendance = this.getAllAttendance();
        const idx = attendance.findIndex(a => a.id === id);
        if (idx !== -1) {
            // Revert old presence counts
            const oldPresentIds = attendance[idx].presentIds || [];
            const users = this.getUsers();
            oldPresentIds.forEach(pid => {
                const u = users.find(u => u.id === pid);
                if (u && u.attendanceCount > 0) u.attendanceCount -= 1;
            });

            // Apply updates
            attendance[idx] = { ...attendance[idx], ...updates, submittedBy: updates.submittedBy || attendance[idx].submittedBy };

            // Apply new presence counts
            const newPresentIds = attendance[idx].presentIds || [];
            newPresentIds.forEach(pid => {
                const u = users.find(u => u.id === pid);
                if (u) u.attendanceCount = (u.attendanceCount || 0) + 1;
            });

            localStorage.setItem('rohkris_attendance', JSON.stringify(attendance));
            localStorage.setItem('rohkris_users', JSON.stringify(users));

            // Real-time sync to Google Sheets
            import('./api/sheets.js').then(module => {
                const SheetsAPI = module.default;
                SheetsAPI.recordAttendance({
                    ...attendance[idx],
                    source: 'We Care Attendance (Update)'
                }).catch(err => console.warn('Sheets sync failed:', err));
            });

            return true;
        }
        return false;
    },

    recordChurchCheckin(user) {
        // [Requirement 3] Check if admin has enabled scanning
        const config = this.getConfig();
        if (config.isScanningEnabled === false) {
            return { success: false, message: 'Status: Ditutup. Window scan kehadiran sudah berakhir.' };
        }

        const checkins = this.getChurchCheckins();
        const todayStr = new Date().toISOString().split('T')[0];
        
        // [Requirement 3] Strict 1x per student rule
        const alreadyCheckedIn = checkins.some(c => c.userId === user.id && c.date === todayStr);
        if (alreadyCheckedIn) {
            return { success: false, message: 'Status: Terdaftar. Kamu sudah melakukan presensi hari ini.' };
        }

        const newCheckin = {
            id: Date.now(),
            userId: user.id,
            userName: user.name,
            userClass: user.class || '-',
            date: todayStr,
            timestamp: new Date().toISOString()
        };

        checkins.unshift(newCheckin);
        localStorage.setItem('rohkris_church_attendance', JSON.stringify(checkins));

        // [Requirement 2] Real-time sync to Google Sheets
        SheetsAPI.recordAttendance({
            ...newCheckin,
            source: 'Website QR Presence'
        }).catch(err => console.warn('Sheets sync failed:', err));

        return { success: true, message: `Kehadiranmu dicatat! Shalom, ${user.name.split(' ')[0]} 🙏` };
    },



    // Broadcast Delivery Logs
    getDeliveryLogs() { return JSON.parse(localStorage.getItem('rohkris_delivery_logs') || '[]'); },
    addDeliveryLog(log) {
        const logs = this.getDeliveryLogs();
        log.id = Date.now();
        log.date = new Date().toISOString();
        logs.unshift(log); // newest first
        if (logs.length > 100) logs.pop(); // keep last 100 max
        localStorage.setItem('rohkris_delivery_logs', JSON.stringify(logs));
        return log;
    },
    clearDeliveryLogs() {
        localStorage.setItem('rohkris_delivery_logs', JSON.stringify([]));
    },

    // Announcements
    addAnnouncement(ann) {
        ann = this._sanitize(ann);
        const anns = this.getAnnouncements();
        ann.id = Date.now();
        ann.createdAt = new Date().toISOString();
        ann.readBy = [];
        anns.unshift(ann);
        localStorage.setItem('rohkris_announcements', JSON.stringify(anns));
        return ann;
    },
    markAnnouncementRead(annId, userId) {
        const anns = this.getAnnouncements();
        const ann = anns.find(a => a.id === annId);
        if (ann && !(ann.readBy || []).includes(userId)) {
            if (!ann.readBy) ann.readBy = [];
            ann.readBy.push(userId);
            localStorage.setItem('rohkris_announcements', JSON.stringify(anns));
        }
    },
    markAllAnnouncementsRead(userId) {
        const anns = this.getAnnouncements();
        let changed = false;
        anns.forEach(ann => {
            if (!(ann.readBy || []).includes(userId)) {
                if (!ann.readBy) ann.readBy = [];
                ann.readBy.push(userId);
                changed = true;
            }
        });
        if (changed) {
            localStorage.setItem('rohkris_announcements', JSON.stringify(anns));
        }
    },
    deleteAnnouncement(id) {
        const anns = this.getAnnouncements().filter(a => a.id !== id);
        localStorage.setItem('rohkris_announcements', JSON.stringify(anns));
    },

    // Prayer Requests
    addPrayerRequest(prayer) {
        prayer = this._sanitize(prayer);
        const prayers = this.getPrayers();
        prayer.id = Date.now();
        prayer.createdAt = new Date().toISOString();
        prayers.unshift(prayer);
        localStorage.setItem('rohkris_prayers', JSON.stringify(prayers));
        return prayer;
    },

    // ==================== USER MANAGEMENT ====================
    saveUsers(users) {
        localStorage.setItem('rohkris_users', JSON.stringify(users));
    },

       // Event Registration
    registerEvent(eventId, user) {
        // [DEPRECATED] Use registerForEvent instead.
        // Fixing to normalize data by only saving user ID if called
        const events = this.getEvents();
        const event = events.find(e => e.id === eventId);
        if (event && !event.registeredUsers.some(u => u.id === user.id || u === user.id)) {
            event.registeredUsers.push(user.id);
            localStorage.setItem('rohkris_events', JSON.stringify(events));
            return true;
        }
        return false;
    },
    unregisterEvent(eventId, userId) {
        const events = this.getEvents();
        const event = events.find(e => e.id === eventId);
        if (event) {
            event.registeredUsers = event.registeredUsers.filter(u => u.id !== userId);
            localStorage.setItem('rohkris_events', JSON.stringify(events));
            return true;
        }
        return false;
    },

    // Members
    addUser(user) {
        user = this._sanitize(user);
        const users = this.getUsers();
        user.id = Date.now();
        user.disabled = false;
        user.isRohkrisAnggota = user.isRohkrisAnggota !== undefined ? user.isRohkrisAnggota : true;
        users.push(user);
        this.saveUsers(users);
        return user;
    },

    updateUser(id, updates) {
        updates = this._sanitize(updates);
        const users = this.getUsers();
        const idx = users.findIndex(u => u.id === id);
        if (idx !== -1) {
            users[idx] = { ...users[idx], ...updates };
            this.saveUsers(users);
            
            // Sync to Google Sheets (Fire and forget)
            SheetsAPI.updateUser(id, updates).catch(() => {});
            return true;
        }
        return false;
    },

    deleteUser(id) {
        const users = this.getUsers().filter(u => u.id !== id);
        this.saveUsers(users);
    },

    exportUsersCSV() {
        const users = this.getUsers();
        const headers = ['id','username','password','role','name','gender','position','isWeCare','wecareClass','isRohkrisAnggota','title','division','class','avatar','phone','email','joinYear','disabled'];
        const rows = users.map(u => headers.map(h => {
            const val = u[h];
            if (val === null || val === undefined) return '';
            const str = String(val);
            return str.includes(',') || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str;
        }).join(','));
        return [headers.join(','), ...rows].join('\n');
    },

    importUsersCSV(csvText) {
        const lines = csvText.trim().split('\n');
        if (lines.length < 2) return false;
        const headers = lines[0].split(',').map(h => h.trim());
        const users = [];
        for (let i = 1; i < lines.length; i++) {
            const vals = lines[i].match(/(".*?"|[^,]*)/g) || [];
            const user = {};
            headers.forEach((h, idx) => {
                let val = (vals[idx] || '').trim().replace(/^"|"$/g, '').replace(/""/g, '"');
                if (h === 'id' || h === 'joinYear') val = val ? parseInt(val) : 0;
                else if (h === 'isWeCare' || h === 'isRohkrisAnggota' || h === 'disabled') val = val === 'true';
                else if (val === '') val = null;
                user[h] = val;
            });
            if (user.username && user.name) users.push(user);
        }
        if (users.length > 0) {
            this.saveUsers(users);
            return true;
        }
        return false;
    },

    exportUsersJSON() {
        return JSON.stringify(this.getUsers(), null, 2);
    },

    importUsersJSON(jsonText) {
        try {
            const users = JSON.parse(jsonText);
            if (Array.isArray(users) && users.length > 0) {
                this.saveUsers(users);
                return true;
            }
        } catch (e) { /* invalid JSON */ }
        return false;
    },

    // Force re-seed (for admin reset) — preserves critical config like API keys
    async resetDatabase() {
        // Backup config so API keys & WAHA settings survive the reset
        const configBackup = localStorage.getItem('rohkris_config');
        
        const keysToRemove = [
            'rohkris_initialized_v6', 'rohkris_users', 'rohkris_students',
            'rohkris_events', 'rohkris_finances', 'rohkris_tasks', 'rohkris_attendance',
            'rohkris_announcements', 'rohkris_prayers', 'rohkris_gallery',
            'rohkris_schedules', 'rohkris_feedback', 'rohkris_config',
            'rohkris_approvals', 'rohkris_leaves', 'rohkris_bp_attendance',
            'rohkris_church_attendance'
        ];
        keysToRemove.forEach(k => localStorage.removeItem(k));
        
        await this.init();
        
        // Restore saved config values (deep merge with freshly seeded defaults)
        if (configBackup) {
            try {
                const savedCfg = JSON.parse(configBackup);
                this.updateConfig(savedCfg);
            } catch(e) { /* ignore corrupted backup */ }
        }
    },

    // ==================== FINANCE ALIAS ====================
    addFinance(tx) { return this.addTransaction(tx); },
    deleteFinance(id) { return this.deleteTransaction(id); },

    getQrisImage() {
        return localStorage.getItem('rohkris_qris_image') || '';
    },
    
    setQrisImage(url) {
        localStorage.setItem('rohkris_qris_image', url);
    },
    // ==================== ONLINE STATUS (Requirement 9) ====================
    heartbeat(userId) {
        if (!userId) return;
        const users = this.getUsers();
        const idx = users.findIndex(u => u.id === userId);
        if (idx !== -1) {
            // [OPTIMIZATION: Local Patch to prevent re-stringifying 500+ items every minute]
            // We just fetch the raw string, do a targeted regex/replace or just save full for simplicity if small
            // But doing it full is safer. However, we'll only do it if it actually changed meaningfully (>1m diff)
            const nowTime = new Date().getTime();
            const lastTime = users[idx].lastSeen ? new Date(users[idx].lastSeen).getTime() : 0;
            
            if (nowTime - lastTime > 45000 || !users[idx].active) { // only update if older than 45s
                users[idx].active = true;
                users[idx].lastSeen = new Date().toISOString();
                localStorage.setItem('rohkris_users', JSON.stringify(users));
            }
        }
    },

    getOnlineUsers() {
        // Users active in the last 2 minutes
        const twoMinutesAgo = Date.now() - (2 * 60 * 1000);
        return this.getUsers().filter(u => {
            if (!u.lastSeen) return false;
            return new Date(u.lastSeen).getTime() > twoMinutesAgo;
        });
    },

    setOffline(userId) {
        if (!userId) return;
        const users = this.getUsers();
        const idx = users.findIndex(u => u.id === userId);
        if (idx !== -1) {
            users[idx].active = false;
            localStorage.setItem('rohkris_users', JSON.stringify(users));
        }
    },

    // ==================== DELIVERY LOGS (Broadcast Tracker) ====================
    getDeliveryLogs() {
        return this._safeParse('rohkris_delivery_logs', []);
    },
    addDeliveryLog(logEntry) {
        const logs = this.getDeliveryLogs();
        logEntry.id = Date.now();
        logs.unshift(logEntry); // push to top
        if (logs.length > 200) logs.length = 200; // Keep only last 200
        localStorage.setItem('rohkris_delivery_logs', JSON.stringify(logs));
    },
    clearDeliveryLogs() {
        localStorage.setItem('rohkris_delivery_logs', JSON.stringify([]));
    }
};

export default Store;
