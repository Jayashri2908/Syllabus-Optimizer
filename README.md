<p align="center">
  <img src="assets/hero.svg" width="100%" alt="SCDO — Syllabus and Curriculum Design Optimizer"/>
</p>

<p align="center">
  <a href="https://github.com/Jayashri2908/Syllabus-Optimizer/actions/workflows/ci.yml"><img src="https://github.com/Jayashri2908/Syllabus-Optimizer/actions/workflows/ci.yml/badge.svg" alt="CI"/></a>
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white" alt="Python 3.12"/>
  <img src="https://img.shields.io/badge/FastAPI-0.104+-009688?logo=fastapi&logoColor=white" alt="FastAPI"/>
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=0b1020" alt="React 19"/>
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/AI-OpenRouter%20%2B%20Gemini-6366F1" alt="AI providers"/>
  <img src="https://img.shields.io/badge/License-MIT-EAB308" alt="MIT License"/>
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#workflow">Workflow</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#api">API</a> ·
  <a href="#outcome-mapping">Outcome mapping</a> ·
  <a href="#accreditation-standards">Standards</a> ·
  <a href="#tech-stack">Stack</a> ·
  <a href="#development">Development</a>
</p>

> An engineering-grade toolkit for outcome-based education: parse a syllabus, find what is missing, rewrite it against accreditation standards, map every course outcome to programme outcomes, and export documents your committee will actually accept.

---

## Features

<p align="center">
  <img src="assets/feature-grid.svg" width="100%" alt="Six SCDO capabilities: syllabus analysis, gap analysis, AI optimization, syllabus generation, CO-PO mapping and multi-format export"/>
</p>

| Capability | What it does | Where it lives |
|---|---|---|
| **Analysis** | PDF/DOCX/TXT → structured units, outcomes, assessments, lesson plans | `src/analysis/` |
| **Gap detection** | Bloom's coverage, unmapped COs, redundant topics, thin assessment load | `src/analysis/gap_analyzer.py` |
| **Optimization** | Cited rewrites of outcomes and units, SMART objectives, reference suggestions | `src/optimization/` |
| **Generation** | Full syllabus from a title, domain and keyword list, with consistent chaining | `src/generation/` |
| **Mapping** | CO→PO→PSO correlation with LLM semantics and a deterministic fallback | `src/mapping/` |
| **Export** | PDF (ReportLab), Excel (openpyxl), LaTeX, Word, JSON | `src/export/` |
| **Standards** | NBA, NAAC, NEP 2020 and ABET rule sets as YAML, not hard-coded strings | `configs/`, `src/validation/` |

> Every AI call is routed through a single model manager with retries, a circuit breaker and a free-tier fallback chain — the app keeps working when a provider goes down.

---

## Workflow

<p align="center">
  <img src="assets/pipeline.svg" width="100%" alt="Workflow: upload, parse, analyze, optimize, map CO-PO, export"/>
</p>

Each stage is independently callable over HTTP, so you can stop after analysis, re-run only the mapping, or export without regenerating anything.

---

## Architecture

<p align="center">
  <img src="assets/architecture.svg" width="100%" alt="Layered architecture: React frontend, FastAPI API, domain modules and infrastructure"/>
</p>

<details>
<summary><b>Module reference</b> — what each package owns</summary>

<br/>

| Package | Responsibility |
|---|---|
| `src/ai/` | `ModelManager` (primary + fallback, JSON coercion), OpenRouter and Gemini clients, prompt library |
| `src/analysis/` | Syllabus parser, content analyzer, gap analyzer, outcome extractor, redundancy detector, RAG analyzer, lesson-plan extractor |
| `src/optimization/` | Bloom mapper, content optimizer, SMART objectives optimizer, reference suggester |
| `src/generation/` | Syllabus generator, staggered chained generator, section schemas, rubrics, domain + industry context |
| `src/mapping/` | CO–PO–PSO correlation matrix and validation |
| `src/validation/` | NEP 2020 and accreditation rule engine |
| `src/rag/` | ChromaDB vector store, ingestion, retriever |
| `src/export/` | PDF, Excel, LaTeX and Word exporters |
| `src/collaboration/` | Sharing and version history |
| `src/notifications/` | Email and in-app notifications |
| `src/models/` | Persistence repository (SQLAlchemy when available) |
| `src/tasks/` | Background analysis and export jobs |
| `src/utils/` | Cache, metrics, retry, logging, text processing, exceptions |

</details>

---

## Quick start

<p align="center">
  <img src="assets/terminal.svg" width="100%" alt="Terminal showing install, configure and run commands"/>
</p>

### 1 · Install

