-- Alumnos de prueba. Ejecutar en MySQL Workbench sobre la base donde están las tablas.
-- IMPORTANTE: cambiá la línea de abajo por el nombre de tu base (el DB_NAME del .env)
USE habito_fitness_v2;

INSERT IGNORE INTO alumnos (dni, nombre, apellido) VALUES
('38123456', 'Lucía', 'Fernández'),
('40234567', 'Martín', 'Gómez'),
('35345678', 'Camila', 'Rodríguez'),
('42456789', 'Joaquín', 'López'),
('37567890', 'Valentina', 'Martínez'),
('39678901', 'Santiago', 'Pérez'),
('41789012', 'Sofía', 'González'),
('36890123', 'Mateo', 'Sánchez'),
('43901234', 'Agustina', 'Romero'),
('34012345', 'Nicolás', 'Díaz'),
('40123450', 'Florencia', 'Álvarez'),
('38234561', 'Tomás', 'Torres'),
('42345672', 'Julieta', 'Ruiz'),
('37456783', 'Facundo', 'Ramírez'),
('39567894', 'Micaela', 'Flores'),
('41678905', 'Lautaro', 'Benítez'),
('36789016', 'Carolina', 'Acosta'),
('43890127', 'Bruno', 'Medina'),
('35901238', 'Daniela', 'Herrera'),
('40012349', 'Ezequiel', 'Suárez'),
('38123450', 'Milagros', 'Aguirre'),
('42234561', 'Franco', 'Giménez'),
('37345672', 'Brenda', 'Gutiérrez'),
('39456783', 'Gonzalo', 'Peralta'),
('41567894', 'Rocío', 'Castro'),
('36678905', 'Maximiliano', 'Ortiz'),
('43789016', 'Abril', 'Silva'),
('35890127', 'Ignacio', 'Núñez'),
('40901238', 'Paula', 'Rojas'),
('38012349', 'Federico', 'Molina');

SELECT COUNT(*) AS total_alumnos FROM alumnos WHERE eliminadoEn IS NULL;
