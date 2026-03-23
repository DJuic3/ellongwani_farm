import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

// Import Echo for WebSocket support
import './echo';

window.axios.defaults.withCredentials = true;

// Add client time header to all requests
window.axios.interceptors.request.use(
    (config) => {
        // Always pull the latest CSRF token (it may rotate after login/logout).
        const token = document.head.querySelector('meta[name="csrf-token"]');
        if (token) {
            config.headers['X-CSRF-TOKEN'] = token.getAttribute('content');
        }

        config.headers['X-Client-Time'] = new Date().toISOString();
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

window.axios.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error?.response) {
            // Handle time manipulation detection
            if (error.response.status === 401 && error.response.data?.logout) {
                const message = error.response.data?.message || 'Time manipulation detected. Please synchronize your system clock.';
                alert(message);
                const loginUrl = '/login';
                if (window.location.pathname !== loginUrl) {
                    window.location.href = loginUrl;
                }
                return Promise.reject(error);
            }

            // Handle other 401/419 errors
            if ([401, 419].includes(error.response.status)) {
                const loginUrl = '/login';
                if (error.response.status === 419 && window.location.pathname === loginUrl) {
                    // Force a fresh page/token if login page itself is stale.
                    window.location.reload();
                } else if (window.location.pathname !== loginUrl) {
                    window.location.href = loginUrl;
                }
            }
        }

        return Promise.reject(error);
    },
);
