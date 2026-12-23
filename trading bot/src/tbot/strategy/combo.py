"""Run ``cyfer_open`` and ``book_model`` side by side on one symbol.

Each keeps its own state and params (``a`` for cyfer_open, ``b`` for
book_model). Both are fed every bar; the first signal of the bar wins, and a
shared ``max_trades_per_day`` (New York date) caps the total.
"""

from __future__ import annotations

import dataclasses
from typing import Any, ClassVar

from ..core.types import Signal
from .base import BarContext, Strategy, register
from .book_model import BookModel
from .cyfer_open import CyferOpen, ny_naive


@register
class Combo(Strategy):
    name = "combo"

    defaults: ClassVar[dict[str, Any]] = {"a": {}, "b": {}, "max_trades_per_day": 3}

    def __init__(self, cfg, spec) -> None:
        super().__init__(cfg, spec)
        mk = lambda cls, params: cls(dataclasses.replace(cfg, params=dict(params)), spec)  # noqa: E731
        self.subs = [mk(CyferOpen, self.p("a")), mk(BookModel, self.p("b"))]
        self.day = None
        self.count = 0

    @property
    def warmup(self) -> int:
        return max(s.warmup for s in self.subs)

    def compute(self, bars):
        out: dict = {}
        for s in self.subs:
            out.update(s.compute(bars))
        return out

    def reset(self) -> None:
        for s in self.subs:
            s.reset()
        self.day, self.count = None, 0

    def state_summary(self) -> dict[str, Any]:
        return {"trades_today": self.count, "cyfer": self.subs[0].state_summary(),
                "book": self.subs[1].state_summary()}

    def on_bar(self, ctx: BarContext) -> Signal | None:
        d = ny_naive(ctx.bar.ts).date()
        if d != self.day:
            self.day, self.count = d, 0
        first: Signal | None = None
        for s in self.subs:
            sig = s.on_bar(ctx)
            if sig is not None and first is None:
                first = sig
        if first is None or self.count >= int(self.p("max_trades_per_day")):
            return None
        self.count += 1
        return first
