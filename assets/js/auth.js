/**
 * Rohkris SMANSA – Authentication Service v4
 * Manages session using sessionStorage for security.
 * Phase 4: Pembina role, isRohkrisAnggota support
 */

const Auth = {
    SESSION_KEY: 'rohkris_session',

    login(username, password) {
        // Users are strictly pulled from the synced local storage
        let users = [];
        try {
            users = JSON.parse(localStorage.getItem('rohkris_users')) || [];
        } catch(e) { console.error('Auth: Users data corrupted'); }

        const user = users.find(u => String(u.username).trim().toLowerCase() === username.toLowerCase() && String(u.password) === password);

        if (!user) {
            return { success: false, message: 'Username atau password salah. Silakan coba lagi.' };
        }

        if (user.disabled) {
            return { success: false, message: 'Akun Anda telah dinonaktifkan oleh Admin. Hubungi pengurus untuk informasi lebih lanjut.' };
        }

        // Store session data
        const session = {
            id: user.id,
            name: user.name,
            username: user.username,
            role: user.role,
            title: user.title,
            division: user.division,
            class: user.class,
            avatar: user.avatar || '',
            email: user.email,
            phone: user.phone || '',
            gender: user.gender || '',
            position: user.position || 'Anggota',
            isWeCare: user.isWeCare || false,
            wecareClass: user.wecareClass || null,
            attendanceCount: user.attendanceCount || 0,
            isRohkrisAnggota: user.isRohkrisAnggota !== false, // default true
        };
        sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
        // Expose session to Store's notification router
        import('./store.js').then(m => { if (m && m.default) m.default._currentSessionUser = session; }).catch(() => {});
        return { success: true, user: session };
    },

    logout() {
        sessionStorage.removeItem(this.SESSION_KEY);
    },

    isAuthenticated() {
        return !!sessionStorage.getItem(this.SESSION_KEY);
    },

    getCurrentUser() {
        try {
            const session = sessionStorage.getItem(this.SESSION_KEY);
            return session ? JSON.parse(session) : null;
        } catch(e) {
            console.error('Auth: Session corrupted');
            sessionStorage.removeItem(this.SESSION_KEY);
            return null;
        }
    },

    hasRole(...roles) {
        const user = this.getCurrentUser();
        return user && roles.includes(user.role);
    },

    isWeCare() {
        const user = this.getCurrentUser();
        return user && user.isWeCare === true;
    },

    isPosition(pos) {
        const user = this.getCurrentUser();
        return user && user.position === pos;
    },

    isPembina() {
        const user = this.getCurrentUser();
        return user && user.role === 'pembina';
    },

    isRohkrisAnggota() {
        const user = this.getCurrentUser();
        return user && user.isRohkrisAnggota !== false;
    },

    // Refresh session data from store
    refreshSession() {
        const user = this.getCurrentUser();
        if (!user) return;
        let users = [];
        try {
            users = JSON.parse(localStorage.getItem('rohkris_users')) || [];
        } catch(e) { return; }

        const fresh = users.find(u => u.id === user.id);
        if (fresh) {
            const updated = {
                ...user,
                name: fresh.name || user.name,
                attendanceCount: fresh.attendanceCount || 0,
                isWeCare: fresh.isWeCare || false,
                wecareClass: fresh.wecareClass || null,
                position: fresh.position || 'Anggota',
                division: fresh.division || user.division,
                isRohkrisAnggota: fresh.isRohkrisAnggota !== false,
                avatar: fresh.avatar || user.avatar,
                gender: fresh.gender || user.gender || '',
                phone: fresh.phone || user.phone || '',
                email: fresh.email || user.email || '',
            };
            sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(updated));
            import('./store.js').then(m => { if (m && m.default) m.default._currentSessionUser = updated; }).catch(() => {});
        }
    },
};

export default Auth;
