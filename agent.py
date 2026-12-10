"""Double DQN agent and circular replay buffer built from scratch on NumPy."""

from __future__ import annotations

from pathlib import Path
from typing import Optional, Tuple
import numpy as np

from nn_scratch import Adam, MLP, huber_loss_and_grad


class ReplayBuffer:
    """Fixed-capacity circular experience replay buffer."""

    def __init__(self, capacity: int, state_dim: int, seed: int | None = None) -> None:
        self.capacity = int(capacity)
        self.state_dim = int(state_dim)
        self.rng = np.random.default_rng(seed)

        self.states = np.zeros((self.capacity, self.state_dim), dtype=np.float32)
        self.actions = np.zeros(self.capacity, dtype=np.int64)
        self.rewards = np.zeros(self.capacity, dtype=np.float32)
        self.next_states = np.zeros((self.capacity, self.state_dim), dtype=np.float32)
        self.dones = np.zeros(self.capacity, dtype=np.float32)

        self.ptr = 0
        self.size = 0

    def push(
        self,
        state: np.ndarray,
        action: int,
        reward: float,
        next_state: np.ndarray,
        done: bool,
    ) -> None:
        self.states[self.ptr] = state
        self.actions[self.ptr] = action
        self.rewards[self.ptr] = reward
        self.next_states[self.ptr] = next_state
        self.dones[self.ptr] = 1.0 if done else 0.0

        self.ptr = (self.ptr + 1) % self.capacity
        if self.size < self.capacity:
            self.size += 1

    def sample(
        self, batch_size: int
    ) -> Tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
        idx = self.rng.integers(0, self.size, size=batch_size)
        return (
            self.states[idx],
            self.actions[idx],
            self.rewards[idx],
            self.next_states[idx],
            self.dones[idx],
        )


