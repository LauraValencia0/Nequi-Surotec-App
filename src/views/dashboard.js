import { walletService } from '../services/walletService.js';
import { loanService } from '../services/loanService.js';
import { authService } from '../services/authService.js';

document.addEventListener('DOMContentLoaded', async () => {
    // Referencias al DOM
    const userNameEl = document.getElementById('userName');
    const userBalanceEl = document.getElementById('userBalance');
    const txListEl = document.getElementById('txList');
    
    // Botones
    const btnLogout = document.getElementById('btnLogout');
    const btnRecargar = document.getElementById('btnRecargar');
    const btnTransfer = document.getElementById('btnTransfer');
    const btnLoan = document.getElementById('btnLoan');

    // Inicializar
    init();

    // Evento Logout
    if (btnLogout) btnLogout.addEventListener('click', () => authService.logout());

    // --- 1. RECARGAR (AHORA CONECTADO AL BACKEND) ---
    if (btnRecargar) {
        btnRecargar.addEventListener('click', async () => {
            const { value: monto } = await Swal.fire({
                title: 'Recargar Saldo 💰',
                input: 'number',
                inputLabel: 'Ingresa el monto a recargar',
                inputPlaceholder: 'Ej: 50000',
                confirmButtonText: 'Recargar',
                confirmButtonColor: '#0984e3',
                showCancelButton: true,
                background: '#1E1E1E', color: '#fff',
                inputValidator: (value) => {
                    if (!value || value <= 0) return 'Debes ingresar un monto válido';
                }
            });

            if (monto) {
                try {
                    // 1. Mostrar estado de carga
                    Swal.fire({ 
                        title: 'Procesando recarga...', 
                        didOpen: () => Swal.showLoading(), 
                        background: '#1E1E1E', color: '#fff' 
                    });

                    // 2. LLAMADA REAL AL BACKEND 📡
                    await walletService.recargar(monto);

                    // 3. Éxito
                    await Swal.fire({ 
                        icon: 'success', 
                        title: '¡Recarga Exitosa!', 
                        text: `Tu nuevo saldo se verá reflejado.`, 
                        background: '#1E1E1E', color: '#fff' 
                    });

                    // 4. Actualizar la interfaz
                    init(); 

                } catch (error) {
                    console.error(error);
                    Swal.fire({ 
                        icon: 'error', 
                        title: 'Error', 
                        text: 'No se pudo realizar la recarga.', 
                        background: '#1E1E1E', color: '#fff' 
                    });
                }
            }
        });
    }

    // --- 2. TRANSFERIR (LÓGICA CORREGIDA CON VALIDACIÓN) 🔍 ---
    if (btnTransfer) {
        btnTransfer.addEventListener('click', async () => {
            // Paso A: Pedir Teléfono
            const { value: telefono } = await Swal.fire({
                title: 'Enviar Dinero 💸',
                input: 'tel',
                inputLabel: 'Ingrese el celular del destinatario',
                inputPlaceholder: '3001234567',
                confirmButtonColor: '#00b894',
                showCancelButton: true,
                background: '#1E1E1E', color: '#fff'
            });

            if (!telefono) return;

            try {
                // Paso B: Validar Destinatario (Conectar con Backend)
                Swal.fire({ title: 'Buscando usuario...', didOpen: () => Swal.showLoading(), background: '#1E1E1E', color: '#fff' });
                
                const datosDestino = await walletService.validarDestinatario(telefono);
                // El backend devuelve: { "nombre": "Juan Perez" }
                
                // Paso C: Pedir Monto con Nombre Confirmado
                const { value: monto } = await Swal.fire({
                    title: `Destinatario: ${datosDestino.nombre}`, // ✅ Muestra el nombre real
                    text: '¿Cuánto dinero deseas enviar?',
                    icon: 'question',
                    input: 'number',
                    inputLabel: 'Monto a transferir',
                    confirmButtonText: 'Confirmar Envío',
                    confirmButtonColor: '#00b894',
                    showCancelButton: true,
                    background: '#1E1E1E', color: '#fff'
                });

                if (monto) {
                    // Paso D: Ejecutar
                    Swal.fire({ title: 'Enviando...', didOpen: () => Swal.showLoading(), background: '#1E1E1E', color: '#fff' });
                    await walletService.transferir(telefono, monto);
                    
                    await Swal.fire({ icon: 'success', title: '¡Transferencia Exitosa!', background: '#1E1E1E', color: '#fff' });
                    init(); // Actualizar dashboard
                }

            } catch (error) {
                Swal.fire({ icon: 'error', title: 'Error', text: 'El número no existe o hubo un problema.', background: '#1E1E1E', color: '#fff' });
            }
        });
    }

    // --- 3. PRÉSTAMO (LÓGICA CORREGIDA CON CUOTAS) 🏦 ---
    if (btnLoan) {
        btnLoan.addEventListener('click', async () => {
            // Paso A: Pedir Monto
            const { value: monto } = await Swal.fire({
                title: 'Solicitar Préstamo',
                text: 'Ingresa el valor que necesitas',
                input: 'number',
                inputPlaceholder: 'Ej: 500000',
                confirmButtonColor: '#e17055',
                showCancelButton: true,
                background: '#1E1E1E', color: '#fff'
            });

            if (!monto) return;

            // Paso B: Pedir Cuotas (Ahora sí, explícito)
            const { value: cuotas } = await Swal.fire({
                title: 'Plazo de pago',
                input: 'select', // ✅ Usamos Select para ser más claros
                inputOptions: {
                    '1': '1 Mes',
                    '3': '3 Meses',
                    '6': '6 Meses',
                    '12': '12 Meses',
                    '24': '24 Meses'
                },
                inputPlaceholder: 'Selecciona el plazo',
                confirmButtonText: 'Solicitar',
                confirmButtonColor: '#e17055',
                showCancelButton: true,
                background: '#1E1E1E', color: '#fff',
                inputValidator: (value) => {
                    return !value && 'Debes seleccionar un plazo'
                }
            });

            if (cuotas) {
                try {
                    // Obtener ID usuario para el DTO
                    const datosUsuario = await walletService.getSaldo();
                    
                    Swal.fire({ title: 'Procesando...', didOpen: () => Swal.showLoading(), background: '#1E1E1E', color: '#fff' });
                    
                    await loanService.solicitar(datosUsuario.idUsuario, monto, parseInt(cuotas));
                    
                    await Swal.fire({ 
                        icon: 'success', 
                        title: 'Solicitud Enviada', 
                        text: 'El administrador revisará tu solicitud.', 
                        background: '#1E1E1E', color: '#fff' 
                    });
                } catch (error) {
                    Swal.fire({ icon: 'error', title: 'Error', text: error.message, background: '#1E1E1E', color: '#fff' });
                }
            }
        });
    }

    // --- FUNCIONES COMUNES ---
    async function init() {
        try {
            await Promise.all([cargarSaldoUsuario(), cargarMovimientos()]);
        } catch (error) {
            console.error("Error init dashboard:", error);
            if (error.message.includes('403') || error.message.includes('401')) authService.logout();
        }
    }

    async function cargarSaldoUsuario() {
        try {
            const data = await walletService.getSaldo();
            if (userNameEl) userNameEl.textContent = data.nombreUsuario || 'Usuario';
            if (userBalanceEl) userBalanceEl.textContent = formatear(data.saldo);
        } catch (error) { console.error(error); }
    }

    async function cargarMovimientos() {
        try {
            const movimientos = await walletService.getMovimientos();
            if (!txListEl) return;
            txListEl.innerHTML = ''; 

            if (!movimientos || movimientos.length === 0) {
                txListEl.innerHTML = '<div class="empty-state">No tienes movimientos recientes.</div>';
                return;
            }

            movimientos.forEach(tx => {
                const item = document.createElement('li');
                item.className = 'transaction-item';
                const tiposIngreso = ['RECARGA', 'P2P_RECIBIR', 'DESEMBOLSO_PRESTAMO'];
                const esIngreso = tiposIngreso.includes(tx.tipo);
                const iconClass = esIngreso ? 'icon-in' : 'icon-out';
                const iconSymbol = esIngreso ? 'fa-arrow-down' : 'fa-arrow-up';
                const amountClass = esIngreso ? 'amount-pos' : 'amount-neg';
                const sign = esIngreso ? '+' : ''; 
                const fecha = new Date(tx.fecha).toLocaleDateString();

                item.innerHTML = `
                    <div class="tx-left">
                        <div class="tx-icon ${iconClass}"><i class="fas ${iconSymbol}"></i></div>
                        <div class="tx-details">
                            <h4>${tx.descripcion || tx.tipo}</h4>
                            <span>${fecha} • ${tx.estado}</span>
                        </div>
                    </div>
                    <div class="tx-amount ${amountClass}">${sign}${formatear(tx.monto)}</div>
                `;
                txListEl.appendChild(item);
            });
        } catch (error) { console.error(error); }
    }

    function formatear(valor) {
        return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);
    }
});