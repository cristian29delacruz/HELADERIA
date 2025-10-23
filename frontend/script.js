// Configuración de la API Backend
const API_BASE_URL = 'http://localhost:3001/api';

// Variables globales
let currentStock = {};
let currentEditingFlavor = null;
let serverStatus = false;

// Elementos del DOM
const stockContainer = document.getElementById('stock-container');
const refreshBtn = document.getElementById('refresh-btn');
const addFlavorBtn = document.getElementById('add-flavor-btn');
const lastUpdateElement = document.getElementById('last-update');
const serverStatusElement = document.getElementById('server-status');

// Modales
const addFlavorModal = document.getElementById('add-flavor-modal');
const editStockModal = document.getElementById('edit-stock-modal');

// Formularios
const addFlavorForm = document.getElementById('add-flavor-form');
const editStockForm = document.getElementById('edit-stock-form');

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    checkServerHealth();
    loadStock();
    setupEventListeners();
});

// Configurar event listeners
function setupEventListeners() {
    // Botones principales
    refreshBtn.addEventListener('click', loadStock);
    addFlavorBtn.addEventListener('click', openAddFlavorModal);

    // Modales
    setupModalEvents(addFlavorModal);
    setupModalEvents(editStockModal);

    // Formularios
    addFlavorForm.addEventListener('submit', handleAddFlavor);
    editStockForm.addEventListener('submit', handleEditStock);

    // Botones de cancelar y eliminar
    document.getElementById('cancel-add').addEventListener('click', closeAddFlavorModal);
    document.getElementById('cancel-edit').addEventListener('click', closeEditStockModal);
    document.getElementById('delete-flavor').addEventListener('click', handleDeleteFlavor);
}

// Configurar eventos de modal
function setupModalEvents(modal) {
    const closeBtn = modal.querySelector('.close');
    closeBtn.addEventListener('click', () => modal.style.display = 'none');
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// Verificar salud del servidor
async function checkServerHealth() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        
        if (response.ok) {
            serverStatus = true;
            updateServerStatus(true);
        } else {
            serverStatus = false;
            updateServerStatus(false);
        }
    } catch (error) {
        console.error('Error conectando con el servidor:', error);
        serverStatus = false;
        updateServerStatus(false);
    }
}

// Actualizar estado del servidor en la UI
function updateServerStatus(isOnline) {
    if (isOnline) {
        serverStatusElement.textContent = '🟢 Conectado al servidor';
        serverStatusElement.className = 'status-online';
    } else {
        serverStatusElement.textContent = '🔴 Desconectado del servidor';
        serverStatusElement.className = 'status-offline';
    }
}

