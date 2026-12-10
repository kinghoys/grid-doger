"""16x16 Grid Dodger environment supporting 3D Air-Drop (warning target -> impact) and 2D Cascade modes."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple
import numpy as np


ACTIONS = ("STAY", "UP", "DOWN", "LEFT", "RIGHT")
ACTION_DELTAS: Tuple[Tuple[int, int], ...] = (
    (0, 0),   # 0: STAY
    (0, -1),  # 1: UP (-Z in 3D)
    (0, 1),   # 2: DOWN (+Z in 3D)
    (-1, 0),  # 3: LEFT (-X in 3D)
    (1, 0),   # 4: RIGHT (+X in 3D)
)

HAZARD_KINDS = ("crate", "rock")


@dataclass
class Stone:
    """A damaging stone/crate particle falling toward or down the grid."""
    x: int
    y: int
    speed: int = 1
    ticks_left: int = 1
    max_ticks: int = 1
    kind: str = "rock"
    variant: int = 0
    uid: int = 0
    wave_id: int = 0
    threatened_ai: bool = False


class GridDodgerEnv:
    """Square grid environment (default 16x16) where hazards drop one by one onto grid cells.

    Modes:
        - "cascade": hazards spawn at y=0 and fall row-by-row down the grid.
        - "airdrop": hazards spawn in the sky above target cell (x, y) with a warning marker
          and fall vertically onto (x, y) after `drop_height` ticks (matching the 3D isometric arena).
    """

    def __init__(
        self,
        grid_size: int = 8,
        spawn_interval: int = 2,
        aimed_prob: float = 1.0,
        max_stones: int = 128,
        drop_mode: str = "cascade",
        drop_height: int = 5,
        move_penalty: float = 0.08,
        cluster_size: int = 1,
        escalate_waves: bool = False,
        seed: Optional[int] = None,
    ) -> None:
        self.grid_size = int(grid_size)
        self.spawn_interval = max(1, int(spawn_interval))
        self.aimed_prob = float(np.clip(aimed_prob, 0.0, 1.0))
        self.max_stones = int(max_stones)
        self.drop_mode = drop_mode
        self.drop_height = max(2, int(drop_height))
        self.move_penalty = float(move_penalty)
        self.cluster_size = max(1, int(cluster_size))
        self.escalate_waves = bool(escalate_waves)
        self.current_wave_size = self.cluster_size
        self.wave_count = 0
        self.rng = np.random.default_rng(seed)

        self.agent_x = self.grid_size // 2
        self.agent_y = self.grid_size - 2
        self.stones: List[Stone] = []
        self.recent_impacts: List[Tuple[int, int, str, int, bool]] = []
        self.steps = 0
        self.stones_dodged = 0
        self.waves_survived = 0
        self.total_stones_spawned = 0
        self._wave_remaining: Dict[int, int] = {}
        self.done = False
        self.last_action = 0
        self.last_reward = 0.0
        self.episode_reward = 0.0
        self.last_reward_reason = "Ready"
        self.hit_pos: Optional[Tuple[int, int]] = None
        self._next_uid = 1

        # Fixed 71-dim state vector regardless of grid_size:
        # 7x7 local patch (49) + norm pos (2) + wall flags (4)
        # + per-action immediate danger & threat closeness (10) + 3 nearest threats (6)
        self.state_dim = 49 + 2 + 4 + 10 + 6
        self.action_dim = len(ACTIONS)

    def reset(self) -> np.ndarray:
        """Reset episode, drop the AI into the box, and spawn the first hazard."""
        if self.drop_mode == "airdrop":
            margin = min(2, max(1, self.grid_size // 4))
            self.agent_x = int(self.rng.integers(margin, self.grid_size - margin))
            self.agent_y = int(self.rng.integers(margin, self.grid_size - margin))
        else:
            self.agent_x = int(self.rng.integers(1, max(2, self.grid_size - 1)))
            self.agent_y = int(self.rng.integers(self.grid_size // 2, self.grid_size))

        self.stones = []
        self.recent_impacts = []
        self.steps = 0
        self.stones_dodged = 0
        self.waves_survived = 0
        self.total_stones_spawned = 0
        self._wave_remaining: Dict[int, int] = {}
        self.done = False
        self.last_action = 0
        self.last_reward = 0.0
        self.episode_reward = 0.0
        self.last_reward_reason = "Spawned in arena"
        self.hit_pos = None
        self.wave_count = 0
        self.current_wave_size = 1 if self.escalate_waves else self.cluster_size

        self._spawn_stone()
        return self.get_state()

    def _spawn_stone(self) -> None:
        """Spawn a wave of 1 or more stones/crates around the AI (or escalated ring)."""
        if len(self.stones) >= self.max_stones:
            return

        if self.drop_mode == "airdrop":
            self.wave_count += 1
            if self.escalate_waves:
                # Wave 1 -> 1, Wave 2 -> 2, Wave 3 -> 3, ..., up to all grid_size^2 cells
                wave_k = min(self.grid_size * self.grid_size, self.wave_count)
            else:
                wave_k = min(self.grid_size * self.grid_size, self.cluster_size)
            self.current_wave_size = wave_k

            occupied = {(s.x, s.y) for s in self.stones}

            if wave_k == 1:
                if self.rng.random() < self.aimed_prob:
                    if (self.agent_x, self.agent_y) not in occupied and self.rng.random() < 0.5:
                        targets = [(self.agent_x, self.agent_y)]
                    else:
                        candidates = [
                            (
                                int(np.clip(self.agent_x + ox, 0, self.grid_size - 1)),
                                int(np.clip(self.agent_y + oy, 0, self.grid_size - 1)),
                            )
                            for ox in (-1, 0, 1)
                            for oy in (-1, 0, 1)
                        ]
                        free_near = [c for c in candidates if c not in occupied]
                        if free_near:
                            targets = [free_near[int(self.rng.integers(0, len(free_near)))]]
                        else:
                            targets = []
                else:
                    tx = int(self.rng.integers(0, self.grid_size))
                    ty = int(self.rng.integers(0, self.grid_size))
                    targets = [(tx, ty)] if (tx, ty) not in occupied else []
            else:
                # Multi-block surrounding wave: ring-ordered around the AI (center -> 3x3 -> 5x5 -> all)
                all_cells = []
                for x in range(self.grid_size):
                    for y in range(self.grid_size):
                        if (x, y) in occupied:
                            continue
                        ring = max(abs(x - self.agent_x), abs(y - self.agent_y))
                        jitter = float(self.rng.random())
                        all_cells.append((ring, jitter, x, y))
                if self.rng.random() >= self.aimed_prob:
                    self.rng.shuffle(all_cells)
                else:
                    all_cells.sort(key=lambda t: (t[0], t[1]))
                targets = [(x, y) for _, _, x, y in all_cells[:wave_k]]

            spawned_in_wave = 0
            for tx, ty in targets:
                if len(self.stones) >= self.max_stones:
                    break
                uid = self._next_uid
                self._next_uid += 1
                kind = HAZARD_KINDS[int(self.rng.integers(0, len(HAZARD_KINDS)))]
                variant = int(self.rng.integers(0, 4))
                is_direct_threat = (tx == self.agent_x and ty == self.agent_y)
                self.stones.append(
                    Stone(
                        x=tx,
                        y=ty,
                        speed=1,
                        ticks_left=self.drop_height,
                        max_ticks=self.drop_height,
                        kind=kind,
                        variant=variant,
                        uid=uid,
                        wave_id=self.wave_count,
                        threatened_ai=is_direct_threat,
                    )
                )
                self.total_stones_spawned += 1
                spawned_in_wave += 1
            if spawned_in_wave > 0:
                self._wave_remaining[self.wave_count] = spawned_in_wave
            return

        uid = self._next_uid
        self._next_uid += 1
        kind = HAZARD_KINDS[int(self.rng.integers(0, len(HAZARD_KINDS)))]
        variant = int(self.rng.integers(0, 4))
        self.wave_count += 1
        wid = self.wave_count

        # Cascade mode (top row y=0 falling row-by-row)
        if self.rng.random() < self.aimed_prob:
            offset = int(self.rng.integers(-1, 2))
            col = int(np.clip(self.agent_x + offset, 0, self.grid_size - 1))
        else:
            col = int(self.rng.integers(0, self.grid_size))

        occupied_top = {s.x for s in self.stones if s.y == 0}
        if col in occupied_top:
            free_cols = [c for c in range(self.grid_size) if c not in occupied_top]
            if not free_cols:
                return
            col = int(self.rng.choice(free_cols))

        self.stones.append(
            Stone(
                x=col,
                y=0,
                speed=1,
                ticks_left=1,
                max_ticks=1,
                kind=kind,
                variant=variant,
                uid=uid,
                wave_id=wid,
                threatened_ai=(col == self.agent_x),
            )
        )
        self._wave_remaining[wid] = 1
        self.total_stones_spawned += 1

    def step(self, action: int) -> Tuple[np.ndarray, float, bool, dict]:
        """Advance one simulation tick."""
        if self.done:
            return self.get_state(), 0.0, True, {"dodged": self.stones_dodged, "steps": self.steps}

        action = int(action)
        self.last_action = action
        self.recent_impacts = []
        dx, dy = ACTION_DELTAS[action]

        prev_x, prev_y = self.agent_x, self.agent_y
        new_x = int(np.clip(self.agent_x + dx, 0, self.grid_size - 1))
        new_y = int(np.clip(self.agent_y + dy, 0, self.grid_size - 1))
        hit_wall = (new_x == prev_x and new_y == prev_y and action != 0)
        self.agent_x, self.agent_y = new_x, new_y

        if self.drop_mode == "airdrop":
            return self._step_airdrop(action, hit_wall)
        return self._step_cascade(action, prev_x, prev_y, hit_wall)

    def _step_airdrop(self, action: int, hit_wall: bool) -> Tuple[np.ndarray, float, bool, dict]:
        collided = False
        remaining: List[Stone] = []
        dodged_this_step = 0
        waves_cleared_this_step = 0

        for stone in self.stones:
            stone.ticks_left -= 1
            if stone.ticks_left <= 0:
                hit_agent = (stone.x == self.agent_x and stone.y == self.agent_y)
                self.recent_impacts.append((stone.x, stone.y, stone.kind, stone.variant, hit_agent))
                if hit_agent:
                    collided = True
                elif stone.threatened_ai:
                    dodged_this_step += 1

                if stone.wave_id in self._wave_remaining:
                    self._wave_remaining[stone.wave_id] -= 1
                    if self._wave_remaining[stone.wave_id] <= 0:
                        del self._wave_remaining[stone.wave_id]
                        if not hit_agent:
                            waves_cleared_this_step += 1
            else:
                remaining.append(stone)

        self.stones = remaining
        if not collided:
            self.stones_dodged += dodged_this_step
            self.waves_survived += waves_cleared_this_step
        self.steps += 1

        if not collided and (self.steps % self.spawn_interval == 0):
            self._spawn_stone()

        if collided:
            self.done = True
            self.hit_pos = (self.agent_x, self.agent_y)
            reward = -10.0
            reason = "HIT by falling hazard (-10.0)"
        else:
            standing_danger = any(
                s.x == self.agent_x and s.y == self.agent_y and s.ticks_left <= 2
                for s in self.stones
            )
            reward = 0.12 + 0.35 * dodged_this_step + 0.15 * waves_cleared_this_step
            parts = ["+0.12 alive"]
            if dodged_this_step > 0:
                parts.append(f"+{0.35 * dodged_this_step:.2f} evaded")
            if waves_cleared_this_step > 0:
                parts.append(f"+{0.15 * waves_cleared_this_step:.2f} wave")
            if action != 0:
                reward -= self.move_penalty
                parts.append(f"-{self.move_penalty:.2f} move")
            if standing_danger:
                reward -= 0.08
                parts.append("-0.08 danger tile")
            if hit_wall:
                reward -= 0.05
                parts.append("-0.05 wall")
            reason = ", ".join(parts)

        self.last_reward = float(reward)
        self.episode_reward += float(reward)
        self.last_reward_reason = reason

        info = {
            "dodged": self.stones_dodged,
            "waves": self.waves_survived,
            "steps": self.steps,
            "stones_active": len(self.stones),
        }
        return self.get_state(), float(reward), self.done, info

    def _step_cascade(
        self, action: int, prev_x: int, prev_y: int, hit_wall: bool
    ) -> Tuple[np.ndarray, float, bool, dict]:
        collided = any(s.x == self.agent_x and s.y == self.agent_y for s in self.stones)

        remaining_stones: List[Stone] = []
        dodged_this_step = 0
        waves_cleared_this_step = 0
        for stone in self.stones:
            old_y = stone.y
            stone.y += stone.speed
            if stone.x == self.agent_x and stone.y == self.agent_y:
                collided = True
            elif stone.x == prev_x and old_y == self.agent_y and stone.y == prev_y:
                collided = True

            if stone.y < self.grid_size:
                remaining_stones.append(stone)
            else:
                if stone.threatened_ai:
                    dodged_this_step += 1
                waves_cleared_this_step += 1

        self.stones = remaining_stones
        if not collided:
            self.stones_dodged += dodged_this_step
            self.waves_survived += waves_cleared_this_step
        self.steps += 1

        if not collided and (self.steps % self.spawn_interval == 0):
            self._spawn_stone()
            if any(s.x == self.agent_x and s.y == self.agent_y for s in self.stones):
                collided = True

        if collided:
            self.done = True
            self.hit_pos = (self.agent_x, self.agent_y)
            reward = -10.0
            reason = "HIT by falling hazard (-10.0)"
        else:
            reward = 0.12 + 0.25 * dodged_this_step + 0.10 * waves_cleared_this_step
            parts = ["+0.12 alive"]
            if dodged_this_step > 0:
                parts.append(f"+{0.25 * dodged_this_step:.2f} evaded")
            if waves_cleared_this_step > 0:
                parts.append(f"+{0.10 * waves_cleared_this_step:.2f} wave")
            if action != 0:
                reward -= self.move_penalty
                parts.append(f"-{self.move_penalty:.2f} move")
            if hit_wall:
                reward -= 0.05
                parts.append("-0.05 wall")
            reason = ", ".join(parts)

        self.last_reward = float(reward)
        self.episode_reward += float(reward)
        self.last_reward_reason = reason

        info = {
            "dodged": self.stones_dodged,
            "waves": self.waves_survived,
            "steps": self.steps,
            "stones_active": len(self.stones),
        }
        return self.get_state(), float(reward), self.done, info

    def get_state(self) -> np.ndarray:
        """Build a compact 71-dim translation-friendly feature vector for the neural network."""
        n = self.grid_size

        if self.drop_mode == "airdrop":
            # Map (x, y) -> minimum ticks_left on that target tile
            target_urgency: Dict[Tuple[int, int], float] = {}
            target_ticks: Dict[Tuple[int, int], int] = {}
            for s in self.stones:
                key = (s.x, s.y)
                urg = 1.0 / max(1, s.ticks_left)
                if key not in target_urgency or urg > target_urgency[key]:
                    target_urgency[key] = urg
                    target_ticks[key] = s.ticks_left

            patch = np.zeros((7, 7), dtype=np.float32)
            for dy in range(-3, 4):
                for dx in range(-3, 4):
                    gx = self.agent_x + dx
                    gy = self.agent_y + dy
                    if gx < 0 or gx >= n or gy < 0 or gy >= n:
                        patch[dy + 3, dx + 3] = -1.0
                    elif (gx, gy) in target_urgency:
                        patch[dy + 3, dx + 3] = target_urgency[(gx, gy)]

            norm_pos = np.array(
                [self.agent_x / max(1, n - 1), self.agent_y / max(1, n - 1)],
                dtype=np.float32,
            )
            wall_flags = np.array(
                [
                    1.0 if self.agent_y == 0 else 0.0,
                    1.0 if self.agent_y == n - 1 else 0.0,
                    1.0 if self.agent_x == 0 else 0.0,
                    1.0 if self.agent_x == n - 1 else 0.0,
                ],
                dtype=np.float32,
            )

            action_features = np.zeros(10, dtype=np.float32)
            for i, (dx, dy) in enumerate(ACTION_DELTAS):
                tx = int(np.clip(self.agent_x + dx, 0, n - 1))
                ty = int(np.clip(self.agent_y + dy, 0, n - 1))
                ticks = target_ticks.get((tx, ty), 999)
                will_hit = 1.0 if ticks <= 1 else 0.0
                urg = target_urgency.get((tx, ty), 0.0)
                action_features[2 * i] = will_hit
                action_features[2 * i + 1] = urg

            # 3 closest / most urgent hazards
            rel_stones: List[Tuple[float, float, float]] = []
            for s in self.stones:
                dx_s = (s.x - self.agent_x) / float(n)
                dy_s = (s.y - self.agent_y) / float(n)
                dist2 = dx_s * dx_s + dy_s * dy_s + 0.05 * s.ticks_left
                rel_stones.append((dist2, dx_s, dy_s))
            rel_stones.sort(key=lambda t: t[0])

            nearest = np.zeros(6, dtype=np.float32)
            for idx in range(min(3, len(rel_stones))):
                nearest[2 * idx] = rel_stones[idx][1]
                nearest[2 * idx + 1] = rel_stones[idx][2]

            return np.concatenate([patch.ravel(), norm_pos, wall_flags, action_features, nearest])

        # Cascade feature extraction
        stone_set = {(s.x, s.y) for s in self.stones}
        patch = np.zeros((7, 7), dtype=np.float32)
        for dy in range(-3, 4):
            for dx in range(-3, 4):
                gx = self.agent_x + dx
                gy = self.agent_y + dy
                if gx < 0 or gx >= n or gy < 0 or gy >= n:
                    patch[dy + 3, dx + 3] = -1.0
                elif (gx, gy) in stone_set:
                    patch[dy + 3, dx + 3] = 1.0

        norm_pos = np.array(
            [self.agent_x / max(1, n - 1), self.agent_y / max(1, n - 1)],
            dtype=np.float32,
        )
        wall_flags = np.array(
            [
                1.0 if self.agent_y == 0 else 0.0,
                1.0 if self.agent_y == n - 1 else 0.0,
                1.0 if self.agent_x == 0 else 0.0,
                1.0 if self.agent_x == n - 1 else 0.0,
            ],
            dtype=np.float32,
        )

        action_features = np.zeros(10, dtype=np.float32)
        for i, (dx, dy) in enumerate(ACTION_DELTAS):
            tx = int(np.clip(self.agent_x + dx, 0, n - 1))
            ty = int(np.clip(self.agent_y + dy, 0, n - 1))
            will_hit = 1.0 if ((tx, ty) in stone_set or (tx, ty - 1) in stone_set) else 0.0
            min_dist = float(n)
            for s in self.stones:
                if s.x == tx and s.y <= ty:
                    d = ty - s.y
                    if d < min_dist:
                        min_dist = float(d)
            closeness = 1.0 - (min_dist / float(n))
            action_features[2 * i] = will_hit
            action_features[2 * i + 1] = closeness

        rel_stones = []
        for s in self.stones:
            dx_s = (s.x - self.agent_x) / float(n)
            dy_s = (s.y - self.agent_y) / float(n)
            dist2 = dx_s * dx_s + dy_s * dy_s
            rel_stones.append((dist2, dx_s, dy_s))
        rel_stones.sort(key=lambda t: t[0])

        nearest = np.zeros(6, dtype=np.float32)
        for idx in range(min(3, len(rel_stones))):
            nearest[2 * idx] = rel_stones[idx][1]
            nearest[2 * idx + 1] = rel_stones[idx][2]

        return np.concatenate([patch.ravel(), norm_pos, wall_flags, action_features, nearest])
