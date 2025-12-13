import { authService } from '../services/authService.js';

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const errorMsg = document.getElementById('errorMsg'); 
    const btnLogin = document.getElementById('btnLogin');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Obtenemos el valor del input
            const emailField = document.getElementById('email') || document.getElementById('usuario');
            const email = emailField.value;
            const password = document.getElementById('password').value;

            try {
                if (btnLogin) { btnLogin.disabled = true; btnLogin.textContent = "Verificando..."; }
                if (errorMsg) errorMsg.style.display = 'none'; // Ocultar error previo

                const data = await authService.login(email, password);

console.log("--> RESPUESTA SERVIDOR:", data);

// 1. Obtener el rol asegurando que sea un string
let rawRole = data.rol || data.role || localStorage.getItem('user_role');
let role = String(rawRole).toUpperCase().trim(); // Forzamos mayúsculas y quitamos espacios

console.log("--> ROL NORMALIZADO:", role);

// 2. Condición corregida
if (role === 'ADMIN' || role === 'ROLE_ADMIN') {
    console.log("--> Redirigiendo a ADMIN...");
    // IMPORTANTE: Asegúrate de que el archivo se llame exactamente 'admin.html' 
    // y esté en la misma carpeta que 'index.html'
    window.location.href = 'admin.html'; 
} else {
    console.log("--> Redirigiendo a DASHBOARD...");
    window.location.href = 'dashboard.html';
}

            } catch (error) {
                console.error(error);
                if(errorMsg) {
                    errorMsg.style.display = 'block';
                    // Mensaje amigable al usuario
                    errorMsg.textContent = "Credenciales incorrectas o usuario no encontrado.";
                }
            } finally {
                if (btnLogin) {
                    btnLogin.disabled = false;
                    btnLogin.textContent = "Entrar";
                }
            }
        });
    }
});