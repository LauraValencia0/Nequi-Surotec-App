import { loanService } from '../services/loanService.js';
import { adminService } from '../services/adminService.js';

document.addEventListener('DOMContentLoaded', async () => {
    // Referencias DOM
    const kpiClientes = document.getElementById('kpiClientes');
    const kpiDinero = document.getElementById('kpiDinero');
    const kpiPrestamos = document.getElementById('kpiPrestamos');
    const kpiCartera = document.getElementById('kpiCartera');
    
    const tableBody = document.getElementById('loansBody');
    const loader = document.getElementById('loader');
    const tableContainer = document.getElementById('table-container');
    const emptyMsg = document.getElementById('emptyMsg');
    const loansTable = document.getElementById('loansTable');
    
    const usersBody = document.getElementById('usersBody');

    const btnOpenAudit = document.getElementById('btnOpenAudit');
    const btnCloseAudit = document.getElementById('btnCloseAudit');
    const auditModal = document.getElementById('auditModal');
    const auditBody = document.getElementById('auditBody');
    const auditLoader = document.getElementById('auditLoader');

    // 1. Inicialización
    init();

    if(btnOpenAudit) btnOpenAudit.addEventListener('click', abrirAuditoria);
    if(btnCloseAudit) btnCloseAudit.addEventListener('click', () => auditModal.style.display = 'none');
    window.addEventListener('click', (e) => {
        if (e.target === auditModal) auditModal.style.display = 'none';
    });

    async function init() {
        await Promise.all([
            cargarKPIs(),
            cargarPendientes(),
            cargarUsuarios()
        ]);
    }

    // --- CARGAR KPIs ---
    async function cargarKPIs() {
        try {
            const stats = await adminService.obtenerEstadisticas();
            kpiClientes.textContent = stats.totalClientes || 0;
            kpiPrestamos.textContent = stats.prestamosActivosCantidad || 0;
            kpiDinero.textContent = formatear(stats.totalDineroCustodia);
            kpiCartera.textContent = formatear(stats.totalDineroPrestado);
        } catch (error) {
            console.error("Error KPIs:", error);
            kpiDinero.textContent = "---";
        }
    }

    // --- CARGAR PENDIENTES ---
    async function cargarPendientes() {
        try {
            if(loader) loader.style.display = 'block';
            const prestamos = await loanService.obtenerPendientes();
            if(loader) loader.style.display = 'none';
            if(tableContainer) tableContainer.style.display = 'block';

            if (!prestamos || prestamos.length === 0) {
                if(loansTable) loansTable.style.display = 'none';
                if(emptyMsg) emptyMsg.style.display = 'block';
                return;
            }

            if(loansTable) loansTable.style.display = 'table';
            if(emptyMsg) emptyMsg.style.display = 'none';
            if(tableBody) tableBody.innerHTML = '';

            prestamos.forEach(p => {
                const tr = document.createElement('tr');
                const clienteNombre = p.cliente ? p.cliente.nombreCompleto : 'Anon';
                
                tr.innerHTML = `
                    <td>#${p.idPrestamo}</td> 
                    <td>${clienteNombre}</td> 
                    <td style="color: #00b894; font-weight:bold;">${formatear(p.montoPrincipal)}</td>
                    <td>${p.plazoMeses} Meses</td>
                    <td>
                        <div style="display:flex; gap:5px;">
                            <button onclick="aprobar(${p.idPrestamo})" class="btn-action btn-green btn-sm" title="Aprobar">
                                <i class="fas fa-check"></i>
                            </button>
                            <button onclick="rechazar(${p.idPrestamo})" class="btn-action btn-red btn-sm" title="Rechazar">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </td>
                `;
                tableBody.appendChild(tr);
            });
        } catch (error) {
            console.error(error);
            if(loader) loader.style.display = 'none';
        }
    }

    async function cargarUsuarios() {
        try {
            const usuarios = await adminService.listarClientes();
            usersBody.innerHTML = '';

            usuarios.forEach(u => {
                const tr = document.createElement('tr');
                
                const isBloqueado = u.estadoBilletera === 'BLOQUEADA';
                
                // 1. Configuración de ESTADO (Usando las nuevas clases CSS)
                const statusClass = isBloqueado ? 'status-blocked' : 'status-active';
                const statusIcon = isBloqueado ? '<i class="fas fa-lock"></i>' : '<i class="fas fa-check-circle"></i>';
                
                // 2. Configuración de BOTÓN DE ACCIÓN
                const btnColorClass = isBloqueado ? 'btn-green' : 'btn-red';
                const btnText = isBloqueado ? 'Desbloquear' : 'Bloquear';
                const btnIcon = isBloqueado ? 'fa-unlock' : 'fa-ban';

                tr.innerHTML = `
                    <td>#${u.idUsuario}</td>
                    <td>
                        <div style="font-weight:bold;">${u.nombre}</div>
                        <div style="font-size:0.8rem; color:#aaa;">ID: ${u.idUsuario}</div>
                    </td>
                    <td>
                        <div>📱 ${u.telefono}</div>
                        <div style="font-size:0.8rem; color:#aaa;">📧 ${u.email}</div>
                    </td>
                    <td style="font-family: monospace; font-size: 1rem;">${formatear(u.saldo)}</td>
                    <td>
                        <span class="status-badge ${statusClass}">
                            ${statusIcon} ${u.estadoBilletera}
                        </span>
                    </td>
                    <td>
                        <button onclick="toggleBloqueo(${u.idUsuario}, '${u.estadoBilletera}', '${u.nombre}')" 
                                class="btn-action ${btnColorClass}">
                            <i class="fas ${btnIcon}"></i> ${btnText}
                        </button>
                    </td>
                `;
                usersBody.appendChild(tr);
            });

        } catch (error) {
            console.error("Error usuarios:", error);
            usersBody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Error cargando usuarios</td></tr>';
        }
    }

    // --- AUDITORÍA ---
    async function abrirAuditoria() {
        auditModal.style.display = 'flex';
        auditBody.innerHTML = '';
        auditLoader.style.display = 'block';

        try {
            const transacciones = await adminService.obtenerAuditoriaGlobal();
            auditLoader.style.display = 'none';

            if (!transacciones || transacciones.length === 0) {
                auditBody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 20px;">Sin movimientos</td></tr>';
                return;
            }

            transacciones.forEach(tx => {
                const tr = document.createElement('tr');
                const colorMonto = tx.monto >= 0 ? '#00b894' : '#d63031';
                const nombreUsuario = tx.billetera && tx.billetera.cliente ? tx.billetera.cliente.nombreCompleto : 'Desconocido';
                
                tr.innerHTML = `
                    <td style="color: #aaa;">${new Date(tx.fecha).toLocaleString()}</td>
                    <td>${nombreUsuario}</td>
                    <td><span style="background:#333; padding: 2px 6px; border-radius: 4px; font-size: 0.8rem;">${tx.tipo}</span></td>
                    <td>${tx.descripcion}</td>
                    <td style="color: ${colorMonto}; font-weight: bold;">${formatear(tx.monto)}</td>
                `;
                auditBody.appendChild(tr);
            });
        } catch (error) {
            console.error(error);
            auditLoader.style.display = 'none';
        }
    }

    function formatear(valor) {
        if (!valor && valor !== 0) return '$ 0';
        return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);
    }

    // --- FUNCIONES GLOBALES ---
    window.aprobar = async (id) => {
        const result = await Swal.fire({ title: '¿Aprobar?', text: "Se desembolsará el dinero.", icon: 'warning', showCancelButton: true, confirmButtonColor:'#00b894', background: '#1E1E1E', color: '#fff' });
        if (result.isConfirmed) {
            try { await loanService.aprobarPrestamo(id); init(); Swal.fire({ title: 'Aprobado', icon: 'success', background: '#1E1E1E', color: '#fff', timer: 1500, showConfirmButton: false }); } 
            catch (e) { Swal.fire({ title: 'Error', text: e.message, icon: 'error', background: '#1E1E1E', color: '#fff' }); }
        }
    };

    window.rechazar = async (id) => {
        const result = await Swal.fire({ title: '¿Rechazar?', icon: 'warning', showCancelButton: true, confirmButtonColor:'#d63031', background: '#1E1E1E', color: '#fff' });
        if (result.isConfirmed) {
            try { await loanService.rechazarPrestamo(id); cargarPendientes(); Swal.fire({ title: 'Rechazado', icon: 'info', background: '#1E1E1E', color: '#fff', timer: 1500, showConfirmButton: false }); } 
            catch (e) { Swal.fire({ title: 'Error', text: e.message, icon: 'error', background: '#1E1E1E', color: '#fff' }); }
        }
    };

    window.toggleBloqueo = async (id, estadoActual, nombre) => {
        const isBloqueado = estadoActual === 'BLOQUEADA';
        const accion = isBloqueado ? 'DESBLOQUEAR' : 'BLOQUEAR';
        const result = await Swal.fire({
            title: `¿${accion}?`, text: `Usuario: ${nombre}`, icon: isBloqueado ? 'question' : 'warning',
            showCancelButton: true, confirmButtonColor: isBloqueado ? '#00b894' : '#d63031',
            background: '#1E1E1E', color: '#fff'
        });

        if (result.isConfirmed) {
            try {
                await adminService.toggleBloqueo(id);
                await Swal.fire({ title: 'Actualizado', icon: 'success', timer: 1500, showConfirmButton: false, background: '#1E1E1E', color: '#fff' });
                cargarUsuarios();
            } catch (e) {
                Swal.fire({ title: 'Error', text: e.message, icon: 'error', background: '#1E1E1E', color: '#fff' });
            }
        }
    };
});