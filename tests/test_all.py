"""Verification tests for from-scratch neural network, grid environment, and DQN training."""

from __future__ import annotations

import sys
import tempfile
from pathlib import Path
import unittest
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from agent import DQNAgent
from env import GridDodgerEnv
from nn_scratch import MLP, huber_loss_and_grad


class TestNeuralNetFromScratch(unittest.TestCase):
    def test_backprop_matches_finite_differences(self) -> None:
        rng = np.random.default_rng(42)
        net = MLP((6, 8, 5), seed=42)
        # Use float64 copy check or small perturbation compatible with float32
        x = rng.standard_normal((4, 6)).astype(np.float32)
        target = rng.standard_normal((4, 5)).astype(np.float32)

        pred = net.forward(x)
        _, grad_pred = huber_loss_and_grad(pred, target, delta=1.0)
        net.backward(grad_pred)

        eps = 1e-3
        # Check analytical dW of first and last linear layers against central difference
        for layer_idx in (0, 1):
            lin = net.linear_layers[layer_idx]
            for r in range(min(3, lin.W.shape[0])):
                for c in range(min(3, lin.W.shape[1])):
                    orig = lin.W[r, c]
                    lin.W[r, c] = orig + eps
                    loss_plus, _ = huber_loss_and_grad(net.forward(x), target, delta=1.0)
                    lin.W[r, c] = orig - eps
                    loss_minus, _ = huber_loss_and_grad(net.forward(x), target, delta=1.0)
                    lin.W[r, c] = orig

                    num_grad = (loss_plus - loss_minus) / (2.0 * eps)
                    ana_grad = float(lin.dW[r, c])
                    self.assertAlmostEqual(ana_grad, num_grad, delta=2e-2)


class TestGridDodgerEnv(unittest.TestCase):
    def test_reset_and_step_shapes_and_bounds(self) -> None:
        env = GridDodgerEnv(grid_size=16, spawn_interval=2, aimed_prob=0.5, seed=7)
        s = env.reset()
        self.assertEqual(s.shape, (env.state_dim,))
        self.assertEqual(len(env.stones), 1)

        # Push against left wall repeatedly
        for _ in range(25):
            if env.done:
                break
            s, r, done, info = env.step(3)  # LEFT
            self.assertEqual(s.shape, (env.state_dim,))
            self.assertGreaterEqual(env.agent_x, 0)
            self.assertLess(env.agent_x, 16)
            self.assertGreaterEqual(env.agent_y, 0)
            self.assertLess(env.agent_y, 16)

    def test_collision_ends_episode_with_negative_reward(self) -> None:
        env = GridDodgerEnv(grid_size=16, spawn_interval=10, aimed_prob=0.0, seed=1)
        env.reset()
        # Place a stone directly above the AI so staying still causes collision
        env.stones.clear()
        from env import Stone
        env.stones.append(Stone(x=env.agent_x, y=env.agent_y - 1))
        _, reward, done, _ = env.step(0)  # STAY
        self.assertTrue(done)
        self.assertEqual(reward, -10.0)

    def test_true_dodge_counts_only_evaded_hits(self) -> None:
        from env import Stone

        env = GridDodgerEnv(
            grid_size=8, spawn_interval=99, aimed_prob=1.0, drop_mode="airdrop", drop_height=3, seed=5
        )
        env.reset()
        env.stones.clear()
        env._wave_remaining.clear()

        # 1. Adjacent non-threatening stone: staying still should NOT count as a true dodge
        adj_x = 0 if env.agent_x > 0 else 1
        env.stones.append(
            Stone(x=adj_x, y=env.agent_y, ticks_left=2, max_ticks=3, wave_id=1, threatened_ai=False)
        )
        env._wave_remaining[1] = 1
        env.step(0)  # STAY
        _, _, done, info = env.step(0)  # impact on adj_x
        self.assertFalse(done)
        self.assertEqual(info["dodged"], 0)
        self.assertEqual(info["waves"], 1)

        # 2. Direct-threat stone: moving away before impact counts +1 true dodge and +1 wave
        env.stones.append(
            Stone(x=env.agent_x, y=env.agent_y, ticks_left=2, max_ticks=3, wave_id=2, threatened_ai=True)
        )
        env._wave_remaining[2] = 1
        move_action = 4 if env.agent_x < 7 else 3  # RIGHT or LEFT
        env.step(move_action)
        _, _, done, info = env.step(0)
        self.assertFalse(done)
        self.assertEqual(info["dodged"], 1)
        self.assertEqual(info["waves"], 2)

        # 3. 3x3 wave (9 blocks, only center threatened_ai=True): escaping counts +1 true dodge, not +9
        ax, ay = env.agent_x, env.agent_y
        count = 0
        for ox in (-1, 0, 1):
            for oy in (-1, 0, 1):
                tx, ty = ax + ox, ay + oy
                if 0 <= tx < 8 and 0 <= ty < 8:
                    env.stones.append(
                        Stone(
                            x=tx, y=ty, ticks_left=3, max_ticks=3,
                            wave_id=3, threatened_ai=(tx == ax and ty == ay),
                        )
                    )
                    count += 1
        env._wave_remaining[3] = count
        escape_act = 4 if ax <= 5 else 3
        env.step(escape_act)
        env.step(escape_act)
        _, _, done, info = env.step(0)
        self.assertFalse(done)
        self.assertEqual(info["dodged"], 2)  # +1 from wave 3 (total 2), not +9
        self.assertEqual(info["waves"], 3)


