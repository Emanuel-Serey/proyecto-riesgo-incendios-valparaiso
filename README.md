# Sistema Inteligente de Riesgo de Incendios Forestales
## Región de Valparaíso — Equipo 1

Proyecto final de la asignatura **Arquitectura de Sistemas de Inteligencia Artificial (ITY1102)**.

La solución implementa una plataforma preventiva para estimar y comunicar el riesgo de incendios forestales por comuna en la Región de Valparaíso, integrando datos meteorológicos, información territorial e histórica, un modelo de Machine Learning, explicabilidad, reportes ciudadanos, monitoreo, despliegue cloud y mecanismos de escalabilidad.

---

## Integrantes

- Emanuel Serey
- Joaquín Robles
- Felipe Villar

**Mandante:** Adevcom / Luis Vera  
**Docente:** Elizabeth Chicata  
**Sección:** 001D

---

## Objetivo del proyecto

Diseñar, implementar y validar un sistema inteligente capaz de:

- Estimar el nivel de riesgo preventivo de incendios forestales por comuna.
- Integrar variables meteorológicas, territoriales e históricas.
- Ejecutar inferencias mediante un modelo de Machine Learning.
- Explicar los factores relevantes mediante SHAP.
- Generar explicaciones en lenguaje natural mediante Google Gemini.
- Permitir reportes ciudadanos georreferenciados con imagen.
- Incorporar moderación administrativa de reportes.
- Exponer una API REST documentada con Swagger/OpenAPI.
- Implementar observabilidad con Prometheus y Grafana.
- Validar escalabilidad mediante Kubernetes y HPA.
- Automatizar integración y despliegue mediante GitHub Actions.

> **Importante:** El sistema tiene un propósito preventivo y demostrativo. No reemplaza alertas ni información oficial de CONAF, SENAPRED, Bomberos u otros organismos de emergencia.

---

# Arquitectura

La solución utiliza una arquitectura de **microservicios** con un **API Gateway** como punto central de acceso.

## Componentes principales

- **Frontend:** React + Leaflet.
- **API Gateway:** FastAPI.
- **Data Service:** entrega y normaliza variables por comuna.
- **Risk Service:** ejecuta el modelo Random Forest y registra inferencias.
- **AI Service:** integra Google Gemini para explicaciones en lenguaje natural.
- **Report Service:** gestiona reportes ciudadanos y evaluación visual.
- **PostgreSQL + PostGIS:** persistencia relacional y geoespacial.
- **Nginx:** reverse proxy y terminación HTTPS.
- **Prometheus:** recolección de métricas.
- **Grafana:** visualización de métricas.
- **Kubernetes:** validación de orquestación, self-healing y autoescalado.
- **GitHub Actions:** CI/CD.

## Flujo principal de consulta

```text
Usuario
  ↓
Frontend
  ↓
API Gateway
  ↓
Data Service
  ↓
Risk Service
  ↓
Random Forest + SHAP
  ↓
PostgreSQL / PostGIS
  ↓
AI Service
  ↓
Google Gemini
  ↓
API Gateway
  ↓
Frontend
```

## Flujo de reporte ciudadano

```text
Usuario
  ↓
Frontend
  ↓
API Gateway
  ↓
Report Service
  ↓
Clasificador visual
  ↓
PostgreSQL / PostGIS
  ↓
Panel Administrativo
  ↓
Confirmar / Rechazar / Resolver
```

---

# Diagramas de arquitectura

Los diagramas finales se encuentran en:

```text
docs/arquitectura/
├── c4-contexto.png
├── c4-contenedores.png
├── c4-componentes.png
└── vista-despliegue-aws.png
```

Incluyen:

- C4 Nivel 1 — Contexto.
- C4 Nivel 2 — Contenedores.
- C4 Nivel 3 — Componentes del Servicio de IA.
- Vista de despliegue productivo objetivo en AWS.

---

# Tecnologías utilizadas

## Backend

- Python
- FastAPI
- Uvicorn
- REST
- OpenAPI / Swagger
- JWT

## Inteligencia Artificial

- scikit-learn
- Random Forest
- XGBoost
- Regresión Logística
- SHAP
- Google Gemini
- Clasificador liviano de imágenes para humo/fuego

## Frontend

- React
- Vite
- Leaflet

## Datos

- PostgreSQL
- PostGIS
- Pandas
- ETL meteorológico

## Infraestructura y DevOps

- Docker
- Docker Compose
- Kubernetes
- Horizontal Pod Autoscaler
- Nginx
- GitHub Actions
- Azure VM
- HTTPS / TLS
- Let's Encrypt

## Observabilidad

- Prometheus
- Grafana
- Kubernetes Metrics Server

## Testing

