import { authService } from './services/authService.js';

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const errorMsg = document.getElementById('errorMsg'); 
    const btnLogin = document.getElementById('btnLogin');

    // Verificamos si existe el formulario para evitar errores en otras páginas
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // 1. Obtener los valores del HTML de forma robusta
            // Intenta buscar por 'email', 'usuario' o 'identificador' para no fallar
            const emailField = document.getElementById('email') || document.getElementById('usuario') || document.getElementById('identificador');
            const email = emailField.value;
            const password = document.getElementById('password').value;

            try {
                // UI: Feedback de carga
                if (btnLogin) { 
                    btnLogin.disabled = true; 
                    btnLogin.textContent = "Verificando..."; 
                }
                if (errorMsg) errorMsg.style.display = 'none';

                // 2. Llamada al servicio (Back)
                const data = await authService.login(email, password);
                console.log("--> LOGIN ÉXITO:", data);

                // 3. LÓGICA DE ROLES (La parte vital)
                // Obtenemos el rol del servidor o del storage
                let rawRole = data.rol || data.role || localStorage.getItem('user_role');
                let role = String(rawRole).toUpperCase().trim();

                console.log("--> ROL DETECTADO:", role);

                // 4. Redirección Inteligente
                if (role === 'ADMIN' || role === 'ROLE_ADMIN') {
                    console.log("--> Redirigiendo a ADMIN...");
                    window.location.href = 'admin.html'; 
                } else {
                    console.log("--> Redirigiendo a CLIENTE...");
                    window.location.href = 'dashboard.html';
                }

            } catch (error) {
                console.error(error);
                if(errorMsg) {
                    errorMsg.style.display = 'block';
                    errorMsg.textContent = "Credenciales incorrectas o usuario no encontrado.";
                }
            } finally {
                // UI: Restaurar botón
                if (btnLogin) {
                    btnLogin.disabled = false;
                    btnLogin.textContent = "Entrar";
                }
            }
        });
    }
});