-- The API connects as a NON-superuser so PostgreSQL row-level security applies to it.
create role erp_app login password 'erp_app' nosuperuser nobypassrls;
create database erp owner erp_app;