// Cargar stock desde la API
async function loadStock() {
    try {
        showLoading();
        
        // Verificar estado del servidor primero
        await checkServerHealth();
        
        if (!serverStatus) {
            throw new Error('Servidor no disponible');
        }
        
        const response = await fetch(`${API_BASE_URL}/stock`);
        
        if (!response.ok) {
            throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        currentStock = data;
        displayStock(data);
        updateLastUpdate(data.ultima_actualizacion);
        
    } catch (error) {
        console.error('Error cargando stock:', error);
        showError('Error al cargar el stock. Verifica que el backend esté ejecutándose en el puerto 3001.');
        stockContainer.innerHTML = `
            <div class="loading">
                ❌ Error al conectar con el servidor
                <br><br>
                <small>Asegúrate de que el backend esté ejecutándose en http://localhost:3001</small>
                <br><br>
                <button class="btn btn-primary" onclick="loadStock()">🔄 Reintentar</button>
            </div>
        `;
    }
}

// Mostrar loading
function showLoading() {
    stockContainer.innerHTML = '<div class="loading">⏳ Cargando stock...</div>';
}

// Mostrar stock en la interfaz
function displayStock(data) {
    const sabores = data.sabores;
    
    if (Object.keys(sabores).length === 0) {
        stockContainer.innerHTML = `
            <div class="loading">
                📭 No hay sabores registrados
                <br><br>
                <button class="btn btn-success" onclick="openAddFlavorModal()">
                    ➕ Agregar primer sabor
                </button>
            </div>
        `;
        return;
    }

    const stockGrid = document.createElement('div');
    stockGrid.className = 'stock-grid';

    for (const [sabor, datos] of Object.entries(sabores)) {
        const stockItem = createStockItem(sabor, datos);
        stockGrid.appendChild(stockItem);
    }

    stockContainer.innerHTML = '';
    stockContainer.appendChild(stockGrid);
}

// Crear elemento de stock individual
function createStockItem(sabor, datos) {
    const item = document.createElement('div');
    item.className = `stock-item ${datos.status}`;
    item.addEventListener('click', () => openEditStockModal(sabor, datos));

    item.innerHTML = `
        <div class="flavor-header">
            <span class="status-indicator">${datos.color}</span>
            <span class="flavor-name">${sabor.replace(/_/g, ' ')}</span>
        </div>
        
        <div class="quantity-display">
            <span class="quantity-number">${datos.cantidad}</span>
            <div class="quantity-label">unidades en stock</div>
        </div>
        
        <div class="status-message ${datos.status}">
            ${datos.mensaje}
        </div>
        
        <div class="limits-info">
            🟡 Límite amarillo: ${datos.limite_amarillo} | 🔴 Límite rojo: ${datos.limite_rojo}
        </div>
    `;

    return item;
}

// Actualizar timestamp de última actualización
function updateLastUpdate(timestamp) {
    if (timestamp) {
        const date = new Date(timestamp);
        const formatted = date.toLocaleString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        lastUpdateElement.textContent = `Última actualización: ${formatted}`;
    }
}

// Modales - Agregar sabor
function openAddFlavorModal() {
    addFlavorModal.style.display = 'block';
    const nameInput = document.getElementById('flavor-name');
    if (nameInput) {
        nameInput.focus();
    }
}

function closeAddFlavorModal() {
    addFlavorModal.style.display = 'none';
    addFlavorForm.reset();
}

// Modales - Editar stock
function openEditStockModal(sabor, datos) {
    currentEditingFlavor = sabor;
    editStockModal.style.display = 'block';
    
    document.getElementById('edit-title').textContent = `📝 Editar Stock: ${sabor.replace(/_/g, ' ')}`;
    document.getElementById('edit-quantity').focus();
}

function closeEditStockModal() {
    editStockModal.style.display = 'none';
    editStockForm.reset();
    currentEditingFlavor = null;
}

// Manejar agregar sabor
async function handleAddFlavor(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const saborRaw = formData.get('flavor-name');
    
    // Validar que se obtuvo el nombre del sabor
    if (!saborRaw || saborRaw.trim() === '') {
        showToast('Por favor ingresa un nombre para el sabor', 'error');
        return;
    }
    
    const sabor = saborRaw.toLowerCase().replace(/\s+/g, '_');
    const cantidad = parseInt(formData.get('flavor-quantity'));
    const limite_amarillo = parseInt(formData.get('flavor-yellow'));
    const limite_rojo = parseInt(formData.get('flavor-red'));

    try {
        const response = await fetch(`${API_BASE_URL}/stock`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                sabor,
                cantidad,
                limite_amarillo,
                limite_rojo
            })
        });

        const result = await response.json();

        if (response.ok) {
            showToast('Sabor agregado exitosamente', 'success');
            closeAddFlavorModal();
            loadStock();
        } else {
            showToast(result.error || 'Error al agregar sabor', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Error de conexión con el servidor', 'error');
    }
}

// Manejar editar stock
async function handleEditStock(e) {
    e.preventDefault();
    
    if (!currentEditingFlavor) return;

    const formData = new FormData(e.target);
    const accion = formData.get('action');
    const cantidad = parseInt(formData.get('edit-quantity'));

    try {
        const response = await fetch(`${API_BASE_URL}/stock/${currentEditingFlavor}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                accion,
                cantidad
            })
        });

        const result = await response.json();

        if (response.ok) {
            showToast('Stock actualizado exitosamente', 'success');
            
            // Mostrar alerta especial si el stock está en rojo
            if (result.status === 'rojo') {
                showToast('⚠️ Stock crítico - Se enviará alerta por email', 'warning');
            }
            
            closeEditStockModal();
            loadStock();
        } else {
            showToast(result.error || 'Error al actualizar stock', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Error de conexión con el servidor', 'error');
    }
}

// Manejar eliminar sabor
async function handleDeleteFlavor() {
    if (!currentEditingFlavor) return;

    const confirmDelete = confirm(
        `¿Estás seguro de que quieres eliminar el sabor "${currentEditingFlavor.replace(/_/g, ' ')}"?\n\nEsta acción no se puede deshacer.`
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(`${API_BASE_URL}/stock/${currentEditingFlavor}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (response.ok) {
            showToast('Sabor eliminado exitosamente', 'success');
            closeEditStockModal();
            loadStock();
        } else {
            showToast(result.error || 'Error al eliminar sabor', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Error de conexión con el servidor', 'error');
    }
}

// Mostrar notificaciones toast
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

// Mostrar error general
function showError(message) {
    showToast(message, 'error');
}

// Auto-refresh cada 30 segundos
setInterval(() => {
    if (!addFlavorModal.style.display.includes('block') && 
        !editStockModal.style.display.includes('block')) {
        checkServerHealth();
        if (serverStatus) {
            loadStock();
        }
    }
}, 30000);

// Manejar teclas de escape para cerrar modales
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (addFlavorModal.style.display.includes('block')) {
            closeAddFlavorModal();
        }
        if (editStockModal.style.display.includes('block')) {
            closeEditStockModal();
        }
    }
});