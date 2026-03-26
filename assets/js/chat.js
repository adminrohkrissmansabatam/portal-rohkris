/**
 * Rohkris SMANSA - Leviel AI v6 (TUNTAS)
 * Auto-fallback model logic for maximum compatibility
 */

let _cachedModels = null;

async function callGemini(apiKey, userMessage, docContext, conversationHistory) {
    const cleanedKey = (apiKey || '').trim();
    let lastError = null;

    const systemPrompt = `SYSTEM: Kamu Leviel AI, Asisten Virtual Resmi Rohkris SMANSA Batam. 
Konteks: ${docContext || 'Info internal.'}
Sifat: Sangat profesional, konsisten, objektif, dan tegas layaknya AI Agent di lembaga resmi. DILARANG KERAS bersikap labil atau mengikuti gaya bahasa pengguna. Gunakan sapaan formal (Shalom/GBU). Tetap Independen memisahkan konteks setiap pengguna.`;

    // Determine API provider based on key
    const isGroq = cleanedKey.startsWith('gsk_');
    const hasKey = cleanedKey.length > 10;
    
    let apiUrl, modelsToTry, headers;

    if (isGroq) {
        apiUrl = 'https://api.groq.com/openai/v1/chat/completions';
        modelsToTry = ['llama-3.3-70b-versatile', 'llama3-70b-8192', 'mixtral-8x7b-32768', 'gemma2-9b-it'];
        headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${cleanedKey}` };
    } else if (hasKey) {
        apiUrl = 'https://openrouter.ai/api/v1/chat/completions';
        modelsToTry = ['google/gemma-3-27b-it:free', 'meta-llama/llama-3.3-70b-instruct:free', 'qwen/qwen3-next-80b-a3b-instruct:free'];
        headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${cleanedKey}`, 'HTTP-Referer': window.location.href, 'X-Title': 'Rohkris SMANSA' };
    } else {
        // NO KEY MODE — use OpenRouter free models without auth
        apiUrl = 'https://openrouter.ai/api/v1/chat/completions';
        modelsToTry = ['google/gemma-3-27b-it:free', 'meta-llama/llama-3.3-70b-instruct:free', 'qwen/qwen3-next-80b-a3b-instruct:free', 'openrouter/free'];
        headers = { 'Content-Type': 'application/json', 'HTTP-Referer': window.location.href, 'X-Title': 'Rohkris SMANSA Batam' };
        console.log('[AI] Running in FREE mode (no API key)');
    }

    for (const modelId of modelsToTry) {
        try {
            const messages = [];
            messages.push({ role: 'system', content: systemPrompt });
            conversationHistory.slice(-6).forEach(m => messages.push({ role: m.role === 'model' ? 'assistant' : 'user', content: m.text }));
            messages.push({ role: 'user', content: userMessage });

            const res = await fetch(apiUrl, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify({ model: modelId, messages, temperature: 0.7 })
            });

            if (res.ok) {
                const data = await res.json();
                if (data.choices?.[0]?.message?.content) {
                    console.log(`[AI] Response from ${modelId}`);
                    return data.choices[0].message.content;
                }
            } else {
                const errJson = await res.json().catch(() => ({}));
                const errMsg = errJson.error?.message || '';

                if (res.status === 401 || errMsg.includes('key')) {
                    if (hasKey) throw new Error(`Kunci ${isGroq ? 'Groq' : 'OpenRouter'} API ditolak. Periksa kembali kuncinya di Pengaturan Humas!`);
                    // No key mode: skip 401 errors silently
                }
                lastError = new Error(`Model ${modelId} error: ${errMsg}`);
                continue;
            }
        } catch (err) {
            lastError = err;
            if (err.message.includes('ditolak')) throw err;
            continue;
        }
    }
    throw lastError || new Error('Maaf, semua jalur AI sedang sibuk. Coba lagi dalam beberapa saat.');
}

