# Backend Instructions

- Use integer cents for all money values and store currency explicitly.
- Every physical luxury watch is represented by an `InventoryUnit`; do not derive inventory only from a mutable quantity.
- Inventory changes must create a `StockMovement` audit trail.
- Protect all business routes with authentication and role checks.
- Production mode must not start with development secrets.
- Keep the development SQLite schema migration-friendly for a later PostgreSQL deployment.
- Admin-facing interface copy uses Simplified Chinese.
