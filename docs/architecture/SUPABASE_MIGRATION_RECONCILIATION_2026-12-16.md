# Supabase migration reconciliation — 16 December 2026

**Project:** FayniLedi (`pycwcdtvuqvtgekponkq`, eu-west-1)  
**Branch:** `feature/admin-foundation`  
**Status:** read-only investigation. No migration was replayed or reset.

## What a migration means

The seven entries are database schema changes, not seven external integrations or connections. They add tables, columns, constraints and database functions that the application uses.

## Live migration history and purpose

| Version | Migration | Purpose |
|---|---|---|
| `20261203151630` | `add_instagram_restock_notifications` | Adds the database structures used for restock notification subscriptions/jobs and related Instagram notification data. |
| `20261203151837` | `deduplicate_instagram_conversations_and_optins` | Adds deduplication safeguards for Instagram conversations and restock opt-ins. |
| `20261209103237` | `add_hierarchical_product_variants_and_stock` | Adds the product colour → size hierarchy and stock quantities, including expected/in-transit quantities. |
| `20261209105249` | `add_supplier_product_facts` | Adds supplier source/link and JSON product-facts fields. The current Git file has the same migration name but a different version prefix (`20261209110000`). |
| `20261215120331` | `add_inventory_movements_and_atomic_stock_updates` | Adds the inventory movement ledger and the `apply_inventory_movement` database function that updates stock and writes a movement in one transaction. |
| `20261215120417` | `add_catalog_order_records_and_atomic_checkout` | Adds the order/order-item model and `create_catalog_order` function for atomically creating an order with item snapshots and totals. |
| `20261215120540` | `allow_color_and_size_inventory_movement_targets` | Extends inventory movement targeting so movements can be applied to a selected colour or size, not only the whole product. |

## Confirmed Git/live mismatch

- Live Supabase has all seven versions above.
- Current branch has only four SQL files.
- The supplier-facts SQL is present under `20261209110000`, but the database history records it under `20261209105249`. Its checked-in SQL adds `supplier_url`, `supplier_source`, and `product_facts`.
- The three 15 December migration entries have no corresponding SQL files in the current branch.
- GitHub commit history for those exact missing paths is empty. They appear to have been applied to Supabase directly rather than committed as migration files.

## What is confirmed from the live database

- `inventory_movements` exists and `apply_inventory_movement` updates physical/expected stock and records receipt, adjustment, sale or return movements.
- `create_catalog_order` creates the order and line snapshots, calculates total/prepayment/remaining, and then currently calls `apply_inventory_movement(..., 'sale', -quantity)` for every order line.
- That last behaviour is wrong for the agreed workflow: creating an order must not immediately reduce physical stock. The order lifecycle must own the correct stock transition.
- Colour/size movement foreign keys use restrictive delete behaviour. The current product API deletes and recreates variants on save, so it can fail when movements reference an existing variant. Variant IDs must be preserved.
- All 14 public tables currently have RLS enabled and no policies; the current app accesses them through server-side service-role routes. Do not add broad public/authenticated policies as a quick fix.

## Data cleanup performed 16 December 2026

The user explicitly authorised clearing test data. All rows were truncated from the 14 public application tables with identity restart and cascading FK handling. The tables, schema, functions, constraints, RLS settings and migration history were retained. Supabase Auth users and non-public schemas were not touched.

## Safe reconciliation procedure

1. Do not reset the database and do not replay any of the seven migrations.
2. Reconstruct the exact SQL of the three missing migrations from the live table definitions, constraints and function definitions. Treat this as a historical archive/reconciliation task, not a new migration to apply.
3. Confirm the supplier-facts filename/version mismatch against the exact SQL already applied; do not rename a migration already recorded in the live history.
4. Add the reconstructed historical SQL files to Git using the exact live version prefixes and names, clearly documented as already applied. Do not run them against the database again.
5. Only after the historical files match, add a new forward migration for new schema changes.
6. Add a check that compares the checked-in migration versions with `supabase_migrations.schema_migrations` before each future schema change.

## Current table set

`customer_conversations`, `instagram_content_links`, `instagram_marketing_tokens`, `inventory_movements`, `order_items`, `orders`, `product_colors`, `product_images`, `product_sizes`, `product_variants`, `products`, `restock_notification_jobs`, `restock_subscriptions`, `webhook_events`.

This is the current application schema, not an instruction to use every table in the active UI. Several Instagram/restock tables are legacy/future integration storage.


## Follow-up: order workflow migrations applied 16 December 2026

Three additional migrations have since been applied and their exact-version SQL files are now present in Git:

