import Auth from './auth.js';
import PublicView    from './views/public.js';
import LoginView     from './views/login.js';
import QrDisplayView from './views/qrDisplay.js';
import CheckinView   from './views/checkin.js';

/**
 * Router with lazy-loaded dashboard views.
 * AdminView, StudentView, PembinaView are loaded on-demand
 * so a syntax error in one won't block public/login views.
 */
const Router = {
    _currentView: null,

    init() {
        window.addEventListener('hashchange', () => this.handleRoute());
        this.handleRoute();
    },

    async handleRoute() {
        const hash = window.location.hash;

        // ---- Dashboard: resolve by role ----
        if (hash === '#dashboard') {
            if (!Auth.isAuthenticated()) {
                window.location.hash = '#login';
                return;
            }
            const user = Auth.getCurrentUser();
            try {
                if (user.role === 'admin') {
                    const { default: AdminView } = await import('./views/adminDashboard.js');
                    await this.render(AdminView);
                } else if (user.role === 'pembina') {
                    const { default: PembinaView } = await import('./views/pembinaView.js');
                    await this.render(PembinaView);
                } else {
                    const { default: StudentView } = await import('./views/studentDashboard.js');
                    await this.render(StudentView);
                }
            } catch(err) {
                console.error('Dashboard view failed to load:', err);
                document.getElementById('app').innerHTML = `
                    <div style="padding:40px; text-align:center; color:#8B0000; font-family:sans-serif;">
                        <h2>Gagal memuat dashboard</h2>
                        <p style="color:#666; margin:10px 0;">Error: ${err.message}</p>
                        <a href="#" onclick="window.location.hash=''" style="color:#8B0000;">Kembali ke Beranda</a>
                    </div>`;
                document.getElementById('app').style.opacity = '1';
            }
            return;
        }

        // ---- Login: redirect to dashboard if already logged in ----
        if (hash === '#login') {
            if (Auth.isAuthenticated()) {
                window.location.hash = '#dashboard';
                return;
            }
            await this.render(LoginView);
            return;
        }

        // ---- AI Secretary Standalone View ----
        if (hash === '#ai_secretary') {
            const { default: AISecretaryView } = await import('./views/aiSecretary.js');
            await this.render(AISecretaryView);
            return;
        }

        // ---- Document Viewer Routing (Bypass Auth) ----
        if (hash.startsWith('#doc')) {
            const { default: DocView } = await import('./views/documentViewer.js');
            await this.render(DocView);
            return;
        }

        // ---- AI Document Viewer (Web Hook N8N Getter) ----
        if (hash.startsWith('#ai_viewer')) {
            const { default: AiDocView } = await import('./views/aiDocViewer.js');
            await this.render(AiDocView);
            return;
        }

        // ---- Checkin Routing ----
        if (hash.startsWith('#/checkin')) {
            await this.render(CheckinView);
            return;
        }

        // ---- QR Display Routing ----
        if (hash === '#/qr-display') {
            await this.render(QrDisplayView);
            return;
        }

        // ---- Public: '' or anything else ----
        await this.render(PublicView);
    },

    async render(view) {
        const appDiv = document.getElementById('app');
        if (!appDiv) return;

        // Cleanup previous view
        try {
            if (this._currentView?.cleanup) {
                this._currentView.cleanup();
            }
        } catch (e) {
            console.warn('View cleanup error:', e);
        }
        
        this._currentView = view;

        // Fade out
        if (window.gsap && appDiv.children.length > 0) {
            await new Promise(resolve => gsap.to(appDiv, { opacity: 0, duration: 0.15, onComplete: resolve }));
        }

        try {
            // Render HTML
            const html = await view.render();
            appDiv.innerHTML = html;
            
            // Call lifecycle hook
            if (view.afterRender) {
                await view.afterRender();
            }
        } catch (err) {
            console.error('Render error:', err);
            appDiv.innerHTML += `
                <div style="background:#fee2e2; border:1px solid #ef4444; color:#991b1b; padding:12px; margin-top:20px; border-radius:8px; font-size:12px;">
                    <div style="margin-bottom: 10px;"><strong>Runtime Error:</strong> ${err.message}</div>
                    <div style="display: flex; gap: 8px;">
                        <button onclick="window.location.reload()" style="padding: 6px 12px; background: #ef4444; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;">Coba Lagi</button>
                        <button onclick="window.location.hash='#/'" style="padding: 6px 12px; background: #6b7280; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;">Kembali ke Beranda</button>
                    </div>
                </div>`;
        } finally {
            // ALWAYS ensure visibility
            if (window.gsap) {
                gsap.to(appDiv, { opacity: 1, duration: 0.3, ease: 'power2.out' });
            } else {
                appDiv.style.opacity = '1';
            }
        }
    },
};

export default Router;
