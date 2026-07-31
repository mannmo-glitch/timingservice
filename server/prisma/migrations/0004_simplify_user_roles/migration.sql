UPDATE "User"
SET "role" = 'VIEWER'
WHERE "role" IN ('SALES', 'INVENTORY', 'EDITOR');
