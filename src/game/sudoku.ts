export type GridSize = 4 | 6 | 9
export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert'

export interface Puzzle {
  size: GridSize
  difficulty: Difficulty
  givens: number[]
  solution: number[]
  seed: number
}

export const SIZE_CONFIG: Record<GridSize, { boxRows: number; boxCols: number; label: string }> = {
  4: { boxRows: 2, boxCols: 2, label: '四宫格' },
  6: { boxRows: 2, boxCols: 3, label: '六宫格' },
  9: { boxRows: 3, boxCols: 3, label: '九宫格' },
}

export const DIFFICULTIES: { id: Difficulty; label: string; description: string }[] = [
  { id: 'easy', label: '简单', description: '已知数较多，适合热身' },
  { id: 'medium', label: '中等', description: '需要基础排除与观察' },
  { id: 'hard', label: '困难', description: '空格更多，推理链更长' },
  { id: 'expert', label: '专家', description: '已知数精简，挑战专注' },
]

const CLUE_TARGETS: Record<GridSize, Record<Difficulty, number>> = {
  4: { easy: 10, medium: 8, hard: 7, expert: 6 },
  6: { easy: 20, medium: 16, hard: 13, expert: 11 },
  9: { easy: 42, medium: 34, hard: 29, expert: 25 },
}

export function createRandomSeed() {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    return crypto.getRandomValues(new Uint32Array(1))[0]
  }
  return (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0
}

function mulberry32(seed: number) {
  return function random() {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffled<T>(items: T[], random: () => number) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function generateSolution(size: GridSize, random: () => number) {
  const { boxRows, boxCols } = SIZE_CONFIG[size]
  const bands = shuffled([...Array(size / boxRows).keys()], random)
  const stacks = shuffled([...Array(size / boxCols).keys()], random)
  const rows = bands.flatMap((band) =>
    shuffled([...Array(boxRows).keys()], random).map((row) => band * boxRows + row),
  )
  const cols = stacks.flatMap((stack) =>
    shuffled([...Array(boxCols).keys()], random).map((col) => stack * boxCols + col),
  )
  const digits = shuffled([...Array(size).keys()].map((n) => n + 1), random)
  const pattern = (row: number, col: number) =>
    (boxCols * (row % boxRows) + Math.floor(row / boxRows) + col) % size

  return rows.flatMap((row) => cols.map((col) => digits[pattern(row, col)]))
}

export function getCandidates(board: number[], size: GridSize, index: number) {
  if (board[index] !== 0) return []
  const { boxRows, boxCols } = SIZE_CONFIG[size]
  const row = Math.floor(index / size)
  const col = index % size
  const used = new Set<number>()

  for (let i = 0; i < size; i += 1) {
    used.add(board[row * size + i])
    used.add(board[i * size + col])
  }

  const boxRow = Math.floor(row / boxRows) * boxRows
  const boxCol = Math.floor(col / boxCols) * boxCols
  for (let r = boxRow; r < boxRow + boxRows; r += 1) {
    for (let c = boxCol; c < boxCol + boxCols; c += 1) {
      used.add(board[r * size + c])
    }
  }

  return [...Array(size).keys()].map((n) => n + 1).filter((n) => !used.has(n))
}

export function countSolutions(input: number[], size: GridSize, limit = 2) {
  const board = [...input]
  let count = 0

  function solve() {
    let bestIndex = -1
    let bestCandidates: number[] | null = null

    for (let index = 0; index < board.length; index += 1) {
      if (board[index] !== 0) continue
      const candidates = getCandidates(board, size, index)
      if (candidates.length === 0) return
      if (!bestCandidates || candidates.length < bestCandidates.length) {
        bestIndex = index
        bestCandidates = candidates
        if (candidates.length === 1) break
      }
    }

    if (bestIndex === -1) {
      count += 1
      return
    }

    for (const value of bestCandidates ?? []) {
      board[bestIndex] = value
      solve()
      board[bestIndex] = 0
      if (count >= limit) return
    }
  }

  solve()
  return count
}

export function generatePuzzle(size: GridSize, difficulty: Difficulty, seed = createRandomSeed()): Puzzle {
  const random = mulberry32(seed)
  const solution = generateSolution(size, random)
  const target = CLUE_TARGETS[size][difficulty]
  let best = [...solution]
  let bestClues = size * size

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const puzzle = [...solution]
    let clues = size * size
    const positions = shuffled([...Array(size * size).keys()], random)

    for (const index of positions) {
      if (clues <= target) break
      const previous = puzzle[index]
      puzzle[index] = 0
      if (countSolutions(puzzle, size, 2) === 1) {
        clues -= 1
      } else {
        puzzle[index] = previous
      }
    }

    if (clues < bestClues) {
      best = puzzle
      bestClues = clues
    }
    if (clues <= target) break
  }

  return { size, difficulty, givens: best, solution, seed }
}

export function getBoxIndex(index: number, size: GridSize) {
  const { boxRows, boxCols } = SIZE_CONFIG[size]
  const row = Math.floor(index / size)
  const col = index % size
  return `${Math.floor(row / boxRows)}-${Math.floor(col / boxCols)}`
}

export function isSolved(board: number[], solution: number[]) {
  return board.every((value, index) => value === solution[index])
}

export function getConflicts(board: number[], size: GridSize) {
  const conflicts = new Set<number>()
  const groups: number[][] = []
  const { boxRows, boxCols } = SIZE_CONFIG[size]

  for (let row = 0; row < size; row += 1) {
    groups.push([...Array(size).keys()].map((col) => row * size + col))
  }
  for (let col = 0; col < size; col += 1) {
    groups.push([...Array(size).keys()].map((row) => row * size + col))
  }
  for (let row = 0; row < size; row += boxRows) {
    for (let col = 0; col < size; col += boxCols) {
      const group: number[] = []
      for (let r = row; r < row + boxRows; r += 1) {
        for (let c = col; c < col + boxCols; c += 1) group.push(r * size + c)
      }
      groups.push(group)
    }
  }

  for (const group of groups) {
    const positions = new Map<number, number[]>()
    group.forEach((index) => {
      const value = board[index]
      if (!value) return
      positions.set(value, [...(positions.get(value) ?? []), index])
    })
    positions.forEach((indexes) => {
      if (indexes.length > 1) indexes.forEach((index) => conflicts.add(index))
    })
  }

  return conflicts
}
