CREATE TABLE clientes (
    id_cliente VARCHAR(20) PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    correo VARCHAR(150) NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transacciones (
    id_transaccion VARCHAR(36) PRIMARY KEY,
    id_cliente VARCHAR(20) NOT NULL,
    monto DECIMAL(10, 2) NOT NULL CHECK (monto > 0),
    estatus VARCHAR(20) NOT NULL CHECK (estatus IN ('PENDIENTE', 'APROBADA', 'RECHAZADA')),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_transacciones_cliente
        FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente)
);

CREATE TABLE notificaciones (
    id_notificacion VARCHAR(25) PRIMARY KEY,
    id_cliente VARCHAR(20) NOT NULL,
    id_transaccion VARCHAR(36) NOT NULL,
    destinatario VARCHAR(150) NOT NULL,
    estado_envio VARCHAR(20) NOT NULL CHECK (estado_envio IN ('ENVIADO', 'FALLIDO')),
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notificaciones_cliente
        FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente),
    CONSTRAINT fk_notificaciones_transaccion
        FOREIGN KEY (id_transaccion) REFERENCES transacciones(id_transaccion)
);

CREATE TABLE facturas (
    id_factura VARCHAR(30) PRIMARY KEY,
    id_transaccion VARCHAR(36) NOT NULL,
    total_facturado DECIMAL(10, 2) NOT NULL CHECK (total_facturado > 0),
    formato VARCHAR(30) NOT NULL DEFAULT 'CFDI 4.0 XML',
    fecha_emision TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_facturas_transaccion
        FOREIGN KEY (id_transaccion) REFERENCES transacciones(id_transaccion)
);