```bash
git clone https://github.com/Jayashri2908/Syllabus-Optimizer.git
cd Syllabus-Optimizer
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2 · Configure

```bash
cp .env.example .env
```

| Variable | Required | Notes |
|---|:--:|---|
| `OPENROUTER_API_KEY` | ✅ | Primary provider — [openrouter.ai](https://openrouter.ai) |
| `GEMINI_API_KEY` | ➖ | Fallback provider — [Google AI Studio](https://aistudio.google.com/apikey) |
| `API_KEY` | prod | Enables API-key auth; required when `ENV=production` |
| `CORS_ORIGINS` | ➖ | Comma-separated origins; defaults include `localhost:5173` |
| `MAX_UPLOAD_SIZE` | ➖ | Upload ceiling in bytes (default 50 MB) |
| `RATE_LIMIT_REQUESTS` / `RATE_LIMIT_WINDOW` | ➖ | Requests per window, in seconds |

> At least one AI key is needed for generation and optimization. Parsing, rule-based mapping and export work without any key.

### 3 · Run

```bash
# Backend — http://localhost:8000
cd webapp/backend && python main.py

# Frontend — http://localhost:5173 (new terminal)
cd webapp/frontend && npm install && npm run dev
```

| Surface | URL |
|---|---|
| Web UI | `http://localhost:5173` |
| REST API | `http://localhost:8000` |
| OpenAPI docs | `http://localhost:8000/docs` |

Windows users can also double-click `start_app.bat` to launch both processes.

---

## API

<p align="center">
  <img src="https://img.shields.io/badge/17_routes-0ea5e9?style=flat-square" alt="17 routes"/>
  <img src="https://img.shields.io/badge/auth-API_key-6366f1?style=flat-square" alt="API key auth"/>
  <img src="https://img.shields.io/badge/upload-50_MB-059669?style=flat-square" alt="50MB upload"/>
</p>

<details open>
<summary><b>Analysis &amp; optimization</b></summary>

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/upload` | Store a document, return a file id |
| `POST` | `/api/upload-and-analyze` | Upload and analyze in one call |
| `POST` | `/api/analyze` | Full analysis report (gaps, Bloom, quality) |
| `POST` | `/api/optimize` | Optimization suggestions for a parsed syllabus |
| `POST` | `/api/generate` | Generate a syllabus from title, domain and keywords |
| `POST` | `/api/map-outcomes` | CO–PO–PSO correlation matrix |
| `POST` | `/api/extract-outcomes` | Pull candidate outcomes from raw text |
| `POST` | `/api/validate-outcome` | Check one outcome against a standard |

</details>

<details>
<summary><b>Export</b></summary>

| Method | Endpoint | Format |
|---|---|---|
| `POST` | `/api/export/pdf` | ReportLab PDF report |
| `POST` | `/api/export/latex-pdf` | LaTeX-compiled PDF (formula-safe) |
| `POST` | `/api/export/excel` | Workbook with CO–PO–PSO sheets |
| `POST` | `/api/export/word` | Editable DOCX |

</details>

<details>
<summary><b>System</b></summary>

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/` | Service banner |
| `GET` | `/health` · `/api/health` | Liveness and dependency status |
| `GET` | `/v1/models` | Advertised model list |
| `GET` | `/api/metrics` | Prometheus metrics (no-op if disabled) |

</details>

<details>
<summary><b>Example request</b></summary>

```bash
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $API_KEY" \
  -d '{
    "course_title": "Machine Learning",
    "units": [{ "title": "Foundations", "topics": ["Linear models", "Gradient descent"] }],
    "learning_outcomes": ["Explain how gradient descent minimises loss"]
  }'
```

```json
{
  "overall_score": 72.4,
  "bloom_distribution": { "Remember": 15, "Apply": 25, "Create": 8 },
  "gaps": [
    { "type": "bloom", "severity": "medium", "message": "No evaluate-level outcomes" }
  ],
  "recommendations": []
}
```

</details>

---

## Outcome mapping

<p align="center">
  <img src="assets/copo-heatmap.svg" width="100%" alt="CO-PO correlation matrix with coverage statistics"/>
</p>

Mapping runs in three passes, so a provider outage never leaves you without a matrix:

1. **Semantic pass** — embeddings rank each CO against every PO description.
2. **LLM pass** — the model assigns a 3/2/1 strength and justifies it.
3. **Rule fallback** — keyword and verb overlap produce a deterministic matrix offline.

<p align="center">
  <img src="assets/bloom.svg" width="100%" alt="Bloom's revised taxonomy pyramid beside a target outcome distribution"/>
</p>

The Bloom layer does the same job for cognitive depth: it classifies outcomes, reports the distribution, and flags a course that never leaves *apply*.

---

## Accreditation standards

| Framework | Region | What SCDO checks |
|---|---|---|
| **NBA** | India | CO–PO–PSO articulation, attainment thresholds, assessment weighting |
| **NAAC** | India | Criterion alignment, outcome measurability, feedback loops |
| **NEP 2020** | India | Multidisciplinary credits, employability skills, learning-outcome phrasing |
| **ABET** | International | Student outcomes (1–7), continuous-improvement evidence |

