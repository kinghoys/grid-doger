"""Local HTTP server connecting the from-scratch NumPy Double-DQN to the 3D Three.js UI."""

from __future__ import annotations

from collections import deque
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import threading
from typing import Any, Deque, Dict, List, Optional
import numpy as np

from agent import DQNAgent
from env import ACTIONS, GridDodgerEnv


ROOT_DIR = Path(__file__).resolve().parent
WEB_DIR = ROOT_DIR / "web"
CKPT_DIR = ROOT_DIR / "checkpoints"


class SimulationController:
    """Thread-safe wrapper around GridDodgerEnv + DQNAgent for the 3D web dashboard."""

    def __init__(self) -> None:
        self.lock = threading.Lock()
        self.grid_size = 8
        self.spawn_interval = 2
        self.aimed_prob = 1.0
        self.drop_height = 5
        self.drop_mode = "airdrop"
        self.cluster_size = 1
        self.escalate_waves = False
        self.max_episode_steps = 400

        self.env = GridDodgerEnv(
            grid_size=self.grid_size,
            spawn_interval=self.spawn_interval,
            aimed_prob=self.aimed_prob,
            drop_mode=self.drop_mode,
            drop_height=self.drop_height,
            cluster_size=self.cluster_size,
            escalate_waves=self.escalate_waves,
        )
        self.agent = DQNAgent(
            state_dim=self.env.state_dim,
            action_dim=self.env.action_dim,
        )
        self.state = self.env.reset()
        self.current_q = self.agent.predict_q(self.state)

        self.episode = 1
        self.env_episode_id = 1
        self.best_dodged = 0
        self.dodged_history: List[int] = []
        self.recent_dodged: Deque[int] = deque(maxlen=20)
        self.loss_history: Deque[float] = deque(maxlen=100)

    def _reset_env_unlocked(self) -> None:
        self.state = self.env.reset()
        self.current_q = self.agent.predict_q(self.state)
        self.env_episode_id += 1

    def _step_internal(self, train: bool, forced_action: Optional[int] = None, show_spawn: bool = False) -> None:
        if self.env.done:
            self._reset_env_unlocked()
            if show_spawn:
                return

        if forced_action is not None:
            action = int(forced_action)
            q_vals = self.agent.predict_q(self.state)
        else:
            action, q_vals = self.agent.select_action(self.state, greedy=(not train))

        self.current_q = q_vals
        next_state, reward, done, info = self.env.step(action)
        truncated = (not done) and (info["steps"] >= self.max_episode_steps)

        if train:
            self.agent.store_transition(self.state, action, reward, next_state, done)
            loss = self.agent.train_step()
            if loss is not None:
                self.loss_history.append(loss)

        self.state = next_state

        if done or truncated:
            dodged = info["dodged"]
            if train:
                self.episode += 1
                self.dodged_history.append(dodged)
                self.recent_dodged.append(dodged)
                self.best_dodged = max(self.best_dodged, dodged)
                self.agent.end_episode()
            if truncated:
                self._reset_env_unlocked()

    def get_snapshot(self) -> Dict[str, Any]:
        with self.lock:
            return self._snapshot_unlocked()

    def _describe_thought(self) -> str:
        """Summarize why the AI's top-Q action makes sense for the current board state."""
        best_idx = int(np.argmax(self.current_q))
        best_name = ACTIONS[best_idx]
        best_q = float(self.current_q[best_idx])

        # Check if current tile has an active hazard
        cur_threats = [
            s for s in self.env.stones if s.x == self.env.agent_x and s.y == self.env.agent_y
        ]
        if self.env.done:
            return f"HIT! Penalized -10.0 so the network learns to avoid that move."
        if cur_threats:
            soonest = min(s.ticks_left for s in cur_threats)
            if best_idx == 0:
                return f"Thinking: {best_name} (Q={best_q:+.2f}) — tile threatened in {soonest}t (still exploring/learning)"
            return f"Thinking: {best_name} (Q={best_q:+.2f}) — dodging drop landing here in {soonest}t!"
        if best_idx == 0:
            return f"Thinking: STAY (Q={best_q:+.2f}) — current tile is safe, saving move penalty!"
        return f"Thinking: {best_name} (Q={best_q:+.2f}) — repositioning away from nearby hazards."

    def _snapshot_unlocked(self) -> Dict[str, Any]:
        avg_20 = float(np.mean(self.recent_dodged)) if self.recent_dodged else 0.0
        return {
            "grid_size": self.env.grid_size,
            "episode_id": self.env_episode_id,
            "drop_mode": self.env.drop_mode,
            "drop_height": self.env.drop_height,
            "agent": {
                "x": self.env.agent_x,
                "y": self.env.agent_y,
                "last_action": self.env.last_action,
                "action_name": ACTIONS[self.env.last_action],
                "done": self.env.done,
            },
            "stones": [
                {
                    "uid": s.uid,
                    "x": s.x,
                    "y": s.y,
                    "ticks_left": s.ticks_left,
                    "max_ticks": s.max_ticks,
                    "kind": s.kind,
                    "variant": s.variant,
                }
                for s in self.env.stones
            ],
            "impacts": [
                {
                    "x": ix,
                    "y": iy,
                    "kind": kind,
                    "variant": var,
                    "hit_agent": hit,
                }
                for (ix, iy, kind, var, hit) in self.env.recent_impacts
            ],
            "stats": {
                "episode": self.episode,
                "step": self.env.steps,
                "dodged": self.env.stones_dodged,
                "best_dodged": self.best_dodged,
                "waves_survived": self.env.waves_survived,
                "avg_20": round(avg_20, 2),
                "epsilon": round(float(self.agent.epsilon), 4),
                "loss": round(float(self.agent.last_loss), 5),
                "replay_size": self.agent.replay.size,
                "train_steps": self.agent.train_steps,
                "last_reward": round(float(self.env.last_reward), 2),
                "episode_reward": round(float(self.env.episode_reward), 2),
                "reward_reason": self.env.last_reward_reason,
                "wave_count": self.env.wave_count,
                "wave_size": self.env.current_wave_size,
            },
            "ai_thought": self._describe_thought(),
            "q_values": [round(float(v), 3) for v in self.current_q],
            "actions": list(ACTIONS),
            "history": self.dodged_history[-250:],
            "history_offset": max(0, len(self.dodged_history) - 250),
            "config": {
                "spawn_interval": self.spawn_interval,
                "aimed_prob": round(self.aimed_prob, 2),
                "drop_height": self.drop_height,
                "grid_size": self.grid_size,
                "drop_mode": self.drop_mode,
                "cluster_size": self.cluster_size,
                "escalate_waves": self.escalate_waves,
            },
        }

    def step(self, train: bool = False, forced_action: Optional[int] = None) -> Dict[str, Any]:
        with self.lock:
            self._step_internal(train=train, forced_action=forced_action, show_spawn=True)
            return self._snapshot_unlocked()

    def train_burst(self, steps: int = 40) -> Dict[str, Any]:
        steps = max(1, min(600, int(steps)))
        with self.lock:
            for _ in range(steps):
                self._step_internal(train=True)
                if self.env.done:
                    self._reset_env_unlocked()
            return self._snapshot_unlocked()

    def reset(self, reset_model: bool = False) -> Dict[str, Any]:
        with self.lock:
            if reset_model:
                self.agent = DQNAgent(
                    state_dim=self.env.state_dim,
                    action_dim=self.env.action_dim,
                )
                self.episode = 1
                self.best_dodged = 0
                self.dodged_history.clear()
                self.recent_dodged.clear()
                self.loss_history.clear()
            self._reset_env_unlocked()
            return self._snapshot_unlocked()

    def update_config(self, cfg: Dict[str, Any]) -> Dict[str, Any]:
        with self.lock:
            new_grid = int(cfg.get("grid_size", self.grid_size))
            new_interval = max(1, int(cfg.get("spawn_interval", self.spawn_interval)))
            new_aim = float(np.clip(cfg.get("aimed_prob", self.aimed_prob), 0.0, 1.0))
            new_height = max(3, min(12, int(cfg.get("drop_height", self.drop_height))))
            new_mode = str(cfg.get("drop_mode", self.drop_mode))
            if new_mode not in ("airdrop", "cascade"):
                new_mode = self.drop_mode
            new_cluster = max(1, min(new_grid * new_grid, int(cfg.get("cluster_size", self.cluster_size))))
            new_escalate = bool(cfg.get("escalate_waves", self.escalate_waves))

            rebuild_env = (new_grid != self.grid_size) or (new_mode != self.drop_mode)
            self.grid_size = new_grid
            self.spawn_interval = new_interval
            self.aimed_prob = new_aim
            self.drop_height = new_height
            self.drop_mode = new_mode
            self.cluster_size = new_cluster
            self.escalate_waves = new_escalate

            if rebuild_env:
                self.env = GridDodgerEnv(
                    grid_size=self.grid_size,
                    spawn_interval=self.spawn_interval,
                    aimed_prob=self.aimed_prob,
                    drop_mode=self.drop_mode,
                    drop_height=self.drop_height,
                    cluster_size=self.cluster_size,
                    escalate_waves=self.escalate_waves,
                )
                self._reset_env_unlocked()
            else:
                self.env.spawn_interval = self.spawn_interval
                self.env.aimed_prob = self.aimed_prob
                self.env.drop_height = self.drop_height
                self.env.cluster_size = self.cluster_size
                self.env.escalate_waves = self.escalate_waves
                if self.escalate_waves or self.cluster_size != self.env.current_wave_size:
                    self._reset_env_unlocked()
            return self._snapshot_unlocked()

    def save_checkpoint(self, name: str = "grid_dodger_3d.npz") -> str:
        CKPT_DIR.mkdir(exist_ok=True)
        safe_name = Path(name).name or "grid_dodger_3d.npz"
        if not safe_name.endswith(".npz"):
            safe_name += ".npz"
        path = CKPT_DIR / safe_name
        with self.lock:
            self.agent.save(
                path,
                metadata={
                    "episode": self.episode,
                    "best_dodged": self.best_dodged,
                    "grid_size": self.grid_size,
                },
            )
        return str(path)

    def load_checkpoint(self, name: str = "grid_dodger_3d.npz") -> Dict[str, Any]:
        safe_name = Path(name).name or "grid_dodger_3d.npz"
        if not safe_name.endswith(".npz"):
            safe_name += ".npz"
        path = CKPT_DIR / safe_name
        if not path.exists():
            raise FileNotFoundError(f"No saved checkpoint at {path}")
        with self.lock:
            meta = self.agent.load(path)
            self.episode = int(meta.get("episode", self.episode))
            self.best_dodged = int(meta.get("best_dodged", self.best_dodged))
            self._reset_env_unlocked()
            return self._snapshot_unlocked()


