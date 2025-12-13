import { authService } from '../services/authService.js';

document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerForm');
    const errorMsg = document.getElementById('errorMsg');
    const btnRegister = document.getElementById('btnRegister');

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // Recolectar datos del formulario
            const userData = {
                nombreCompleto: document.getElementById('nombre').value,
                telefono: document.getElementById('telefono').value,
                email: document.getElementById('email').value,
                password: document.getElementById('password').value
            };

            // Validación simple de contraseña
            const confirmPassword = document.getElementById('confirmPassword').value;
            if (userData.password !== confirmPassword) {
                mostrarError("Las contraseñas no coinciden");
                return;
            }

            try {
                btnRegister.disabled = true;
                btnRegister.textContent = "Creando cuenta...";
                errorMsg.style.display = 'none';

                // Llamar al backend
                await authService.register(userData);

                alert("¡Cuenta creada con éxito! Ahora puedes iniciar sesión.");
                window.location.href = 'index.html'; // Redirigir al login

            } catch (error) {
                mostrarError(error.message);
                btnRegister.disabled = false;
                btnRegister.textContent = "Registrarme";
            }
        });
    }

    function mostrarError(mensaje) {
        errorMsg.textContent = mensaje;
        errorMsg.style.display = 'block';
    }
});