export const StorageKeys = {
    TOKEN: 'jwt_token',
    ROLE: 'user_role',
    USER: 'user_identifier'
};

export const storage = {
    get(key) {
        return localStorage.getItem(key);
    },

    set(key, value) {
        localStorage.setItem(key, value);
    },

    remove(key) {
        localStorage.removeItem(key);
    },

    clear() {
        localStorage.clear();
    },

    // Helpers específicos de sesión
    saveSession(data, identifier) {
        this.set(StorageKeys.TOKEN, data.token);
        this.set(StorageKeys.ROLE, data.rol);
        this.set(StorageKeys.USER, identifier);
    },

    getToken() {
        return this.get(StorageKeys.TOKEN);
    },

    isAuthenticated() {
        return !!this.getToken(); // Devuelve true si existe el token
    }
};