| Version | Migration | Purpose |
|---|---|---|
| `20261216142206` | `fix_order_reservations_and_shipment_stock` | Adds stable colour/size references to order lines; active orders reserve stock without changing physical quantity; physical stock is reduced when the order is marked sent with a TTN. |
| `20261216142237` | `fix_order_status_function_qualification` | Corrects the status-transition function's qualified order-item query and makes re-saving a TTN on an already-sent order idempotent. |
| `20261216142333` | `add_customer_details_to_catalog_order_creation` | Extends order creation to save recipient name, phone, city and delivery branch/address in the same transaction. |

The live database now has ten migration records. The working branch has seven migration files: the four historical files plus these three new files. The original three migrations from 15 December remain the only missing historical SQL files; the supplier-facts version-prefix mismatch remains.

## Order stock behaviour test

A rollback-only SQL test was run against the live Preview database using temporary rows inside a transaction:
- Creating a 2-unit order with 3 units physically available left physical stock at 3.
- A second 2-unit order for the same stock was rejected because 2 units were already reserved.
- Marking the first order as shipped with a TTN reduced physical stock from 3 to 1.
- Updating the TTN on the already-shipped order did not reduce stock a second time.
- Recipient details were saved through the extended order-creation function.

The test transaction was rolled back; no test rows were left in the database. This verifies the database functions only, not the full browser UI or deployment.


## Follow-up: catalogue price removed from product model — 16 December 2026

Migration `20261216142522_remove_catalog_price_requirement` is applied and committed. The legacy `products.price` column is now nullable and explicitly documented as unused; the product API no longer reads, validates or writes it, and the product editor no longer sends it. Actual selling price remains required per order line and is stored in `order_items.unit_price`.

The live database now has eleven migration records. The branch has eight migration files (four historical files plus four new 16 December files). The same three 15 December SQL files are still absent, and the supplier-facts version-prefix mismatch remains.


## Re-audit — 21 December 2026

The 16 December snapshot above is historical and must not be used as the current migration count or as evidence of the current schema.

The live Supabase project `pycwcdtvuqvtgekponkq` currently reports **22 applied migration records**. The seven 18 December migrations in live history are:

| Live version | Live migration name |
|---|---|
| `20261218160435` | `remove_product_source` |
| `20261218171706` | `add_multiple_product_and_color_photos` |
| `20261218172103` | `admin_scoped_inventory` |
| `20261218172211` | `save_admin_inventory_balances` |
| `20261218172222` | `admin_profile_self_access` |
| `20261218172608` | `admin_scoped_orders` |
| `20261218172638` | `grant_admin_profile_self_select` |

The corresponding checked-in SQL files on `feature/admin-foundation` use different version prefixes:

- `20261218170000_remove_product_source.sql`
- `20261218190000_add_multiple_product_and_color_photos.sql`
- `20261218193000_admin_scoped_inventory.sql`
- `20261218194500_save_admin_inventory_balances.sql`
- `20261218200000_admin_profile_self_access.sql`
- `20261218201000_admin_scoped_orders.sql`
- `20261218201500_grant_admin_profile_self_select.sql`

The names/purposes correspond, but the version prefixes do not. Treat this as migration-history drift. **Do not replay these files, rename live migration records, delete migration history, or apply a guessed reconciliation migration.**

Before the next schema change:
1. Retrieve/compare the exact SQL that was applied for each live version.
2. Compare it with the checked-in file content and document any differences.
3. Reconstruct missing or mismatched historical files using the exact live version prefixes only after the SQL has been verified.
4. Confirm the repository migration set matches the live migration history.
5. Only then create and apply a new forward migration.

No schema change was made during the 21 December audit.

## Live project state — 21 December 2026

- Project status: `ACTIVE_HEALTHY`; PostgreSQL 17.12; region `eu-west-1`.
- Row counts: 1 auth user, 1 admin profile, 0 products, 0 account inventory balances and 0 orders.
- `admin_inventory_balances` now holds `admin_user_id`, `product_id`, optional `color_id`/`size_id`, `physical_quantity` and `in_transit_quantity`.
- The `on_auth_user_admin_inventory_created` trigger runs on INSERT and UPDATE of `auth.users`.
- `admin_profiles` has a self-select policy. Other application tables have RLS enabled and no direct authenticated policies; current app access is server-side through the service-role client.
- Supabase security advisors flag `public.handle_admin_auth_user_inventory()` as a SECURITY DEFINER function with PUBLIC/anon/authenticated EXECUTE grants. It is used by the auth-user trigger. Revoke unnecessary grants in a verified forward migration after reconciling history; preserve the trigger.
