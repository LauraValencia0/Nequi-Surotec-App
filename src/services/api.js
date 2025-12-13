// Configuración central de la API
export const API_BASE_URL = "http://localhost:8080/api";

// Helper genérico para peticiones HTTP
export async function request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    // Configurar headers por defecto (JSON)
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    // Si tenemos token guardado, lo inyectamos automáticamente
    const token = localStorage.getItem('jwt_token');
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        ...options,
        headers
    };

    try {
        const response = await fetch(url, config);
        
        if (!response.ok) {
            // Intentar leer el error del backend
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.mensaje || `Error ${response.status}: ${response.statusText}`);
        }

        // Si la respuesta no tiene contenido (ej: 204 No Content), retornar null
        if (response.status === 204) return null;

        return await response.json();
    } catch (error) {
        console.error("API Error:", error);
        throw error; // Re-lanzar para que lo maneje el componente
    }
}