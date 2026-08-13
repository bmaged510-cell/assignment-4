-- user_permissions.sql
-- Run this script directly in MySQL (as root/admin), e.g.:
--   mysql -u root -p retail_store < user_permissions.sql

-- 14. Create the store_manager user and grant SELECT, INSERT, UPDATE on all tables
CREATE USER IF NOT EXISTS 'store_manager'@'localhost' IDENTIFIED BY 'StrongPassword123!';

GRANT SELECT, INSERT, UPDATE ON retail_store.* TO 'store_manager'@'localhost';
FLUSH PRIVILEGES;

-- 15. Revoke the UPDATE permission from store_manager
REVOKE UPDATE ON retail_store.* FROM 'store_manager'@'localhost';
FLUSH PRIVILEGES;

-- 16. Grant DELETE permission to store_manager only on the Sales table
GRANT DELETE ON retail_store.Sales TO 'store_manager'@'localhost';
FLUSH PRIVILEGES;

-- Verify:
-- SHOW GRANTS FOR 'store_manager'@'localhost';
