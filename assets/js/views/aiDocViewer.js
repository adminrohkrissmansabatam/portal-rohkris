import Store from '../store.js';

const AiDocViewer = {
    render() {
        return `
        <div class="min-h-screen bg-gray-100 flex flex-col font-sans" id="aidoc-viewer-container">
            <!-- Loading State -->
            <div id="aidoc-loading" class="flex-1 flex flex-col items-center justify-center p-6 bg-white">
                <i class="ph-bold ph-spinner animate-spin text-5xl text-brand-500 mb-6"></i>
                <h2 class="text-2xl font-black text-gray-900 mb-2">Mengunduh Dokumen AI...</h2>
                <p class="text-sm text-gray-500 font-medium">Menghubungkan ke server Rohkris.</p>
            </div>

            <!-- Content State (Hidden Initially) -->
            <div id="aidoc-content" class="hidden flex-1 flex flex-col h-screen overflow-hidden">
                <!-- Toolbar -->
                <header class="bg-white border-b border-gray-200 px-6 py-4 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm shrink-0 z-50">
                    <div class="flex items-center gap-4">
                        <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                            <i class="ph-fill ph-magic-wand text-2xl"></i>
                        </div>
                        <div>
                            <h1 class="font-black text-gray-900 text-[17px] leading-tight flex items-center gap-2" id="aidoc-title">
                                Draft Dokumen AI
                                <span class="bg-indigo-100 text-indigo-700 text-[10px] uppercase font-black px-2 py-0.5 rounded-md border border-indigo-200 shrink-0 shadow-sm"><i class="ph-bold ph-robot mr-1"></i> WA Generated</span>
                            </h1>
                            <p class="text-[11px] text-gray-500 font-bold mt-0.5 tracking-wide" id="aidoc-meta">Pembuat: - | ID: -</p>
                        </div>
                    </div>
                    
                    <div class="flex items-center gap-3 w-full sm:w-auto">
                        <button onclick="window.print()" class="px-5 py-2.5 bg-gray-900 text-white hover:bg-black rounded-xl font-bold text-sm transition-all flex items-center gap-2 shadow-lg shadow-gray-900/20 hover:scale-105 duration-200 border-b-4 border-gray-700 active:border-b-0 active:translate-y-1"><i class="ph-bold ph-printer text-lg"></i> Cetak PDF / Kertas</button>
                    </div>
                </header>

                <!-- Document Paper Canvas -->
                <main class="flex-1 p-4 sm:p-8 overflow-y-auto w-full flex justify-center pb-32 relative bg-gray-200/80" id="aidoc-scroll-area">
                    <!-- Lembar A4 -->
                    <div id="aidoc-paper" class="bg-white shadow-[0_15px_50px_rgba(0,0,0,0.1)] rounded-sm w-full max-w-[820px] min-h-[1160px] p-[60px] relative transition-all duration-300 text-black" style="font-family: 'Times New Roman', Times, serif;">
                        
                        <!-- Kop Surat Resmi -->
                        <div style="border-bottom: 3px solid black; padding-bottom: 10px; margin-bottom: 28px; display: flex; align-items: center; gap: 0;">
                            <img src="./assets/images/logo-smansa.png" onerror="this.src='./assets/images/logo-leviel.png'" style="width: 90px; height: 90px; object-fit: contain; flex-shrink: 0;" />
                            <div style="flex: 1; text-align: center; padding: 0 8px;">
                                <h1 style="margin: 0 0 1px 0; font-family: 'Times New Roman', Times, serif; font-size: 22px; font-weight: bold; text-transform: uppercase; white-space: nowrap; letter-spacing: 0.5px; line-height: 1.15;">SMA NEGERI 1 BATAM</h1>
                                <h2 style="margin: 0 0 4px 0; font-family: 'Times New Roman', Times, serif; font-size: 16px; font-weight: bold; text-transform: uppercase; white-space: nowrap; letter-spacing: 0.3px; line-height: 1.2;">BADAN PENGURUS HARIAN ROHANI KRISTEN</h2>
                                <p style="margin: 0; font-family: 'Times New Roman', Times, serif; font-size: 12px; line-height: 1.45; font-weight: normal;">Jl. R. Soerapto No.1 Sei Harapan, Batam</p>
                                <p style="margin: 0; font-family: 'Times New Roman', Times, serif; font-size: 12px; line-height: 1.45; font-weight: normal;">Fax.(0778)321438 | Web:<a href="https://smansa-batam.sch.id/" style="color: blue; text-decoration: underline;">https://smansa-batam.sch.id/</a></p>
                            </div>
                            <img src="./assets/images/logo-rohkris.png" onerror="this.style.display='none'" style="width: 90px; height: 90px; object-fit: contain; flex-shrink: 0;" />
                        </div>

                        <!-- Info Header Surat AI -->
                        <table style="width: 100%; margin-bottom: 30px; font-size: 16px;">
                            <tr><td style="width: 80px; padding: 2px 0;">Nomor</td><td id="aidoc-nomor">: -</td></tr>
                            <tr><td style="padding: 2px 0;">Lampiran</td><td id="aidoc-lampiran">: -</td></tr>
                            <tr><td style="padding: 2px 0;">Hal</td><td id="aidoc-hal">: -</td></tr>
                        </table>

                        <div style="margin-bottom: 25px; font-size: 16px;">
                            Yth. <b id="aidoc-kepada">-</b><br>
                            di Tempat
                        </div>

                        <!-- Konten Dokumen Dinamis (Diisi AI) -->
                        <div id="aidoc-text-area" class="min-h-[450px]" style="font-size: 16px; line-height: 1.5; text-align: justify; color: black; margin-bottom: 50px;">
                            <!-- Teks AI -->
                        </div>

                        <!-- Tanda Tangan Tertaut -->
                        <div style="margin-top: 60px; display: flex; justify-content: flex-end; text-align: center; font-size: 16px;">
                            <div style="width: 250px;">
                                <p style="margin-bottom: 8px;" id="aidoc-tanggal-ttd">Batam, -<br>Ketua Umum</p>
                                <div style="height: 100px;"></div>
                                <p style="margin-top: 5px; font-weight: bold; display: inline-block; border-bottom: 1.5px solid black; padding-bottom: 1px;" id="aidoc-ttd-nama"><u id="aidoc-panitia">-</u></p>
                            </div>
                        </div>

                    </div>
                </main>
            </div>
            
            <!-- Error State -->
            <div id="aidoc-error" class="hidden flex-1 flex flex-col items-center justify-center p-6 text-center bg-gray-50 h-screen">
                <div class="w-24 h-24 bg-red-100/50 text-red-500 rounded-full flex items-center justify-center mb-6 shadow-inner ring-8 ring-red-50 relative overflow-hidden">
                    <i class="ph-bold ph-warning-circle text-5xl relative z-10"></i>
                </div>
                <h2 class="text-3xl font-black text-gray-900 mb-3 tracking-tight">Dokumen Tidak Ditemukan</h2>
                <p class="text-gray-500 max-w-sm mx-auto mb-10 text-sm leading-relaxed" id="aidoc-err-msg">Maaf, sesi dokumen telah kadaluarsa atau koneksi terputus. Harap minta bot WA membuat ulang dokumen, atau pastikan URL server Anda aktif.</p>
                <a href="#dashboard" class="px-8 py-3.5 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all hover:scale-105 hover:shadow-xl shadow-gray-900/20 flex items-center gap-2">
                    <i class="ph-bold ph-house"></i> Kembali ke Dashboard
                </a>
            </div>
        </div>
        `;
    },

    afterRender() {
        // Extract params
        const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
        const docId = urlParams.get('id');
        const token = urlParams.get('token') || urlParams.get('v');

        if (!docId || !token) {
            this.showError('Link tidak valid. Pastikan ID dan Token lengkap dalam URL.');
            return;
        }

        // Try to load document from localStorage first (Web-Generated docs)
        const archives = Store.getDocumentArchives ? Store.getDocumentArchives() : JSON.parse(localStorage.getItem('rohkris_doc_archives') || '[]');
        const localDoc = archives.find(d => d.id === docId || d._docId === docId || ('DOC-LV-' + d.id) === docId);

        if (localDoc && (localDoc.token === token || localDoc._token === token)) {
            this.renderContent({
                _sender: localDoc.userName || localDoc._sender || 'Sistem Web',
                _docId: docId,
                _date: localDoc.date || localDoc._date || new Date().toISOString(),
                _token: token,
                nomorSurat: localDoc.nomorSurat || localDoc.nomor || '',
                lampiran: localDoc.lampiran || '-',
                hal: localDoc.hal || localDoc.perihal || localDoc.type || 'Dokumen Resmi',
                kepada: localDoc.kepada || localDoc.tujuan || 'Pihak Terkait',
                tanggal: localDoc.tanggal || '',
                jabatanPanitia: localDoc.jabatanPanitia || 'Ketua / Panitia',
                namaPanitia: localDoc.namaPanitia || localDoc.userName || 'BPH Rohkris',
                salamPembuka: localDoc.salamPembuka || '',
                isiSurat: localDoc.isiSurat || localDoc.content || localDoc.description || '',
                penutup: localDoc.penutup || localDoc.salamPenutup || ''
            });
            return;
        }

        // Also try Leaves (Surat Izin)
        const leaves = Store.getLeaves ? Store.getLeaves() : JSON.parse(localStorage.getItem('rohkris_leaves') || '[]');
        const leaveDoc = leaves.find(l => ('DOC-LV-' + l.id) === docId && l.token === token);

        if (leaveDoc) {
            this.renderContent({
                _sender: leaveDoc.userName || 'Siswa',
                _docId: docId,
                _date: leaveDoc.submittedAt || new Date().toISOString(),
                _token: token,
                nomorSurat: `${leaveDoc.id}/ROHKRIS-IZIN/${new Date().getFullYear()}`,
                lampiran: '-',
                hal: 'Surat Izin Tidak Hadir',
                kepada: 'Pembina Rohkris SMANSA Batam',
                tanggal: new Date(leaveDoc.submittedAt || Date.now()).toLocaleDateString('id-ID', {day:'numeric',month:'long',year:'numeric'}),
                jabatanPanitia: 'Pemohon',
                namaPanitia: leaveDoc.userName,
                salamPembuka: 'Dengan hormat,',
                isiSurat: `Saya yang bertanda tangan di bawah ini, ${leaveDoc.userName} dari Kelas ${leaveDoc.userClass}, mengajukan permohonan izin untuk tidak menghadiri kegiatan "${leaveDoc.eventName}" pada tanggal ${leaveDoc.eventDate}.\n\nAlasan: ${leaveDoc.reason}\n${leaveDoc.notes ? 'Keterangan tambahan: ' + leaveDoc.notes : ''}\n\nDemikian surat izin ini dibuat. Atas perhatian dan kebijakan Bapak/Ibu, saya ucapkan terima kasih.`,
                penutup: 'Hormat saya,'
            });
            return;
        }

        this.showError('Dokumen tidak ditemukan di sistem lokal. Kemungkinan telah dihapus atau token tidak cocok.');
    },

    renderContent(doc) {
        document.getElementById('aidoc-loading').classList.add('hidden');
        document.getElementById('aidoc-error').classList.add('hidden');
        document.getElementById('aidoc-content').classList.remove('hidden');

        // Fill Metadata
        const dateObj = new Date(doc._date);
        document.getElementById('aidoc-title').innerHTML = `Draft Surat AI <span class="bg-indigo-100 text-indigo-700 text-[10px] uppercase font-black px-2 py-0.5 rounded-md border border-indigo-200 shrink-0 shadow-sm"><i class="ph-bold ph-robot mr-1"></i> WA Generated</span>`;
        document.getElementById('aidoc-meta').textContent = `Via: ${doc._sender} | Doc ID: ${doc._docId} | ${dateObj.toLocaleDateString('id-ID', {day:'numeric',month:'short',year:'numeric'})}`;

        // Fill Form Data (From JSON standard template)
        document.getElementById('aidoc-nomor').textContent = ': ' + (doc.nomorSurat || '---/ROHKRIS/---');
        document.getElementById('aidoc-lampiran').textContent = ': ' + (doc.lampiran || '-');
        document.getElementById('aidoc-hal').textContent = ': ' + (doc.hal || doc.perihal || 'Pemberitahuan');
        
        document.getElementById('aidoc-kepada').textContent = doc.kepada || 'Pihak Terkait';
        
        document.getElementById('aidoc-tanggal-ttd').innerHTML = `Batam, ${doc.tanggal || dateObj.toLocaleDateString('id-ID', {day:'numeric',month:'long',year:'numeric'})}<br>${doc.jabatanPanitia || 'Ketua / Panitia'}`;
        document.getElementById('aidoc-panitia').textContent = doc.namaPanitia || 'BPH Rohkris';

        // Tembuskan Teks Alinea
        let htmlTeks = '';
        if (doc.salamPembuka) htmlTeks += `<p style="margin-bottom:15px;">${doc.salamPembuka}</p>`;
        
        if (doc.isiSurat) {
            // Bisa berupa string panjang atau array paragraf
            if (Array.isArray(doc.isiSurat)) {
                doc.isiSurat.forEach(p => htmlTeks += `<p style="margin-bottom:12px; text-indent:45px;">${p}</p>`);
            } else {
                const paragraphs = doc.isiSurat.split('\\n').filter(p => p.trim() !== '');
                paragraphs.forEach(p => htmlTeks += `<p style="margin-bottom:12px; text-indent:45px;">${p}</p>`);
            }
        }
        
        if (doc.penutup || doc.salamPenutup) htmlTeks += `<br><p style="margin-bottom:15px;">${doc.penutup || doc.salamPenutup}</p>`;
        
        document.getElementById('aidoc-text-area').innerHTML = htmlTeks;
    },

    showError(msg) {
        document.getElementById('aidoc-loading').classList.add('hidden');
        document.getElementById('aidoc-content').classList.add('hidden');
        document.getElementById('aidoc-error').classList.remove('hidden');
        if (msg) document.getElementById('aidoc-err-msg').textContent = msg;
    }
};

export default AiDocViewer;