CONTROLLER = SimulationController()


class RequestHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format: str, *args: Any) -> None:
        # Suppress noisy per-frame access logs
        return

    def _send_json(self, payload: Dict[str, Any], status: int = HTTPStatus.OK) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self) -> Dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_GET(self) -> None:
        path = self.path.split("?")[0]
        if path == "/api/state":
            self._send_json(CONTROLLER.get_snapshot())
            return

        if path == "/" or path == "/index.html":
            file_path = WEB_DIR / "index.html"
        elif path == "/vendor/three.min.js":
            file_path = WEB_DIR / "vendor" / "three.min.js"
        else:
            self.send_error(HTTPStatus.NOT_FOUND, "Not found")
            return

        if not file_path.exists():
            self.send_error(HTTPStatus.NOT_FOUND, "Asset missing")
            return

        data = file_path.read_bytes()
        ctype = "text/html; charset=utf-8" if file_path.suffix == ".html" else "application/javascript; charset=utf-8"
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self) -> None:
        path = self.path.split("?")[0]
        try:
            body = self._read_json()
            if path == "/api/step":
                snap = CONTROLLER.step(
                    train=bool(body.get("train", False)),
                    forced_action=body.get("action"),
                )
                self._send_json(snap)
            elif path == "/api/train_burst":
                snap = CONTROLLER.train_burst(steps=int(body.get("steps", 40)))
                self._send_json(snap)
            elif path == "/api/reset":
                snap = CONTROLLER.reset(reset_model=bool(body.get("reset_model", False)))
                self._send_json(snap)
            elif path == "/api/config":
                snap = CONTROLLER.update_config(body)
                self._send_json(snap)
            elif path == "/api/save":
                saved_path = CONTROLLER.save_checkpoint(str(body.get("name", "grid_dodger_3d.npz")))
                self._send_json({"ok": True, "path": saved_path})
            elif path == "/api/load":
                snap = CONTROLLER.load_checkpoint(str(body.get("name", "grid_dodger_3d.npz")))
                self._send_json(snap)
            else:
                self.send_error(HTTPStatus.NOT_FOUND, "Unknown endpoint")
        except Exception as exc:
            self._send_json({"error": str(exc)}, status=HTTPStatus.BAD_REQUEST)


def run_server(host: str = "127.0.0.1", port: int = 8765) -> None:
    server = ThreadingHTTPServer((host, port), RequestHandler)
    print(f"Grid Dodger 3D UI running at http://{host}:{port}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    run_server()
