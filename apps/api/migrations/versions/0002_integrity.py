"""Stronger integrity in the database itself: allowed values, sane numbers, balanced journals, one owner per barcode,
and indexes for the ledger lookups.

These rules hold for every program that writes to the database, not just this API.

Revision ID: 0002
Revises: 0001
Create Date: 2026-12-01
"""

from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def _in(column: str, *values: str) -> str:
    return f"{column} in ({', '.join(repr(v) for v in values)})"


# (table, constraint name, condition). Postgres names them ck_<table>_<name>.
CHECKS = [
    ("tenants", "status", _in("status", "trial", "active", "past_due", "suspended", "cancelled")),
    ("companies", "max_discount", "max_discount_pct between 0 and 100"),
    ("fiscal_periods", "status", _in("status", "open", "closed")),
    ("fiscal_periods", "dates", "ends_on >= starts_on"),
    ("document_sequences", "next_number", "next_number >= 1 and pad between 1 and 12"),
    ("units", "decimals", "decimals between 0 and 3"),
    ("items", "status", _in("status", "active", "draft", "inactive")),
    ("items", "prices", "mrp >= 0 and (wholesale_price is null or wholesale_price >= 0)"),
    ("items", "tax_rate", "tax_rate between 0 and 100"),
    ("item_units", "factor", "factor > 0"),
    ("parties", "kind", _in("kind", "customer", "supplier", "both")),
    ("parties", "terms", "(credit_limit is null or credit_limit >= 0) and payment_terms_days between 0 and 365"),
    ("users", "status", _in("status", "active", "invited", "disabled", "locked")),
    ("stock_balances", "amounts", "reserved >= 0 and avg_cost >= 0"),
    ("stock_movements", "quantity", "quantity <> 0 and unit_cost >= 0"),
    ("accounts", "kind", _in("kind", "asset", "liability", "equity", "income", "expense")),
    ("journal_entries", "status", _in("status", "posted", "reversed")),
    ("journal_entries", "source", _in("source_type", "sales_invoice", "goods_receipt", "receipt", "payment", "manual", "reversal")),
    ("sales_invoices", "status", _in("status", "draft", "pending_approval", "approved", "posted", "cancelled")),
    ("sales_invoices", "payment_mode", _in("payment_mode", "credit", "cash", "upi", "card", "bank")),
    ("sales_invoices", "totals", "taxable_total >= 0 and cgst_total >= 0 and sgst_total >= 0 and igst_total >= 0 and grand_total >= 0 and cost_total >= 0"),
    ("sales_invoices", "posted_has_number", "status <> 'posted' or (number is not null and journal_entry_id is not null)"),
    ("sales_invoice_lines", "amounts", "quantity > 0 and factor > 0 and rate >= 0 and discount_pct between 0 and 100 and tax_rate between 0 and 100 "
                                       "and taxable >= 0 and cgst >= 0 and sgst >= 0 and igst >= 0 and total >= 0"),
    ("goods_receipts", "status", _in("status", "draft", "posted")),
    ("goods_receipts", "posted_has_number", "status <> 'posted' or number is not null"),  # a zero-value GRN has no journal
    ("goods_receipt_lines", "amounts", "quantity >= 0 and rejected_qty >= 0 and quantity + rejected_qty > 0 and factor > 0 and unit_cost >= 0 and line_cost >= 0"),
]

INDEXES = [
    ("ix_journal_lines_account_party", "journal_lines", "account_id, party_id"),
    ("ix_journal_lines_entry", "journal_lines", "entry_id"),
    ("ix_journal_entries_company_date", "journal_entries", "company_id, entry_date"),
    ("ix_stock_movements_variant_wh", "stock_movements", "variant_id, warehouse_id, moved_at"),
    ("ix_sales_invoices_company_date", "sales_invoices", "company_id, invoice_date"),
    ("ix_sales_invoices_customer", "sales_invoices", "customer_id"),
    ("ix_sales_invoice_lines_invoice", "sales_invoice_lines", "invoice_id"),
    ("ix_goods_receipt_lines_grn", "goods_receipt_lines", "grn_id"),
    ("ix_item_variants_item", "item_variants", "item_id"),
]


def upgrade() -> None:
    for table, name, cond in CHECKS:
        op.create_check_constraint(op.f(f"ck_{table}_{name}"), table, cond)
    for name, table, cols in INDEXES:
        op.execute(f"create index {name} on {table} ({cols})")

    # A barcode belongs to one thing: a variant OR a pack, never both (each table already blocks its own duplicates).
    op.execute("""
        create function barcode_single_owner() returns trigger language plpgsql as $$
        begin
          if new.barcode is null then return new; end if;
          if tg_table_name = 'item_variants' and exists (select 1 from item_units where tenant_id = new.tenant_id and barcode = new.barcode)
             or tg_table_name = 'item_units' and exists (select 1 from item_variants where tenant_id = new.tenant_id and barcode = new.barcode) then
            raise exception 'barcode % is already used', new.barcode using errcode = 'unique_violation';
          end if;
          return new;
        end $$;
    """)
    for table in ("item_variants", "item_units"):
        op.execute(f"create trigger barcode_single_owner before insert or update of barcode on {table} for each row execute function barcode_single_owner()")

    # Every journal entry must balance (debits = credits, at least two lines). Checked at COMMIT, so the entry
    # and its lines can be written in any order inside one transaction; an unbalanced write is rolled back.
    op.execute("""
        create function journal_must_balance() returns trigger language plpgsql as $$
        declare dr numeric; cr numeric; n int;
        begin
          select coalesce(sum(debit), 0), coalesce(sum(credit), 0), count(*) into dr, cr, n from journal_lines where entry_id = new.entry_id;
          if dr <> cr or n < 2 then
            raise exception 'journal entry % does not balance (debit %, credit %, lines %)', new.entry_id, dr, cr, n using errcode = 'check_violation';
          end if;
          return null;
        end $$;
    """)
    op.execute("""
        create constraint trigger journal_must_balance after insert on journal_lines
        deferrable initially deferred for each row execute function journal_must_balance()
    """)


def downgrade() -> None:
    op.execute("drop trigger journal_must_balance on journal_lines")
    op.execute("drop function journal_must_balance()")
    for table in ("item_variants", "item_units"):
        op.execute(f"drop trigger barcode_single_owner on {table}")
    op.execute("drop function barcode_single_owner()")
    for name, _, _ in INDEXES:
        op.execute(f"drop index {name}")
    for table, name, _ in CHECKS:
        op.drop_constraint(f"ck_{table}_{name}", table, type_="check")
