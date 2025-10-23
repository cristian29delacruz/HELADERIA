const express = require('express');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Archivo de datos para el stock
const stockFile = path.join(__dirname, 'data', 'stock.json');

// Configuración de Nodemailer
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Función para obtener el stock
function getStock() {
    try {
        if (fs.existsSync(stockFile)) {
            const data = fs.readFileSync(stockFile, 'utf8');
            return JSON.parse(data);
        } else {
            // Crear archivo con stock inicial si no existe
            const initialStock = {
                sabores: {
                    vainilla: { cantidad: 25, limite_amarillo: 20, limite_rojo: 5 },
                    chocolate: { cantidad: 15, limite_amarillo: 20, limite_rojo: 5 },
                    fresa: { cantidad: 8, limite_amarillo: 20, limite_rojo: 5 },
                    menta: { cantidad: 3, limite_amarillo: 20, limite_rojo: 5 },
                    cookies: { cantidad: 12, limite_amarillo: 20, limite_rojo: 5 },
                    dulce_leche: { cantidad: 30, limite_amarillo: 20, limite_rojo: 5 }
                },
                ultima_actualizacion: new Date().toISOString()
            };
            fs.mkdirSync(path.dirname(stockFile), { recursive: true });
            fs.writeFileSync(stockFile, JSON.stringify(initialStock, null, 2));
            return initialStock;
        }
    } catch (error) {
        console.error('Error al leer stock:', error);
        return { sabores: {}, ultima_actualizacion: new Date().toISOString() };
    }
}

// Función para guardar el stock
function saveStock(stock) {
    try {
        stock.ultima_actualizacion = new Date().toISOString();
        fs.writeFileSync(stockFile, JSON.stringify(stock, null, 2));
        return true;
    } catch (error) {
        console.error('Error al guardar stock:', error);
        return false;
    }
}

// Función para determinar el estado del semáforo
function getStockStatus(cantidad, limite_amarillo, limite_rojo) {
    if (cantidad <= limite_rojo) {
        return { status: 'rojo', color: '🔴', mensaje: 'Stock crítico' };
    } else if (cantidad <= limite_amarillo) {
        return { status: 'amarillo', color: '🟡', mensaje: 'Stock bajo' };
    } else {
        return { status: 'verde', color: '🟢', mensaje: 'Stock normal' };
    }
}

// Función para enviar email de alerta
async function enviarAlerta(sabor, cantidad) {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.EMAIL_ADMIN) {
        console.log('Configuración de email no disponible');
        return false;
    }

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: process.env.EMAIL_ADMIN,
        subject: `🔴 ALERTA: Stock crítico de ${sabor}`,
        html: `
            <h2>⚠️ Alerta de Stock Crítico</h2>
            <p><strong>Sabor:</strong> ${sabor}</p>
            <p><strong>Cantidad actual:</strong> ${cantidad} unidades</p>
            <p><strong>Estado:</strong> 🔴 CRÍTICO</p>
            <p>Es necesario reabastecer este sabor lo antes posible.</p>
            <p><em>Enviado automáticamente por el Sistema de Stock de Heladería</em></p>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Email de alerta enviado para ${sabor}`);
        return true;
    } catch (error) {
        console.error('Error enviando email:', error);
        return false;
    }
}

// RUTAS DE LA API

// Obtener todo el stock
app.get('/api/stock', (req, res) => {
    const stock = getStock();
    const stockConEstados = {};
    
    for (const [sabor, datos] of Object.entries(stock.sabores)) {
        const estado = getStockStatus(datos.cantidad, datos.limite_amarillo, datos.limite_rojo);
        stockConEstados[sabor] = {
            ...datos,
            ...estado
        };
    }
    
    res.json({
        sabores: stockConEstados,
        ultima_actualizacion: stock.ultima_actualizacion
    });
});

// Actualizar stock de un sabor
app.put('/api/stock/:sabor', async (req, res) => {
    const { sabor } = req.params;
    const { cantidad, accion } = req.body; // accion puede ser 'set', 'add', 'subtract'
    
    const stock = getStock();
    
    if (!stock.sabores[sabor]) {
        return res.status(404).json({ error: 'Sabor no encontrado' });
    }
    
    const saborData = stock.sabores[sabor];
    let nuevaCantidad;
    
    switch (accion) {
        case 'set':
            nuevaCantidad = cantidad;
            break;
        case 'add':
            nuevaCantidad = saborData.cantidad + cantidad;
            break;
        case 'subtract':
            nuevaCantidad = Math.max(0, saborData.cantidad - cantidad);
            break;
        default:
            return res.status(400).json({ error: 'Acción no válida' });
    }
    
    const cantidadAnterior = saborData.cantidad;
    stock.sabores[sabor].cantidad = nuevaCantidad;
    
    if (saveStock(stock)) {
        const estado = getStockStatus(nuevaCantidad, saborData.limite_amarillo, saborData.limite_rojo);
        
        // Enviar alerta si el stock pasó a crítico
        if (estado.status === 'rojo' && cantidadAnterior > saborData.limite_rojo) {
            await enviarAlerta(sabor, nuevaCantidad);
        }
        
        res.json({
            sabor,
            cantidad_anterior: cantidadAnterior,
            cantidad_nueva: nuevaCantidad,
            ...estado,
            timestamp: new Date().toISOString()
        });
    } else {
        res.status(500).json({ error: 'Error al guardar el stock' });
    }
});

// Agregar nuevo sabor
app.post('/api/stock', (req, res) => {
    const { sabor, cantidad, limite_amarillo = 20, limite_rojo = 5 } = req.body;
    
    if (!sabor || cantidad === undefined) {
        return res.status(400).json({ error: 'Sabor y cantidad son requeridos' });
    }
    
    const stock = getStock();
    
    if (stock.sabores[sabor]) {
        return res.status(409).json({ error: 'El sabor ya existe' });
    }
    
    stock.sabores[sabor] = {
        cantidad: parseInt(cantidad),
        limite_amarillo: parseInt(limite_amarillo),
        limite_rojo: parseInt(limite_rojo)
    };
    
    if (saveStock(stock)) {
        const estado = getStockStatus(cantidad, limite_amarillo, limite_rojo);
        res.status(201).json({
            mensaje: 'Sabor agregado exitosamente',
            sabor,
            ...estado
        });
    } else {
        res.status(500).json({ error: 'Error al guardar el nuevo sabor' });
    }
});

// Eliminar sabor
app.delete('/api/stock/:sabor', (req, res) => {
    const { sabor } = req.params;
    const stock = getStock();
    
    if (!stock.sabores[sabor]) {
        return res.status(404).json({ error: 'Sabor no encontrado' });
    }
    
    delete stock.sabores[sabor];
    
    if (saveStock(stock)) {
        res.json({ mensaje: `Sabor ${sabor} eliminado exitosamente` });
    } else {
        res.status(500).json({ error: 'Error al eliminar el sabor' });
    }
});

// Ruta para servir la página principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🍦 Servidor de Heladería ejecutándose en http://localhost:${PORT}`);
    console.log(`📊 Sistema de semáforo activado:`);
    console.log(`   🟢 Verde: Stock > 20 unidades`);
    console.log(`   🟡 Amarillo: Stock 6-20 unidades`);
    console.log(`   🔴 Rojo: Stock ≤ 5 unidades (envía alerta por email)`);
});

module.exports = app;