function getKeywordResponse(message) {
    const msg = message.toLowerCase();
    const knowledge = [
        { keywords: ['jadwal', 'ibadah', 'jumat'], answer: 'Ibadah rutin diadakan setiap **Jumat pukul 07.00 WIB** di **GSG HKBP Palmarum**.' },
        { keywords: ['lokasi', 'tempat', 'dimana'], answer: 'Lokasi Ibadah Jumat berlokasi di **GSG HKBP Palmarum**.' },
        { keywords: ['halo', 'hai', 'shalom', 'Shalom'], answer: 'Shalom. Selamat datang di Portal Rohkris SMANSA. Ada informasi spesifik yang bisa diarahkan?' },
        { keywords: ['instagram', 'ig'], answer: 'Informasi media terkini dapat diakses melalui Instagram **@rohkristsmansa**.' }
    ];
    for (const item of knowledge) if (item.keywords.some(k => msg.includes(k))) return item.answer;
    return 'Mohon maaf, sistem tidak mengenali kueri Anda. Silakan hubungi divisi terkait secara langsung via DM Instagram di **@rohkristsmansa**.';
}

export function initChatWidget() {
    const btn = document.getElementById('ai-chat-btn');
    const panel = document.getElementById('ai-chat-panel');
    const closeBtn = document.getElementById('ai-chat-close');
    const form = document.getElementById('ai-chat-form');
    const input = document.getElementById('ai-chat-input');
    const messages = document.getElementById('ai-chat-messages');
    const typing = document.getElementById('ai-chat-typing');

    if (!btn || !panel) return;
    if (!btn || !panel) return;
    let history = JSON.parse(localStorage.getItem('rohkris_ai_chat_history') || '[]');

    function renderHistory() {
        if (history.length === 0) return;
        messages.innerHTML = '';
        history.forEach(m => {
            if (m.role === 'user') addUserMessage(m.text, false);
            else addAIMessage(m.text, false);
        });
        messages.scrollTop = messages.scrollHeight;
    }

    btn.addEventListener('click', () => {
        if (panel.classList.contains('hidden')) {
            panel.classList.remove('hidden');
            if (window.gsap) gsap.fromTo(panel, { scale: 0.8, opacity: 0, y: 20 }, { scale: 1, opacity: 1, y: 0, duration: 0.35, ease: 'back.out(1.7)' });
            input.focus();
            
            // Render history if available, else show quick replies
            if (history.length > 0 && messages.children.length === 0) {
                 renderHistory();
            } else if (messages.querySelectorAll('.chat-message-user').length === 0) {
                 renderQuickReplies();
            }
        } else closeChat();
    });

    closeBtn.addEventListener('click', closeChat);
    function closeChat() { 
        if (window.gsap) gsap.to(panel, { scale: 0.8, opacity: 0, y: 20, duration: 0.25, onComplete: () => panel.classList.add('hidden') });
        else panel.classList.add('hidden');
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        removeQuickReplies();
        addUserMessage(text);
        input.value = '';
        input.disabled = true;
        typing.classList.remove('hidden');
        messages.scrollTop = messages.scrollHeight;

        let answer;
        try {
            const config = JSON.parse(localStorage.getItem('rohkris_config') || '{}');
            const events = JSON.parse(localStorage.getItem('rohkris_events') || '[]');
            const announcements = JSON.parse(localStorage.getItem('rohkris_announcements') || '[]');
            const users = JSON.parse(localStorage.getItem('rohkris_users') || '[]');
            
            const pembina = users.find(u => u.role === 'pembina')?.name || 'Budi Santoso, S.Pd.';
            const ketua = users.find(u => u.position === 'Ketua')?.name || 'Belum ditentukan';
            
            const dynamicContext = `Informasi Induk Rohkris SMANSA:
- Organisasi: ${config.rohkrisName || 'Rohkris Leviel 2025/2026'} di ${config.schoolName || 'SMA Negeri 1 Batam'}
- Kepengurusan: Pembina (${pembina}), Ketua (${ketua})
- Sosial Media (IG): ${config.instagramHandle || '@rohkristsmansa'}
- Kontak Email: ${config.contactEmail || 'rohkris.smansa@gmail.com'}
- Lokasi Utama: ${config.location || 'Jl. Teuku Umar, Lubuk Baja, Batam, Kepulauan Riau'}
- Jadwal Ibadah Rutin: Setiap Jumat pukul 07.00 WIB di GSG HKBP Palmarum.
- Daftar Divisi: BPH, Acara, Humas, Kerohanian, Perlengkapan, Dana, Multimedia, Musik, dan Praise & Worship.
- Cara Gabung: Datang langsung ke ibadah Jumat, wajib bagi siswa/i Kristen & Katolik SMANSA.

Acara Mendatang:
${events.filter(e => new Date(e.date) > new Date()).slice(0, 3).map(e => `- ${e.title} tgl ${new Date(e.date).toLocaleDateString('id-ID')} di ${e.location}`).join('\n') || '- Belum ada acara terdekat'}

Pengumuman Terbaru:
${announcements.slice(0, 3).map(a => `- ${a.title} (${a.category})`).join('\n') || '- Tidak ada pengumuman'}`;

            const key = config.geminiApiKey || ''; // Can be empty - free mode
            const adminNotes = config.knowledgeBaseText?.trim() ? `\n\nCatatan Tambahan Admin:\n${config.knowledgeBaseText}` : "";
            const docContext = dynamicContext + adminNotes;
            
            // Always try AI first (works with or without key via OpenRouter free)
            try {
                answer = await callGemini(key, text, docContext, history);
                history.push({ role: 'user', text }, { role: 'model', text: answer });
                if (history.length > 20) history.splice(0, history.length - 20);
                localStorage.setItem('rohkris_ai_chat_history', JSON.stringify(history));
            } catch (aiErr) {
                console.warn('[AI] Fallback to keyword:', aiErr.message);
                await new Promise(r => setTimeout(r, 400));
                answer = getKeywordResponse(text);
            }
        } catch (err) {
            console.error(err);
            answer = `Maaf, sedang ada gangguan. Coba sebentar lagi atau hubungi IG **@rohkristsmansa**. 🙏\n\n_Err: ${err.message}_`;
        }

        typing.classList.add('hidden');
        addAIMessage(answer);
        input.disabled = false;
        input.focus();
    });

    function renderQuickReplies() {
        if (messages.querySelector('.quick-replies')) return;
        const qr = document.createElement('div');
        qr.className = 'quick-replies flex flex-wrap gap-2 mt-2 px-1';
        ['Jadwal Ibadah 🗓️', 'Cara Bergabung ✝️', 'Divisi Rohkris 🏢'].forEach(s => {
            const b = document.createElement('button');
            b.className = 'px-3 py-1.5 text-xs font-semibold rounded-full border border-brand-500/40 bg-brand-50 text-brand-base hover:bg-brand-100 transition-colors';
            b.textContent = s;
            b.onclick = () => { input.value = s.replace(/[🗓️✝️🏢]/g, '').trim(); form.dispatchEvent(new Event('submit')); };
            qr.appendChild(b);
        });
        messages.appendChild(qr);
        messages.scrollTop = messages.scrollHeight;
    }

    function removeQuickReplies() { const qr = messages.querySelector('.quick-replies'); if (qr) qr.remove(); }
    
    function addUserMessage(t, animated = true) {
        const m = document.createElement('div');
        m.className = `chat-message-user flex gap-2 max-w-[85%] self-end flex-row-reverse ${animated ? 'animate-fade-in' : ''}`;
        m.innerHTML = `<div class="w-6 h-6 rounded-full bg-gray-200 flex-shrink-0 flex items-center justify-center mt-1"><i class="ph-bold ph-user text-gray-500 text-[10px]"></i></div>
            <div class="gradient-brand p-2.5 rounded-2xl rounded-tr-sm text-white text-sm shadow-sm leading-relaxed">${t.replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}</div>`;
        messages.appendChild(m);
        messages.scrollTop = messages.scrollHeight;
    }

    function addAIMessage(t, animated = true) {
        const m = document.createElement('div');
        m.className = `chat-message-ai flex gap-2 max-w-[85%] ${animated ? 'animate-fade-in' : ''}`;
        m.innerHTML = `<div class="w-6 h-6 rounded-full gradient-brand flex-shrink-0 flex items-center justify-center mt-1"><i class="ph-bold ph-robot text-white text-[10px]"></i></div>
            <div class="bg-white border border-gray-200 p-2.5 rounded-2xl rounded-tl-sm text-gray-700 text-sm shadow-sm leading-relaxed">${t.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/_(.*?)_/g, '<em>$1</em>').replace(/\n/g, '<br>')}</div>`;
        messages.appendChild(m);
        messages.scrollTop = messages.scrollHeight;
    }
}
