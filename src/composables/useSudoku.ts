import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import {
  DIFFICULTIES,
  SIZE_CONFIG,
  generatePuzzle,
  getBoxIndex,
  getConflicts,
  isSolved,
  type Difficulty,
  type GridSize,
  type Puzzle,
} from '@/game/sudoku'

export type GameStatus = 'playing' | 'paused' | 'won'

export interface GameState {
  puzzle: Puzzle
  board: number[]
  notes: number[][]
  elapsed: number
  mistakes: number
  hintsUsed: number
  status: GameStatus
}

interface Snapshot {
  board: number[]
  notes: number[][]
  mistakes: number
  hintsUsed: number
  status: GameStatus
}

const STORAGE_KEY = 'spring-sudoku-game-v1'

function createGame(size: GridSize, difficulty: Difficulty): GameState {
  const puzzle = generatePuzzle(size, difficulty)
  return {
    puzzle,
    board: [...puzzle.givens],
    notes: Array.from({ length: size * size }, () => []),
    elapsed: 0,
    mistakes: 0,
    hintsUsed: 0,
    status: 'playing',
  }
}

function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const saved = JSON.parse(raw) as GameState
    const size = saved.puzzle?.size
    if (![4, 6, 9].includes(size) || saved.puzzle.givens.length !== size * size) return null
    if (saved.board?.length !== size * size || saved.notes?.length !== size * size) return null
    const values = [...saved.board, ...saved.puzzle.givens, ...saved.puzzle.solution]
    if (!values.every((n) => Number.isInteger(n) && n >= 0 && n <= size)) return null
    return { ...saved, status: saved.status === 'won' ? 'won' : 'paused' }
  } catch {
    return null
  }
}

export function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
}

function snapshotOf(game: GameState): Snapshot {
  return {
    board: [...game.board],
    notes: game.notes.map((note) => [...note]),
    mistakes: game.mistakes,
    hintsUsed: game.hintsUsed,
    status: game.status,
  }
}

