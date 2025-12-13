import { request } from './api.js';

export const userService = {
    async buscarPorTelefono(telefono) {
        // Este endpoint requiere Token, pero 'api.js' ya lo inyecta automáticamente
        return await request(`/clientes/buscar?telefono=${telefono}`, {
            method: 'GET'
        });
    }
};