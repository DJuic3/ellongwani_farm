import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

// Import Echo for WebSocket support
import './echo';

window.axios.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error?.response && [401, 419].includes(error.response.status)) {
            const loginUrl = '/login';
            if (window.location.pathname !== loginUrl) {
                window.location.href = loginUrl;
            }
        }

        return Promise.reject(error);
    },
);