export function useSudoku(gameVisible: Ref<boolean>) {
  const game = ref<GameState>(loadGame() ?? createGame(9, 'easy'))
  const draftSize = ref<GridSize>(game.value.puzzle.size)
  const draftDifficulty = ref<Difficulty>(game.value.puzzle.difficulty)
  const firstEmpty = game.value.board.findIndex((value) => value === 0)
  const selectedCell = ref<number | null>(firstEmpty >= 0 ? firstEmpty : null)
  const selectedNumber = ref<number | null>(null)
  const noteMode = ref(false)
  const history = ref<Snapshot[]>([])
  const message = ref('选择一个空格，或先点选下方数字')
  const winOpen = ref(false)

  const size = computed(() => game.value.puzzle.size)
  const difficulty = computed(() => game.value.puzzle.difficulty)
  const givens = computed(() => game.value.puzzle.givens)
  const solution = computed(() => game.value.puzzle.solution)
  const conflicts = computed(() => getConflicts(game.value.board, size.value))
  const selectedValue = computed(() => selectedCell.value === null ? 0 : game.value.board[selectedCell.value])
  const completed = computed(() => game.value.board.filter(
    (value, index) => givens.value[index] === 0 && value === solution.value[index],
  ).length)
  const totalToFill = computed(() => givens.value.filter((value) => value === 0).length)
  const progress = computed(() => totalToFill.value ? Math.round((completed.value / totalToFill.value) * 100) : 100)
  const difficultyLabel = computed(() => DIFFICULTIES.find((item) => item.id === difficulty.value)?.label ?? '')

  let timer: number | undefined
  onMounted(() => {
    timer = window.setInterval(() => {
      if (game.value.status === 'playing' && gameVisible.value) game.value.elapsed += 1
    }, 1000)
    window.addEventListener('keydown', onKeyDown)
  })
  onBeforeUnmount(() => {
    window.clearInterval(timer)
    window.removeEventListener('keydown', onKeyDown)
  })

  watch(game, (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    } catch {
      // Storage is optional; gameplay remains available without it.
    }
  }, { deep: true })

  function pushHistory() {
    history.value = [...history.value.slice(-39), snapshotOf(game.value)]
  }

  function removePeerNotes(notes: number[][], index: number, value: number) {
    const row = Math.floor(index / size.value)
    const col = index % size.value
    const box = getBoxIndex(index, size.value)
    return notes.map((items, noteIndex) => {
      const noteRow = Math.floor(noteIndex / size.value)
      const noteCol = noteIndex % size.value
      const isPeer = noteRow === row || noteCol === col || getBoxIndex(noteIndex, size.value) === box
      return isPeer ? items.filter((item) => item !== value) : items
    })
  }

  function finishIfSolved(next: GameState) {
    if (!isSolved(next.board, solution.value)) return
    next.status = 'won'
    winOpen.value = true
    message.value = '恭喜完成，所有数字都已归位'
  }

  function enterValue(index: number, value: number) {
    if (game.value.status !== 'playing' || givens.value[index] !== 0) return
    if (noteMode.value && game.value.board[index] === 0) {
      pushHistory()
      const notes = game.value.notes.map((items, noteIndex) => {
        if (noteIndex !== index) return [...items]
        return items.includes(value) ? items.filter((item) => item !== value) : [...items, value].sort()
      })
      game.value = { ...game.value, notes }
      message.value = `已${game.value.notes[index].includes(value) ? '添加' : '移除'}候选数 ${value}`
      return
    }
    if (game.value.board[index] === value) return

    pushHistory()
    const board = [...game.value.board]
    board[index] = value
    let notes = game.value.notes.map((items, noteIndex) => noteIndex === index ? [] : [...items])
    if (value === solution.value[index]) notes = removePeerNotes(notes, index, value)
    const isError = value !== solution.value[index]
    const next: GameState = {
      ...game.value,
      board,
      notes,
      mistakes: game.value.mistakes + (isError ? 1 : 0),
    }
    selectedCell.value = index
    message.value = isError ? '这个数字不合适，再试试其他可能' : `数字 ${value} 填写正确`
    finishIfSolved(next)
    game.value = next
  }

  function selectCell(index: number) {
    if (game.value.status !== 'playing') return
    selectedCell.value = index
    if (givens.value[index] !== 0) {
      message.value = '题目数字不可修改，可查看关联行列'
      return
    }
    if (selectedNumber.value !== null) {
      enterValue(index, selectedNumber.value)
      selectedNumber.value = null
    }
  }

  function inputNumber(value: number) {
    if (game.value.status !== 'playing') return
    if (selectedCell.value !== null && givens.value[selectedCell.value] === 0) {
      enterValue(selectedCell.value, value)
      selectedNumber.value = null
    } else {
      selectedNumber.value = value
      message.value = `已选中数字 ${value}，点击空格即可填写`
    }
  }

  function clearCell() {
    if (game.value.status !== 'playing') return
    if (selectedCell.value === null) {
      selectedNumber.value = null
      message.value = '已取消数字选中状态'
      return
    }
    if (givens.value[selectedCell.value] !== 0) {
      message.value = '题目数字不能清除，请选择一个自填格'
      return
    }
    if (game.value.board[selectedCell.value] === 0 && game.value.notes[selectedCell.value].length === 0) {
      message.value = '当前格已经是空白'
      return
    }
    pushHistory()
    const board = [...game.value.board]
    const notes = game.value.notes.map((items) => [...items])
    board[selectedCell.value] = 0
    notes[selectedCell.value] = []
    game.value = { ...game.value, board, notes }
    message.value = '已清除当前格的内容'
  }

  function undo() {
    const previous = history.value[history.value.length - 1]
    if (!previous || game.value.status === 'paused') return
    game.value = {
      ...game.value,
      ...previous,
      board: [...previous.board],
      notes: previous.notes.map((items) => [...items]),
      status: previous.status === 'won' ? 'playing' : previous.status,
    }
    history.value = history.value.slice(0, -1)
    winOpen.value = false
    message.value = '已撤销上一步操作'
  }

  function useHint() {
    if (game.value.status !== 'playing') return
    let target = selectedCell.value
    if (target === null || givens.value[target] !== 0 || game.value.board[target] === solution.value[target]) {
      target = game.value.board.findIndex((value, index) => givens.value[index] === 0 && value !== solution.value[index])
    }
    if (target < 0) return
    pushHistory()
    const board = [...game.value.board]
    const value = solution.value[target]
    board[target] = value
    let notes = game.value.notes.map((items, index) => index === target ? [] : [...items])
    notes = removePeerNotes(notes, target, value)
    const next: GameState = { ...game.value, board, notes, hintsUsed: game.value.hintsUsed + 1 }
    selectedCell.value = target
    selectedNumber.value = null
    message.value = `提示：第 ${Math.floor(target / size.value) + 1} 行第 ${target % size.value + 1} 列是 ${value}`
    finishIfSolved(next)
    game.value = next
  }

  function toggleNotes() {
    if (game.value.status !== 'playing') return
    noteMode.value = !noteMode.value
    message.value = noteMode.value ? '笔记模式已开启，数字将记为候选数' : '笔记模式已关闭，恢复填写数字'
  }

  function togglePause() {
    if (game.value.status === 'won') return
    game.value.status = game.value.status === 'paused' ? 'playing' : 'paused'
    message.value = game.value.status === 'paused' ? '已暂停，棋盘与计时已隐藏' : '继续挑战，计时已恢复'
  }

  function resetGame() {
    game.value = {
      ...game.value,
      board: [...givens.value],
      notes: Array.from({ length: size.value * size.value }, () => []),
      elapsed: 0,
      mistakes: 0,
      hintsUsed: 0,
      status: 'playing',
    }
    history.value = []
    selectedNumber.value = null
    noteMode.value = false
    winOpen.value = false
    selectedCell.value = givens.value.findIndex((value) => value === 0)
    message.value = '已重置本题，所有自填内容已清空'
  }

  function startNewGame() {
    const next = createGame(draftSize.value, draftDifficulty.value)
    game.value = next
    history.value = []
    selectedCell.value = next.board.findIndex((value) => value === 0)
    selectedNumber.value = null
    noteMode.value = false
    winOpen.value = false
    message.value = `已生成${SIZE_CONFIG[draftSize.value].label} · ${DIFFICULTIES.find((item) => item.id === draftDifficulty.value)?.label}新题`
  }

  function onKeyDown(event: KeyboardEvent) {
    if ((event.target as HTMLElement)?.matches('input, textarea, select')) return
    if (!gameVisible.value && !['Escape'].includes(event.key)) return
    if (/^[1-9]$/.test(event.key)) {
      const value = Number(event.key)
      if (value <= size.value) {
        event.preventDefault()
        inputNumber(value)
      }
    } else if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault()
      clearCell()
    } else if (event.key.toLowerCase() === 'n') {
      toggleNotes()
    } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault()
      undo()
    } else if (event.key === ' ' && !winOpen.value) {
      event.preventDefault()
      togglePause()
    } else if (selectedCell.value !== null && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault()
      const row = Math.floor(selectedCell.value / size.value)
      const col = selectedCell.value % size.value
      const nextRow = event.key === 'ArrowUp' ? Math.max(0, row - 1) : event.key === 'ArrowDown' ? Math.min(size.value - 1, row + 1) : row
      const nextCol = event.key === 'ArrowLeft' ? Math.max(0, col - 1) : event.key === 'ArrowRight' ? Math.min(size.value - 1, col + 1) : col
      selectedCell.value = nextRow * size.value + nextCol
    }
  }

  return {
    game,
    draftSize,
    draftDifficulty,
    selectedCell,
    selectedNumber,
    noteMode,
    history,
    message,
    winOpen,
    size,
    givens,
    solution,
    conflicts,
    selectedValue,
    completed,
    totalToFill,
    progress,
    difficultyLabel,
    selectCell,
    inputNumber,
    clearCell,
    undo,
    useHint,
    toggleNotes,
    togglePause,
    resetGame,
    startNewGame,
  }
}
