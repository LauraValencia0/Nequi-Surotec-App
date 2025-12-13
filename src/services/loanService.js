import { request } from './api.js';

export const loanService = {
    // ==========================================
    // 👤 ZONA CLIENTE (PrestamoController)
    // ==========================================

    // 1. Solicitar Préstamo
    async solicitar(idCliente, monto, cuotas) {
        return await request('/prestamos/solicitar', {
            method: 'POST',
            body: JSON.stringify({
                idCliente: idCliente,
                monto: monto,
                cuotas: cuotas
            })
        });
    },

    // 2. Consultar mis préstamos activos
    async obtenerActivos(idUsuario) {
        return await request(`/prestamos/mis-prestamos/${idUsuario}`, {
            method: 'GET'
        });
    },

    // 3. Pagar Cuota
    async pagarCuota(idPrestamo, monto) {
        return await request('/prestamos/pagar', {
            method: 'POST',
            body: JSON.stringify({
                idPrestamo: idPrestamo,
                monto: monto
            })
        });
    },

    // ==========================================
    // 🛡️ ZONA ADMINISTRADOR (AdminController)
    // ==========================================

    // 4. Listar bandeja de entrada (Pendientes)
    async obtenerPendientes() {
        // Apunta a: /api/admin/prestamos-pendientes
        return await request('/admin/prestamos-pendientes', { method: 'GET' });
    },

    // 5. Aprobar (Desembolsar dinero)
    async aprobarPrestamo(idPrestamo) {
        // Apunta a: /api/admin/aprobar-prestamo/{id}
        return await request(`/admin/aprobar-prestamo/${idPrestamo}`, {
            method: 'POST'
        });
    },

    // 6. Rechazar solicitud
    async rechazarPrestamo(idPrestamo) {
        // Apunta a: /api/admin/rechazar-prestamo/{id}
        return await request(`/admin/rechazar-prestamo/${idPrestamo}`, {
            method: 'POST'
        });
    }
};