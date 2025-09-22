-- Datenbank (UTF8MB4 für Emojis & volle Unicode-Unterstützung)
CREATE DATABASE IF NOT EXISTS laravel_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- App-User anlegen (TCP über 127.0.0.1)
CREATE USER IF NOT EXISTS 'laravel_backend'@'127.0.0.1' IDENTIFIED BY 'laravel_db';

-- Optional zusätzlich via localhost (Unix Socket), falls du später DB_HOST=localhost nutzt:
CREATE USER IF NOT EXISTS 'laravel_backend'@'localhost' IDENTIFIED BY 'laravel_db';

-- Rechte auf die DB geben (nur was nötig ist)
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, DROP, INDEX, ALTER
ON laravel_db.* TO 'laravel_backend'@'127.0.0.1';

GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, DROP, INDEX, ALTER
ON laravel_db.* TO 'laravel_backend'@'localhost';

FLUSH PRIVILEGES;