class TestDQNLearningAndCheckpointing(unittest.TestCase):
    def test_agent_improves_and_saves_loads(self) -> None:
        env = GridDodgerEnv(grid_size=16, spawn_interval=2, aimed_prob=0.45, seed=123)
        agent = DQNAgent(
            state_dim=env.state_dim,
            action_dim=env.action_dim,
            seed=123,
            epsilon_decay=0.985,
        )

        # Evaluate untrained baseline (greedy)
        def evaluate(episodes: int = 20, max_steps: int = 250) -> float:
            total_dodged = 0
            for _ in range(episodes):
                s = env.reset()
                for _ in range(max_steps):
                    a, _ = agent.select_action(s, greedy=True)
                    s, _, done, info = env.step(a)
                    if done:
                        break
                total_dodged += info["dodged"]
            return total_dodged / float(episodes)

        baseline = evaluate(15)

        # Train 250 episodes
        for _ in range(250):
            s = env.reset()
            for _ in range(250):
                a, _ = agent.select_action(s, greedy=False)
                ns, r, done, _ = env.step(a)
                agent.store_transition(s, a, r, ns, done)
                agent.train_step()
                s = ns
                if done:
                    break
            agent.end_episode()

        trained = evaluate(20)
        print(f"\n[Convergence Check] Baseline avg dodged: {baseline:.2f} -> Trained (250 ep): {trained:.2f}")
        self.assertGreater(trained, baseline + 2.0)

        # Save and load checkpoint
        with tempfile.TemporaryDirectory() as tmp:
            ckpt = Path(tmp) / "test_ckpt.npz"
            agent.save(ckpt, metadata={"episode": 250})
            agent2 = DQNAgent(state_dim=env.state_dim, action_dim=env.action_dim, seed=999)
            meta = agent2.load(ckpt)
            self.assertEqual(meta["episode"], 250)
            test_state = env.reset()
            np.testing.assert_allclose(agent.predict_q(test_state), agent2.predict_q(test_state), atol=1e-6)

    def test_airdrop_mode_learns_to_dodge(self) -> None:
        env = GridDodgerEnv(
            grid_size=8,
            spawn_interval=2,
            aimed_prob=1.0,
            drop_mode="airdrop",
            drop_height=5,
            move_penalty=0.08,
            seed=77,
        )
        agent = DQNAgent(
            state_dim=env.state_dim,
            action_dim=env.action_dim,
            seed=77,
            epsilon_decay=0.980,
        )

        def evaluate(episodes: int = 15, max_steps: int = 200) -> tuple[float, float]:
            total_dodged = 0
            safe_stays = 0
            safe_steps = 0
            for _ in range(episodes):
                s = env.reset()
                for _ in range(max_steps):
                    tile_safe = not any(
                        st.x == env.agent_x and st.y == env.agent_y for st in env.stones
                    )
                    a, _ = agent.select_action(s, greedy=True)
                    if tile_safe:
                        safe_steps += 1
                        if a == 0:
                            safe_stays += 1
                    s, _, done, info = env.step(a)
                    if done:
                        break
                total_dodged += info["dodged"]
            stay_rate = safe_stays / max(1, safe_steps)
            return total_dodged / float(episodes), stay_rate

        baseline, _ = evaluate(15)
        for _ in range(300):
            s = env.reset()
            for _ in range(200):
                a, _ = agent.select_action(s, greedy=False)
                ns, r, done, _ = env.step(a)
                agent.store_transition(s, a, r, ns, done)
                agent.train_step()
                s = ns
                if done:
                    break
            agent.end_episode()

        trained, safe_stay_rate = evaluate(15)
        print(
            f"\n[8x8 3D Air-Drop] Baseline: {baseline:.2f} -> Trained (300 ep): {trained:.2f} | Safe-tile STAY rate: {safe_stay_rate*100:.1f}%"
        )
        self.assertGreater(trained, baseline + 5.0)
        self.assertGreater(safe_stay_rate, 0.70)


if __name__ == "__main__":
    unittest.main(verbosity=2)
