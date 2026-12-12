# Construir DESDE LA RAÍZ del repo:  docker build -f backend/Dockerfile -t t360 .
FROM python:3.12-slim
WORKDIR /app/backend
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ .
COPY data/presupuesto.duckdb /app/data/presupuesto.duckdb
ENV DUCKDB_PATH=/app/data/presupuesto.duckdb
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8080}"]
