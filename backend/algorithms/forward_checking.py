import time
from algorithms.informed import _PEERS


def solve(grid: list[list[int]], record_steps: bool = False) -> dict:
    domains = _build_domains(grid)

    metrics = {"states_explored": 0, "backtracks": 0}
    steps = []

    start = time.perf_counter()
    success = _search(domains, metrics, steps, record_steps)
    elapsed = time.perf_counter() - start

    board = [[next(iter(domains[(r, c)])) for c in range(9)] for r in range(9)] if success else None

    return {
        "solved": board,
        "success": success,
        "metrics": {
            "time_seconds": round(elapsed, 6),
            "states_explored": metrics["states_explored"],
            "backtracks": metrics["backtracks"],
        },
        "steps": steps,
    }


def _build_domains(grid: list[list[int]]) -> dict:
    domains: dict[tuple[int, int], set[int]] = {}
    for r in range(9):
        for c in range(9):
            val = grid[r][c]
            domains[(r, c)] = {val} if val != 0 else set(range(1, 10))
    # Pre-prune: eliminate each given value from its peers' domains so the
    # search starts from a consistent state (same effect as BT's _is_valid).
    for r in range(9):
        for c in range(9):
            val = grid[r][c]
            if val != 0:
                for peer in _PEERS[(r, c)]:
                    domains[peer].discard(val)
    return domains


def _find_empty(domains: dict) -> tuple[int, int] | None:
    for r in range(9):
        for c in range(9):
            if len(domains[(r, c)]) > 1:
                return r, c
    return None


def _search(domains: dict, metrics: dict, steps: list, record_steps: bool) -> bool:
    cell = _find_empty(domains)
    if cell is None:
        return True

    # Snapshot the domain before we start trying values so we can restore it
    # after each failed attempt (the assignment sets it to a singleton).
    original_domain = set(domains[cell])

    for val in sorted(original_domain):
        pruned: list[tuple[int, int]] = []
        conflict = False

        for peer in _PEERS[cell]:
            if val in domains[peer]:
                if len(domains[peer]) == 1:
                    # Peer is already assigned this value — immediate conflict
                    conflict = True
                    break
                domains[peer].discard(val)
                pruned.append(peer)
                if not domains[peer]:
                    conflict = True
                    break

        if not conflict:
            domains[cell] = {val}
            metrics["states_explored"] += 1
            if record_steps and len(steps) < 5000:
                steps.append({"cell": [cell[0], cell[1]], "value": val, "action": "place"})

            if _search(domains, metrics, steps, record_steps):
                return True

            # Restore cell domain before trying next value
            domains[cell] = original_domain
            metrics["backtracks"] += 1
            if record_steps and len(steps) < 5000:
                steps.append({"cell": [cell[0], cell[1]], "value": val, "action": "remove"})

        # Undo peer pruning regardless of conflict or failure
        for peer in pruned:
            domains[peer].add(val)

    return False
