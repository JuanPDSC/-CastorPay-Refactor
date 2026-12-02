# CastorPay - Refactorización de Arquitectura y Resiliencia

Proyecto de Ingeniería de Software (CETI) enfocado en la reingeniería del módulo crítico de pagos de **CastorPay**, eliminando el antipatrón monolítico (*God Class*) mediante **Clean Architecture** y el **Principio de Responsabilidad Única (SRP)**.

---

## Fase 1 (Semanas 1 y 2): Diagnóstico y Arquitectura Desacoplada

### 1. Impacto de la Clase Monolítica (`ProcesoDePago`)
La concentración de más de 4,000 líneas de código en una sola clase generó un colapso operativo medible en tres marcos de referencia:
* **Métricas DORA (MTTR):** El tiempo medio de restauración alcanzó las **8 horas** debido al alto acoplamiento; cualquier ajuste menor obligaba a redesplegar y probar todo el sistema.
* **Métricas FLOW (Cycle Time):** El tiempo de ciclo se disparó por bloqueos constantes y conflictos de fusión (*merge conflicts*) en Git al trabajar múltiples desarrolladores sobre el mismo archivo.
* **Métricas SPACE (Satisfacción y Bienestar):** Aumento de la carga cognitiva, estrés operativo y caída en la productividad del equipo de ingeniería.

### 2. Propuesta de Descomposición (SRP)
Se dividió el monolito en cuatro servicios independientes con responsabilidades aisladas:
1. **`ValidationService`**: Reglas de integridad de entrada y formato de tarjeta.
2. **`TransactionService`**: Procesamiento de cobros y generación de folios únicos.
3. **`NotificationService`**: Envío asíncrono de comprobantes por correo electrónico.
4. **`BillingService`**: Emisión de comprobantes fiscales (CFDI).

---

## Fase 2 (Semanas 3 y 4): Diseño de Base de Datos Relacional y Persistencia

Para respaldar la separación de servicios en la capa de datos y evitar el almacenamiento monolítico en una sola tabla masiva, se diseñó un **esquema relacional normalizado en 4 entidades independientes**:

| Tabla | Servicio Asociado | Campos Principales | Función en la Arquitectura |
| :--- | :--- | :--- | :--- |
| **`clientes`** | `ValidationService` | `id_cliente` (PK), `nombre`, `correo`, `fecha_registro` | Identidad del usuario verificada antes del cobro. |
| **`transacciones`** | `TransactionService` | `id_transaccion` (PK), `id_cliente` (FK), `monto`, `estatus` | Registro aislado de movimientos financieros. |
| **`notificaciones`** | `NotificationService` | `id_notificacion` (PK), `id_cliente` (FK), `referencia_tx`, `estado_envio` | Bitácora de comunicaciones enviadas al cliente. |
| **`facturas`** | `BillingService` | `id_factura` (PK), `id_transaccion` (FK), `total_facturado`, `formato` | Resguardo fiscal desacoplado del flujo de pago. |

### Evolución Implementada en el Simulador
* Se incorporó la clase `DatabaseMock` en `app.js` para simular las operaciones `INSERT` en cada tabla correspondiente conforme avanza el flujo de pago.
* Cada servicio ahora registra su propia trazabilidad en la consola de monitoreo en vivo, demostrando integridad referencial (`id_cliente` e `id_transaccion` como llaves foráneas).

---

## Demostración en Vivo
El simulador interactivo está desplegado mediante **GitHub Pages** en la sección *Environments* / *Pages* de este repositorio.

---

## Fase Final: Impacto en Métricas (DORA, FLOW y SPACE) y Cierre

El objetivo de desacoplar `ProcesoDePago` bajo **SRP** y normalizar la base de datos en cuatro entidades (`clientes`, `transacciones`, `notificaciones`, `facturas`) es recuperar la salud operativa del sistema:

| Métrica / Marco | Escenario Monolítico ("God Class") | Escenario Modular (CastorPay Refactorizado) |
| :--- | :--- | :--- |
| **DORA — MTTR** (Tiempo de restauración) | Hasta **8 horas**; cualquier fallo obliga a revisar y redesplegar un bloque monolítico. | **Reducción drástica**; fallos aislados por servicio y rollback/parche localizado sin tumbar pagos. |
| **FLOW — Cycle Time** (Tiempo de ciclo) | Bloqueos frecuentes y **conflictos en Git** al editar archivos gigantes compartidos. | **Flujo ágil**; cada desarrollador trabaja en módulos o tablas independientes con menor fricción. |
| **SPACE — Satisfacción y Carga Cognitiva** | Alta presión, miedo a romper módulos ajenos y fatiga al rastrear errores. | **Mayor claridad y confianza**; código legible, responsabilidades acotadas y trazabilidad por servicio. |

### Estructura Final del Repositorio
* `index.html` y `styles.css`: Interfaz del simulador de pagos y consola de observabilidad en vivo.
* `app.js`: Servicios desacoplados (`ValidationService`, `TransactionService`, `NotificationService`, `BillingService`) y simulador de persistencia (`DatabaseMock`).
* `database/schema.sql`: Definición relacional normalizada con llaves foráneas (`clientes`, `transacciones`, `notificaciones`, `facturas`).
* `README.md`: Diagnóstico arquitectónico, modelo de datos y defensa técnica del proyecto.
