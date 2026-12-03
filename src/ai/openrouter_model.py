"""
OpenRouter Model - Access MiMo and 300+ AI Models
Unified API for multiple providers (Xiaomi MiMo, OpenAI, Anthropic, etc.)
"""

import os
import re
import time
from datetime import datetime, timedelta
from typing import Optional
from .base_model import BaseAIModel

try:
    from openai import OpenAI
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False


class OpenRouterModel(BaseAIModel):
    """OpenRouter - Unified access to MiMo-V2-Flash and other models"""
    
    def __init__(self, config: dict = None):
        super().__init__(config)
        self.api_key = os.getenv('OPENROUTER_API_KEY', self.config.get('api_key'))
        # Default to a currently-live free model
        self.model_name = self.config.get('model', 'google/gemma-4-31b-it:free')
        # Reasoning models spend the output budget on hidden thinking before
        # emitting JSON, which returned empty content (finish_reason=length).
        # Disable by default; set `reasoning: true` in config to opt back in.
        self.reasoning_enabled = bool(self.config.get('reasoning', False))
        self.client = None
        # Set after the account-wide daily cap is hit, so subsequent sections
        # skip OpenRouter instead of failing again for every call.
        self._quota_blocked_until: Optional[datetime] = None
        
        if self.api_key and OPENAI_AVAILABLE:
            self._initialize()

    def _model_candidates(self) -> list:
        """Ordered model slugs to try: primary first, then configured fallbacks."""
        extras = self.config.get('fallback_models') or []
        if isinstance(extras, str):
            extras = [extras]
        candidates = []
        for name in [self.model_name, *extras]:
            if name and name not in candidates:
                candidates.append(name)
        return candidates

    @staticmethod
    def _is_daily_quota_error(error) -> bool:
        """True when the account-wide free-model daily cap is exhausted.

        Unlike a per-model rate limit, this affects every ':free' slug at once,
        so rotating to another fallback is pointless.
        """
        text = str(error)
        return 'free-models-per-day' in text or 'openrouter_free_tier_daily' in text

    @staticmethod
    def _quota_reset_time(error) -> Optional[datetime]:
        """Parse OpenRouter's X-RateLimit-Reset header from the error text."""
        match = re.search(r"X-RateLimit-Reset'?:\s*'?(\d{10,13})", str(error))
        if not match:
            return None
        epoch = int(match.group(1))
        if epoch > 10 ** 12:
            epoch //= 1000
        try:
            return datetime.fromtimestamp(epoch)
        except (OverflowError, OSError, ValueError):
            return None

    @staticmethod
    def _daily_quota_message(error) -> str:
        reset = OpenRouterModel._quota_reset_time(error)
        when = f"; resets at {reset:%Y-%m-%d %H:%M}" if reset else ""
        return (
            "OpenRouter free-model daily limit reached (50 requests/day)" + when +
            ". Add $10 credits for 1000/day (https://openrouter.ai/settings/credits)"
            " or set GEMINI_API_KEY so the backend can fall back."
        )

    @staticmethod
    def _status_code(error) -> Optional[int]:
        """Best-effort HTTP status extraction from OpenAI/OpenRouter errors."""
        for attr in ('status_code', 'http_status', 'code'):
            value = getattr(error, attr, None)
            if isinstance(value, int):
                return value
        return None
    
    def _initialize(self):
        """Initialize OpenRouter client"""
        try:
            # OpenRouter uses OpenAI-compatible API
            # Timeout prevents hanging when OpenRouter is slow/unresponsive
            self.client = OpenAI(
                base_url="https://openrouter.ai/api/v1",
                api_key=self.api_key,
                timeout=120.0,
            )
            self.logger.info(f"Initialized OpenRouter with model: {self.model_name}")
        except Exception as e:
            self.logger.error(f"Failed to initialize OpenRouter: {e}")
            self.client = None
    
    def generate(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: int = 1000,
        top_p: Optional[float] = None,
        top_k: Optional[int] = None,
        frequency_penalty: Optional[float] = None,
        presence_penalty: Optional[float] = None,
        repetition_penalty: Optional[float] = None
    ) -> str:
        """Generate using OpenRouter (MiMo or other models)"""
        self.logger.info(f"OpenRouter: Generating with model '{self.model_name}'")
        
        if not self.client:
            raise RuntimeError("OpenRouter client not initialized. Set OPENROUTER_API_KEY environment variable.")
        
        # Build messages array
        messages = []
        if system_prompt:
            messages.append({
                "role": "system",
                "content": system_prompt
            })
        messages.append({
            "role": "user",
            "content": prompt
        })
        
        # Prepare parameters
        api_params = {
            "model": self.model_name,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
        }
        
        # Add optional parameters if provided
        if top_p is not None: api_params["top_p"] = top_p
        if frequency_penalty is not None: api_params["frequency_penalty"] = frequency_penalty
        if presence_penalty is not None: api_params["presence_penalty"] = presence_penalty
        
        # OpenRouter specific/extra parameters can be passed in 'extra_body'
        extra_body = {}
        if 'reasoning' in self.config:
            extra_body["reasoning"] = {"enabled": self.reasoning_enabled}
        if top_k is not None: extra_body["top_k"] = top_k
        if repetition_penalty is not None: extra_body["repetition_penalty"] = repetition_penalty
        
        if extra_body:
            api_params["extra_body"] = extra_body

        # Retry across the model ring. Retired free slugs (404) and rate limits
        # (429) are permanent for that slug, so rotate to the next fallback
        # immediately instead of sleeping and retrying the same broken model.
        candidates = self._model_candidates()
        max_attempts = max(3, len(candidates))
        last_error = None

        for attempt in range(max_attempts):
            model_name = candidates[attempt % len(candidates)]
            api_params["model"] = model_name
            try:
                # Generate using OpenRouter
                response = self.client.chat.completions.create(**api_params)
                
                # Validate response structure
                if response is None:
                    raise RuntimeError("OpenRouter returned None response - API may be unavailable")
                
                if not hasattr(response, 'choices') or response.choices is None:
                    # Log the full response for debugging
                    self.logger.error(f"OpenRouter response has no choices: {response}")
                    raise RuntimeError("OpenRouter returned invalid response (no choices)")
                
                if len(response.choices) == 0:
                    raise RuntimeError("OpenRouter returned empty choices array")
                
                choice = response.choices[0]
                if not hasattr(choice, 'message') or choice.message is None:
                    raise RuntimeError("OpenRouter choice has no message")
                
                content = choice.message.content
                if content is None:
                    # Some models return None content with a finish_reason
                    finish_reason = getattr(choice, 'finish_reason', 'unknown')
                    self.logger.warning(f"OpenRouter returned None content, finish_reason: {finish_reason}")
                    raise RuntimeError(f"OpenRouter returned empty content (finish_reason: {finish_reason})")
                
                if model_name != self.model_name:
                    self.logger.info(f"OpenRouter switched to fallback model: {model_name}")
                    self.model_name = model_name
                return content
                
            except Exception as e:
                last_error = e

                # Account-wide daily cap: every free slug is blocked, so stop
                # immediately with an actionable message instead of rotating.
                if self._is_daily_quota_error(e):
                    message = self._daily_quota_message(e)
                    self.logger.error(message)
                    # Stop retrying OpenRouter for the rest of this run.
                    self._quota_blocked_until = (
                        self._quota_reset_time(e) or datetime.now() + timedelta(minutes=30)
                    )
                    raise RuntimeError(message) from e

                status = self._status_code(e)
                remaining = max_attempts - attempt - 1

                # Invalid key / forbidden: no model or retry will help.
                if status in (401, 403):
                    break

                if remaining == 0:
                    break

                if status in (400, 404, 429) or (status is not None and status >= 500):
                    next_model = candidates[(attempt + 1) % len(candidates)]
                    self.logger.warning(
                        f"OpenRouter attempt {attempt + 1}/{max_attempts} failed on "
                        f"'{model_name}' (HTTP {status}): {e}. Trying '{next_model}'..."
                    )
                    continue

                wait_time = (2 ** attempt) * 1  # 1s, 2s, 4s
                self.logger.warning(
                    f"OpenRouter attempt {attempt + 1}/{max_attempts} failed: {e}. "
                    f"Retrying in {wait_time}s..."
                )
                time.sleep(wait_time)
        
        self.logger.error(f"OpenRouter generation failed after {max_attempts} attempts: {last_error}")
        raise RuntimeError(f"OpenRouter failed after {max_attempts} attempts: {last_error}")
    
    def is_available(self) -> bool:
        """Check if OpenRouter is available"""
        if self._quota_blocked_until is not None and datetime.now() < self._quota_blocked_until:
            return False
        return OPENAI_AVAILABLE and self.api_key is not None and self.client is not None
    
    def get_model_info(self) -> dict:
        """Get model information"""
        # Determine model display info
        model_display = self.model_name
        cost_info = 'FREE (OpenRouter)'
        
        if 'free' in self.model_name.lower():
            cost_info = 'FREE (OpenRouter)'
        else:
            cost_info = 'Varies by model (check openrouter.ai/pricing)'
        
        return {
            'name': 'OpenRouter',
            'model': model_display,
            'provider': 'OpenRouter / Nvidia',
            'cost': cost_info,
            'available': self.is_available(),
            'strengths': 'Reasoning, coding, free access'
        }