Rules live in `configs/` as YAML, so an institution can adjust thresholds without touching code.

---

## Tech stack

| Layer | Stack |
|---|---|
| Frontend | React 19, TypeScript 6, Vite 8, React Router 7, Framer Motion, Three.js, Axios |
| API | FastAPI, Uvicorn, Pydantic v2, Pydantic Settings |
| AI | OpenRouter (primary), Google Gemini (fallback), sentence-transformers |
| Retrieval | ChromaDB, LangChain text splitters |
| Documents | pypdf, pdfplumber, python-docx, PyMuPDF, Tesseract / EasyOCR |
| Export | ReportLab, fpdf2, openpyxl, PyLaTeX |
| Platform | SQLAlchemy (optional), diskcache, SMTP, Prometheus |

---

## Project structure

<details>
<summary><b>Expand the tree</b></summary>

```text
SCDO/
├── src/
│   ├── ai/               # Model manager, OpenRouter + Gemini clients, prompts
│   ├── analysis/         # Parser, gap analyzer, RAG analyzer, redundancy detector
│   ├── optimization/     # Bloom mapper, content + objectives optimizers
│   ├── generation/       # Syllabus generator, chained generator, rubrics
│   ├── mapping/          # CO–PO–PSO mapper
│   ├── validation/       # NEP 2020 and accreditation validators
│   ├── rag/              # ChromaDB store, ingestion, retriever
│   ├── export/           # PDF, Excel, LaTeX, Word exporters
│   ├── collaboration/    # Sharing and version history
│   ├── notifications/    # Email and in-app notifications
│   ├── tasks/            # Background analysis and export jobs
│   ├── models/           # Persistence repository (SQLAlchemy optional)
│   └── utils/            # Cache, metrics, retry, logging, exceptions
├── webapp/
│   ├── backend/          # FastAPI app, routers, schemas, dependencies
│   └── frontend/         # React + TypeScript + Vite UI
├── configs/              # Accreditation, Bloom, NEP and model YAML
├── assets/               # README diagrams
├── tests/                # Unit and integration suites
└── docs/                 # Setup, architecture, research paper, viva notes
```

See [`DIRECTORY_MAP.md`](DIRECTORY_MAP.md) for a file-by-file reference.

</details>

---

## Development

```bash
pip install -r requirements-dev.txt   # pinned lint/test tooling
pytest tests/ -v --cov=src          # tests + coverage
black src/ webapp/backend/ tests/   # format
flake8 src/ webapp/backend/ tests/  # lint
mypy src/                           # types
pre-commit run --all-files          # all hooks
```

CI runs on every push to `main` and every pull request: Black, Flake8, mypy, Bandit, a dependency audit, the Python test suite with coverage, an oxlint + type-check + build of the frontend, a Docker image build and a Trivy scan.

<table>
<tr><td><b>Backend</b></td><td>Python 3.12 · pytest · Black · Flake8 · mypy · Bandit</td></tr>
<tr><td><b>Frontend</b></td><td>Node 20 · oxlint · tsc · Vite build</td></tr>
<tr><td><b>Container</b></td><td>Docker Compose · multi-stage image</td></tr>
</table>

<details>
<summary><b>Common setup issues</b></summary>

<br/>

| Symptom | Cause | Fix |
|---|---|---|
| `503 AI service unavailable` | No provider key, or both providers failed | Set `OPENROUTER_API_KEY`; parsing, rule-based mapping and export still work |
| Scanned PDF returns no units | No OCR engine installed | Install Tesseract and add it to `PATH`, or `pip install easyocr` for the pip-only pipeline |
| `latex-pdf` export fails | No TeX distribution | Install MiKTeX or TeX Live, or use `POST /api/export/pdf` |
| `Address already in use` on 8000 | Another process owns the port | `uvicorn main:app --port 8001` inside `webapp/backend` |
| CORS error from the UI | Origin missing from the allowlist | Add `http://localhost:5173` to `CORS_ORIGINS` |

</details>

---

## Documentation

| Document | Contents |
|---|---|
| [`docs/SETUP.md`](docs/SETUP.md) | Step-by-step environment setup |
| [`docs/architecture.md`](docs/architecture.md) | Data flow and module contracts |
| [`docs/Research_Paper.md`](docs/Research_Paper.md) | Method, evaluation and results |
| [`docs/Viva_QA.md`](docs/Viva_QA.md) | Defence preparation |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Branching, style and review rules |

---

## License

Released for academic use under the MIT License. See [`LICENSE`](LICENSE).

<p align="center">
  <sub>Built with FastAPI, React and free-tier AI — OpenRouter &amp; Google Gemini.</sub>
</p>
