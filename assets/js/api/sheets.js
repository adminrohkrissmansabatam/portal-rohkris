/**
 * Rohkris SMANSA - Google Sheets API Persistence v3.0
 * Compatible with "Anti-Gagal Smart Matching" Apps Script
 */

const SheetsAPI = {
    WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbxPGKBra-H39ZNEXsL8K0iFSJcSU67j1MaGsZC1D-bE7DB6gs_fOTiICB2sd8D1HidXKA/exec', 

    async getUsers() {
        if (!this.WEB_APP_URL) return null;
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s untuk GAS cold start
            const response = await fetch(this.WEB_APP_URL, { signal: controller.signal });
            clearTimeout(timeoutId);

            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            if (!Array.isArray(data)) throw new Error('Response bukan array');

            // Normalisasi data dari getDisplayValues() - semua nilai awalnya string
            return data.map((u, index) => {
                const normalized = { ...u };

                // Normalisasi tipe data dari string
                if (normalized.id) normalized.id = isNaN(Number(normalized.id)) ? normalized.id : Number(normalized.id);
                else normalized.id = index + 1; // fallback jika kolom id kosong

                if (normalized.password !== undefined && normalized.password !== null) {
                    normalized.password = String(normalized.password).trim();
                }

                // Normalisasi boolean (Apps Script getDisplayValues mengembalikan "TRUE"/"FALSE")
                const boolFields = ['isWeCare', 'isRohkrisAnggota', 'disabled'];
                boolFields.forEach(field => {
                    if (normalized[field] !== undefined) {
                        if (normalized[field] === 'TRUE' || normalized[field] === true) normalized[field] = true;
                        else if (normalized[field] === 'FALSE' || normalized[field] === false || normalized[field] === '') normalized[field] = false;
                    }
                });

                // Normalisasi number fields
                const numFields = ['joinYear', 'attendanceCount'];
                numFields.forEach(field => {
                    if (normalized[field] && !isNaN(Number(normalized[field]))) {
                        normalized[field] = Number(normalized[field]);
                    }
                });

                // Bersihkan nilai null string
                Object.keys(normalized).forEach(key => {
                    if (normalized[key] === '' || normalized[key] === 'null') normalized[key] = null;
                });

                return normalized;
            }).filter(u => u.username || u.name); // Buang baris kosong
        } catch (error) {
            if (error.name === 'AbortError') {
                console.warn('SheetsAPI: Sync timeout (10s) — menggunakan data lokal');
            } else {
                console.error('SheetsAPI Error (GET):', error.message);
            }
            return null;
        }
    },

    /**
     * POST ke Google Apps Script via hidden form submission.
     * Menghindari masalah CORS/redirect yang terjadi jika menggunakan fetch() ke GAS.
     */
    _postToGAS(payload) {
        return new Promise((resolve) => {
            try {
                const iframeName = 'gas_post_' + Date.now();
                const iframe = document.createElement('iframe');
                iframe.name = iframeName;
                iframe.style.display = 'none';
                document.body.appendChild(iframe);

                const form = document.createElement('form');
                form.method = 'POST';
                form.action = this.WEB_APP_URL;
                form.target = iframeName;
                form.style.display = 'none';

                const input = document.createElement('input');
                input.type = 'hidden';
                input.name = 'payload';
                input.value = JSON.stringify(payload);
                form.appendChild(input);

                document.body.appendChild(form);
                form.submit();

                // Bersihkan DOM setelah 15 detik
                setTimeout(() => {
                    try {
                        if (document.body.contains(form)) document.body.removeChild(form);
                        if (document.body.contains(iframe)) document.body.removeChild(iframe);
                    } catch(e) {}
                }, 15000);

                resolve(true);
                console.log('SheetsAPI: POST dikirim →', payload.action || 'unknown action');
            } catch(e) {
                console.error('SheetsAPI _postToGAS Error:', e);
                resolve(false);
            }
        });
    },

    /**
     * Update data user di Google Sheets (juga handles upload foto ke Drive).
     * Compatible dengan fitur Smart Matching di Apps Script.
     */
    async updateUser(id, updates) {
        if (!this.WEB_APP_URL) return false;
        try {
            return await this._postToGAS({ action: 'updateUser', id, updates });
        } catch (error) {
            console.error('SheetsAPI Error (updateUser):', error);
            return false;
        }
    },

    /**
     * Catat absensi ke sheet AttendanceLog.
     * Mendukung tipe: QR Scan, OTP Manual, We Care, Budi Pekerti.
     */
    async recordAttendance(data) {
        if (!this.WEB_APP_URL) return false;
        try {
            return await this._postToGAS({ action: 'recordAttendance', data });
        } catch (error) {
            console.error('SheetsAPI Error (Attendance):', error);
            return false;
        }
    }
};

export default SheetsAPI;
