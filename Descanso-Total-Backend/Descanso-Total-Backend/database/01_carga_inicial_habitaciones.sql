USE descanso_hotel;

START TRANSACTION;

INSERT INTO habitacion
(codigo, clave, nombre, capacidad, precio, estado, persona, limpieza)
VALUES
('HAB006', 'simple-6', 'Habitación Simple 006', 1, 65000, 'Disponible', '', 'Completada'),
('HAB007', 'simple-7', 'Habitación Simple 007', 1, 65000, 'Disponible', '', 'Completada'),
('HAB008', 'simple-8', 'Habitación Simple 008', 1, 65000, 'Disponible', '', 'Completada'),
('HAB009', 'simple-9', 'Habitación Simple 009', 1, 65000, 'Disponible', '', 'Completada'),
('HAB010', 'simple-10', 'Habitación Simple 010', 1, 65000, 'Disponible', '', 'Completada'),
('HAB011', 'simple-11', 'Habitación Simple 011', 1, 65000, 'Disponible', '', 'Completada'),
('HAB012', 'simple-12', 'Habitación Simple 012', 1, 65000, 'Disponible', '', 'Completada'),
('HAB013', 'simple-13', 'Habitación Simple 013', 1, 65000, 'Disponible', '', 'Completada'),
('HAB014', 'simple-14', 'Habitación Simple 014', 1, 65000, 'Disponible', '', 'Completada'),
('HAB015', 'simple-15', 'Habitación Simple 015', 1, 65000, 'Disponible', '', 'Completada'),
('HAB016', 'simple-16', 'Habitación Simple 016', 1, 65000, 'Disponible', '', 'Completada'),
('HAB017', 'simple-17', 'Habitación Simple 017', 1, 65000, 'Disponible', '', 'Completada'),
('HAB018', 'simple-18', 'Habitación Simple 018', 1, 65000, 'Disponible', '', 'Completada'),
('HAB019', 'simple-19', 'Habitación Simple 019', 1, 65000, 'Disponible', '', 'Completada'),
('HAB020', 'simple-20', 'Habitación Simple 020', 1, 65000, 'Disponible', '', 'Completada'),
('HAB021', 'simple-21', 'Habitación Simple 021', 1, 65000, 'Disponible', '', 'Completada'),
('HAB022', 'simple-22', 'Habitación Simple 022', 1, 65000, 'Disponible', '', 'Completada'),
('HAB023', 'simple-23', 'Habitación Simple 023', 1, 65000, 'Disponible', '', 'Completada'),
('HAB024', 'simple-24', 'Habitación Simple 024', 1, 65000, 'Disponible', '', 'Completada'),
('HAB025', 'simple-25', 'Habitación Simple 025', 1, 65000, 'Disponible', '', 'Completada');

INSERT INTO habitacion
(codigo, clave, nombre, capacidad, precio, estado, persona, limpieza)
VALUES
('HAB026', 'doble-26', 'Habitación Doble 026', 2, 85000, 'Disponible', '', 'Completada'),
('HAB027', 'doble-27', 'Habitación Doble 027', 2, 85000, 'Disponible', '', 'Completada'),
('HAB028', 'doble-28', 'Habitación Doble 028', 2, 85000, 'Disponible', '', 'Completada'),
('HAB029', 'doble-29', 'Habitación Doble 029', 2, 85000, 'Disponible', '', 'Completada'),
('HAB030', 'doble-30', 'Habitación Doble 030', 2, 85000, 'Disponible', '', 'Completada'),
('HAB031', 'doble-31', 'Habitación Doble 031', 2, 85000, 'Disponible', '', 'Completada'),
('HAB032', 'doble-32', 'Habitación Doble 032', 2, 85000, 'Disponible', '', 'Completada'),
('HAB033', 'doble-33', 'Habitación Doble 033', 2, 85000, 'Disponible', '', 'Completada'),
('HAB034', 'doble-34', 'Habitación Doble 034', 2, 85000, 'Disponible', '', 'Completada'),
('HAB035', 'doble-35', 'Habitación Doble 035', 2, 85000, 'Disponible', '', 'Completada'),
('HAB036', 'doble-36', 'Habitación Doble 036', 2, 85000, 'Disponible', '', 'Completada'),
('HAB037', 'doble-37', 'Habitación Doble 037', 2, 85000, 'Disponible', '', 'Completada'),
('HAB038', 'doble-38', 'Habitación Doble 038', 2, 85000, 'Disponible', '', 'Completada'),
('HAB039', 'doble-39', 'Habitación Doble 039', 2, 85000, 'Disponible', '', 'Completada'),
('HAB040', 'doble-40', 'Habitación Doble 040', 2, 85000, 'Disponible', '', 'Completada'),
('HAB041', 'doble-41', 'Habitación Doble 041', 2, 85000, 'Disponible', '', 'Completada'),
('HAB042', 'doble-42', 'Habitación Doble 042', 2, 85000, 'Disponible', '', 'Completada'),
('HAB043', 'doble-43', 'Habitación Doble 043', 2, 85000, 'Disponible', '', 'Completada'),
('HAB044', 'doble-44', 'Habitación Doble 044', 2, 85000, 'Disponible', '', 'Completada'),
('HAB045', 'doble-45', 'Habitación Doble 045', 2, 85000, 'Disponible', '', 'Completada'),
('HAB046', 'doble-46', 'Habitación Doble 046', 2, 85000, 'Disponible', '', 'Completada'),
('HAB047', 'doble-47', 'Habitación Doble 047', 2, 85000, 'Disponible', '', 'Completada'),
('HAB048', 'doble-48', 'Habitación Doble 048', 2, 85000, 'Disponible', '', 'Completada'),
('HAB049', 'doble-49', 'Habitación Doble 049', 2, 85000, 'Disponible', '', 'Completada'),
('HAB050', 'doble-50', 'Habitación Doble 050', 2, 85000, 'Disponible', '', 'Completada');

