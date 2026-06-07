import time
import random
import math


def solve(grid: list[list[int]], record_steps: bool = False) -> dict:
    clues = _get_clues(grid)
    board = _init_board(grid, clues)

    score = _count_violations(board)
    T = 2.0
    max_iter = 100_000
    iterations = 0
    steps = []

    start = time.perf_counter()

    for iteration in range(1, max_iter + 1):
        iterations = iteration
        if score == 0:
            break

        box_r, box_c = random.randint(0, 2) * 3, random.randint(0, 2) * 3
        free = _free_cells(clues, box_r, box_c)
        if len(free) < 2:
            T *= 0.9999
            continue

        c1, c2 = random.sample(free, 2)
        board[c1[0]][c1[1]], board[c2[0]][c2[1]] = board[c2[0]][c2[1]], board[c1[0]][c1[1]]

        new_score = _count_violations(board)
        delta = new_score - score

        if delta < 0 or random.random() < math.exp(-delta / T):
            score = new_score
            if record_steps and len(steps) < 5000:
                steps.append({"cell1": [c1[0], c1[1]], "cell2": [c2[0], c2[1]], "action": "swap"})
        else:
            # Reject: undo swap
            board[c1[0]][c1[1]], board[c2[0]][c2[1]] = board[c2[0]][c2[1]], board[c1[0]][c1[1]]

        T *= 0.9999

    elapsed = time.perf_counter() - start
    success = score == 0

    return {
        "solved": [row[:] for row in board] if success else None,
        "success": success,
        "final_score": score,
        "metrics": {
            "time_seconds": round(elapsed, 6),
            "states_explored": iterations,
            "backtracks": 0,
        },
        "steps": steps,
    }


def _get_clues(grid: list[list[int]]) -> set[tuple[int, int]]:
    return {(r, c) for r in range(9) for c in range(9) if grid[r][c] != 0}


def _free_cells(clues: set, box_r: int, box_c: int) -> list[tuple[int, int]]:
    return [
        (box_r + dr, box_c + dc)
        for dr in range(3)
        for dc in range(3)
        if (box_r + dr, box_c + dc) not in clues
    ]


def _init_board(grid: list[list[int]], clues: set[tuple[int, int]]) -> list[list[int]]:
    board = [row[:] for row in grid]
    for box_r in range(0, 9, 3):
        for box_c in range(0, 9, 3):
            used = {board[box_r + dr][box_c + dc] for dr in range(3) for dc in range(3) if board[box_r + dr][box_c + dc] != 0}
            missing = list(set(range(1, 10)) - used)
            random.shuffle(missing)
            idx = 0
            for dr in range(3):
                for dc in range(3):
                    if (box_r + dr, box_c + dc) not in clues:
                        board[box_r + dr][box_c + dc] = missing[idx]
                        idx += 1
    return board


def _count_violations(board: list[list[int]]) -> int:
    violations = 0
    for i in range(9):
        row_vals = [board[i][c] for c in range(9)]
        violations += 9 - len(set(row_vals))
        col_vals = [board[r][i] for r in range(9)]
        violations += 9 - len(set(col_vals))
    return violations
