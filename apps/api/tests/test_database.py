"""The database protects itself, independent of the API (raw SQL here, as any other program could run)."""

import uuid

import pytest

pytestmark = pytest.mark.db


def _raw(tenant_id, sql, params=None):
    """Run SQL as the app role inside the tenant's context and commit."""
    from sqlalchemy import text

    from app.core.db import SessionLocal, set_tenant

    with SessionLocal() as db, db.begin():
        set_tenant(db, tenant_id)
        return db.execute(text(sql), params or {}).all() if sql.lstrip().lower().startswith("select") else db.execute(text(sql), params or {})


def test_every_tenant_table_has_forced_row_level_security(migrated):
    rows = _raw(uuid.uuid4(), """
        select c.relname, c.relrowsecurity, c.relforcerowsecurity
        from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind = 'r'
          and exists (select 1 from information_schema.columns k where k.table_name = c.relname and k.column_name = 'tenant_id')
    """)
    assert rows, "no tenant tables found"
    missing = [r[0] for r in rows if not (r[1] and r[2])]
    assert missing == [], f"tables without forced RLS: {missing}"


def test_schema_is_at_latest_migration(migrated):
    assert _raw(uuid.uuid4(), "select version_num from alembic_version")[0][0] == "0002"


def test_unbalanced_journal_is_rejected_at_commit(tenant):
    accounts = {a["code"]: a["id"] for a in tenant.get("/finance/accounts").json()}
    company = tenant.get("/org/companies").json()[0]["id"]
    entry = uuid.uuid4()
    p = {"e": entry, "t": tenant.tenant_id, "c": company, "a": accounts["5400"], "b": accounts["1100"]}
    from sqlalchemy import text

    from app.core.db import SessionLocal, set_tenant

    with SessionLocal() as db, pytest.raises(Exception, match="does not balance"):
        with db.begin():
            set_tenant(db, tenant.tenant_id)
            db.execute(text("insert into journal_entries (id, tenant_id, company_id, number, entry_date, narration, source_type, status) "
                            "values (:e, :t, :c, 'RAW-1', current_date, 'raw insert', 'manual', 'posted')"), p)
            db.execute(text("insert into journal_lines (id, tenant_id, entry_id, account_id, debit, credit) values (gen_random_uuid(), :t, :e, :a, 100, 0)"), p)
            db.execute(text("insert into journal_lines (id, tenant_id, entry_id, account_id, debit, credit) values (gen_random_uuid(), :t, :e, :b, 0, 90)"), p)
    assert _raw(tenant.tenant_id, "select count(*) from journal_entries where id = :e", {"e": entry})[0][0] == 0


@pytest.mark.parametrize("sql", [
    "update items set status = 'deleted'",
    "update items set tax_rate = 150",
    "update items set mrp = -1",
    "update parties set kind = 'friend'",
    "update item_units set factor = 0",
])
def test_bad_values_are_rejected(tenant, sql):
    tenant.item("CHK-1", packs=[{"unit_code": "BOX", "factor": "6"}])
    tenant.party("CHK-P", "customer")
    with pytest.raises(Exception, match="violates check constraint"):
        _raw(tenant.tenant_id, sql)


def test_barcode_cannot_belong_to_a_variant_and_a_pack(tenant):
    item = tenant.item("BAR-1", packs=[{"unit_code": "BOX", "factor": "6"}])
    variant_code = item["variants"][0]["barcode"]
    with pytest.raises(Exception, match="already used"):
        _raw(tenant.tenant_id, "update item_units set barcode = :b", {"b": variant_code})