- pytest
- k6
- pruebas unitarias
- pruebas de integración
- pruebas funcionales
- pruebas de carga

---

# Modelo de Inteligencia Artificial

El modelo principal del sistema es un **Random Forest**.

## Dataset

El dataset utilizado para modelado contiene aproximadamente:

- **76.840 registros**
- **36 comunas**
- Periodo aproximado: **2019-06-02 a 2025-05-30**

Variables principales:

- temperatura media
- temperatura máxima
- humedad media
- humedad mínima
- viento medio
- viento máximo
- cobertura de vegetación
- incendios históricos

La clase positiva representa aproximadamente un **3,02 %**, por lo que se trata de un problema fuertemente desbalanceado.

## Modelos evaluados

Durante el entrenamiento se compararon:

- Regresión Logística
- Random Forest
- XGBoost

Se evaluaron estrategias de tratamiento del desbalance, incluyendo:

- `class_weight="balanced"`
- undersampling controlado sobre el conjunto de entrenamiento

El modelo final seleccionado fue **Random Forest** con el dataset completo y pesos de clase balanceados.

## Hiperparámetros principales

```text
n_estimators = 300
max_depth = 12
min_samples_leaf = 5
class_weight = balanced
threshold = 0.50
```

## Métricas del modelo

Resultados de validación temporal:

| Métrica | Resultado |
|---|---:|
| Precision | 0.1124 |
| Recall | 0.6501 |
| F1 | 0.1916 |
| PR-AUC | 0.1523 |
| ROC-AUC | 0.8100 |

Debido al fuerte desbalance de clases, **accuracy no se utiliza como métrica principal**.

## Interpretabilidad

Se utiliza **SHAP** para estimar la contribución de las variables sobre cada predicción.

Google Gemini se utiliza como capacidad complementaria para transformar los factores del riesgo en una explicación comprensible para usuarios no técnicos.

El notebook principal de entrenamiento y evaluación se encuentra en:

```text
notebooks/modelos.ipynb
```

---

# Reportes ciudadanos

La plataforma permite registrar reportes ciudadanos mediante:

- descripción
- imagen
- ubicación GPS
- selección manual en mapa
- validación territorial

El Report Service procesa la imagen mediante un clasificador liviano para estimar confianza de presencia de humo o fuego.

Los reportes pueden pasar por los estados:

```text
Pendiente
Confirmado / Activo
Rechazado
Resuelto
```

La decisión final corresponde al administrador y no al clasificador automático.

---

# Panel administrativo

La ruta administrativa permite:

- autenticación mediante JWT
- revisar reportes pendientes
- aceptar o rechazar reportes
- revisar reportes activos
- resolver reportes
- consultar historial
- revisar estadísticas
- consultar estado del sistema

Los endpoints administrativos se validan también en backend.

---

# API REST

La documentación de la API está disponible mediante Swagger/OpenAPI.

## Aplicación desplegada

```text
https://incendios-valparaiso.brazilsouth.cloudapp.azure.com
```

## Swagger

```text
https://incendios-valparaiso.brazilsouth.cloudapp.azure.com/api/docs
```

En desarrollo/Kubernetes local puede utilizarse:

```text
http://localhost:8000/docs
```

si se encuentra activo el port-forward correspondiente.

---

# Despliegue

## Entorno actualmente validado

La aplicación fue desplegada y validada en una **VM de Azure** utilizando:

- Docker Compose
- Nginx
- HTTPS/TLS
- Let's Encrypt
- PostgreSQL/PostGIS
- Prometheus
- Grafana

Dominio utilizado:

```text
https://incendios-valparaiso.brazilsouth.cloudapp.azure.com
```

## Kubernetes

Kubernetes fue utilizado como entorno local de validación para:

- Deployments
- Services
- múltiples réplicas
- health checks
- Metrics Server
- Horizontal Pod Autoscaler
- self-healing
- consumo CPU/RAM
- escalado horizontal bajo carga

Los servicios críticos utilizan:

```text
minReplicas: 2
maxReplicas: 5
CPU objetivo: 50 %
```

Durante las pruebas se observó escalado automático hasta **5 réplicas**.

Los manifiestos se encuentran en:

```text
k8s/
```

---

# Arquitectura productiva propuesta

Para una futura operación productiva se propone una arquitectura en AWS con:

- Amazon Route 53
- Application Load Balancer
- Amazon EKS
- EC2 workers Graviton
- Amazon RDS PostgreSQL Multi-AZ
- Amazon S3
- AWS Secrets Manager
- Amazon CloudWatch
- Prometheus
- Grafana
- Horizontal Pod Autoscaler

Esta infraestructura corresponde a una **propuesta productiva**, mientras que el entorno validado actualmente corresponde a Azure + Docker Compose y Kubernetes local.

---

# Requisitos

