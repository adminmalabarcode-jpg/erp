"""Baseline schema with tenant row-level security and immutable ledgers.

Revision ID: 0001
Revises:
Create Date: 2026-11-30

Later schema changes must be normal Alembic migrations (op.add_column, …), never edits to this file.
"""

from alembic import op

from migrations.snapshot_0001 import TENANT_TABLES, Base  # frozen snapshot, not the live models

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None

IMMUTABLE = ["stock_movements", "journal_lines", "audit_logs"]


def upgrade() -> None:
    bind = op.get_bind()
    Base.metadata.create_all(bind)

    # Tenant isolation in the database itself (plan §3.2). FORCE makes it apply to the table owner too.
    # Without app.tenant_id set, current_setting returns '' → no rows match.
    for table in TENANT_TABLES:
        op.execute(f"alter table {table} enable row level security")
        op.execute(f"alter table {table} force row level security")
        op.execute(
            f"create policy tenant_isolation on {table} "
            f"using (tenant_id::text = current_setting('app.tenant_id', true)) "
            f"with check (tenant_id::text = current_setting('app.tenant_id', true))"
        )

    # Posted ledgers can't be edited or deleted (plan §2.3, §10.5). Corrections are reversal entries.
    op.execute(
        """
        create function forbid_ledger_change() returns trigger language plpgsql as $$
        begin
          raise exception '% is an immutable ledger: % is not allowed', tg_table_name, tg_op
            using errcode = 'P0001';
        end $$;
        """
    )
    for table in IMMUTABLE:
        op.execute(f"create trigger {table}_immutable before update or delete on {table} for each row execute function forbid_ledger_change()")

    # Journal headers: only posted → reversed is allowed; nothing else changes, nothing is deleted.
    op.execute(
        """
        create function guard_journal_entry() returns trigger language plpgsql as $$
        begin
          if tg_op = 'DELETE' then
            raise exception 'journal entries cannot be deleted' using errcode = 'P0001';
          end if;
          if new.number <> old.number or new.entry_date <> old.entry_date or new.company_id <> old.company_id
             or new.narration <> old.narration
             or not ((old.status = 'posted' and new.status = 'reversed' and new.reversal_of_id is not distinct from old.reversal_of_id)
                     or (new.status = old.status and old.reversal_of_id is null and new.reversal_of_id is not null)) then
            raise exception 'posted journal entries can only be marked reversed' using errcode = 'P0001';
          end if;
          return new;
        end $$;
        """
    )
    op.execute("create trigger journal_entries_guard before update or delete on journal_entries for each row execute function guard_journal_entry()")


def downgrade() -> None:
    op.execute("drop trigger if exists journal_entries_guard on journal_entries")
    for table in IMMUTABLE:
        op.execute(f"drop trigger if exists {table}_immutable on {table}")
    op.execute("drop function if exists guard_journal_entry()")
    op.execute("drop function if exists forbid_ledger_change()")
    Base.metadata.drop_all(op.get_bind())
