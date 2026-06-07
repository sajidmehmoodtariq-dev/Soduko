import random

DIFFICULTY_CLUES = {
    "easy": 35,
    "medium": 30,
    "hard": 25,
    "expert": 20,
}


def generate_solved_grid() -> list[list[int]]:
    grid = [[0] * 9 for _ in range(9)]
    _fill(grid)
    return grid


def _fill(grid: list[list[int]]) -> bool:
    for row in range(9):
        for col in range(9):
            if grid[row][col] == 0:
                nums = list(range(1, 10))
                random.shuffle(nums)
                for num in nums:
                    if _is_valid(grid, row, col, num):
                        grid[row][col] = num
                        if _fill(grid):
                            return True
                        grid[row][col] = 0
                return False
    return True


def _is_valid(grid: list[list[int]], row: int, col: int, num: int) -> bool:
    if num in grid[row]:
        return False
    if num in (grid[r][col] for r in range(9)):
        return False
    box_row, box_col = (row // 3) * 3, (col // 3) * 3
    for r in range(box_row, box_row + 3):
        for c in range(box_col, box_col + 3):
            if grid[r][c] == num:
                return False
    return True


def remove_cells(solved: list[list[int]], difficulty: str) -> list[list[int]]:
    clues = DIFFICULTY_CLUES.get(difficulty.lower(), 35)
    cells_to_remove = 81 - clues

    puzzle = [row[:] for row in solved]
    positions = list(range(81))
    random.shuffle(positions)

    removed = 0
    for pos in positions:
        if removed >= cells_to_remove:
            break
        r, c = divmod(pos, 9)
        puzzle[r][c] = 0
        removed += 1

    return puzzle
