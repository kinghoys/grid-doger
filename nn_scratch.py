"""Pure NumPy neural network, Huber loss, and Adam optimizer built from scratch."""

from __future__ import annotations

from typing import Dict, List, Sequence, Tuple
import numpy as np


class Linear:
    """Fully-connected linear layer: y = x @ W + b."""

    def __init__(
        self,
        in_features: int,
        out_features: int,
        gain: float = np.sqrt(2.0),
        rng: np.random.Generator | None = None,
    ) -> None:
        rng = rng or np.random.default_rng()
        std = gain / np.sqrt(float(in_features))
        self.W = (rng.standard_normal((in_features, out_features)) * std).astype(np.float32)
        self.b = np.zeros(out_features, dtype=np.float32)
        self.dW = np.zeros_like(self.W)
        self.db = np.zeros_like(self.b)
        self._x_cache: np.ndarray | None = None

    def forward(self, x: np.ndarray, store_cache: bool = True) -> np.ndarray:
        if store_cache:
            self._x_cache = x
        return x @ self.W + self.b

    def backward(self, grad_out: np.ndarray) -> np.ndarray:
        assert self._x_cache is not None
        self.dW = self._x_cache.T @ grad_out
        self.db = np.sum(grad_out, axis=0)
        return grad_out @ self.W.T


class ReLU:
    """Element-wise Rectified Linear Unit: max(0, x)."""

    def __init__(self) -> None:
        self._mask: np.ndarray | None = None

    def forward(self, x: np.ndarray, store_cache: bool = True) -> np.ndarray:
        mask = x > 0.0
        if store_cache:
            self._mask = mask
        return np.where(mask, x, 0.0).astype(np.float32)

    def backward(self, grad_out: np.ndarray) -> np.ndarray:
        assert self._mask is not None
        return np.where(self._mask, grad_out, 0.0).astype(np.float32)


class MLP:
    """Multi-Layer Perceptron built from Linear and ReLU layers."""

    def __init__(
        self,
        layer_sizes: Sequence[int],
        seed: int | None = None,
    ) -> None:
        if len(layer_sizes) < 2:
            raise ValueError("layer_sizes must contain at least input and output dimensions")

        self.layer_sizes = list(layer_sizes)
        rng = np.random.default_rng(seed)
        self.linear_layers: List[Linear] = []
        self.layers: List[Linear | ReLU] = []

        num_transitions = len(layer_sizes) - 1
        for i in range(num_transitions):
            is_last = i == num_transitions - 1
            gain = 0.5 if is_last else float(np.sqrt(2.0))
            lin = Linear(layer_sizes[i], layer_sizes[i + 1], gain=gain, rng=rng)
            self.linear_layers.append(lin)
            self.layers.append(lin)
            if not is_last:
                self.layers.append(ReLU())

    def forward(self, x: np.ndarray, store_cache: bool = True) -> np.ndarray:
        out = x.astype(np.float32, copy=False)
        for layer in self.layers:
            out = layer.forward(out, store_cache=store_cache)
        return out

    def backward(self, grad_out: np.ndarray) -> np.ndarray:
        grad = grad_out.astype(np.float32, copy=False)
        for layer in reversed(self.layers):
            grad = layer.backward(grad)
        return grad

    def parameters_and_grads(self) -> List[Tuple[np.ndarray, np.ndarray]]:
        pairs: List[Tuple[np.ndarray, np.ndarray]] = []
        for lin in self.linear_layers:
            pairs.append((lin.W, lin.dW))
            pairs.append((lin.b, lin.db))
        return pairs

    def get_weights(self) -> Dict[str, np.ndarray]:
        state: Dict[str, np.ndarray] = {}
        for idx, lin in enumerate(self.linear_layers):
            state[f"W{idx}"] = lin.W.copy()
            state[f"b{idx}"] = lin.b.copy()
        return state

    def set_weights(self, state: Dict[str, np.ndarray]) -> None:
        for idx, lin in enumerate(self.linear_layers):
            lin.W[:] = state[f"W{idx}"]
            lin.b[:] = state[f"b{idx}"]

    def copy_from(self, other: "MLP", tau: float = 1.0) -> None:
        """Copy weights from `other` (tau=1.0 is hard copy; 0<tau<1 is Polyak soft update)."""
        for dst, src in zip(self.linear_layers, other.linear_layers):
            if tau >= 1.0:
                dst.W[:] = src.W
                dst.b[:] = src.b
            else:
                dst.W[:] = (1.0 - tau) * dst.W + tau * src.W
                dst.b[:] = (1.0 - tau) * dst.b + tau * src.b


class Adam:
    """Adam optimizer with optional global gradient-norm clipping."""

    def __init__(
        self,
        model: MLP,
        lr: float = 1e-3,
        beta1: float = 0.9,
        beta2: float = 0.999,
        eps: float = 1e-8,
        max_grad_norm: float = 5.0,
    ) -> None:
        self.model = model
        self.lr = float(lr)
        self.beta1 = float(beta1)
        self.beta2 = float(beta2)
        self.eps = float(eps)
        self.max_grad_norm = float(max_grad_norm)
        self.t = 0
        self.m = [np.zeros_like(p) for p, _ in model.parameters_and_grads()]
        self.v = [np.zeros_like(p) for p, _ in model.parameters_and_grads()]

    def step(self) -> float:
        params_grads = self.model.parameters_and_grads()
        self.t += 1

        # Compute global L2 grad norm for clipping
        sq_norm = sum(float(np.sum(g * g)) for _, g in params_grads)
        grad_norm = float(np.sqrt(sq_norm))
        clip_scale = 1.0
        if self.max_grad_norm > 0.0 and grad_norm > self.max_grad_norm:
            clip_scale = self.max_grad_norm / (grad_norm + 1e-12)

        b1_corr = 1.0 - (self.beta1 ** self.t)
        b2_corr = 1.0 - (self.beta2 ** self.t)

        for idx, (param, grad) in enumerate(params_grads):
            g = grad * clip_scale
            self.m[idx] = self.beta1 * self.m[idx] + (1.0 - self.beta1) * g
            self.v[idx] = self.beta2 * self.v[idx] + (1.0 - self.beta2) * (g * g)
            m_hat = self.m[idx] / b1_corr
            v_hat = self.v[idx] / b2_corr
            param -= (self.lr * m_hat / (np.sqrt(v_hat) + self.eps)).astype(np.float32)

        return grad_norm


def huber_loss_and_grad(
    pred: np.ndarray,
    target: np.ndarray,
    delta: float = 1.0,
) -> Tuple[float, np.ndarray]:
    """Mean Huber (Smooth L1) loss and gradient w.r.t. `pred`."""
    diff = pred - target
    abs_diff = np.abs(diff)
    quadratic = abs_diff <= delta
    loss_elem = np.where(
        quadratic,
        0.5 * diff * diff,
        delta * (abs_diff - 0.5 * delta),
    )
    n = float(pred.size)
    loss = float(np.sum(loss_elem) / n)
    grad = np.where(quadratic, diff, delta * np.sign(diff)) / n
    return loss, grad.astype(np.float32)
