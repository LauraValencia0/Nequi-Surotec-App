import { request } from './api.js';

export const authService = {
    
    // ✅ ESTA ES LA FUNCIÓN QUE FALTABA
    async register(userData) {
        // El backend espera: { nombreCompleto, telefono, email, password }
        // Endpoint: /api/clientes/registro
        return await request('/clientes/registro', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    },

    async login(identificador, password) {
        const credentials = { 
            identificador: identificador, 
            password: password 
        };

        const data = await request('/auth/login', { 
            method: 'POST',
            body: JSON.stringify(credentials)
        });
        
        if (data && data.token) {
            localStorage.setItem('jwt_token', data.token);
            let role = data.rol || data.role || '';
            localStorage.setItem('user_role', role.toUpperCase()); 
        }
        
        return data; 
    },

    logout() {
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('user_role');
        window.location.href = 'index.html'; 
    },

    isAuthenticated() {
        return !!localStorage.getItem('jwt_token');
    }
};