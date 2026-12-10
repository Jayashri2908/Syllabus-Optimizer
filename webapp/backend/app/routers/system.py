from fastapi import APIRouter, Depends
from fastapi.responses import PlainTextResponse
from app.dependencies import get_components, Components
from src.utils.metrics import metrics

router = APIRouter()

# Built lazily and reused so health polling does not construct a new
# ModelManager (and a new HTTP client) on every request.
_model_manager_cache = {"manager": None}


def _get_model_manager(comps: Components):
    """Return the live ModelManager, falling back to a cached instance."""
    generator = getattr(comps, "syllabus_generator", None)
    manager = getattr(generator, "ai", None) if generator is not None else None
    if manager is not None:
        return manager

    if _model_manager_cache["manager"] is None:
        from src.ai.model_manager import ModelManager
        import yaml
        from pathlib import Path

        config_path = Path(__file__).resolve().parents[3] / "configs" / "ai_models.yaml"
        config = {}
        if config_path.exists():
            with open(config_path) as f:
                config = yaml.safe_load(f)

        _model_manager_cache["manager"] = ModelManager(config)

    return _model_manager_cache["manager"]


@router.get("/")
async def root():
    return {"message": "Syllabus and Curriculum Design Optimizer API", "version": "1.0.0", "status": "operational"}


@router.get("/health")
async def health_check_alias(comps: Components = Depends(get_components)):
    return await health_check(comps)


@router.get("/api/health")
async def health_check(comps: Components = Depends(get_components)):
    result = {
        "status": "healthy",
        "service": "SCDO API",
    }

    try:
        from src.rag.vector_store import VectorStore

        vs = VectorStore()
        count = vs.collection.count()
        result["chromadb"] = "connected" if count >= 0 else "error"
        result["chromadb_documents"] = count
    except Exception:
        result["chromadb"] = "unavailable"
        result["status"] = "degraded"

    try:
        manager = _get_model_manager(comps)
        available = list(manager.models.keys())
        if available:
            result["llm"] = f"{','.join(available)}/active"
        else:
            result["llm"] = "no_models_configured"
            result["status"] = "degraded"
    except Exception:
        result["llm"] = "unavailable"
        result["status"] = "degraded"

    return result


@router.get("/v1/models")
async def list_models(comps: Components = Depends(get_components)):
    """OpenAI-compatible model list.

    Monitoring clients probe this path alongside /health; exposing it keeps
    that probe from logging a 404 every 30 seconds.
    """
    data = []
    try:
        manager = _get_model_manager(comps)
        for key, model in manager.models.items():
            info = model.get_model_info()
            data.append(
                {
                    "id": info.get("model", key),
                    "object": "model",
                    "created": 0,
                    "owned_by": key,
                }
            )
    except Exception:
        pass

    return {"object": "list", "data": data}


@router.get("/api/metrics")
async def get_metrics():
    content, content_type = metrics.get_metrics()
    return PlainTextResponse(content=content, media_type=content_type)