## Requisitos generales

- Git
- Docker Desktop
- Docker Compose
- Python 3.x
- Node.js / npm
- PostgreSQL + PostGIS
- Kubernetes local, si se desea ejecutar la validación de orquestación
- `kubectl`
- k6, para pruebas de carga

## Variables de entorno

El repositorio incluye:

```text
.env.example
```

Debe copiarse como:

```bash
cp .env.example .env
```

o crearse manualmente en Windows.

Las variables reales dependen del entorno, pero pueden incluir:

```env
DB_HOST=
DB_PORT=
DB_NAME=
DB_USER=
DB_PASSWORD=

JWT_SECRET=

GEMINI_API_KEY=

VITE_API_URL=
```

> No subir el archivo `.env` ni claves, contraseñas, tokens o secretos al repositorio.

---

# Ejecución con Docker Compose

Para levantar el sistema local:

```bash
docker compose up -d --build
```

Para revisar los contenedores:

```bash
docker compose ps
```

Para detener el entorno:

```bash
docker compose down
```

Existe además una configuración utilizada para el entorno cloud:

```text
docker-compose.cloud.yml
```

---

# Ejecución con Kubernetes

Los manifiestos utilizados se encuentran en:

```text
k8s/
```

Ejemplo de aplicación:

```bash
kubectl apply -f k8s/
```

Revisar pods:

```bash
kubectl get pods
```

Revisar servicios:

```bash
kubectl get svc
```

Revisar HPA:

```bash
kubectl get hpa
```

Monitorear escalado:

```bash
kubectl get hpa -w
```

Observar recursos:

```bash
kubectl top pods
```

## Acceso local mediante port-forward

Aplicación / Nginx:

```bash
kubectl port-forward service/nginx 30080:80
```

Aplicación:

```text
http://localhost:30080
```

API Gateway:

```bash
kubectl port-forward service/api-gateway 8000:8000
```

Swagger:

```text
http://localhost:8000/docs
```

Prometheus:

```bash
kubectl port-forward service/prometheus 9090:9090
```

```text
http://localhost:9090
```

Grafana:

```bash
kubectl port-forward service/grafana 3001:3000
```

```text
http://localhost:3001
```

---

# Testing

## Pruebas automatizadas

Las pruebas se encuentran en:

```text
tests/
├── unit/
├── integration/
├── performance/
└── vision/
```

Para ejecutar las pruebas unitarias e integración:

```bash
pytest tests/unit tests/integration -v
```

Resultado validado:

```text
10 passed
```

Las pruebas cubren, entre otros:

- health del API Gateway
- estado general operativo
- estado degradado
- consulta de riesgo válida
- comuna inexistente
- login administrador correcto
- login administrador incorrecto
- endpoint administrativo sin token
- integración del sistema
- consulta real para Valparaíso

---

# Pruebas de rendimiento

Se utilizó **k6** con:

```text
10 usuarios virtuales
30 segundos
```

Resultado de la ejecución final utilizada como evidencia:

| Métrica | Resultado |
|---|---:|
| Solicitudes | 277 |
| Checks exitosos | 100 % |
| Solicitudes fallidas | 0 % |
| Latencia promedio | 99.68 ms |
| Mediana / p50 | 66.25 ms |
| p95 | 333.04 ms |
| p99 | 444.93 ms |
| Máximo | 452.39 ms |
| Throughput | ~8.98 req/s |

Script principal:

```text
tests/performance/load-test-risk.js
```

Ejecución:

```bash
k6 run tests/performance/load-test-risk.js
```

---

# Monitoreo y observabilidad

## Prometheus

Prometheus recolecta métricas de:

- api-gateway
- data-service
- risk-service
- ai-service
- report-service

Durante la validación se verificaron los **5 targets en estado UP**.

## Grafana

El dashboard utilizado incluye:

- estado de servicios
- solicitudes por segundo
- latencia promedio por servicio
- errores HTTP
- total de solicitudes
- solicitudes por código HTTP

Las evidencias se encuentran en:

```text
docs/evidencias/
├── prometheus-targets.png
├── grafana-dashboard.png
├── grafana-dashboard-detalle.png
├── hpa-escalado.png
└── kubectl-top-pods.png
```

Grafana fue validado en Kubernetes local. El dashboard no se presenta como un servicio público permanente.

---

# CI/CD

Se implementaron workflows mediante **GitHub Actions**.

## Integración continua

El pipeline de CI contempla:

- revisión de secretos
- instalación de dependencias
- auditorías
- pruebas
- validaciones de frontend
- build

## Despliegue continuo

Una vez finalizado CI correctamente sobre `main`, el workflow de CD:

