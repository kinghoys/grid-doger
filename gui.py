"""Interactive Tkinter GUI for training and watching the from-scratch Grid Dodger AI."""

from __future__ import annotations

import tkinter as tk
from tkinter import filedialog, messagebox, ttk
from collections import deque
from pathlib import Path
from typing import Deque, List, Optional
import numpy as np

from agent import DQNAgent
from env import ACTIONS, GridDodgerEnv


BG_DARK = "#0f141e"
BG_PANEL = "#171f2e"
BG_CARD = "#1e293b"
BORDER_SUBTLE = "#2b3950"
TEXT_PRIMARY = "#f1f5f9"
TEXT_MUTED = "#94a3b8"
ACCENT_CYAN = "#38bdf8"
ACCENT_GREEN = "#34d399"
ACCENT_AMBER = "#fbbf24"
ACCENT_RED = "#f87171"
GRID_EMPTY = "#131a26"
GRID_LINE = "#233046"


SPEED_PRESETS = [
    ("1x Visual", 110, 1),
    ("3x Fast", 40, 1),
    ("15x Burst", 30, 15),
    ("60x Turbo", 25, 60),
    ("200x Hyper", 20, 200),
]


class GridDodgerApp:
    """Tkinter training dashboard and live 16x16 arena visualization."""

    def __init__(self, root: tk.Tk) -> None:
        self.root = root
        self.root.title("Grid Dodger AI — Built From Scratch (NumPy Double-DQN)")
        self.root.configure(bg=BG_DARK)
        self.root.minsize(1060, 700)

        self.grid_size = 16
        self.spawn_interval = 2
        self.aimed_prob = 0.45

        self.env = GridDodgerEnv(
            grid_size=self.grid_size,
            spawn_interval=self.spawn_interval,
            aimed_prob=self.aimed_prob,
        )
        self.agent = DQNAgent(
            state_dim=self.env.state_dim,
            action_dim=self.env.action_dim,
        )
        self.state = self.env.reset()
        self.current_q = self.agent.predict_q(self.state)

        # Modes: "paused", "train", "eval", "human"
        self.mode = "paused"
        self.speed_idx = 0
        self.episode = 1
        self.best_dodged = 0
        self.best_steps = 0
        self.dodged_history: List[int] = []
        self.steps_history: List[int] = []
        self.recent_dodged: Deque[int] = deque(maxlen=20)
        self.loss_history: Deque[float] = deque(maxlen=200)
        self.flash_hit_frames = 0
        self._after_id: Optional[str] = None

        self._build_styles()
        self._build_ui()
        self._bind_keys()
        self._render_all()

    def _build_styles(self) -> None:
        style = ttk.Style()
        style.theme_use("clam")
        style.configure("TFrame", background=BG_DARK)
        style.configure("Panel.TFrame", background=BG_PANEL)
        style.configure("Card.TFrame", background=BG_CARD)
        style.configure("TLabel", background=BG_PANEL, foreground=TEXT_PRIMARY, font=("Segoe UI", 10))
        style.configure("Header.TLabel", background=BG_DARK, foreground=TEXT_PRIMARY, font=("Segoe UI", 15, "bold"))
        style.configure("CardTitle.TLabel", background=BG_CARD, foreground=ACCENT_CYAN, font=("Segoe UI", 10, "bold"))
        style.configure("Stat.TLabel", background=BG_CARD, foreground=TEXT_PRIMARY, font=("Consolas", 10))
        style.configure("Muted.TLabel", background=BG_PANEL, foreground=TEXT_MUTED, font=("Segoe UI", 9))

    def _build_ui(self) -> None:
        container = tk.Frame(self.root, bg=BG_DARK, padx=14, pady=12)
        container.pack(fill=tk.BOTH, expand=True)

        # Top header bar
        top_bar = tk.Frame(container, bg=BG_DARK)
        top_bar.pack(fill=tk.X, pady=(0, 10))

        tk.Label(
            top_bar,
            text="Grid Dodger AI  •  Pure NumPy Double-DQN From Scratch",
            bg=BG_DARK,
            fg=TEXT_PRIMARY,
            font=("Segoe UI", 15, "bold"),
        ).pack(side=tk.LEFT)

        self.mode_badge = tk.Label(
            top_bar,
            text="PAUSED",
            bg=BG_CARD,
            fg=ACCENT_AMBER,
            font=("Consolas", 10, "bold"),
            padx=12,
            pady=4,
            relief=tk.FLAT,
        )
        self.mode_badge.pack(side=tk.RIGHT)

        # Main split: Left (Arena + HUD) | Right (Controls + Charts)
        body = tk.Frame(container, bg=BG_DARK)
        body.pack(fill=tk.BOTH, expand=True)

        left_col = tk.Frame(body, bg=BG_DARK)
        left_col.pack(side=tk.LEFT, fill=tk.BOTH, expand=False, padx=(0, 14))

        self.canvas_size = 512
        self.grid_canvas = tk.Canvas(
            left_col,
            width=self.canvas_size,
            height=self.canvas_size,
            bg=GRID_EMPTY,
            highlightthickness=2,
            highlightbackground=BORDER_SUBTLE,
        )
        self.grid_canvas.pack()

        # Legend & live episode HUD under grid
        hud_frame = tk.Frame(left_col, bg=BG_CARD, padx=12, pady=10, highlightthickness=1, highlightbackground=BORDER_SUBTLE)
        hud_frame.pack(fill=tk.X, pady=(10, 0))

        self.hud_labels = {}
        hud_items = [
            ("episode", "Episode: 1"),
            ("step", "Step: 0"),
            ("dodged", "Dodged: 0"),
            ("best", "Best Dodged: 0"),
            ("avg", "Avg (20): 0.0"),
            ("eps", "Epsilon: 1.00"),
            ("loss", "Loss: 0.0000"),
            ("buffer", "Replay: 0"),
        ]
        for idx, (key, default_text) in enumerate(hud_items):
            lbl = tk.Label(
                hud_frame,
                text=default_text,
                bg=BG_CARD,
                fg=TEXT_PRIMARY,
                font=("Consolas", 10),
                anchor="w",
            )
            lbl.grid(row=idx // 2, column=idx % 2, sticky="ew", padx=6, pady=2)
            self.hud_labels[key] = lbl
        hud_frame.columnconfigure(0, weight=1)
        hud_frame.columnconfigure(1, weight=1)

        legend = tk.Label(
            left_col,
            text="Blue Bot = AI Agent   |   Red Stones = Falling Hazards (dodge!)   |   Human mode: WASD / Arrows / Space",
            bg=BG_DARK,
            fg=TEXT_MUTED,
            font=("Segoe UI", 9),
        )
        legend.pack(anchor="w", pady=(8, 0))

        # Right Column: Controls, Sliders, Q-Values, Learning Curve
        right_col = tk.Frame(body, bg=BG_PANEL, padx=12, pady=12, highlightthickness=1, highlightbackground=BORDER_SUBTLE)
        right_col.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)

        self._build_controls(right_col)
        self._build_q_inspector(right_col)
        self._build_chart(right_col)

    def _make_btn(self, parent: tk.Widget, text: str, cmd, bg: str = BG_CARD, fg: str = TEXT_PRIMARY) -> tk.Button:
        return tk.Button(
            parent,
            text=text,
            command=cmd,
            bg=bg,
            fg=fg,
            activebackground=BORDER_SUBTLE,
            activeforeground=TEXT_PRIMARY,
            font=("Segoe UI", 9, "bold"),
            relief=tk.FLAT,
            padx=10,
            pady=6,
            cursor="hand2",
        )

    def _build_controls(self, parent: tk.Frame) -> None:
        ctrl_card = tk.Frame(parent, bg=BG_CARD, padx=10, pady=10, highlightthickness=1, highlightbackground=BORDER_SUBTLE)
        ctrl_card.pack(fill=tk.X, pady=(0, 10))

        tk.Label(
            ctrl_card,
            text="Training & Arena Controls",
            bg=BG_CARD,
            fg=ACCENT_CYAN,
            font=("Segoe UI", 10, "bold"),
        ).pack(anchor="w", pady=(0, 8))

        btn_row1 = tk.Frame(ctrl_card, bg=BG_CARD)
        btn_row1.pack(fill=tk.X, pady=(0, 6))

        self.train_btn = self._make_btn(btn_row1, "Start Training", self.toggle_training, bg="#0369a1")
        self.train_btn.pack(side=tk.LEFT, fill=tk.X, expand=True, padx=(0, 5))

        self.eval_btn = self._make_btn(btn_row1, "Watch AI (Eval)", self.toggle_eval, bg="#047857")
        self.eval_btn.pack(side=tk.LEFT, fill=tk.X, expand=True, padx=(0, 5))

        self.human_btn = self._make_btn(btn_row1, "Human Play", self.toggle_human, bg="#6d28d9")
        self.human_btn.pack(side=tk.LEFT, fill=tk.X, expand=True)

        btn_row2 = tk.Frame(ctrl_card, bg=BG_CARD)
        btn_row2.pack(fill=tk.X, pady=(0, 8))

        self._make_btn(btn_row2, "Step Once", self.step_once, bg="#334155").pack(side=tk.LEFT, fill=tk.X, expand=True, padx=(0, 5))
        self._make_btn(btn_row2, "Reset Model", self.reset_model, bg="#7f1d1d").pack(side=tk.LEFT, fill=tk.X, expand=True, padx=(0, 5))
        self._make_btn(btn_row2, "Save", self.save_model, bg="#334155").pack(side=tk.LEFT, fill=tk.X, expand=True, padx=(0, 5))
        self._make_btn(btn_row2, "Load", self.load_model, bg="#334155").pack(side=tk.LEFT, fill=tk.X, expand=True)

        # Speed selector
        speed_row = tk.Frame(ctrl_card, bg=BG_CARD)
        speed_row.pack(fill=tk.X, pady=(2, 4))
        tk.Label(speed_row, text="Speed:", bg=BG_CARD, fg=TEXT_MUTED, font=("Segoe UI", 9), width=14, anchor="w").pack(side=tk.LEFT)
        self.speed_label = tk.Label(speed_row, text=SPEED_PRESETS[0][0], bg=BG_CARD, fg=ACCENT_AMBER, font=("Consolas", 9, "bold"), width=12, anchor="e")
        self.speed_label.pack(side=tk.RIGHT)
        self.speed_scale = tk.Scale(
            speed_row,
            from_=0,
            to=len(SPEED_PRESETS) - 1,
            orient=tk.HORIZONTAL,
            showvalue=False,
            bg=BG_CARD,
            fg=TEXT_PRIMARY,
            troughcolor=BG_DARK,
            highlightthickness=0,
            command=self._on_speed_change,
        )
        self.speed_scale.set(0)
        self.speed_scale.pack(side=tk.LEFT, fill=tk.X, expand=True, padx=6)

        # Stone drop interval slider
        drop_row = tk.Frame(ctrl_card, bg=BG_CARD)
        drop_row.pack(fill=tk.X, pady=2)
        tk.Label(drop_row, text="Drop Interval:", bg=BG_CARD, fg=TEXT_MUTED, font=("Segoe UI", 9), width=14, anchor="w").pack(side=tk.LEFT)
        self.drop_val_lbl = tk.Label(drop_row, text="Every 2 ticks", bg=BG_CARD, fg=TEXT_PRIMARY, font=("Consolas", 9), width=14, anchor="e")
        self.drop_val_lbl.pack(side=tk.RIGHT)
        self.drop_scale = tk.Scale(
            drop_row,
            from_=1,
            to=5,
            orient=tk.HORIZONTAL,
            showvalue=False,
            bg=BG_CARD,
            troughcolor=BG_DARK,
            highlightthickness=0,
            command=self._on_drop_change,
        )
        self.drop_scale.set(self.spawn_interval)
        self.drop_scale.pack(side=tk.LEFT, fill=tk.X, expand=True, padx=6)

        # Aimed stones ratio + Grid Size selector
        extra_row = tk.Frame(ctrl_card, bg=BG_CARD)
        extra_row.pack(fill=tk.X, pady=(4, 0))

        tk.Label(extra_row, text="Aimed Stones:", bg=BG_CARD, fg=TEXT_MUTED, font=("Segoe UI", 9), width=14, anchor="w").pack(side=tk.LEFT)
        self.aim_val_lbl = tk.Label(extra_row, text="45%", bg=BG_CARD, fg=TEXT_PRIMARY, font=("Consolas", 9), width=5, anchor="e")
        self.aim_val_lbl.pack(side=tk.LEFT)
        self.aim_scale = tk.Scale(
            extra_row,
            from_=0,
            to=80,
            resolution=5,
            orient=tk.HORIZONTAL,
            showvalue=False,
            bg=BG_CARD,
            troughcolor=BG_DARK,
            highlightthickness=0,
            command=self._on_aim_change,
        )
        self.aim_scale.set(int(self.aimed_prob * 100))
        self.aim_scale.pack(side=tk.LEFT, fill=tk.X, expand=True, padx=(6, 12))

        tk.Label(extra_row, text="Grid:", bg=BG_CARD, fg=TEXT_MUTED, font=("Segoe UI", 9)).pack(side=tk.LEFT)
        self.grid_var = tk.StringVar(value="16x16")
        grid_menu = ttk.Combobox(
            extra_row,
            textvariable=self.grid_var,
            values=["12x12", "16x16", "20x20"],
            state="readonly",
            width=7,
        )
        grid_menu.pack(side=tk.LEFT, padx=(6, 0))
        grid_menu.bind("<<ComboboxSelected>>", self._on_grid_change)

    def _build_q_inspector(self, parent: tk.Frame) -> None:
        q_card = tk.Frame(parent, bg=BG_CARD, padx=10, pady=8, highlightthickness=1, highlightbackground=BORDER_SUBTLE)
        q_card.pack(fill=tk.X, pady=(0, 10))

        tk.Label(
            q_card,
            text="Live Model Q-Values (What the AI Thinks Each Move Is Worth)",
            bg=BG_CARD,
            fg=ACCENT_CYAN,
            font=("Segoe UI", 10, "bold"),
        ).pack(anchor="w", pady=(0, 6))

        self.q_canvas = tk.Canvas(q_card, height=118, bg=BG_DARK, highlightthickness=0)
        self.q_canvas.pack(fill=tk.X)

    def _build_chart(self, parent: tk.Frame) -> None:
        chart_card = tk.Frame(parent, bg=BG_CARD, padx=10, pady=8, highlightthickness=1, highlightbackground=BORDER_SUBTLE)
        chart_card.pack(fill=tk.BOTH, expand=True)

        tk.Label(
            chart_card,
            text="Learning Curve — Stones Dodged Per Episode (Green = 20-Ep Moving Avg)",
            bg=BG_CARD,
            fg=ACCENT_CYAN,
            font=("Segoe UI", 10, "bold"),
        ).pack(anchor="w", pady=(0, 6))

        self.chart_canvas = tk.Canvas(chart_card, height=220, bg=BG_DARK, highlightthickness=0)
        self.chart_canvas.pack(fill=tk.BOTH, expand=True)

    def _bind_keys(self) -> None:
        key_map = {
            "<space>": 0,
            "<Up>": 1, "w": 1, "W": 1,
            "<Down>": 2, "s": 2, "S": 2,
            "<Left>": 3, "a": 3, "A": 3,
            "<Right>": 4, "d": 4, "D": 4,
        }
        for key, action in key_map.items():
            self.root.bind(key, lambda _e, a=action: self._on_human_key(a))

    def _on_human_key(self, action: int) -> None:
        if self.mode != "human":
            return
        self._advance_single_step(forced_action=action, train=False)
        self._render_all()

    def _on_speed_change(self, val: str) -> None:
        self.speed_idx = int(float(val))
        self.speed_label.config(text=SPEED_PRESETS[self.speed_idx][0])

    def _on_drop_change(self, val: str) -> None:
        self.spawn_interval = int(float(val))
        self.env.spawn_interval = self.spawn_interval
        unit = "tick" if self.spawn_interval == 1 else "ticks"
        self.drop_val_lbl.config(text=f"Every {self.spawn_interval} {unit}")

    def _on_aim_change(self, val: str) -> None:
        pct = int(float(val))
        self.aimed_prob = pct / 100.0
        self.env.aimed_prob = self.aimed_prob
        self.aim_val_lbl.config(text=f"{pct}%")

    def _on_grid_change(self, _event=None) -> None:
        size = int(self.grid_var.get().split("x")[0])
        if size != self.grid_size:
            self.grid_size = size
            self.env = GridDodgerEnv(
                grid_size=self.grid_size,
                spawn_interval=self.spawn_interval,
                aimed_prob=self.aimed_prob,
            )
            self.state = self.env.reset()
            self.current_q = self.agent.predict_q(self.state)
            self._render_all()

    def _cancel_loop(self) -> None:
        if self._after_id is not None:
            self.root.after_cancel(self._after_id)
            self._after_id = None

    def _set_mode(self, new_mode: str) -> None:
        self._cancel_loop()
        self.mode = new_mode

        if new_mode == "train":
            self.train_btn.config(text="Pause Training", bg="#b45309")
            self.eval_btn.config(text="Watch AI (Eval)", bg="#047857")
            self.human_btn.config(text="Human Play", bg="#6d28d9")
            self.mode_badge.config(text="TRAINING", fg=ACCENT_CYAN)
            self._schedule_tick()
        elif new_mode == "eval":
            self.train_btn.config(text="Start Training", bg="#0369a1")
            self.eval_btn.config(text="Stop Watching", bg="#b45309")
            self.human_btn.config(text="Human Play", bg="#6d28d9")
            self.mode_badge.config(text="EVAL (NO RANDOM)", fg=ACCENT_GREEN)
            self._schedule_tick()
        elif new_mode == "human":
            self.train_btn.config(text="Start Training", bg="#0369a1")
            self.eval_btn.config(text="Watch AI (Eval)", bg="#047857")
            self.human_btn.config(text="Exit Human Play", bg="#b45309")
            self.mode_badge.config(text="HUMAN PLAY", fg="#c084fc")
            self.state = self.env.reset()
            self.current_q = self.agent.predict_q(self.state)
            self._render_all()
        else:
            self.train_btn.config(text="Start Training", bg="#0369a1")
            self.eval_btn.config(text="Watch AI (Eval)", bg="#047857")
            self.human_btn.config(text="Human Play", bg="#6d28d9")
            self.mode_badge.config(text="PAUSED", fg=ACCENT_AMBER)

    def toggle_training(self) -> None:
        self._set_mode("paused" if self.mode == "train" else "train")

    def toggle_eval(self) -> None:
        self._set_mode("paused" if self.mode == "eval" else "eval")

    def toggle_human(self) -> None:
        self._set_mode("paused" if self.mode == "human" else "human")

    def step_once(self) -> None:
        if self.mode in ("train", "eval"):
            self._set_mode("paused")
        self._advance_single_step(forced_action=None, train=False)
        self._render_all()

    def reset_model(self) -> None:
        self._set_mode("paused")
        self.agent = DQNAgent(
            state_dim=self.env.state_dim,
            action_dim=self.env.action_dim,
        )
        self.episode = 1
        self.best_dodged = 0
        self.best_steps = 0
        self.dodged_history.clear()
        self.steps_history.clear()
        self.recent_dodged.clear()
        self.loss_history.clear()
        self.state = self.env.reset()
        self.current_q = self.agent.predict_q(self.state)
        self._render_all()

    def save_model(self) -> None:
        was_mode = self.mode
        self._set_mode("paused")
        default_dir = Path(__file__).resolve().parent / "checkpoints"
        default_dir.mkdir(exist_ok=True)
        path = filedialog.asksaveasfilename(
            initialdir=str(default_dir),
            initialfile="grid_dodger_dqn.npz",
            defaultextension=".npz",
            filetypes=[("NumPy Archive", "*.npz")],
        )
        if path:
            self.agent.save(
                path,
                metadata={
                    "episode": self.episode,
                    "best_dodged": self.best_dodged,
                    "grid_size": self.grid_size,
                },
            )
            messagebox.showinfo("Saved", f"Model saved to:\n{path}")
        if was_mode in ("train", "eval"):
            self._set_mode(was_mode)

    def load_model(self) -> None:
        self._set_mode("paused")
        default_dir = Path(__file__).resolve().parent / "checkpoints"
        path = filedialog.askopenfilename(
            initialdir=str(default_dir if default_dir.exists() else Path(__file__).resolve().parent),
            filetypes=[("NumPy Archive", "*.npz")],
        )
        if path:
            try:
                meta = self.agent.load(path)
                self.episode = int(meta.get("episode", self.episode))
                self.best_dodged = int(meta.get("best_dodged", self.best_dodged))
                self.state = self.env.reset()
                self.current_q = self.agent.predict_q(self.state)
                self._render_all()
                messagebox.showinfo("Loaded", f"Loaded model from:\n{path}")
            except Exception as exc:
                messagebox.showerror("Load Error", str(exc))

    def _schedule_tick(self) -> None:
        _, delay_ms, _ = SPEED_PRESETS[self.speed_idx]
        self._after_id = self.root.after(delay_ms, self._tick)

    def _tick(self) -> None:
        if self.mode not in ("train", "eval"):
            return

        _, _, steps_per_frame = SPEED_PRESETS[self.speed_idx]
        is_train = self.mode == "train"
        # In eval mode, always run 1 step per frame so user can watch smoothly
        burst = steps_per_frame if is_train else 1

        if self.flash_hit_frames > 0 and burst == 1:
            self.flash_hit_frames -= 1
            if self.flash_hit_frames == 0:
                self.state = self.env.reset()
                self.current_q = self.agent.predict_q(self.state)
            self._render_all()
            self._schedule_tick()
            return

        for _ in range(burst):
            self._advance_single_step(forced_action=None, train=is_train)
            # In visual 1x/3x mode, pause briefly on hit to show collision clearly
            if self.env.done and burst == 1:
                self.flash_hit_frames = 4
                break

        self._render_all()
        self._schedule_tick()

    def _advance_single_step(self, forced_action: Optional[int], train: bool) -> None:
        if self.env.done:
            self.state = self.env.reset()

        if forced_action is not None:
            action = forced_action
            q_vals = self.agent.predict_q(self.state)
        else:
            action, q_vals = self.agent.select_action(self.state, greedy=(not train))

        self.current_q = q_vals
        next_state, reward, done, info = self.env.step(action)
        max_episode_steps = 400
        truncated = (not done) and (info["steps"] >= max_episode_steps)

        if train:
            # Keep done=False on time-limit truncation so Q-targets still bootstrap future survival
            self.agent.store_transition(self.state, action, reward, next_state, done)
            loss = self.agent.train_step()
            if loss is not None:
                self.loss_history.append(loss)

        self.state = next_state

        if done or truncated:
            dodged = info["dodged"]
            steps = info["steps"]
            if train:
                self.episode += 1
                self.dodged_history.append(dodged)
                self.steps_history.append(steps)
                self.recent_dodged.append(dodged)
                self.best_dodged = max(self.best_dodged, dodged)
                self.best_steps = max(self.best_steps, steps)
                self.agent.end_episode()
            # In burst mode (>1 step per frame) or truncation, immediately reset for next episode
            _, _, steps_per_frame = SPEED_PRESETS[self.speed_idx]
            if truncated or (train and steps_per_frame > 1) or self.mode == "human":
                self.state = self.env.reset()
                self.current_q = self.agent.predict_q(self.state)

    def _render_all(self) -> None:
        self._render_grid()
        self._render_hud()
        self._render_q_bars()
        self._render_chart()

    def _render_grid(self) -> None:
        c = self.grid_canvas
        c.delete("all")
        n = self.env.grid_size
        cell = self.canvas_size / float(n)

        # Highlight columns that currently contain a falling stone above the AI
        danger_cols = {s.x for s in self.env.stones if s.y <= self.env.agent_y}
        for col in danger_cols:
            x0 = col * cell
            c.create_rectangle(x0, 0, x0 + cell, self.canvas_size, fill="#1f1722", outline="")

        # Draw grid lines
        for i in range(n + 1):
            pos = i * cell
            c.create_line(pos, 0, pos, self.canvas_size, fill=GRID_LINE)
            c.create_line(0, pos, self.canvas_size, pos, fill=GRID_LINE)

        # Draw falling stones + subtle motion trail
        pad = max(2.0, cell * 0.14)
        for stone in self.env.stones:
            x0 = stone.x * cell + pad
            y0 = stone.y * cell + pad
            x1 = (stone.x + 1) * cell - pad
            y1 = (stone.y + 1) * cell - pad

            # Faint trail on cell above
            if stone.y > 0:
                c.create_rectangle(
                    stone.x * cell + cell * 0.3,
                    (stone.y - 1) * cell + cell * 0.25,
                    (stone.x + 1) * cell - cell * 0.3,
                    stone.y * cell,
                    fill="#4c1d24",
                    outline="",
                )

            # Stone body (faceted octagon-like rock)
            cx = (x0 + x1) * 0.5
            cy = (y0 + y1) * 0.5
            rx = (x1 - x0) * 0.5
            ry = (y1 - y0) * 0.5
            pts = [
                cx - rx * 0.55, y0,
                cx + rx * 0.55, y0,
                x1, cy - ry * 0.45,
                x1, cy + ry * 0.5,
                cx + rx * 0.45, y1,
                cx - rx * 0.5, y1,
                x0, cy + ry * 0.45,
                x0, cy - ry * 0.45,
            ]
            c.create_polygon(pts, fill="#ef4444", outline="#fca5a5", width=1.5)
            # Highlight facet
            c.create_oval(
                cx - rx * 0.35, cy - ry * 0.35,
                cx + rx * 0.05, cy + ry * 0.05,
                fill="#fca5a5", outline="",
            )

        # Draw AI Agent
        ax0 = self.env.agent_x * cell + pad * 0.8
        ay0 = self.env.agent_y * cell + pad * 0.8
        ax1 = (self.env.agent_x + 1) * cell - pad * 0.8
        ay1 = (self.env.agent_y + 1) * cell - pad * 0.8

        if self.env.done:
            c.create_rectangle(ax0, ay0, ax1, ay1, fill="#991b1b", outline="#fecaca", width=2)
            c.create_line(ax0 + 4, ay0 + 4, ax1 - 4, ay1 - 4, fill="#ffffff", width=2)
            c.create_line(ax1 - 4, ay0 + 4, ax0 + 4, ay1 - 4, fill="#ffffff", width=2)
        else:
            c.create_rectangle(ax0, ay0, ax1, ay1, fill="#0284c7", outline=ACCENT_CYAN, width=2)
            # Cute bot eyes
            ew = max(2.0, cell * 0.12)
            cy = (ay0 + ay1) * 0.48
            cx = (ax0 + ax1) * 0.5
            eye_sep = cell * 0.16
            c.create_oval(cx - eye_sep - ew * 0.5, cy - ew * 0.5, cx - eye_sep + ew * 0.5, cy + ew * 0.5, fill="#f8fafc", outline="")
            c.create_oval(cx + eye_sep - ew * 0.5, cy - ew * 0.5, cx + eye_sep + ew * 0.5, cy + ew * 0.5, fill="#f8fafc", outline="")

    def _render_hud(self) -> None:
        avg_dodged = float(np.mean(self.recent_dodged)) if self.recent_dodged else 0.0
        self.hud_labels["episode"].config(text=f"Episode: {self.episode}")
        self.hud_labels["step"].config(text=f"Step: {self.env.steps}")
        self.hud_labels["dodged"].config(text=f"Dodged: {self.env.stones_dodged}")
        self.hud_labels["best"].config(text=f"Best Dodged: {self.best_dodged}")
        self.hud_labels["avg"].config(text=f"Avg (20): {avg_dodged:.1f}")
        self.hud_labels["eps"].config(text=f"Epsilon: {self.agent.epsilon:.2f}")
        self.hud_labels["loss"].config(text=f"Loss: {self.agent.last_loss:.4f}")
        self.hud_labels["buffer"].config(text=f"Replay: {self.agent.replay.size}")

    def _render_q_bars(self) -> None:
        c = self.q_canvas
        c.delete("all")
        w = max(320, c.winfo_width())
        h = max(110, c.winfo_height())

        q = self.current_q
        best_idx = int(np.argmax(q))
        max_abs = max(1.0, float(np.max(np.abs(q))))

        row_h = h / len(ACTIONS)
        center_x = w * 0.55
        max_bar_w = w * 0.32

        c.create_line(center_x, 4, center_x, h - 4, fill=BORDER_SUBTLE)

        for i, name in enumerate(ACTIONS):
            y_mid = (i + 0.5) * row_h
            val = float(q[i])
            is_best = i == best_idx
            label_col = ACCENT_GREEN if is_best else TEXT_MUTED

            c.create_text(10, y_mid, text=f"{name:<5}", anchor="w", fill=label_col, font=("Consolas", 9, "bold" if is_best else "normal"))
            bar_len = (val / max_abs) * max_bar_w
            color = ACCENT_GREEN if (val >= 0 and is_best) else (ACCENT_CYAN if val >= 0 else ACCENT_RED)
            x_start = center_x
            x_end = center_x + bar_len
            c.create_rectangle(
                min(x_start, x_end),
                y_mid - 6,
                max(x_start, x_end),
                y_mid + 6,
                fill=color,
                outline="",
            )
            c.create_text(w - 8, y_mid, text=f"{val:+.2f}", anchor="e", fill=label_col, font=("Consolas", 9))

    def _render_chart(self) -> None:
        c = self.chart_canvas
        c.delete("all")
        w = max(340, c.winfo_width())
        h = max(160, c.winfo_height())

        pad_l, pad_r, pad_t, pad_b = 38, 12, 12, 22
        plot_w = max(10, w - pad_l - pad_r)
        plot_h = max(10, h - pad_t - pad_b)

        # Axes
        c.create_line(pad_l, pad_t, pad_l, h - pad_b, fill=BORDER_SUBTLE)
        c.create_line(pad_l, h - pad_b, w - pad_r, h - pad_b, fill=BORDER_SUBTLE)

        if not self.dodged_history:
            c.create_text(
                w * 0.5,
                h * 0.5,
                text="Press 'Start Training' (try 60x Turbo!) to watch the AI learn.",
                fill=TEXT_MUTED,
                font=("Segoe UI", 9),
            )
            return

        # Keep last 250 episodes in view for clarity
        data = self.dodged_history[-250:]
        max_y = max(5, max(data))

        # Horizontal grid lines
        for frac in (0.25, 0.5, 0.75, 1.0):
            yy = h - pad_b - frac * plot_h
            c.create_line(pad_l, yy, w - pad_r, yy, fill="#1b2434", dash=(2, 4))
            c.create_text(pad_l - 4, yy, text=str(int(round(frac * max_y))), anchor="e", fill=TEXT_MUTED, font=("Consolas", 8))

        n = len(data)
        raw_pts: List[float] = []
        avg_pts: List[float] = []
        for idx, val in enumerate(data):
            x = pad_l + (idx / max(1, n - 1)) * plot_w
            y = h - pad_b - (val / max_y) * plot_h
            raw_pts.extend([x, y])

            win_start = max(0, idx - 19)
            avg_val = sum(data[win_start : idx + 1]) / float(idx - win_start + 1)
            y_avg = h - pad_b - (avg_val / max_y) * plot_h
            avg_pts.extend([x, y_avg])

        if len(raw_pts) >= 4:
            c.create_line(*raw_pts, fill="#3b82f6", width=1)
            c.create_line(*avg_pts, fill=ACCENT_GREEN, width=2.5)
        elif len(raw_pts) == 2:
            x, y = raw_pts
            c.create_oval(x - 3, y - 3, x + 3, y + 3, fill=ACCENT_GREEN, outline="")

        c.create_text(pad_l + 4, h - 8, text=f"Ep {max(1, len(self.dodged_history) - n + 1)}", anchor="w", fill=TEXT_MUTED, font=("Consolas", 8))
        c.create_text(w - pad_r, h - 8, text=f"Ep {len(self.dodged_history)}", anchor="e", fill=TEXT_MUTED, font=("Consolas", 8))
