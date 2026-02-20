import axios from 'axios';

// Legacy client used by the FastAPI backend path.
// New work should migrate to Supabase in src/lib/supabase.
const api = axios.create({
    baseURL: 'http://localhost:8000',
});

// Add a request interceptor to add the JWT token to requests
api.interceptors.request.use(
    (config) => {
        // Client-side only
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