INSERT INTO habitacion
(codigo, clave, nombre, capacidad, precio, estado, persona, limpieza)
VALUES
('HAB051', 'superior-51', 'Habitación Superior 051', 2, 120000, 'Disponible', '', 'Completada'),
('HAB052', 'superior-52', 'Habitación Superior 052', 2, 120000, 'Disponible', '', 'Completada'),
('HAB053', 'superior-53', 'Habitación Superior 053', 2, 120000, 'Disponible', '', 'Completada'),
('HAB054', 'superior-54', 'Habitación Superior 054', 2, 120000, 'Disponible', '', 'Completada'),
('HAB055', 'superior-55', 'Habitación Superior 055', 2, 120000, 'Disponible', '', 'Completada'),
('HAB056', 'superior-56', 'Habitación Superior 056', 2, 120000, 'Disponible', '', 'Completada'),
('HAB057', 'superior-57', 'Habitación Superior 057', 2, 120000, 'Disponible', '', 'Completada'),
('HAB058', 'superior-58', 'Habitación Superior 058', 2, 120000, 'Disponible', '', 'Completada'),
('HAB059', 'superior-59', 'Habitación Superior 059', 2, 120000, 'Disponible', '', 'Completada'),
('HAB060', 'superior-60', 'Habitación Superior 060', 2, 120000, 'Disponible', '', 'Completada'),
('HAB061', 'superior-61', 'Habitación Superior 061', 2, 120000, 'Disponible', '', 'Completada'),
('HAB062', 'superior-62', 'Habitación Superior 062', 2, 120000, 'Disponible', '', 'Completada'),
('HAB063', 'superior-63', 'Habitación Superior 063', 2, 120000, 'Disponible', '', 'Completada'),
('HAB064', 'superior-64', 'Habitación Superior 064', 2, 120000, 'Disponible', '', 'Completada'),
('HAB065', 'superior-65', 'Habitación Superior 065', 2, 120000, 'Disponible', '', 'Completada');

INSERT INTO habitacion
(codigo, clave, nombre, capacidad, precio, estado, persona, limpieza)
VALUES
('HAB066', 'ejecutiva-66', 'Suite Ejecutiva 066', 3, 180000, 'Disponible', '', 'Completada'),
('HAB067', 'ejecutiva-67', 'Suite Ejecutiva 067', 3, 180000, 'Disponible', '', 'Completada'),
('HAB068', 'ejecutiva-68', 'Suite Ejecutiva 068', 3, 180000, 'Disponible', '', 'Completada'),
('HAB069', 'ejecutiva-69', 'Suite Ejecutiva 069', 3, 180000, 'Disponible', '', 'Completada'),
('HAB070', 'ejecutiva-70', 'Suite Ejecutiva 070', 3, 180000, 'Disponible', '', 'Completada'),
('HAB071', 'ejecutiva-71', 'Suite Ejecutiva 071', 3, 180000, 'Disponible', '', 'Completada'),
('HAB072', 'ejecutiva-72', 'Suite Ejecutiva 072', 3, 180000, 'Disponible', '', 'Completada'),
('HAB073', 'ejecutiva-73', 'Suite Ejecutiva 073', 3, 180000, 'Disponible', '', 'Completada'),
('HAB074', 'ejecutiva-74', 'Suite Ejecutiva 074', 3, 180000, 'Disponible', '', 'Completada'),
('HAB075', 'ejecutiva-75', 'Suite Ejecutiva 075', 3, 180000, 'Disponible', '', 'Completada');

INSERT INTO habitacion
(codigo, clave, nombre, capacidad, precio, estado, persona, limpieza)
VALUES
('HAB076', 'presidencial-76', 'Suite Presidencial 076', 4, 350000, 'Disponible', '', 'Completada'),
('HAB077', 'presidencial-77', 'Suite Presidencial 077', 4, 350000, 'Disponible', '', 'Completada'),
('HAB078', 'presidencial-78', 'Suite Presidencial 078', 4, 350000, 'Disponible', '', 'Completada'),
('HAB079', 'presidencial-79', 'Suite Presidencial 079', 4, 350000, 'Disponible', '', 'Completada'),
('HAB080', 'presidencial-80', 'Suite Presidencial 080', 4, 350000, 'Disponible', '', 'Completada');

COMMIT;

SELECT COUNT(*) AS total_habitaciones
FROM habitacion;