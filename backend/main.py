import asyncio
from concurrent.futures import ThreadPoolExecutor
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from puzzle import generate_solved_grid, remove_cells
from algorithms.backtracking import solve as backtracking_solve
from algorithms.informed import solve as informed_solve
from algorithms.forward_checking import solve as fc_solve
from algorithms.local_search import solve as local_search_solve

app = FastAPI()
_executor = ThreadPoolExecutor(max_workers=4)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class GridRequest(BaseModel):
    grid: list[list[int]]


class VisualizeRequest(BaseModel):
    grid: list[list[int]]
    algorithm: str


@app.get("/puzzle")
def get_puzzle(difficulty: str = Query(default="easy")):
    solved = generate_solved_grid()
    puzzle = remove_cells(solved, difficulty)
    return {"puzzle": puzzle, "solved": solved}


@app.post("/solve/backtracking")
def solve_backtracking(body: GridRequest):
    return backtracking_solve(body.grid)


@app.post("/solve/informed")
def solve_informed(body: GridRequest):
    return informed_solve(body.grid)


@app.post("/solve/forward_checking")
def solve_forward_checking(body: GridRequest):
    return fc_solve(body.grid)


@app.post("/solve/local_search")
def solve_local_search(body: GridRequest):
    return local_search_solve(body.grid)


@app.post("/solve/all")
async def solve_all(body: GridRequest):
    loop = asyncio.get_event_loop()
    grid = body.grid
    bt, fc, inf, ls = await asyncio.gather(
        loop.run_in_executor(_executor, backtracking_solve, grid),
        loop.run_in_executor(_executor, fc_solve, grid),
        loop.run_in_executor(_executor, informed_solve, grid),
        loop.run_in_executor(_executor, local_search_solve, grid),
    )
    return {
        "backtracking": bt,
        "forward_checking": fc,
        "informed": inf,
        "local_search": ls,
    }


@app.post("/solve/steps")
def solve_steps(body: VisualizeRequest):
    algo_map = {
        "backtracking": backtracking_solve,
        "informed": informed_solve,
        "forward_checking": fc_solve,
        "local_search": local_search_solve,
    }
    solver = algo_map.get(body.algorithm)
    if not solver:
        return {"error": "Unknown algorithm"}
    
    return solver(body.grid, record_steps=True)
