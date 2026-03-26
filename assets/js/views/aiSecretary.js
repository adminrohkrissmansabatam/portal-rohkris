import Auth from '../auth.js';
import Store from '../store.js';

const AISecretary = {
    _currentDocHtml: '<p class="text-gray-400 text-center mt-20">Mulai ketik instruksi di panel kiri untuk membuat dokumen...</p>',
    _chatHistory: [],

    render() {
        const user = Auth.getCurrentUser();
        // Access Control (Admin, Ketua Umum, Wakil Ketua Umum, Sekretaris 1, Sekretaris 2)
        const allowedPositions = ['Ketua', 'Ketua Umum', 'Wakil Ketua Umum', 'Sekretaris 1', 'Sekretaris 2'];
        this._hasAccess = user.role === 'admin' || allowedPositions.includes(user.position);
        if (!this._hasAccess) {
            // Return empty div — the menu won't be visible anyway for non-authorized users
            return `<div></div>`;
        }

        const logoUrl = './assets/images/logo-leviel.png';
        const todayDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

        return `
        <div class="flex flex-col h-screen bg-gray-50 font-sans overflow-hidden">
            <!-- Header Utama -->
            <header class="bg-white border-b border-gray-200 px-6 py-3 flex justify-between items-center shadow-sm shrink-0">
                <div class="flex items-center gap-3">
                    <a href="#dashboard" class="text-gray-400 hover:text-gray-900 transition-colors p-2 -ml-2 rounded-lg hover:bg-gray-100"><i class="ph-bold ph-arrow-left text-xl"></i></a>
                    <div class="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                        <i class="ph-fill ph-magic-wand text-xl"></i>
                    </div>
                    <div>
                        <h1 class="font-bold text-gray-900 text-lg leading-tight flex items-center gap-2">AI Pembuat Dokumen Resmi <span class="bg-indigo-100 text-indigo-700 text-[9px] font-black px-1.5 py-0.5 rounded uppercase border border-indigo-200">BETA</span></h1>
                        <p class="text-xs text-gray-500 font-medium">Asisten Cerdas Pembuatan Persuratan & Konten</p>
                    </div>
                </div>
                <div class="flex gap-2">
                    <button id="btn-export-word" class="px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 font-bold text-xs rounded-xl flex items-center gap-2 transition-all"><i class="ph-bold ph-file-word text-base"></i> Simpan Word (.doc)</button>
                    <button id="btn-export-pdf" class="px-4 py-2 bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 font-bold text-xs rounded-xl flex items-center gap-2 transition-all"><i class="ph-bold ph-file-pdf text-base"></i> Simpan PDF</button>
                    <button id="btn-save-drive" class="px-4 py-2 bg-gray-900 text-white hover:bg-black font-bold text-xs rounded-xl flex items-center gap-2 transition-all ml-2 shadow-lg"><i class="ph-bold ph-google-drive-logo text-base text-green-400"></i> Arsipkan ke Drive</button>
                </div>
            </header>

            <!-- Split Screen Container -->
            <div class="flex-1 flex overflow-hidden">
                
                <!-- KIRI: Chat Interface (35%) -->
                <div class="w-[400px] flex-shrink-0 bg-white border-r border-gray-200 flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10">
                    <div class="p-4 border-b border-gray-100 bg-gray-50/50">
                        <p class="text-xs text-gray-500 leading-relaxed font-medium"><i class="ph-fill ph-info text-indigo-500"></i> Haloo! Saya asisten Humas. Ketikkan apa yang ingin Anda buat (misal: <span class="italic text-gray-700">"Tolong buatkan undangan rapat pengurus hari jumat jam 3 sore"</span> atau <span class="italic text-gray-700">"Revisi bagian penutup jadi lebih formal"</span>).</p>
                    </div>
                    
                    <div id="ai-chat-history" class="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/30">
                        <div class="flex gap-3">
                            <div class="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white flex-shrink-0 shadow-sm"><i class="ph-bold ph-robot text-sm"></i></div>
                            <div class="bg-gray-100 rounded-2xl rounded-tl-none p-3 max-w-[85%] border border-gray-200/60 shadow-sm text-sm text-gray-700">
                                Selamat bertugas, ${user.name.split(' ')[0]}! Dokumen resmi atau persuratan apa yang perlu kita buat hari ini?
                            </div>
                        </div>
                    </div>

                    <div class="p-4 bg-white border-t border-gray-100 relative">
                        <!-- Microphone Indicator Glow -->
                        <div id="mic-glow" class="absolute -top-3 left-1/2 -translate-x-1/2 bg-red-500 text-white text-[10px] uppercase font-black px-2 py-0.5 rounded-full shadow-[0_0_15px_rgba(239,68,68,0.5)] animate-pulse hidden">
                            Mendengarkan...
                        </div>
                        <form id="ai-prompt-form" class="relative flex items-end shadow-sm border border-gray-300 rounded-2xl focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-400 transition-all bg-gray-50 focus-within:bg-white">
                            <button type="button" id="btn-mic" class="m-2 w-8 h-8 rounded-xl bg-gray-100 hover:bg-red-50 text-gray-400 hover:text-red-500 flex items-center justify-center transition-all flex-shrink-0" title="Dikte Suara">
                                <i class="ph-bold ph-microphone"></i>
                            </button>
                            <textarea id="ai-prompt-input" rows="2" class="w-full bg-transparent border-none focus:ring-0 text-sm p-3 pl-0 resize-none" placeholder="Ketik atau ucapkan instruksi..."></textarea>
                            <button type="submit" class="m-2 w-8 h-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center transition-colors flex-shrink-0 shadow-md">
                                <i class="ph-bold ph-paper-plane-right"></i>
                            </button>
                        </form>
                    </div>
                </div>

                <!-- KANAN: Document Preview (65%) -->
                <div class="flex-1 bg-gray-200/80 overflow-y-auto p-8 flex justify-center pb-32 relative" id="doc-preview-area">
                    <!-- Lembar A4 -->
                    <div id="a4-document-card" class="bg-white shadow-[0_10px_40px_rgba(0,0,0,0.1)] rounded-sm w-full max-w-[820px] min-h-[1160px] p-[60px] relative transition-all duration-300 text-black" style="font-family: 'Times New Roman', Times, serif;">
                        
                        <!-- Kop Surat Resmi (Layout Persis 100% Sesuai Referensi) -->
                        <div id="doc-kop-surat" style="border-bottom: 3px solid black; padding-bottom: 10px; margin-bottom: 28px; display: flex; align-items: center; gap: 0;">
                            <img src="./assets/images/logo-smansa.png" style="width: 90px; height: 90px; object-fit: contain; flex-shrink: 0;">
                            
                            <div style="flex: 1; text-align: center; padding: 0 8px;">
                                <h1 style="margin: 0 0 1px 0; font-family: 'Times New Roman', Times, serif; font-size: 22px; font-weight: bold; text-transform: uppercase; white-space: nowrap; letter-spacing: 0.5px; line-height: 1.15;">SMA NEGERI 1 BATAM</h1>
                                <h2 style="margin: 0 0 4px 0; font-family: 'Times New Roman', Times, serif; font-size: 16px; font-weight: bold; text-transform: uppercase; white-space: nowrap; letter-spacing: 0.3px; line-height: 1.2;">BADAN PENGURUS HARIAN ROHANI KRISTEN</h2>
                                <p style="margin: 0; font-family: 'Times New Roman', Times, serif; font-size: 12px; line-height: 1.45; font-weight: normal;">Jl. R. Soerapto No.1 Sei Harapan, Batam</p>
                                <p style="margin: 0; font-family: 'Times New Roman', Times, serif; font-size: 12px; line-height: 1.45; font-weight: normal;">Fax.(0778)321438 | Web:<a href="https://smansa-batam.sch.id/" style="color: blue; text-decoration: underline;">https://smansa-batam.sch.id/</a></p>
                            </div>

                            <img src="./assets/images/logo-rohkris.png" style="width: 90px; height: 90px; object-fit: contain; flex-shrink: 0;">
                        </div>

                        <!-- Konten Dokumen Dinamis (Diisi AI) -->
                        <div id="doc-ai-content" class="min-h-[450px]" style="font-size: 16px; line-height: 1.5; text-align: justify; color: black; margin-bottom: 50px;">
                            ${this._currentDocHtml}
                        </div>

                        <!-- Tanda Tangan Tertaut -->
                        <div id="doc-signatures" class="mt-16 flex justify-end text-black hidden" style="font-size: 16px;">
                            <div style="width: 280px; text-align: center;">
                                <p style="margin-bottom: 8px; text-align: left; padding-left: 20px;">Batam, ${todayDate}<br>Ketua Umum</p>
                                <div style="height: 100px;"></div> <!-- Placeholder untuk Tanda Tangan -->
                                <p style="margin-top: 5px; font-weight: bold; display: inline-block; border-bottom: 1.5px solid black; padding-bottom: 1px;"><u>${user.name}</u></p>
                            </div>
                        </div>

                        <!-- Watermark Overlay (Saat Loading) -->
                        <div id="doc-generating-overlay" class="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center hidden rounded-sm">
                            <div class="w-16 h-16 rounded-2xl bg-indigo-100 flex items-center justify-center animate-pulse mb-4 shadow-xl border border-indigo-200">
                                <i class="ph-bold ph-magic-wand text-3xl text-indigo-600 animate-spin-slow"></i>
                            </div>
                            <h3 class="text-xl font-bold text-gray-900">AI Mengonsep Dokumen</h3>
                            <p class="text-gray-500 text-sm mt-1">Harap tunggu beberapa detik...</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        `;
    },

    afterRender() {
        if (this._hasAccess) this.bindEvents();
    },

    bindEvents() {
        const form = document.getElementById('ai-prompt-form');
        const input = document.getElementById('ai-prompt-input');
        
        // === VOICE AI INTEGRATION ===
        const btnMic = document.getElementById('btn-mic');
        const micGlow = document.getElementById('mic-glow');
        let recognition = null;

        if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
            const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognition = new SpeechRec();
            recognition.lang = 'id-ID';
            recognition.interimResults = false;
            recognition.maxAlternatives = 1;

            recognition.onstart = () => {
                btnMic.classList.add('bg-red-100', 'text-red-600', 'animate-pulse');
                btnMic.classList.remove('bg-gray-100', 'text-gray-400');
                micGlow.classList.remove('hidden');
                input.placeholder = "Mendengarkan suara Anda...";
            };

            recognition.onresult = (event) => {
                const speechResult = event.results[0][0].transcript;
                input.value = speechResult;
                // Auto submit jika berhasil
                setTimeout(() => form.dispatchEvent(new Event('submit')), 300);
            };

            recognition.onspeechend = () => {
                recognition.stop();
            };

            recognition.onend = () => {
                btnMic.classList.remove('bg-red-100', 'text-red-600', 'animate-pulse');
                btnMic.classList.add('bg-gray-100', 'text-gray-400');
                micGlow.classList.add('hidden');
                input.placeholder = "Ketik atau ucapkan instruksi...";
            };

            recognition.onerror = (event) => {
                console.warn("Speech recognition error", event.error);
                if(event.error === 'not-allowed') {
                    Swal.fire({icon: 'warning', title: 'Izin Mikrofon', text: 'Sistem membutuhkan izin mikrofon untuk menggunakan fitur suara.'});
                }
            };
            
            btnMic.addEventListener('click', () => {
                try { recognition.start(); } catch(e) { recognition.stop(); }
            });
        } else {
            btnMic.style.display = 'none'; // Sembunyikan jika tidak disupport browser
        }

        // Enter to submit without shift key
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                form.dispatchEvent(new Event('submit'));
            }
        });

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const prompt = input.value.trim();
            if (!prompt) return;

            // 1. Add User Message
            this.addChatMessage('user', prompt);
            input.value = '';

            // 2. Show Preloader
            document.getElementById('doc-generating-overlay').classList.remove('hidden');
            const typingMsgId = this.addChatMessage('ai', '<div class="flex gap-1.5 items-center h-5"><div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div><div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div><div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div></div>', true);

            // 3. Call AI API
            try {
                const responseText = await this.callDocumentAI(prompt);
                
                // 4. Update Document Canvas
                if (responseText) {
                    this._currentDocHtml = responseText;
                    document.getElementById('doc-ai-content').innerHTML = responseText;
                    document.getElementById('doc-signatures').classList.remove('hidden'); // Show signatures
                    
                    // Update Chat Response
                    const replyText = 'Selesai! Draft dokumen telah diperbarui di lembar kerja sebelah kanan. Ada bagian yang ingin dikoreksi atau diubah formatnya?';
                    this.updateChatMessage(typingMsgId, replyText);
                    this._speakText(replyText);
                } else {
                    const errorText = 'Maaf, otak AI saya sedang mengalami gangguan server. Tolong coba lagi.';
                    this.updateChatMessage(typingMsgId, errorText);
                    this._speakText(errorText);
                }
            } catch (err) {
                console.error("AI Error:", err);
                this.updateChatMessage(typingMsgId, 'Terjadi kesalahan sistem saat menghubungi server AI.');
            } finally {
                document.getElementById('doc-generating-overlay').classList.add('hidden');
            }
        });

        // Setup Export Actions
        document.getElementById('btn-export-pdf')?.addEventListener('click', () => this.exportToPDF());
        document.getElementById('btn-export-word')?.addEventListener('click', () => this.exportToWord());
        document.getElementById('btn-save-drive')?.addEventListener('click', () => this.saveToDriveArchive());
    },

    addChatMessage(role, text, isRawId = false) {
        const historyContainer = document.getElementById('ai-chat-history');
        const msgId = 'msg-' + Date.now();
        
        const isUser = role === 'user';
        const user = Auth.getCurrentUser();
        
        const html = `
        <div class="flex gap-3 ${isUser ? 'flex-row-reverse' : ''}" id="${msgId}">
            <div class="w-8 h-8 rounded-full ${isUser ? 'bg-gray-200 text-gray-500' : 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-sm'} flex items-center justify-center flex-shrink-0">
                <i class="ph-bold ${isUser ? 'ph-user' : 'ph-robot'} text-sm"></i>
            </div>
            <div class="${isUser ? 'bg-gray-900 text-white rounded-tl-2xl' : 'bg-gray-100/80 text-gray-800 border-gray-200/60 rounded-tr-2xl'} p-3 rounded-2xl max-w-[85%] border shadow-sm text-sm">
                ${text}
            </div>
        </div>`;
        
        historyContainer.insertAdjacentHTML('beforeend', html);
        historyContainer.scrollTop = historyContainer.scrollHeight;
        
        return msgId;
    },

    updateChatMessage(msgId, newText) {
        const msgEl = document.getElementById(msgId);
        if (msgEl) {
            msgEl.querySelector('div:nth-child(2)').innerHTML = newText;
            const historyContainer = document.getElementById('ai-chat-history');
            historyContainer.scrollTop = historyContainer.scrollHeight;
        }
    },

    async callDocumentAI(userPrompt) {
        const currentContext = this._currentDocHtml.includes('Mulai ketik') ? '' : `\n\nDRAFT DOKUMEN SAAT INI:\n${this._currentDocHtml}`;
        
        const systemPrompt = `Anda adalah Sekretaris AI Eksekutif bertaraf profesional untuk Organisasi Kerohanian Kristen (ROHKRIS) SMA Negeri 1 Batam. Tugas utama Anda adalah menyusun teks isi (Body Content) yang sangat formal, resmi, elegan, persis format dokumen kenegaraan/pendidikan yang baku.
        Tugas Anda adalah membedah dan mengembangkan poin sederhana dari user menjadi paragraf-paragraf panjang, formal, dan terstruktur cantik.
        
ATURAN WAJIB (CRITICAL):
1. Anda HANYA BOLEH menghasilkan STRING HTML MURNI tanpa markdown wrappers (\`\`\`html) dan tanpa tag <html>/<body>.
2. DILARANG membuat KOP SURAT. DILARANG membuat blok TANDA TANGAN di bawah. Sistem sudah memilikinya.
3. Hasilkan HANYA BAGIAN TENGAH DOKUMEN:
   - Judul Dokumen (Gunakan tag <h1 style="text-align:center; font-size:18px; font-weight:bold; text-transform:uppercase; margin-bottom:30px;">JUDUL</h1>)
   - Jika ini Surat Resmi: Nomor, Lampiran, Hal, Kepada Yth, Salam Pembuka, Isi Alenia, Salam Penutup.
4. Tata letak penulisan wajib sempurna:
   - Gunakan <p style="margin-bottom:12px; text-align:justify; text-indent:45px; line-height:1.5;"> untuk isi alinea.
   - Jangan pernah menulis markdown. Murni format tag HTML baris demi baris, tidak ada html/body.
5. Bahasa Anda wajib standar kasta tata bahasa instansi sipil (Sangat Resmi).
6. Jika user merespons dengan revisi, Anda perbarui draft html lama menjadi baru secara proporsional.

INSTRUKSI USER:
"${userPrompt}"${currentContext}`;

        // Send via Gemini API
        const config = Store.getConfig();
        const apiKey = config.geminiApiKey || localStorage.getItem('rohkris_gemini_key');
        
        if (!apiKey) {
            Swal.fire({ icon: 'warning', title: 'Gemini AI Belum Dikonfigurasi', text: 'Kunci API Gemini (AI) belum dimasukkan. Silakan tambahkan kunci di menu Admin > Pengaturan.', confirmButtonText: 'Ke Pengaturan' }).then(() => { window.location.hash = '#dashboard'; });
            throw new Error('No API Key');
        }

        try {
            const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' + apiKey, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ role: 'user', parts: [{ text: systemPrompt }] }],
                    generationConfig: { temperature: 0.1 } // Sangat baku dan deterministik
                })
            });
            const data = await response.json();
            if (data && data.candidates && data.candidates.length > 0) {
                let textResult = data.candidates[0].content.parts[0].text.trim();
                // Strip markdown html if Gemini accidentally wraps it
                if (textResult.startsWith('\`\`\`html')) textResult = textResult.substring(7);
                else if (textResult.startsWith('\`\`\`')) textResult = textResult.substring(3);
                if (textResult.endsWith('\`\`\`')) textResult = textResult.substring(0, textResult.length - 3);
                
                return textResult.trim();
            }
        } catch (e) {
            throw e;
        }
        return null;
    },

    _speakText(text) {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel(); // Stop talking current if any
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'id-ID';
        utterance.pitch = 1.1; // Suara asisten (sedikit tinggi/energik)
        utterance.rate = 1.05; // Kecepatan ngomong wajar
        window.speechSynthesis.speak(utterance);
    },

    async exportToPDF() {
        if (!window.html2pdf) {
            Swal.fire('Error', 'Library html2pdf gagal dimuat. Tolong periksa koneksi internet.', 'error');
            return;
        }

        const { value: filename } = await Swal.fire({
            title: 'Simpan PDF',
            input: 'text',
            inputLabel: 'Nama File Dokumen',
            inputValue: 'Dokumen_Resmi_Rohkris',
            showCancelButton: true,
            confirmButtonText: 'Simpan',
            cancelButtonText: 'Batal',
            inputValidator: (value) => {
                if (!value) return 'Nama file wajib diisi!';
            }
        });

        if (!filename) return;
        
        Swal.fire({ title: 'Menyiapkan PDF', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
        const element = document.getElementById('a4-document-card');
        
        // Sembunyikan box shadow dan border selama render PDF
        const oldShadow = element.style.boxShadow;
        element.style.boxShadow = 'none';

        const opt = {
            margin:       0,
            filename:     filename.endsWith('.pdf') ? filename : filename + '.pdf',
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, useCORS: true, logging: false },
            jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
        };

        window.html2pdf().set(opt).from(element).save().then(() => {
            element.style.boxShadow = oldShadow;
            Swal.close();
            Swal.fire({ icon: 'success', title: 'PDF Disimpan!', text: 'File telah berhasil diunduh ke komputer Anda.', timer: 2000, showConfirmButton: false });
        }).catch(e => {
            console.error(e);
            element.style.boxShadow = oldShadow;
            Swal.close();
            Swal.fire('Gagal', 'Gagal memproses PDF', 'error');
        });
    },

    async exportToWord() {
        const { value: filename } = await Swal.fire({
            title: 'Simpan Word',
            input: 'text',
            inputLabel: 'Nama File Dokumen',
            inputValue: 'Dokumen_Resmi_Rohkris',
            showCancelButton: true,
            confirmButtonText: 'Simpan',
            cancelButtonText: 'Batal',
            inputValidator: (value) => {
                if (!value) return 'Nama file wajib diisi!';
            }
        });

        if (!filename) return;

        Swal.fire({ title: 'Mengonversi ke Word...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
        
        setTimeout(() => {
            const htmlContent = document.getElementById('a4-document-card').innerHTML;
            
            // Bungkus HTML ke format standar Word Document (.doc) Document xmlns
            const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Export HTML To Doc</title></head><body>";
            const footer = "</body></html>";
            
            const sourceHTML = header + htmlContent + footer;
            const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
            const fileDownload = document.createElement("a");
            
            document.body.appendChild(fileDownload);
            fileDownload.href = source;
            fileDownload.download = filename.endsWith('.doc') ? filename : filename + '.doc';
            fileDownload.click();
            document.body.removeChild(fileDownload);
            
            Swal.close();
        }, 500);
    },

    async saveToDriveArchive() {
        const config = Store.getConfig();
        if (!config.sheetsWebAppUrl) {
            Swal.fire({ icon: 'warning', title: 'Belum Dikonfigurasi', text: 'URL Google Apps Script belum tertaut di Pengaturan Admin.' });
            return;
        }

        const { value: filename } = await Swal.fire({
            title: 'Arsipkan ke Drive',
            input: 'text',
            inputLabel: 'Nama Arsip PDF',
            inputValue: 'Dok_Rohkris_' + Date.now(),
            showCancelButton: true,
            confirmButtonText: 'Mulai Upload',
            cancelButtonText: 'Batal',
            inputValidator: (value) => {
                if (!value) return 'Nama file wajib diisi!';
            }
        });

        if (!filename) return;

        Swal.fire({ title: 'Mentransfer ke Drive...', html: 'Mencetak dokumen PDF dan mengunggah ke Google Drive melalui kanal Apps Script.<br><span class="text-xs text-brand-500 font-mono mt-2 block">Harap tunggu...</span>', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
        
        try {
            const element = document.getElementById('a4-document-card');
            const oldShadow = element.style.boxShadow;
            element.style.boxShadow = 'none';

            // Generate blob PDF
            const pdfBlob = await window.html2pdf()
                .set({ margin: 0, filename: filename, image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2, useCORS: true, logging: false }, jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' } })
                .from(element)
                .output('blob');
                
            element.style.boxShadow = oldShadow;

            // Convert ke Base64 murni tanpa awalan mimetype
            const base64Str = await new Promise((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result.split(',')[1]);
                reader.readAsDataURL(pdfBlob);
            });

            // Kirim ke Google Apps Script (action: uploadDocument)
            const response = await fetch(config.sheetsWebAppUrl, {
                method: 'POST',
                body: JSON.stringify({
                    action: 'uploadDocument',
                    filename: filename,
                    base64: base64Str
                })
            });

            const result = await response.json();
            
            if (result.success) {
                // Simpan juga ke histori web arsip sebagai fallback tracking 
                const docId = 'DOC-DRV-' + Date.now();
                const token = Math.random().toString(36).substring(2, 12);
                Store.addDocumentArchive({
                    id: docId,
                    type: 'Arsip Google Drive (Eksternal)',
                    title: filename,
                    target: 'Umum / Semua Pengurus',
                    date: new Date().toISOString(),
                    token: token,
                    status: 'approved',
                    refId: docId,
                    contentType: 'ai_doc',
                    contentData: { driveUrl: result.url, fileId: result.fileId }
                });

                // Tambahkan notifikasi Web ke Pusat Notifikasi dan WhatsApp (opsional/otomatis)
                Store.addNotification({
                    userId: 'ALL_PENGURUS',
                    title: '📄 Dokumen Baru Tersedia: ' + filename,
                    message: `Dokumen resmi telah diarsipkan di Google Drive oleh ${Auth.getCurrentUser().name}. Klik untuk meninjau di dalam web.`,
                    link: `#doc?id=${docId}&v=${token}`,
                    type: 'info'
                });

                // Kirim notifikasi WhatsApp ke Pembina & Pengurus secara elegan
                const baseUrl = window.location.origin + window.location.pathname;
                const linkView = baseUrl + '#doc?id=' + docId + '&v=' + token;
                const nomorKetua = Store.getBotContactPhone('ketua');
                
                if (nomorKetua) {
                    // Send to Ketua directly 
                    import('../api/waha.js').then(module => {
                        const WA = module.default;
                        const pesanWA = `🔔 *DOKUMEN RESMI BARU DITERBITKAN*\n\nJudul: ${filename}\nOleh: ${Auth.getCurrentUser().name}\n\nTelah selesai disusun melalui AI Secretary dan diarsipkan di Google Drive.\n\n🔗 *Klik tautan cerdas di bawah untuk melihat wujud aslinya via Website (Tanpa Login):*\n${linkView}\n\n*Berkas PDF terlampir di bawah.* Tuhan Memberkati!`;
                        
                        if (base64Str) {
                            WA.sendFile(nomorKetua, base64Str, pesanWA, filename + '.pdf', 'application/pdf');
                        } else {
                            WA.sendMessage(nomorKetua, pesanWA);
                        }
                    }).catch(e => console.error("WA Import Error", e));
                }

                Swal.fire({
                    icon: 'success',
                    title: 'Sukses Terunggah!',
                    html: `Dokumen resmi berhasil disimpan di Folder <b>Arsip_Dokumen_Rohkris</b>.<br><a href="${result.url}" target="_blank" class="text-blue-500 underline mt-2 inline-block">Buka Drive File</a><br><p class="text-xs text-gray-400 mt-2">Notifikasi otomatis juga telah dikirimkan ke Ketua & Sistem Notifikasi Web.</p>`,
                    confirmButtonColor: '#10b981'
                });
            } else {
                throw new Error(result.error || 'Terjadi kesalahan internal peladen Apps Script.');
            }

        } catch (e) {
            console.error('Upload Drive Error:', e);
            Swal.fire('Gagal!', 'Koneksi ke server Arsip bermasalah: ' + e.message, 'error');
        }
    }
};

export default AISecretary;
