import time
import copy
from collections import deque

# Precompute peers for every cell: same row, col, and 3x3 box (excluding self)
_PEERS: dict[tuple[int, int], set[tuple[int, int]]] = {}
for _r in range(9):
    for _c in range(9):
        peers = set()
        for i in range(9):
            if i != _c:
                peers.add((_r, i))
            if i != _r:
                peers.add((i, _c))
        br, bc = (_r // 3) * 3, (_c // 3) * 3
        for dr in range(3):
            for dc in range(3):
                nb = (br + dr, bc + dc)
                if nb != (_r, _c):
                    peers.add(nb)
        _PEERS[(_r, _c)] = peers


def solve(grid: list[list[int]], record_steps: bool = False) -> dict:
    domains = _build_domains(grid)
    metrics = {"states_explored": 0, "backtracks": 0}
    steps = []

    start = time.perf_counter()
    # Initial AC-3 pass before search
    if not _ac3(domains):
        elapsed = time.perf_counter() - start
        res = {"solved": None, "success": False, "metrics": _make_metrics(elapsed, metrics)}
        if record_steps:
            res["steps"] = steps
        return res

    success = _search(domains, metrics, steps, record_steps)
    elapsed = time.perf_counter() - start

    if success:
        board = [[next(iter(domains[(r, c)])) for c in range(9)] for r in range(9)]
    else:
        board = None

    res = {"solved": board, "success": success, "metrics": _make_metrics(elapsed, metrics)}
    if record_steps:
        res["steps"] = steps
    return res


def _build_domains(grid: list[list[int]]) -> dict[tuple[int, int], set[int]]:
    domains: dict[tuple[int, int], set[int]] = {}
    for r in range(9):
        for c in range(9):
            val = grid[r][c]
            domains[(r, c)] = {val} if val != 0 else set(range(1, 10))
    return domains


def _ac3(domains: dict[tuple[int, int], set[int]]) -> bool:
    """Enforce arc consistency. Returns False if any domain becomes empty."""
    queue: deque[tuple] = deque()
    for cell in domains:
        for peer in _PEERS[cell]:
            queue.append((cell, peer))

    while queue:
        xi, xj = queue.popleft()
        if _revise(domains, xi, xj):
            if not domains[xi]:
                return False
            for xk in _PEERS[xi]:
                if xk != xj:
                    queue.append((xk, xi))
    return True


def _revise(domains: dict, xi: tuple, xj: tuple) -> bool:
    """Remove values from xi's domain that have no support in xj. Returns True if revised."""
    if len(domains[xj]) != 1:
        return False
    val = next(iter(domains[xj]))
    if val in domains[xi]:
        domains[xi].discard(val)
        return True
    return False


def _select_unassigned(domains: dict[tuple[int, int], set[int]]) -> tuple[int, int] | None:
    """MRV: fewest remaining values. Degree heuristic as tiebreaker (most peers still unassigned)."""
    best = None
    best_size = 10
    best_degree = -1
    for cell, domain in domains.items():
        size = len(domain)
        if size == 1:
            continue  # already assigned
        if size < best_size or (size == best_size and _degree(cell, domains) > best_degree):
            best = cell
            best_size = size
            best_degree = _degree(cell, domains)
    return best


def _degree(cell: tuple[int, int], domains: dict) -> int:
    """Number of peers that are still unassigned (domain size > 1)."""
    return sum(1 for p in _PEERS[cell] if len(domains[p]) > 1)


def _search(domains: dict[tuple[int, int], set[int]], metrics: dict, steps: list, record_steps: bool) -> bool:
    cell = _select_unassigned(domains)
    if cell is None:
        return True  # all cells have domain size 1 — solved

    for val in sorted(domains[cell]):
        # Save a snapshot of domains before assignment
        saved = {k: set(v) for k, v in domains.items()}

        domains[cell] = {val}
        metrics["states_explored"] += 1
        if record_steps and len(steps) < 5000:
            steps.append({"cell": [cell[0], cell[1]], "value": val, "action": "place"})

        if _ac3(domains):
            if _search(domains, metrics, steps, record_steps):
                return True

        # Restore domains on failure
        for k in domains:
            domains[k] = saved[k]
        metrics["backtracks"] += 1
        if record_steps and len(steps) < 5000:
            steps.append({"cell": [cell[0], cell[1]], "value": val, "action": "remove"})

    return False


def _make_metrics(elapsed: float, metrics: dict) -> dict:
    return {
        "time_seconds": round(elapsed, 6),
        "states_explored": metrics["states_explored"],
        "backtracks": metrics["backtracks"],
    }