1. Se conecta por SSH a la VM de Azure.
2. Sincroniza la rama `main`.
3. Valida configuración de Nginx.
4. Ejecuta Docker Compose.
5. Reconstruye y actualiza los servicios.
6. Verifica el estado final del despliegue.

Los workflows se encuentran en:

```text
.github/workflows/
```

Las evidencias se encuentran en:

```text
docs/evidencias/github-actions-ci-cd.png
```

---

# Seguridad

Controles implementados:

- autenticación JWT
- autorización administrativa
- validación de rutas protegidas en backend
- HTTPS/TLS
- Nginx reverse proxy
- secretos fuera del código fuente
- GitHub Actions Secrets
- variables de entorno
- separación entre frontend y endpoints protegidos

No se deben almacenar credenciales reales en GitHub.

---

# Evidencias

Las principales evidencias técnicas están centralizadas en:

```text
docs/evidencias/
```

Actualmente incluyen:

```text
github-actions-ci-cd.png
grafana-dashboard.png
grafana-dashboard-detalle.png
hpa-escalado.png
k6-resultados.png
kubectl-top-pods.png
prometheus-targets.png
pytest-10-passed.png
swagger-api.png
```

---

# Documentación

El informe técnico final se encuentra en:

```text
docs/Informe_Tecnico_Final_Integrado_Grupo1.pdf
```

La presentación de apoyo de la cápsula técnica se encuentra en:

```text
presentacion_capsula/PPT_Capsula_Tecnica_Equipo1.pdf
```

---

# Cápsulas audiovisuales

Las cápsulas finales se encuentran alojadas externamente debido a su tamaño.

Incluyen:

- Cápsula Técnica Integrada
- Pitch Ejecutivo
- Manual de Usuario

Los enlaces de acceso individuales y la carpeta general están centralizados en:

```text
LINKS_PROYECTO.md
```

---

# Estructura general del repositorio

```text
proyecto-incendios/
├── .github/
├── backups/
├── data/
├── docker/
├── docs/
│   ├── arquitectura/
│   ├── evidencias/
│   └── Informe_Tecnico_Final_Integrado_Grupo1.pdf
├── frontend/
├── k8s/
├── logs/
├── models/
├── monitoreo/
├── nginx/
├── notebooks/
├── outputs/
├── presentacion_capsula/
├── scripts/
├── src/
├── tests/
│   ├── integration/
│   ├── performance/
│   ├── unit/
│   └── vision/
├── .dockerignore
├── .env.example
├── .gitignore
├── docker-compose.cloud.yml
├── docker-compose.yml
├── LINKS_PROYECTO.md
└── README.md
```

---

# Resultados principales

La versión final permite:

- consultar riesgo preventivo por comuna
- visualizar resultados geográficamente
- ejecutar inferencias del Random Forest
- interpretar factores mediante SHAP
- generar explicaciones mediante Gemini
- registrar reportes ciudadanos
- analizar imágenes asociadas a reportes
- moderar reportes desde el panel administrativo
- consultar historial
- observar métricas mediante Prometheus y Grafana
- escalar servicios mediante Kubernetes HPA
- ejecutar pruebas automatizadas
- realizar pruebas de carga
- desplegar automáticamente mediante CI/CD
- acceder al sistema mediante HTTPS

---

# Limitaciones actuales

- El despliegue cloud validado opera en una única VM de Azure.
- La alta disponibilidad Multi-AZ corresponde a la arquitectura productiva propuesta.
- El clasificador visual requiere una evaluación futura con un dataset etiquetado mayor.
- Los objetivos de disponibilidad, RPO y RTO corresponden al diseño productivo y deben validarse formalmente antes de declarar un SLA.
- La solución depende de fuentes externas y de la disponibilidad de Google Gemini.
- El sistema no constituye una plataforma oficial de emergencia.

---

# Trabajo futuro

Entre las mejoras propuestas se consideran:

- ampliar y balancear el dataset
- recalibrar el modelo
- mejorar la evaluación del clasificador visual
- incorporar nuevas fuentes oficiales
- agregar rate limiting y WAF en producción
- automatizar restauración de backups
- desplegar infraestructura productiva en AWS
- migrar PostgreSQL a RDS Multi-AZ
- utilizar ECR/EKS para imágenes y orquestación
- incorporar CloudWatch, budgets y alarmas
- evaluar despliegue en AWS Chile cuando esté disponible de forma general

---

# Enlaces principales

Los enlaces finales del proyecto se centralizan en:

```text
LINKS_PROYECTO.md
```

Repositorio:

```text
https://github.com/Emanuel-Serey/proyecto-riesgo-incendios-valparaiso
```

Aplicación:

```text
https://incendios-valparaiso.brazilsouth.cloudapp.azure.com
```

Swagger:

```text
https://incendios-valparaiso.brazilsouth.cloudapp.azure.com/api/docs
```

---