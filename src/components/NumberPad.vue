<script setup lang="ts">
import { computed } from "vue";
import { Lightbulb, Pencil, Undo2 } from "lucide-vue-next";
import type { GridSize } from "@/game/sudoku";

const props = defineProps<{
  size: GridSize;
  board: number[];
  solution: number[];
  selectedNumber: number | null;
  noteMode: boolean;
  canUndo: boolean;
  disabled: boolean;
}>();

const emit = defineEmits<{
  input: [value: number];
  hint: [];
  undo: [];
  toggleNotes: [];
}>();

const digits = computed(() =>
  Array.from({ length: props.size }, (_, index) => {
    const value = index + 1;
    const correct = props.board.filter(
      (cell, cellIndex) => cell === value && props.solution[cellIndex] === value
    ).length;
    return { value, remaining: Math.max(0, props.size - correct) };
  })
);
</script>

<template>
  <aside class="input-panel" aria-label="数字与编辑工具">
    <div class="keypad-heading">
      <div>
        <h2>{{ noteMode ? "记录候选数" : "选择数字" }}</h2>
      </div>
      <span v-if="selectedNumber" class="selected-number"
        >已选 {{ selectedNumber }}</span
      >
      <span v-else class="keypad-tip">先选格，再填数</span>
    </div>

    <div class="number-pad" :class="`digits-${size}`">
      <button
        v-for="{ value, remaining } in digits"
        :key="value"
        type="button"
        class="number-key"
        :class="{ active: selectedNumber === value, complete: remaining === 0 }"
        :aria-pressed="selectedNumber === value"
        :aria-label="`选择数字 ${value}，剩余 ${remaining} 个`"
        :disabled="disabled"
        @click="emit('input', value)"
      >
        <strong>{{ value }}</strong>
        <span>{{ remaining === 0 ? "完成" : `剩 ${remaining}` }}</span>
      </button>
    </div>

    <div class="edit-tools">
      <button
        type="button"
        :class="{ active: noteMode }"
        :aria-pressed="noteMode"
        :disabled="disabled"
        @click="emit('toggleNotes')"
      >
        <span class="tool-icon"><Pencil :size="19" /></span>
        <span>笔记</span>
        <small>{{ noteMode ? "ON" : "OFF" }}</small>
      </button>
      <button
        type="button"
        :disabled="disabled || !canUndo"
        @click="emit('undo')"
      >
        <span class="tool-icon"><Undo2 :size="20" /></span>
        <span>撤销</span>
        <small>{{ canUndo ? "上一步" : "无操作" }}</small>
      </button>
      <button type="button" :disabled="disabled" @click="emit('hint')">
        <span class="tool-icon hint-icon"><Lightbulb :size="20" /></span>
        <span>提示</span>
        <small>填对一格</small>
      </button>
    </div>

    <p class="input-tip"><span /> 同行、同列、同宫会同步高亮</p>
  </aside>
</template>

<style scoped lang="scss">
.input-panel {
  min-width: 0;
}

.keypad-heading {
  margin-bottom: 12px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;

  h2 {
    margin: 3px 0 0;
    font-size: 17px;
    line-height: 1.2;
  }
}

.eyebrow {
  color: var(--color-primary);
  font-family: var(--font-number);
  font-size: 8px;
  font-weight: 800;
  letter-spacing: 0.15em;
}

.keypad-tip,
.selected-number {
  color: var(--color-muted);
  font-size: 10px;
}

.selected-number {
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--color-accent-soft);
  color: var(--color-primary-dark);
  font-weight: 700;
}

.number-pad {
  display: grid;
  gap: 8px;

  &.digits-4 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  &.digits-6 {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }

  &.digits-9 {
    grid-template-columns: repeat(9, minmax(0, 1fr));
    gap: 3px;
  }
}

.number-key {
  min-height: 57px;
  padding: 6px 2px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: var(--color-surface);
  color: var(--color-primary-dark);
  box-shadow: 0 2px 0 var(--color-border);
  transition: transform 120ms ease, background-color 120ms ease,
    border-color 120ms ease;

  strong {
    font-family: var(--font-number);
    font-size: 24px;
    font-weight: 700;
    line-height: 1;
  }

  span {
    margin-top: 5px;
    color: var(--color-muted);
    font-size: 8px;
    line-height: 1;
  }

  &.active {
    border-color: var(--color-primary-dark);
    background: var(--color-accent);
    box-shadow: 0 2px 0 var(--color-primary-dark);
  }

  &.complete:not(.active) {
    background: var(--color-primary-faint);

    strong {
      color: var(--color-muted);
    }
  }

  &:active:not(:disabled) {
    transform: translateY(2px);
    box-shadow: none;
  }
}

.edit-tools {
  margin-top: 14px;
  padding-top: 14px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 9px;
  border-top: 1px solid var(--color-border);

  button {
    position: relative;
    min-height: 70px;
    padding: 8px 4px 6px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--color-border);
    border-radius: 13px;
    background: var(--color-surface);
    color: var(--color-text);
    font-size: 12px;
    transition: transform 140ms ease, background-color 140ms ease;

    &.active {
      border-color: var(--color-primary);
      background: var(--color-primary-faint);
      color: var(--color-primary-dark);
    }

    &:active:not(:disabled) {
      transform: scale(0.96);
    }

    small {
      margin-top: 2px;
      color: var(--color-muted);
      font-family: var(--font-number);
      font-size: 7px;
      line-height: 1.2;
    }
  }
}

.tool-icon {
  height: 24px;
  display: grid;
  place-items: center;
  color: var(--color-primary);
}

.hint-icon {
  color: var(--color-accent-dark);
}

.input-tip {
  margin: 13px 0 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--color-muted);
  font-size: 9px;

  span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--color-primary-soft);
  }
}

@media (min-width: 1024px) {
  .number-pad.digits-9,
  .number-pad.digits-6 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .number-key {
    min-height: 54px;
  }
  .input-panel {
    padding: 50px 0 0;
  }
}
</style>
