import Store from '../store.js';

const DocumentViewer = {
    render() {
        return `
        <div class="min-h-screen bg-gray-100 flex flex-col font-sans" id="doc-viewer-container">
            <!-- Loading State -->
            <div id="doc-loading" class="flex-1 flex flex-col items-center justify-center p-6">
                <i class="ph-bold ph-spinner animate-spin text-4xl text-brand-500 mb-4"></i>
                <h2 class="text-xl font-bold text-gray-800">Menyiapkan Dokumen Terenkripsi...</h2>
                <p class="text-sm text-gray-500 mt-2">Memeriksa kunci token akses aman Anda.</p>
            </div>

            <!-- Content State (Hidden Initially) -->
            <div id="doc-content" class="hidden flex-1 flex flex-col">
                <!-- Toolbar -->
                <header class="bg-white border-b border-gray-200 px-6 py-4 flex flex-col sm:flex-row gap-4 items-center justify-between sticky top-0 z-50 shadow-sm">
                    <div class="flex items-center gap-3">
                        <img src="./assets/images/logo-leviel.png" class="h-10 w-auto hidden sm:block" alt="Logo">
                        <div>
                            <h1 class="font-bold text-gray-900 text-lg leading-tight flex items-center gap-2" id="doc-title">
                                Judul Dokumen
                                <span class="bg-blue-100 text-blue-700 text-[10px] uppercase font-black px-2 py-0.5 rounded-md border border-blue-200 shrink-0">VIEW ONLY</span>
                            </h1>
                            <p class="text-xs text-gray-500 font-medium" id="doc-meta">ID: - | Diterbitkan: -</p>
                        </div>
                    </div>
                    
                    <div class="flex flex-wrap items-center gap-3 w-full sm:w-auto" id="doc-actions">
                        <!-- Action buttons injected here based on doc status and type -->
                    </div>
                </header>

                <!-- Document Paper Canvas -->
                <main class="flex-1 p-4 sm:p-8 overflow-y-auto w-full flex justify-center pb-24 relative bg-gray-100/80">
                    <!-- The A4 Paper -->
                    <div class="bg-white shadow-[0_0_40px_rgba(0,0,0,0.05)] rounded-sm w-full max-w-[800px] overflow-hidden relative" style="min-height: 1122px;" id="paper-container">
                        <!-- Printed HTML injected here -->
                    </div>
                </main>
            </div>
            
            <!-- Error State -->
            <div id="doc-error" class="hidden flex-1 flex flex-col items-center justify-center p-6 text-center bg-gray-50">
                <div class="w-24 h-24 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6 shadow-inner ring-8 ring-red-50">
                    <i class="ph-fill ph-lock-key text-5xl"></i>
                </div>
                <h2 class="text-3xl font-black text-gray-900 mb-3 tracking-tight">Akses Ditolak</h2>
                <p class="text-gray-500 max-w-sm mx-auto mb-10 text-sm leading-relaxed">Maaf, link tautan dokumen ini tidak valid, telah dihapus, atau Anda tidak memiliki token yang benar untuk melihat isinya.</p>
                <a href="#login" class="px-8 py-3.5 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all hover:scale-105 hover:shadow-xl flex items-center gap-2">
                    <i class="ph-bold ph-sign-in"></i> Menuju Beranda Login
                </a>
            </div>
        </div>
        `;
    },

    afterRender() {
        const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
        const docId = urlParams.get('id');
        const token = urlParams.get('v');

        setTimeout(() => this.loadDocument(docId, token), 700); // Simulate secure connection & token validation
    },

    loadDocument(docId, token) {
        document.getElementById('doc-loading').classList.add('hidden');

        if (!docId || !token) {
            document.getElementById('doc-error').classList.remove('hidden');
            return;
        }

        const doc = Store.getDocumentArchiveByToken(token);
        if (!doc || doc.id !== docId) {
            document.getElementById('doc-error').classList.remove('hidden');
            return;
        }

        // Access Granted! Render the Document
        document.getElementById('doc-content').classList.remove('hidden');
        document.getElementById('doc-title').innerHTML = `${doc.title} <span class="bg-emerald-100 text-emerald-700 text-[10px] uppercase font-black px-2 py-0.5 rounded-md ml-1 border border-emerald-200 flex items-center shrink-0 shadow-sm"><i class="ph-fill ph-shield-check mr-1 text-sm"></i> SECURE LINK</span>`;
        document.getElementById('doc-meta').textContent = `Document ID: ${doc.id} • Diterbitkan: ${new Date(doc.date).toLocaleDateString('id-ID', {day:'numeric', month:'long', year:'numeric'})}`;

        this.renderPaper(doc);
        this.renderActions(doc);
    },

    renderPaper(doc) {
        const container = document.getElementById('paper-container');
        
        if (doc.contentType === 'leave') {
            const data = doc.contentData;
            
            // To ensure logo loads regardless of file:// or http://
            const logoUrl = window.location.protocol === 'file:' 
                ? './assets/images/logo-leviel.png' 
                : window.location.origin + window.location.pathname + 'assets/images/logo-leviel.png';
            
            container.innerHTML = `
            <div style="font-family: 'Times New Roman', Times, serif; padding: 60px 70px; color: #000; line-height: 1.5; font-size: 15px;">
                <div style="display: flex; align-items: center; border-bottom: 3px solid #000; padding-bottom: 10px; margin-bottom: 28px;">
                    <img src="./assets/images/logo-smansa.png" onerror="this.src='./assets/images/logo-leviel.png'" style="width: 90px; height: 90px; object-fit: contain; flex-shrink: 0;" />
                    <div style="flex: 1; text-align: center; padding: 0 8px;">
                        <h1 style="margin: 0 0 1px 0; font-size: 22px; font-weight: bold; text-transform: uppercase; white-space: nowrap; letter-spacing: 0.5px; line-height: 1.15;">SMA NEGERI 1 BATAM</h1>
                        <h2 style="margin: 0 0 4px 0; font-size: 16px; font-weight: bold; text-transform: uppercase; white-space: nowrap; letter-spacing: 0.3px; line-height: 1.2;">BADAN PENGURUS HARIAN ROHANI KRISTEN</h2>
                        <p style="margin: 0; font-size: 12px; line-height: 1.45;">Jl. R. Soerapto No.1 Sei Harapan, Batam</p>
                        <p style="margin: 0; font-size: 12px; line-height: 1.45;">Fax.(0778)321438 | Web:<a href="https://smansa-batam.sch.id/" style="color: blue; text-decoration: underline;">https://smansa-batam.sch.id/</a></p>
                    </div>
                    <img src="./assets/images/logo-rohkris.png" onerror="this.style.display='none'" style="width: 90px; height: 90px; object-fit: contain; flex-shrink: 0;" />
                </div>
                
                <div style="text-align: right; margin-bottom: 40px;">
                    Batam, ${new Date(data.submittedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>

                <div style="margin-bottom: 40px;">
                    Yth. ${doc.target}<br>
                    SMA Negeri 1 Batam<br>
                    di Tempat
                </div>

                <div style="margin-bottom: 20px;">
                    Dengan hormat,
                </div>

                <div style="margin-bottom: 15px;">
                    Saya yang bertanda tangan di bawah ini:
                </div>

                <table style="width: 100%; margin-bottom: 30px; margin-left: 30px;">
                    <tr><td style="width: 150px; padding: 5px 0;">Nama Lengkap</td><td>: <b>${data.userName}</b></td></tr>
                    <tr><td style="padding: 5px 0;">Kelas</td><td>: ${data.userClass}</td></tr>
                    <tr><td style="padding: 5px 0;">ID Anggota</td><td>: ${data.userId}</td></tr>
                </table>

                <div style="margin-bottom: 20px; text-align: justify;">
                    Memohon izin untuk <b>Pemberitahuan ${data.reason.toUpperCase()}</b> pada kegiatan <b>${data.eventName}</b> yang dijadwalkan pada hari ${new Date(data.eventDate).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}.
                </div>

                <div style="margin-bottom: 40px; text-align: justify; line-height: 1.6;">
                    Keterangan/Alasan spesifik dari pemohon: <br>
                    <div style="padding: 10px 15px; background: #f9fafb; border-left: 3px solid #9ca3af; margin-top: 8px; border-radius: 0 4px 4px 0; font-family: Arial, sans-serif; font-size: 14px;">
                        <i>"${data.notes}"</i>
                    </div>
                </div>

                <div style="margin-bottom: 60px; text-align: justify;">
                    Demikian surat permohonan izin ini kami sampaikan dengan sebenarnya. Atas perhatian dan kebijaksanaan Bapak/Ibu/Saudara, kami ucapkan terima kasih.
                </div>

                <div style="float: right; text-align: center; width: 250px;">
                    Hormat kami,<br><br><br><br>
                    <div style="border-bottom: 1px solid #000; width: 80%; margin: 0 auto; display: inline-block;"></div><br>
                    <b>${data.userName}</b>
                </div>

                <div style="clear: both; margin-top: 100px; padding: 20px; background: #fafafa; border: 1px solid #e5e7eb; border-left: 5px solid ${doc.status==='approved'?'#10b981':doc.status==='rejected'?'#ef4444':'#f59e0b'}; font-family: Arial, sans-serif; font-size: 13px; border-radius: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                    <div style="display: flex; justify-content: space-between; align-items: start;">
                        <div>
                            <b style="font-size: 14px;">STATUS DOKUMEN SISTEM:</b><br><br>
                            ${doc.status === 'approved' ? '<span style="color:#10b981; font-weight: bold; font-size: 16px;">DISETUJUI (APPROVED)</span>' : doc.status === 'rejected' ? '<span style="color:#ef4444; font-weight: bold; font-size: 16px;">DITOLAK (REJECTED)</span>' : '<span style="color:#f59e0b; font-weight: bold; font-size: 16px;">MENUNGGU PERSETUJUAN...</span>'}<br>
                            ${doc.status !== 'pending' && data.reviewNote ? `<br><b>Catatan Autoritas:</b> ${data.reviewNote}` : ''}
                        </div>
                        <img src="./assets/images/logo-leviel.png" style="width: 40px; opacity: 0.2; filter: grayscale(100%);">
                    </div>
                    <div style="margin-top: 15px; font-size: 11px; color: #6b7280; border-top: 1px solid #e5e7eb; padding-top: 10px;">
                        Dokumen elektronik ini diterbitkan langsung oleh Portal Terpadu We Care Rohkris SMAN 1 Batam. Diakui sah dan resmi sebagai pengganti tanda tangan basah (Authorized Timestamp: ${new Date(doc.date).getTime()}).
                    </div>
                </div>
            </div>
            `;
        } else if (doc.contentType === 'approval') {
            const data = doc.contentData || {};
            const logoUrl = window.location.protocol === 'file:' 
                ? './assets/images/logo-leviel.png' 
                : window.location.origin + window.location.pathname + 'assets/images/logo-leviel.png';
            
            container.innerHTML = `
            <div style="font-family: 'Times New Roman', Times, serif; padding: 60px 70px; color: #000; line-height: 1.5; font-size: 15px;">
                <div style="display: flex; align-items: center; border-bottom: 3px solid #000; padding-bottom: 10px; margin-bottom: 28px;">
                    <img src="./assets/images/logo-smansa.png" onerror="this.src='./assets/images/logo-leviel.png'" style="width: 90px; height: 90px; object-fit: contain; flex-shrink: 0;" />
                    <div style="flex: 1; text-align: center; padding: 0 8px;">
                        <h1 style="margin: 0 0 1px 0; font-size: 22px; font-weight: bold; text-transform: uppercase; white-space: nowrap; letter-spacing: 0.5px; line-height: 1.15;">SMA NEGERI 1 BATAM</h1>
                        <h2 style="margin: 0 0 4px 0; font-size: 16px; font-weight: bold; text-transform: uppercase; white-space: nowrap; letter-spacing: 0.3px; line-height: 1.2;">BADAN PENGURUS HARIAN ROHANI KRISTEN</h2>
                        <p style="margin: 0; font-size: 12px; line-height: 1.45;">Jl. R. Soerapto No.1 Sei Harapan, Batam</p>
                        <p style="margin: 0; font-size: 12px; line-height: 1.45;">Fax.(0778)321438 | Web:<a href="https://smansa-batam.sch.id/" style="color: blue; text-decoration: underline;">https://smansa-batam.sch.id/</a></p>
                    </div>
                    <img src="./assets/images/logo-rohkris.png" onerror="this.style.display='none'" style="width: 90px; height: 90px; object-fit: contain; flex-shrink: 0;" />
                </div>
                
                <div style="text-align: right; margin-bottom: 40px;">
                    Diterbitkan tanggal: ${new Date(doc.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>

                <div style="text-align: center; margin-bottom: 30px;">
                    <h2 style="margin: 0; font-size: 18px; text-transform: uppercase; text-decoration: underline;">${data.title || 'DOKUMEN PENGAJUAN'}</h2>
                    <p style="margin: 5px 0 0; font-size: 14px;">Nomor Referensi: ${doc.id}</p>
                </div>

                <div style="margin-bottom: 20px;">
                    <table style="width: 100%;">
                        <tr><td style="width: 180px; padding: 3px 0;">Kategori Pengajuan</td><td>: <b>${data.category || '-'}</b></td></tr>
                        <tr><td style="padding: 3px 0;">Level Keputusan / SK</td><td>: <b>${(data.scale || '').toUpperCase()}</b></td></tr>
                    </table>
                </div>

                <div style="margin-bottom: 40px; text-align: justify; line-height: 1.6;">
                    Deskripsi Detail Permohonan / Usulan: <br>
                    <div style="padding: 15px; margin-top: 10px; border: 1px solid #ccc; font-family: Arial, sans-serif; font-size: 14px; min-height: 150px; background: #fff;">
                        ${(data.description || '').replace(/\n/g, '<br>')}
                    </div>
                </div>

                ${data.amount > 0 ? `
                <div style="margin-bottom: 40px;">
                    <b>Estimasi Kebutuhan RAB:</b> Rp ${data.amount.toLocaleString('id-ID')}
                </div>` : ''}

                <table style="width: 100%; margin-top: 60px;">
                    <tr>
                        <td style="width: 50%; text-align: center;">
                            Dibuat oleh,<br><br><br><br>
                            <div style="border-bottom: 1px solid #000; width: 60%; margin: 0 auto;"></div>
                            <b>Pengurus: Div. ${data.divisionName || ''}</b>
                        </td>
                        <td style="width: 50%; text-align: center;">
                            Kepada Yth,<br><br><br><br>
                            <div style="border-bottom: 1px solid #000; width: 60%; margin: 0 auto;"></div>
                            <b>${doc.target}</b>
                        </td>
                    </tr>
                </table>

                <div style="clear: both; margin-top: 80px; padding: 20px; background: #fafafa; border: 1px solid #e5e7eb; border-left: 5px solid ${doc.status==='approved'?'#10b981':doc.status==='rejected'?'#ef4444':'#f59e0b'}; font-family: Arial, sans-serif; font-size: 13px; border-radius: 6px;">
                    <b style="font-size: 14px;">STATUS PENGESAHAN DOKUMEN:</b><br><br>
                    ${doc.status === 'approved' ? '<span style="color:#10b981; font-weight: bold; font-size: 16px;">DISETUJUI (APPROVED)</span>' : doc.status === 'rejected' ? '<span style="color:#ef4444; font-weight: bold; font-size: 16px;">DITOLAK (REJECTED)</span>' : '<span style="color:#f59e0b; font-weight: bold; font-size: 16px;">MENUNGGU KEPUTUSAN...</span>'}<br>
                </div>
            </div>
            `;
        }
    },

    renderActions(doc) {
        const container = document.getElementById('doc-actions');
        let html = '';

        // Add Print button for all document types!
        html += `<button onclick="window.print()" class="px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl font-bold text-sm transition-colors flex items-center gap-2 border border-gray-200"><i class="ph-bold ph-printer"></i> Cetak PDF</button>`;

        // Only show approve/reject buttons if the document type supports it and it's pending
        if ((doc.contentType === 'leave' || doc.contentType === 'approval') && doc.status === 'pending') {
            html += `
                <div class="h-6 w-px bg-gray-300 mx-1 hidden sm:block"></div>
                <button id="btn-reject" class="px-5 py-2.5 bg-red-50 text-red-600 border border-red-200 rounded-xl font-bold hover:bg-red-100 hover:text-red-700 transition-colors text-sm w-full sm:w-auto flex items-center justify-center gap-2"><i class="ph-bold ph-x"></i> Tolak</button>
                <button id="btn-approve" class="px-5 py-2.5 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors shadow-md shadow-green-600/20 text-sm w-full sm:w-auto flex items-center justify-center gap-2"><i class="ph-bold ph-check"></i> Berikan Persetujuan</button>
            `;
        } else if (doc.status === 'approved') {
            html += `
                <div class="h-6 w-px bg-gray-300 mx-1 hidden sm:block"></div>
                <div class="px-4 py-2 bg-green-50 text-green-700 rounded-xl font-bold text-sm border border-green-200 flex items-center gap-2"><i class="ph-bold ph-check-circle"></i> Dokumen Selesai</div>
            `;
        } else if (doc.status === 'rejected') {
            html += `
                <div class="h-6 w-px bg-gray-300 mx-1 hidden sm:block"></div>
                <div class="px-4 py-2 bg-red-50 text-red-700 rounded-xl font-bold text-sm border border-red-200 flex items-center gap-2"><i class="ph-bold ph-x-circle"></i> Ditolak</div>
            `;
        }

        container.innerHTML = html;

        // Bind approval buttons
        const btnApprove = document.getElementById('btn-approve');
        const btnReject = document.getElementById('btn-reject');

        if (btnApprove) {
            btnApprove.addEventListener('click', () => {
                Swal.fire({
                    title: 'Persetujuan Resmi',
                    text: 'Berikan pengesahan untuk permohonan ini. Anda bisa menambahkan catatan khusus (opsional):',
                    input: 'text',
                    inputPlaceholder: 'Contoh: Selamat istirahat, semoga lekas sembuh...',
                    showCancelButton: true,
                    confirmButtonText: 'Sah! Setujui',
                    cancelButtonText: 'Batal',
                    confirmButtonColor: '#10b981',
                    icon: 'question'
                }).then(result => {
                    if (result.isConfirmed) {
                        if (doc.contentType === 'leave') {
                            Store.reviewLeave(doc.refId, 'approved', result.value, 'Manajemen (Via SmartLink API)');
                        } else if (doc.contentType === 'approval') {
                            Store.processApproval(doc.refId, 'approved', result.value, 'Manajemen / Eksekutif (Via SmartLink API)');
                            
                            // Also update the document archive status to sync the UI
                            const archives = JSON.parse(localStorage.getItem('rohkris_doc_archives')) || [];
                            const docIdx = archives.findIndex(a => a.id === doc.id);
                            if(docIdx > -1) { archives[docIdx].status = 'approved'; localStorage.setItem('rohkris_doc_archives', JSON.stringify(archives)); }
                        }
                        Swal.fire('Disahkan!', 'Dokumen telah disetujui secara resmi. Halaman akan dimuat ulang.', 'success').then(() => {
                            window.location.reload();
                        });
                    }
                });
            });
        }

        if (btnReject) {
            btnReject.addEventListener('click', () => {
                Swal.fire({
                    title: 'Tolak Permohonan?',
                    text: 'Tuliskan alasan penolakan secara ringkas (opsional):',
                    input: 'textarea',
                    showCancelButton: true,
                    confirmButtonText: 'Tolak Pengajuan',
                    cancelButtonText: 'Batal',
                    confirmButtonColor: '#ef4444',
                    icon: 'warning'
                }).then(result => {
                    if (result.isConfirmed) {
                        if (doc.contentType === 'leave') {
                            Store.reviewLeave(doc.refId, 'rejected', result.value, 'Manajemen (Via SmartLink API)');
                        } else if (doc.contentType === 'approval') {
                            Store.processApproval(doc.refId, 'rejected', result.value, 'Manajemen / Eksekutif (Via SmartLink API)');
                            
                            // Also update the document archive status to sync the UI
                            const archives = JSON.parse(localStorage.getItem('rohkris_doc_archives')) || [];
                            const docIdx = archives.findIndex(a => a.id === doc.id);
                            if(docIdx > -1) { archives[docIdx].status = 'rejected'; localStorage.setItem('rohkris_doc_archives', JSON.stringify(archives)); }
                        }
                        Swal.fire('Ditolak', 'Dokumen pengajuan tidak disahkan.', 'info').then(() => {
                            window.location.reload();
                        });
                    }
                });
            });
        }
    }
};

export default DocumentViewer;
