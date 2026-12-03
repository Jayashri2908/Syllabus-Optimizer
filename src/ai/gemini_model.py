"""
Google Gemini Model (FREE TIER)
15 requests/min, 1M tokens/day
Uses the google-genai SDK (replaces deprecated google-generativeai)
"""

import os
from typing import Optional
from .base_model import BaseAIModel

try:
    from google import genai
    from google.genai import types as genai_types
    GEMINI_AVAILABLE = True
except ImportError:
    GEMINI_AVAILABLE = False


class GeminiModel(BaseAIModel):
    """Google Gemini 2.0 Flash - Free Tier"""

    def __init__(self, config: dict = None):
        super().__init__(config)
        self.api_key = os.getenv('GEMINI_API_KEY', self.config.get('api_key'))
        # Stable free-tier flash model; fallbacks cover retirements/quotas
        self.model_name = self.config.get('model', 'gemini-3.5-flash-lite')
        self.client = None

        if self.api_key and GEMINI_AVAILABLE:
            self._initialize()

    def _model_candidates(self) -> list:
        """Ordered Gemini models to try: primary first, then fallbacks."""
        extras = self.config.get('fallback_models') or []
        if isinstance(extras, str):
            extras = [extras]
        candidates = []
        for name in [self.model_name, *extras]:
            if name and name not in candidates:
                candidates.append(name)
        return candidates

    @staticmethod
    def _error_code(error) -> Optional[int]:
        for attr in ('code', 'status_code'):
            value = getattr(error, attr, None)
            if isinstance(value, int):
                return value
        return None

    def _initialize(self):
        """Initialize Gemini client.

        The SDK retries 503s internally with long backoff (observed ~60s per
        call), which stalls multi-section generation. Disable SDK retries so
        our own model ring can rotate to a healthy model in seconds.
        """
        try:
            try:
                http_options = genai_types.HttpOptions(
                    timeout=180_000,
                    retry_options=genai_types.HttpRetryOptions(attempts=1),
                )
                self.client = genai.Client(api_key=self.api_key, http_options=http_options)
            except (AttributeError, TypeError):
                # Older google-genai without retry options
                self.client = genai.Client(api_key=self.api_key)
            self.logger.info(f"Initialized Gemini client for model: {self.model_name}")
        except Exception as e:
            self.logger.error(f"Failed to initialize Gemini: {e}")
            self.client = None

    def generate(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: int = 1000,
        top_p: Optional[float] = None,
        **kwargs
    ) -> str:
        """Generate using Gemini.

        Extra kwargs (frequency/presence/repetition penalties, top_k, ...) are
        accepted and ignored so ModelManager can fall back from OpenRouter
        without a TypeError.
        """
        if not self.client:
            raise RuntimeError("Gemini client not initialized. Set GEMINI_API_KEY environment variable.")

        # Build contents
        contents = prompt

        # Build config
        config_kwargs = {
            "temperature": temperature,
            "max_output_tokens": max_tokens,
        }
        if top_p is not None:
            config_kwargs["top_p"] = top_p
        config = genai_types.GenerateContentConfig(**config_kwargs)
        if system_prompt:
            config.system_instruction = system_prompt

        candidates = self._model_candidates()
        last_error = None
        for model_name in candidates:
            try:
                response = self.client.models.generate_content(
                    model=model_name,
                    contents=contents,
                    config=config,
                )
                if model_name != self.model_name:
                    self.logger.info(f"Gemini switched to fallback model: {model_name}")
                    self.model_name = model_name
                return response.text
            except Exception as e:
                last_error = e
                code = self._error_code(e)
                self.logger.warning(
                    f"Gemini model '{model_name}' failed (code {code}): {e}"
                )
                # Only a model-level failure justifies trying the next
                # candidate; auth/network errors fail immediately.
                # 504 = the SDK deadline expired mid-generation; another
                # model may still answer, so treat it as model-level.
                if code not in (400, 404, 408, 429, 500, 503, 504):
                    break

        self.logger.error(f"Gemini generation failed: {last_error}")
        raise last_error if last_error else RuntimeError("Gemini generation failed")

    def is_available(self) -> bool:
        """Check if Gemini is available"""
        return GEMINI_AVAILABLE and self.api_key is not None and self.client is not None

    def get_model_info(self) -> dict:
        """Get model information"""
        return {
            'name': 'Google Gemini',
            'model': self.model_name,
            'provider': 'Google',
            'cost': 'FREE (15 req/min, 1M tokens/day)',
            'available': self.is_available(),
            'strengths': 'Fast, high quality, large context window'
        }
