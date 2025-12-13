import { authService } from '../services/authService.js';
import { walletService } from '../services/walletService.js';
import { loanService } from '../services/loanService.js';

document.addEventListener('DOMContentLoaded', async () => {
    
    // 1. Verificar Sesión
    if (!authService.isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }

    // 2. Elementos DOM
    const loader = document.getElementById('loader');
    const mainContent = document.getElementById('main-content');
    const sectionActive = document.getElementById('section-active-loan');
    const sectionRequest = document.getElementById('section-request-loan');
    const btnPagar = document.getElementById('btnPagar');
    const formSolicitud = document.getElementById('form-solicitud');

    let currentUserId = null;
    let activeLoan = null;

    // 3. Inicializar
    try {
        await cargarDatos();
        renderizarVista();
        loader.style.display = 'none';
        mainContent.classList.remove('hidden');
    } catch (error) {
        console.error(error);
        // Si falla, es mejor redirigir o mostrar un mensaje amigable, no bloquear
        Swal.fire('Atención', 'No se pudieron cargar los préstamos o no tienes conexión.', 'warning');
        loader.style.display = 'none';
        sectionRequest.classList.remove('hidden'); // Fallback: mostrar formulario
    }

    // --- FUNCIONES ---

    async function cargarDatos() {
        // A. Obtener Usuario
        const walletInfo = await walletService.obtenerSaldo();
        currentUserId = walletInfo.idUsuario; 

        if (!currentUserId) throw new Error("ID de usuario no encontrado");

        // B. Buscar préstamos en el Backend
        // Tu endpoint devuelve una List<Prestamo>
        const prestamos = await loanService.obtenerActivos(currentUserId);
        
        // C. Filtrar el activo o pendiente
        // Tu backend puede devolver historial completo, filtramos en el front por si acaso
        if (prestamos && Array.isArray(prestamos)) {
            // Buscamos uno que sea ACTIVO o PENDIENTE_APROBACION
            activeLoan = prestamos.find(p => p.estado === 'ACTIVO' || p.estado === 'PENDIENTE_APROBACION');
        }
    }

    function renderizarVista() {
        if (activeLoan) {
            // --- TIENE PRÉSTAMO ---
            sectionActive.classList.remove('hidden');
            sectionRequest.classList.add('hidden');

            const isPending = activeLoan.estado === 'PENDIENTE_APROBACION';

            // Llenar datos
            document.getElementById('lblMontoOriginal').textContent = formatear(activeLoan.montoPrincipal);
            document.getElementById('lblSaldoPendiente').textContent = formatear(activeLoan.saldoPendiente);
            document.getElementById('lblPlazo').textContent = activeLoan.plazoMeses + " Meses";

            // Manejo especial si está PENDIENTE
            const tituloEstado = document.querySelector('#section-active-loan h2');
            const descEstado = document.querySelector('#section-active-loan p');
            
            if (isPending) {
                tituloEstado.textContent = "Solicitud en Revisión ⏳";
                tituloEstado.style.color = "#f1c40f";
                descEstado.textContent = "Estamos validando tu solicitud.";
                btnPagar.classList.add('hidden'); // No se puede pagar si no está aprobado
            } else {
                tituloEstado.textContent = "Crédito Activo ✅";
                tituloEstado.style.color = "#fff";
                descEstado.textContent = "Tienes un préstamo en curso";
                btnPagar.classList.remove('hidden');
            }

        } else {
            // --- NO TIENE PRÉSTAMO (MOSTRAR FORMULARIO) ---
            sectionActive.classList.add('hidden');
            sectionRequest.classList.remove('hidden');
        }
    }

    // --- EVENTOS ---

    // 1. SOLICITAR
    if (formSolicitud) {
        formSolicitud.addEventListener('submit', async (e) => {
            e.preventDefault();
            const monto = document.getElementById('montoSolicitud').value;
            const cuotas = document.getElementById('cuotasSolicitud').value;

            // Validaciones básicas
            if(monto < 10000) return Swal.fire('Error', 'El monto mínimo es $10.000', 'error');

            const confirm = await Swal.fire({
                title: '¿Confirmar solicitud?',
                text: `Solicitas ${formatear(monto)} a pagar en ${cuotas} cuotas.`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Sí, solicitar',
                confirmButtonColor: '#6C63FF',
                background: '#1E1E1E',
                color: '#fff'
            });

            if (confirm.isConfirmed) {
                try {
                    Swal.fire({ title: 'Procesando...', didOpen: () => Swal.showLoading(), background: '#1E1E1E', color: '#fff' });
                    
                    // Llamada al Backend
                    await loanService.solicitar(currentUserId, monto, cuotas);
                    
                    await Swal.fire({
                        title: '¡Solicitud Enviada!', 
                        text: 'Tu crédito está pendiente de aprobación.', 
                        icon: 'success',
                        background: '#1E1E1E', color: '#fff'
                    });
                    window.location.reload();

                } catch (error) {
                    Swal.fire('Error', error.message || 'Error al solicitar', 'error');
                }
            }
        });
    }

    // 2. PAGAR
    if (btnPagar) {
        btnPagar.addEventListener('click', async () => {
            const { value: montoPago } = await Swal.fire({
                title: 'Realizar Abono',
                text: `Saldo pendiente: ${formatear(activeLoan.saldoPendiente)}`,
                input: 'number',
                inputPlaceholder: 'Monto a pagar',
                showCancelButton: true,
                confirmButtonColor: '#00b894',
                background: '#1E1E1E', color: '#fff'
            });

            if (montoPago) {
                try {
                    Swal.fire({ title: 'Pagando...', didOpen: () => Swal.showLoading(), background: '#1E1E1E', color: '#fff' });
                    
                    // Nota: Tu backend espera { idPrestamo, monto }
                    await loanService.pagarCuota(activeLoan.idPrestamo, montoPago);
                    
                    await Swal.fire('¡Pago Exitoso!', 'Tu deuda ha bajado.', 'success');
                    window.location.reload();

                } catch (error) {
                    Swal.fire('Error', error.message || 'Error al pagar', 'error');
                }
            }
        });
    }

    function formatear(valor) {
        return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);
    }
});