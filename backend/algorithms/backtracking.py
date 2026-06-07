import time
import copy


def solve(grid: list[list[int]], record_steps: bool = False) -> dict:
    board = copy.deepcopy(grid)
    metrics = {"states_explored": 0, "backtracks": 0}
    steps = []

    start = time.perf_counter()
    solved = _backtrack(board, metrics, steps, record_steps)
    elapsed = time.perf_counter() - start

    return {
        "solved": board if solved else None,
        "success": solved,
        "metrics": {
            "time_seconds": round(elapsed, 6),
            "states_explored": metrics["states_explored"],
            "backtracks": metrics["backtracks"],
        },
        "steps": steps,
    }


def _backtrack(board: list[list[int]], metrics: dict, steps: list, record_steps: bool) -> bool:
    cell = _find_empty(board)
    if cell is None:
        return True

    row, col = cell
    for num in range(1, 10):
        if _is_valid(board, row, col, num):
            board[row][col] = num
            metrics["states_explored"] += 1
            if record_steps and len(steps) < 5000:
                steps.append({"cell": [row, col], "value": num, "action": "place"})

            if _backtrack(board, metrics, steps, record_steps):
                return True

            board[row][col] = 0
            metrics["backtracks"] += 1
            if record_steps and len(steps) < 5000:
                steps.append({"cell": [row, col], "value": num, "action": "remove"})

    return False


def _find_empty(board: list[list[int]]) -> tuple[int, int] | None:
    for r in range(9):
        for c in range(9):
            if board[r][c] == 0:
                return r, c
    return None


def _is_valid(board: list[list[int]], row: int, col: int, num: int) -> bool:
    if num in board[row]:
        return False
    if any(board[r][col] == num for r in range(9)):
        return False
    br, bc = (row // 3) * 3, (col // 3) * 3
    for r in range(br, br + 3):
        for c in range(bc, bc + 3):
            if board[r][c] == num:
                return False
    return True
