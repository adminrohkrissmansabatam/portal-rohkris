/**
 * Rohkris SMANSA - WAHA API (WhatsApp HTTP Protocol)
 * Direct Backend Connection - NO N8N Required
 * Sends notifications directly to WAHA Sumopod Server
 */

const WhatsAppAPI = {
    getBaseUrl() {
        const config = JSON.parse(localStorage.getItem('rohkris_config') || '{}');
        let url = config.wahaUrl || 'https://waha-igqapcxrir6w.sgp-irawan.sumopod.my.id';
        if (url.endsWith('/')) {
            url = url.slice(0, -1);
        }
        return url;
    },

    getSession() {
        const config = JSON.parse(localStorage.getItem('rohkris_config') || '{}');
        return config.wahaSession || 'rohkris';
    },

    getApiKey() {
        const config = JSON.parse(localStorage.getItem('rohkris_config') || '{}');
        return config.wahaApiKey || 'u2wJOtx9P416YxQxnJP8ZcXzqGLcBI1j';
    },

    formatPhone(phone) {
        if (!phone) return '';
        let target = String(phone).replace(/[^0-9]/g, '');
        if (target.startsWith('0')) target = '62' + target.substring(1);
        if (!target.startsWith('62')) target = '62' + target;
        return target.includes('@') ? target : `${target}@c.us`;
    },

    async sendMessage(phone, message) {
        const chatId = this.formatPhone(phone);
        if (!chatId) return false;

        try {
            console.log(`[WAHA] Sending to: ${chatId}`);
            
            const resp = await fetch(`${this.getBaseUrl()}/api/sendText`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'X-Api-Key': this.getApiKey()
                },
                body: JSON.stringify({
                    session: this.getSession(),
                    chatId: chatId, 
                    text: message
                })
            });

            if (resp.ok) {
                console.log('[WAHA] Message sent successfully!');
                return true;
            } else {
                const errText = await resp.text().catch(() => '');
                console.error('[WAHA] Send failed:', resp.status, errText);
                return false;
            }
        } catch (err) {
            console.error('[WAHA] Network Error:', err.message);
            return false;
        }
    },

    /**
     * Notification for Requests/Approvals
     */
    async notifyNewApproval(requesterName, title, targetName, targetPhone, docLink = '', category = '', description = '') {
        const descSnippet = description ? `\n📄 *Deskripsi:* ${description.substring(0, 120)}${description.length > 120 ? '...' : ''}` : '';
        const linkSection = docLink ? `\n\n🔗 *Lihat & Setujui Dokumen Resmi:*\n${docLink}` : '\n\nSilakan cek detailnya di Dashboard Rohkris SMANSA.';
        const msg = `🔔 *PERMOHONAN BARU — ${(category || 'PENGAJUAN').toUpperCase()}*\n\nShalom *${targetName}*,\nAda permohonan baru yang perlu Anda tinjau.\n\n👤 *Pemohon:* ${requesterName}\n📝 *Judul:* ${title}${descSnippet}${linkSection}\n\n_Tekan tautan di atas untuk melihat preview dokumen resmi dan memberikan persetujuan langsung._\n_God Bless You!_ 🙏`;
        return this.sendMessage(targetPhone, msg);
    },

    /**
     * Notification for status changes
     */
    async notifyStatusUpdate(requesterPhone, title, status, reviewerName, note) {
        const icon = status === 'approved' ? '✅' : '❌';
        const label = status === 'approved' ? 'DISETUJUI' : 'DITOLAK';
        const msg = `${icon} *STATUS PERMOHONAN: ${label}*\n\nPermohonan Anda:\n"${title}"\n\n🔎 *Oleh:* ${reviewerName}\n💬 *Catatan:* ${note || '-'}\n\nTerima kasih atas kerja keras Anda. GBU!`;
        return this.sendMessage(requesterPhone, msg);
    },

    /**
     * Broadcast Announcement
     */
    async notifyAnnouncementBroadcast(target, title, content, author) {
        const msg = `📢 *PENGUMUMAN BARU ROHKRIS SMANSA*\n\n*${title}*\n\n${content}\n\n_Oleh: ${author}_\n_Pesan otomatis dari Web Portal Rohkris_`;
        return this.sendMessage(target, msg);
    },

    /**
     * Leave Request Reviewed
     */
    async notifyLeaveReviewed(phone, userName, eventName, status, reviewNote) {
        const icon = status === 'approved' ? '✅' : '❌';
        const label = status === 'approved' ? 'DISETUJUI' : 'DITOLAK';
        const msg = `${icon} *STATUS PENGAJUAN IZIN: ${label}*\n\nShalom ${userName},\nPengajuan izin tidak hadir kamu untuk kegiatan *${eventName}* telah di-review.\n\n💬 *Catatan:*\n${reviewNote || '-'}\n\nTerima kasih. GBU!`;
        return this.sendMessage(phone, msg);
    },

    /**
     * Send file (PDF/Image) via WAHA API
     */
    async sendFile(phone, base64Data, caption = '', filename = 'document.pdf', mimetype = 'application/pdf') {
        const chatId = this.formatPhone(phone);
        if (!chatId) return false;

        try {
            console.log(`[WAHA] Sending file to ${chatId}`);
            
            let cleanBase64 = base64Data;
            if (cleanBase64.includes('base64,')) {
                cleanBase64 = cleanBase64.split('base64,')[1];
            }
            
            const wahaBase64 = `data:${mimetype};base64,${cleanBase64}`;

            const resp = await fetch(`${this.getBaseUrl()}/api/sendFile`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'X-Api-Key': this.getApiKey()
                },
                body: JSON.stringify({
                    session: this.getSession(),
                    chatId: chatId, 
                    caption: caption, 
                    file: {
                        mimetype: mimetype,
                        filename: filename,
                        data: wahaBase64
                    }
                })
            });
            
            if (resp.ok) {
                console.log('[WAHA] File sent successfully!');
                return true;
            } else {
                const errText = await resp.text().catch(() => '');
                console.error('[WAHA] SendFile failed:', resp.status, errText);
                return false;
            }
        } catch (err) {
            console.error('[WAHA] SendFile Error:', err.message);
            return false;
        }
    }
};

export default WhatsAppAPI;
