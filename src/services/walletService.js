import { request } from './api.js';

export const walletService = {
    // 1. Obtener Saldo
    async getSaldo() {
        return await request('/billeteras/saldo', { method: 'GET' });
    },

    // 2. Obtener Historial
    async getMovimientos() {
        return await request('/transacciones/historial', { method: 'GET' });
    },

    // 3. Transferir
    async transferir(telefonoDestino, monto) {
        return await request('/billeteras/transferir', {
            method: 'POST',
            body: JSON.stringify({
                telefonoDestino: telefonoDestino,
                monto: monto,
                mensaje: "Transferencia desde App"
            })
        });
    },

    // ✅ 4. NUEVO: Validar nombre antes de enviar
    async validarDestinatario(telefono) {
        // Backend: BilleteraController.validarDestinatario()
        return await request(`/billeteras/validar/${telefono}`, { method: 'GET' });
    },

    // ✅ 5. NUEVO: Recargar Saldo
    async recargar(monto) {
        return await request('/billeteras/recargar', {
            method: 'POST',
            body: JSON.stringify({ monto: monto })
        });
    }
};