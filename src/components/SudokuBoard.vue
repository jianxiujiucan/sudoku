<script setup lang="ts">
import { Pause, Play } from "lucide-vue-next";
import { SIZE_CONFIG, getBoxIndex, type GridSize } from "@/game/sudoku";
import type { GameState } from "@/composables/useSudoku";

const props = defineProps<{
  game: GameState;
  size: GridSize;
  selectedCell: number | null;
  selectedValue: number;
  conflicts: Set<number>;
}>();

const emit = defineEmits<{
  select: [index: number];
  resume: [];
}>();

function cellClasses(value: number, index: number) {
  const row = Math.floor(index / props.size);
  const col = index % props.size;
  const selectedRow =
    props.selectedCell === null
      ? -1
      : Math.floor(props.selectedCell / props.size);
  const selectedCol =
    props.selectedCell === null ? -1 : props.selectedCell % props.size;
  const isSelected = props.selectedCell === index;
  const isPeer =
    props.selectedCell !== null &&
    !isSelected &&
    (row === selectedRow ||
      col === selectedCol ||
      getBoxIndex(index, props.size) ===
        getBoxIndex(props.selectedCell, props.size));
  const isSame = Boolean(
    value && props.selectedValue && value === props.selectedValue
  );
  const isError =
    value !== 0 &&
    props.game.puzzle.givens[index] === 0 &&
    value !== props.game.puzzle.solution[index];
  const boxEndRight =
    (col + 1) % SIZE_CONFIG[props.size].boxCols === 0 && col !== props.size - 1;
  const boxEndBottom =
    (row + 1) % SIZE_CONFIG[props.size].boxRows === 0 && row !== props.size - 1;

  return {
    given: props.game.puzzle.givens[index] !== 0,
    "user-entry": props.game.puzzle.givens[index] === 0,
    "is-selected": isSelected,
    "is-peer": isPeer,
    "is-same": isSame && !isSelected,
    "is-error": isError || props.conflicts.has(index),
    "box-right": boxEndRight,
    "box-bottom": boxEndBottom,
  };
}
</script>

<template>
  <div class="board-frame" :class="`size-${size}`">
    <div
      class="sudoku-board"
      role="grid"
      :aria-label="`${SIZE_CONFIG[size].label}数独棋盘`"
      :inert="game.status === 'paused'"
      :style="{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }"
    >
      <button
        v-for="(value, index) in game.board"
        :key="index"
        type="button"
        role="gridcell"
        class="sudoku-cell"
        :class="cellClasses(value, index)"
        :aria-selected="selectedCell === index"
        :aria-label="`第 ${Math.floor(index / size) + 1} 行第 ${
          (index % size) + 1
        } 列，${value ? `数字 ${value}` : '空白'}${
          game.puzzle.givens[index] ? '，题目数字' : '，可编辑'
        }`"
        @click="emit('select', index)"
      >
        <span v-if="value" class="cell-value">{{ value }}</span>
        <span
          v-else
          class="cell-notes"
          :style="{ gridTemplateColumns: `repeat(${size === 4 ? 2 : 3}, 1fr)` }"
          aria-hidden="true"
        >
          <i v-for="note in size" :key="note">{{
            game.notes[index].includes(note) ? note : ""
          }}</i>
        </span>
      </button>
    </div>

    <div v-if="game.status === 'paused'" class="pause-overlay">
      <span class="pause-symbol"><Pause :size="27" fill="currentColor" /></span>
      <h2>稍作休息</h2>
      <p>棋盘已隐藏，计时也已暂停。</p>
      <button type="button" @click="emit('resume')">
        <Play :size="17" fill="currentColor" /> 继续游戏
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.board-frame {
  position: relative;
  width: 100%;
  padding: 3px;
  border-radius: 14px;
  background: var(--color-primary-dark);
}

.sudoku-board {
  width: 100%;
  display: grid;
  overflow: hidden;
  border-radius: 9px;
  background: var(--color-surface);
}

.sudoku-cell {
  position: relative;
  aspect-ratio: 1;
  min-width: 0;
  padding: 0;
  display: grid;
  place-items: center;
  border: 0;
  border-right: 1px solid var(--color-grid-line);
  border-bottom: 1px solid var(--color-grid-line);
  border-radius: 0;
  background: var(--color-surface);
  color: var(--color-text);
  transition: background-color 100ms ease, color 100ms ease;
  -webkit-tap-highlight-color: transparent;

  &.box-right {
    border-right: 2px solid var(--color-primary-dark);
  }

  &.box-bottom {
    border-bottom: 2px solid var(--color-primary-dark);
  }

  &.is-peer {
    background: var(--color-cell-peer);
  }

  &.is-same {
    background: var(--color-primary-soft);
    color: var(--color-primary-deep);
  }

  &.is-selected {
    z-index: 1;
    background: var(--color-accent);
    color: var(--color-primary-deep);
  }

  &.is-error {
    background: var(--color-danger-soft);
    color: var(--color-danger);
  }

  &.user-entry .cell-value {
    color: var(--color-primary);
  }

  &.is-selected .cell-value,
  &.is-same .cell-value {
    color: var(--color-primary-deep);
  }

  &.is-error .cell-value {
    color: var(--color-danger);
  }
}

.cell-value {
  font-family: var(--font-number);
  font-size: clamp(21px, 7vw, 34px);
  font-weight: 650;
  line-height: 1;
}

.given .cell-value {
  font-weight: 750;
}

.cell-notes {
  width: 100%;
  height: 100%;
  padding: 2px;
  display: grid;
  align-items: center;
  justify-items: center;

  i {
    color: var(--color-primary-dark);
    font-family: var(--font-number);
    font-size: clamp(6px, 2.2vw, 10px);
    font-style: normal;
    line-height: 1;
  }
}

.size-4 .cell-value {
  font-size: clamp(30px, 10vw, 46px);
}

.size-4 .cell-notes i,
.size-6 .cell-notes i {
  font-size: clamp(8px, 2.6vw, 12px);
}

.pause-overlay {
  position: absolute;
  inset: 5px;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 9px;
  background: var(--color-surface);
  text-align: center;

  h2 {
    margin: 14px 0 4px;
    font-size: 24px;
  }

  p {
    margin: 0;
    color: var(--color-muted);
    font-size: 12px;
  }

  button {
    min-height: 44px;
    margin-top: 22px;
    padding: 0 20px;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    border: 0;
    border-radius: 12px;
    background: var(--color-primary);
    color: var(--color-on-primary);
    font-weight: 700;
  }
}

.pause-symbol {
  width: 58px;
  height: 58px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--color-accent);
  color: var(--color-primary-dark);
}

@media (min-width: 1024px) {
  .cell-value {
    font-size: 30px;
  }

  .cell-notes i {
    font-size: 9px;
  }
}
</style>
