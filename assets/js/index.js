import Store  from './store.js';
import Router from './router.js';
import Auth from './auth.js';
import { initChatWidget } from './chat.js';

const initApp = async () => {
    // [SAFETY] Always remove loader after maximum 8 seconds, no matter what
    const loaderTimeout = setTimeout(() => {
        const l = document.getElementById('initial-loader');
        if (l) { l.style.opacity = '0'; setTimeout(() => { try { l.remove(); } catch(e){} }, 300); }
    }, 8000);

    try {
        // 0. Setup global Toast handler for SweetAlert2
        if (typeof Swal !== 'undefined') {
            window.Toast = Swal.mixin({
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true
            });
        } else {
            window.addEventListener('load', () => {
                if (typeof Swal !== 'undefined') {
                    window.Toast = Swal.mixin({
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 3000,
                        timerProgressBar: true
                    });
                }
            });
        }

        // 1. Initialize the store — sheets timeout is 2s, so this resolves in ~2-3s max
        try {
            const storeTimeout = new Promise((_, rej) => setTimeout(() => rej(new Error('Store timeout')), 3000));
            await Promise.race([Store.init(), storeTimeout]);
        } catch (storeErr) {
            console.warn('Store init warning (continuing):', storeErr.message);
        }

        // 1b. Hydrate Store notification router with current session user
        try {
            const currentUser = Auth.getCurrentUser();
            if (currentUser) Store._currentSessionUser = currentUser;
        } catch(e) {}

        // 2. Remove initial loader
        clearTimeout(loaderTimeout);
        const loader = document.getElementById('initial-loader');
        if (loader) {
            loader.style.opacity = '0';
            setTimeout(() => { try { loader.remove(); } catch(e){} }, 300);
        }

        // 3. Start the router
        try {
            Router.init();
        } catch (routerErr) {
            console.error('Router.init() error:', routerErr);
        }

        // 4. Start Chat UI
        try { initChatWidget(); } catch(e) { console.warn('Chat init error:', e); }

        // 5. Online Heartbeat
        const startHeartbeat = () => {
            const user = Auth.getCurrentUser();
            if (user && typeof Store.heartbeat === 'function') {
                try { Store.heartbeat(user.id); } catch(e) {}
            }
        };
        setInterval(startHeartbeat, 60 * 1000);
        startHeartbeat();

        // Handle offline on close
        window.addEventListener('beforeunload', () => {
            const user = Auth.getCurrentUser();
            if (user && typeof Store.setOffline === 'function') {
                try { Store.setOffline(user.id); } catch(e) {}
            }
        });

    } catch (err) {
        console.error('Fatal app init error:', err);
        clearTimeout(loaderTimeout);
        const loader = document.getElementById('initial-loader');
        if (loader) { loader.style.opacity = '0'; setTimeout(() => { try { loader.remove(); } catch(e){} }, 300); }
        try { Router.init(); } catch(e2) { console.error('Router fallback failed:', e2); }
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
