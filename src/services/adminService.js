import { request } from './api.js';

export const adminService = {
    
    // 1. Obtener KPIs (Totales del sistema)
    async obtenerEstadisticas() {
        return await request('/admin/stats', { method: 'GET' });
    },

    // 2. Auditoría Global (Sábana de transacciones)
    async obtenerAuditoriaGlobal() {
        return await request('/admin/transacciones-globales', { method: 'GET' });
    },

    // 3. Auditoría por Usuario
    async obtenerAuditoriaUsuario(idUsuario) {
        return await request(`/admin/transacciones-usuario/${idUsuario}`, { method: 'GET' });
    },

    async listarClientes() {
        return await request('/admin/clientes', { method: 'GET' });
    },

    // 5. ✅ NUEVO: Bloquear/Desbloquear billetera
    async toggleBloqueo(idUsuario) {
        return await request(`/admin/toggle-billetera/${idUsuario}`, { method: 'POST' });
    }
};
