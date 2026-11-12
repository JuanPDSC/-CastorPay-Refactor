/**
 * REFACTORIZACIÓN CASTORPAY - FASE 2 (SEMANAS 3 Y 4)
 * Arquitectura Modular (SRP) + Simulación de Persistencia Relacional
 */

// 0. Simulador de Base de Datos Relacional (Tablas normalizadas)
class DatabaseMock {
    static insert(tabla, registro) {
        const timestamp = new Date().toISOString();
        return {
            ...registro,
            _dbMeta: {
                tabla: tabla,
                timestamp: timestamp,
                estado: "COMMIT_OK"
            }
        };
    }
}

// 1. Servicio de Validación + Tabla 'clientes'
class ValidationService {
    static validateAndRegisterClient(data) {
        if (!data.clientName || !data.email) {
            throw new Error("Datos de cliente incompletos.");
        }
        if (data.cardNumber.length !== 16 || isNaN(data.cardNumber)) {
            throw new Error("Número de tarjeta inválido (requiere exactamente 16 dígitos numéricos).");
        }
        if (isNaN(data.amount) || parseFloat(data.amount) <= 0) {
            throw new Error("El monto debe ser mayor a $0.00.");
        }

        const clienteId = "CLI-" + Math.floor(1000 + Math.random() * 9000);
        const registro = DatabaseMock.insert("clientes", {
            id_cliente: clienteId,
            nombre: data.clientName,
            correo: data.email
        });

        return {
            mensaje: `Cliente validado y registrado en tabla [clientes] con ID: ${clienteId}`,
            datos: registro
        };
    }
}

// 2. Servicio de Transacción + Tabla 'transacciones'
class TransactionService {
    static processPayment(clienteId, amount) {
        const txId = "TX-" + Math.random().toString(36).substring(2, 10).toUpperCase();
        const registro = DatabaseMock.insert("transacciones", {
            id_transaccion: txId,
            id_cliente: clienteId,
            monto: parseFloat(amount).toFixed(2),
            estatus: "APROBADA"
        });

        return {
            mensaje: `Cargo por $${registro.monto} guardado en tabla [transacciones] (Folio: ${txId})`,
            datos: registro
        };
    }
}

// 3. Servicio de Notificación + Tabla 'notificaciones'
class NotificationService {
    static sendReceipt(clienteId, email, txId) {
        const notifId = "NOTIF-" + Math.floor(1000 + Math.random() * 9000);
        const registro = DatabaseMock.insert("notificaciones", {
            id_notificacion: notifId,
            id_cliente: clienteId,
            destinatario: email,
            referencia_tx: txId,
            estado_envio: "ENVIADO"
        });

        return {
            mensaje: `Correo enviado a ${email} y registrado en tabla [notificaciones] (${notifId})`,
            datos: registro
        };
    }
}

// 4. Servicio de Facturación + Tabla 'facturas'
class BillingService {
    static generateInvoice(txId, amount) {
        const facturaId = "FAC-" + new Date().getFullYear() + "-" + Math.floor(100 + Math.random() * 900);
        const registro = DatabaseMock.insert("facturas", {
            id_factura: facturaId,
            id_transaccion: txId,
            total_facturado: parseFloat(amount).toFixed(2),
            formato: "CFDI 4.0 XML"
        });

        return {
            mensaje: `Comprobante fiscal ${facturaId} almacenado en tabla [facturas]`,
            datos: registro
        };
    }
}

// Orquestador de la interfaz web
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("payment-form") || document.querySelector("form");
    const consoleOutput = document.getElementById("console-output") || document.querySelector(".console-logs, #logs, pre");

    if (!form) return;

    const logToUI = (texto, tipo = "info") => {
        if (!consoleOutput) {
            console.log(texto);
            return;
        }
        const linea = document.createElement("div");
        linea.style.marginBottom = "8px";
        linea.style.fontFamily = "monospace";
        
        if (tipo === "error") linea.style.color = "#ff5555";
        else if (tipo === "success") linea.style.color = "#50fa7b";
        else if (tipo === "db") linea.style.color = "#8be9fd";
        else linea.style.color = "#f8f8f2";

        linea.textContent = `[${new Date().toLocaleTimeString()}] ${texto}`;
        consoleOutput.appendChild(linea);
        consoleOutput.scrollTop = consoleOutput.scrollHeight;
    };

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (consoleOutput) consoleOutput.innerHTML = "";

        const inputs = form.querySelectorAll("input");
        const paymentData = {
            clientName: (document.getElementById("clientName") || inputs[0])?.value.trim(),
            email: (document.getElementById("email") || inputs[1])?.value.trim(),
            cardNumber: (document.getElementById("cardNumber") || inputs[2])?.value.replace(/\s+/g, ""),
            amount: (document.getElementById("amount") || inputs[3])?.value.trim()
        };

        logToUI("Iniciando flujo de pago desacoplado (Fase 2: Persistencia Relacional)...", "info");

        try {
            // Paso 1: Validación y persistencia en 'clientes'
            const resValidacion = ValidationService.validateAndRegisterClient(paymentData);
            logToUI(`✓ [ValidationService] ${resValidacion.mensaje}`, "db");

            // Paso 2: Cobro y persistencia en 'transacciones'
            const resTx = TransactionService.processPayment(resValidacion.datos.id_cliente, paymentData.amount);
            logToUI(`✓ [TransactionService] ${resTx.mensaje}`, "db");

            // Paso 3: Envío de recibo y persistencia en 'notificaciones'
            const resNotif = NotificationService.sendReceipt(resValidacion.datos.id_cliente, paymentData.email, resTx.datos.id_transaccion);
            logToUI(`✓ [NotificationService] ${resNotif.mensaje}`, "db");

            // Paso 4: Facturación y persistencia en 'facturas'
            const resFactura = BillingService.generateInvoice(resTx.datos.id_transaccion, paymentData.amount);
            logToUI(`✓ [BillingService] ${resFactura.mensaje}`, "db");

            logToUI("TRANSACCIÓN COMPLETADA Y PERSISTIDA EXITOSAMENTE.", "success");

        } catch (error) {
            logToUI(`✖ ERROR CONTROLADO: ${error.message}`, "error");
            logToUI("El fallo fue aislado sin afectar la disponibilidad de los demás módulos.", "info");
        }
    });
});
