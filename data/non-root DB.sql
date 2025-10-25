-- run in mysql client as root:
CREATE DATABASE IF NOT EXISTS homeverse_db;
CREATE USER 'hv_user'@'localhost' IDENTIFIED BY 'hv_pass';
GRANT ALL PRIVILEGES ON homeverse_db.* TO 'hv_user'@'localhost';
FLUSH PRIVILEGES;