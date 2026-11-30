FROM python:3.12-slim

WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .

RUN useradd --create-home erp && chown -R erp /app
USER erp
EXPOSE 8000
# Migrate, optionally load the demo company (ERP_SEED_DEMO=true; safe to repeat), then serve. Hosts like Render set $PORT.
CMD ["sh", "-c", "alembic upgrade head && if [ \"$ERP_SEED_DEMO\" = true ]; then python -m app.seed; fi && exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --proxy-headers"]