class DQNAgent:
    """Double Deep Q-Network agent implemented completely from scratch."""

    def __init__(
        self,
        state_dim: int,
        action_dim: int,
        hidden_sizes: Tuple[int, ...] = (128, 128),
        lr: float = 1e-3,
        gamma: float = 0.96,
        epsilon_start: float = 1.0,
        epsilon_min: float = 0.04,
        epsilon_decay: float = 0.980,
        batch_size: int = 64,
        buffer_capacity: int = 25000,
        min_replay_size: int = 256,
        target_tau: float = 0.02,
        seed: int | None = None,
    ) -> None:
        self.state_dim = int(state_dim)
        self.action_dim = int(action_dim)
        self.hidden_sizes = tuple(hidden_sizes)
        self.gamma = float(gamma)
        self.epsilon = float(epsilon_start)
        self.epsilon_start = float(epsilon_start)
        self.epsilon_min = float(epsilon_min)
        self.epsilon_decay = float(epsilon_decay)
        self.batch_size = int(batch_size)
        self.min_replay_size = int(min_replay_size)
        self.target_tau = float(target_tau)

        self.rng = np.random.default_rng(seed)
        arch = (self.state_dim, *self.hidden_sizes, self.action_dim)
        self.q_net = MLP(arch, seed=seed)
        self.target_net = MLP(arch, seed=seed)
        self.target_net.copy_from(self.q_net, tau=1.0)
        self.optimizer = Adam(self.q_net, lr=lr, max_grad_norm=5.0)
        self.replay = ReplayBuffer(buffer_capacity, self.state_dim, seed=seed)

        self.train_steps = 0
        self.last_loss = 0.0

    def predict_q(self, state: np.ndarray) -> np.ndarray:
        """Compute Q-values for a single 1D state vector."""
        q = self.q_net.forward(state[None, :], store_cache=False)
        return q[0]

    def select_action(self, state: np.ndarray, greedy: bool = False) -> Tuple[int, np.ndarray]:
        """Choose an action with epsilon-greedy exploration and return (action, q_values)."""
        q_values = self.predict_q(state)
        if (not greedy) and (self.rng.random() < self.epsilon):
            action = int(self.rng.integers(0, self.action_dim))
        else:
            # Break exact ties randomly to avoid bias toward action 0 at initialization
            max_q = np.max(q_values)
            best_actions = np.flatnonzero(np.isclose(q_values, max_q, atol=1e-6))
            action = int(self.rng.choice(best_actions))
        return action, q_values

    def store_transition(
        self,
        state: np.ndarray,
        action: int,
        reward: float,
        next_state: np.ndarray,
        done: bool,
    ) -> None:
        self.replay.push(state, action, reward, next_state, done)

    def train_step(self) -> Optional[float]:
        """Sample a minibatch and perform one Double-DQN gradient step."""
        if self.replay.size < max(self.batch_size, self.min_replay_size):
            return None

        states, actions, rewards, next_states, dones = self.replay.sample(self.batch_size)

        # Double DQN target (compute with store_cache=False so online caches stay clean):
        # action selection uses online q_net; value evaluation uses target_net
        next_q_online = self.q_net.forward(next_states, store_cache=False)
        best_next_actions = np.argmax(next_q_online, axis=1)
        next_q_target = self.target_net.forward(next_states, store_cache=False)
        batch_idx = np.arange(self.batch_size)
        target_next_val = next_q_target[batch_idx, best_next_actions]
        targets = rewards + self.gamma * (1.0 - dones) * target_next_val

        # Online Q(s, .) with cache enabled for backprop
        q_all = self.q_net.forward(states, store_cache=True)
        q_selected = q_all[batch_idx, actions]

        loss, grad_selected = huber_loss_and_grad(q_selected, targets, delta=1.0)

        # Backpropagate only through the taken actions
        grad_q_all = np.zeros_like(q_all, dtype=np.float32)
        grad_q_all[batch_idx, actions] = grad_selected
        self.q_net.backward(grad_q_all)
        self.optimizer.step()

        # Soft-update target network
        self.target_net.copy_from(self.q_net, tau=self.target_tau)
        self.train_steps += 1
        self.last_loss = loss
        return loss

    def end_episode(self) -> None:
        """Decay exploration rate at the end of an episode."""
        self.epsilon = max(self.epsilon_min, self.epsilon * self.epsilon_decay)

    def save(self, path: str | Path, metadata: dict | None = None) -> None:
        """Save network weights, target weights, and agent metadata to an .npz file."""
        payload: dict = {
            "layer_sizes": np.array(self.q_net.layer_sizes, dtype=np.int64),
            "epsilon": np.array([self.epsilon], dtype=np.float32),
            "train_steps": np.array([self.train_steps], dtype=np.int64),
        }
        for k, v in self.q_net.get_weights().items():
            payload[f"q_{k}"] = v
        for k, v in self.target_net.get_weights().items():
            payload[f"t_{k}"] = v
        if metadata:
            for k, v in metadata.items():
                payload[f"meta_{k}"] = np.array(v)
        np.savez(str(path), **payload)

    def load(self, path: str | Path) -> dict:
        """Load network weights and metadata from an .npz checkpoint."""
        data = np.load(str(path), allow_pickle=False)
        saved_arch = tuple(int(x) for x in data["layer_sizes"])
        if saved_arch != tuple(self.q_net.layer_sizes):
            raise ValueError(
                f"Architecture mismatch: checkpoint has {saved_arch}, expected {tuple(self.q_net.layer_sizes)}"
            )

        q_weights = {
            k[2:]: data[k] for k in data.files if k.startswith("q_")
        }
        t_weights = {
            k[2:]: data[k] for k in data.files if k.startswith("t_")
        }
        self.q_net.set_weights(q_weights)
        self.target_net.set_weights(t_weights)
        self.epsilon = float(data["epsilon"][0])
        self.train_steps = int(data["train_steps"][0])

        meta = {}
        for k in data.files:
            if k.startswith("meta_"):
                val = data[k]
                meta[k[5:]] = val.tolist() if val.ndim > 0 else val.item()
        return meta
