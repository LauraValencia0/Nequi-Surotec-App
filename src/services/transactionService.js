import { request } from './api.js';

export const transactionService = {
    // Tu método existente de recarga
    async recargar(monto) {
        return await request('/billeteras/recargar', {
            method: 'POST',
            body: JSON.stringify({ monto: monto })
        });
    },

    // ✅ NUEVO: Transferencia P2P
    async transferir(telefonoDestino, monto, mensaje) {
        return await request('/billeteras/transferir', {
            method: 'POST',
            body: JSON.stringify({
                telefonoDestino: telefonoDestino, // Backend espera este nombre exacto
                monto: monto,
                mensaje: mensaje || "Transferencia App"
            })
        });
    },

    // ✅ NUEVO: Obtener Historial
    async obtenerHistorial() {
        // Llama al endpoint /api/transacciones/historial
        return await request('/transacciones/historial', {
            method: 'GET'
        });
    },

    async validarDestinatario(telefono) {
        // GET /api/billeteras/validar/3001234567
        return await request(`/billeteras/validar/${telefono}`, {
            method: 'GET'
        });
    }
};