<script setup lang="ts">
import { ArrowRight, Check, ShieldCheck, Sparkles } from 'lucide-vue-next'
import { DIFFICULTIES, SIZE_CONFIG, type Difficulty, type GridSize } from '@/game/sudoku'

const props = defineProps<{
  size: GridSize
  difficulty: Difficulty
}>()

const emit = defineEmits<{
  'update:size': [value: GridSize]
  'update:difficulty': [value: Difficulty]
  start: []
}>()

const sizes: GridSize[] = [4, 6, 9]

function miniCells(size: GridSize) {
  return size === 4 ? 4 : size === 6 ? 6 : 9
}
</script>

<template>
  <aside class="setup-panel" aria-label="新题设置">
    <div class="welcome">
      <span class="eyebrow"><Sparkles :size="13" /> A LITTLE BRAIN BREAK</span>
      <h1>今天，也来<br /><em>动动脑。</em></h1>
      <p>在数字之间，找到片刻专注。</p>
    </div>

    <fieldset class="setting-group">
      <legend><span>01</span> 选择宫格</legend>
      <div class="size-options">
        <button
          v-for="option in sizes"
          :key="option"
          type="button"
          class="size-option"
          :class="{ active: props.size === option }"
          :aria-pressed="props.size === option"
          @click="emit('update:size', option)"
        >
          <span
            class="mini-grid"
            :style="{ gridTemplateColumns: `repeat(${option === 4 ? 2 : 3}, 1fr)` }"
            aria-hidden="true"
          >
            <i v-for="cell in miniCells(option)" :key="cell" :class="{ shaded: cell % 2 === 0 }" />
          </span>
          <strong>{{ option }} × {{ option }}</strong>
          <small>{{ SIZE_CONFIG[option].label }}</small>
          <span v-if="props.size === option" class="selected-check"><Check :size="11" :stroke-width="3" /></span>
        </button>
      </div>
    </fieldset>

    <fieldset class="setting-group difficulty-group">
      <legend><span>02</span> 选择难度</legend>
      <div class="difficulty-options">
        <button
          v-for="item in DIFFICULTIES"
          :key="item.id"
          type="button"
          :class="{ active: props.difficulty === item.id }"
          :aria-pressed="props.difficulty === item.id"
          @click="emit('update:difficulty', item.id)"
        >
          {{ item.label }}
        </button>
      </div>
      <p class="difficulty-copy">
        {{ DIFFICULTIES.find((item) => item.id === props.difficulty)?.description }}
      </p>
    </fieldset>

    <button type="button" class="start-button" @click="emit('start')">
      <span>开始新挑战</span>
      <span class="start-icon"><ArrowRight :size="19" :stroke-width="2.5" /></span>
    </button>
    <p class="unique-note"><ShieldCheck :size="15" /> 每道题都经过唯一解校验</p>

    <details class="help-details">
      <summary>第一次玩？查看操作说明</summary>
      <div>
        <p>先选格子再点数字，也可先点数字再选择空格。开启「笔记」后可记录候选数。</p>
        <p>桌面端支持数字键、方向键，<kbd>N</kbd> 笔记，<kbd>Del</kbd> 清除，<kbd>Space</kbd> 暂停。</p>
      </div>
    </details>
  </aside>
</template>

<style scoped lang="scss">
.setup-panel {
  min-width: 0;
}

.welcome {
  margin-bottom: 28px;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--color-primary);
  font-family: var(--font-number);
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.13em;
}

.welcome h1 {
  margin: 10px 0 8px;
  color: var(--color-text);
  font-size: clamp(32px, 9vw, 42px);
  line-height: 1.22;
  letter-spacing: -0.04em;

  em {
    position: relative;
    z-index: 0;
    color: var(--color-primary-dark);
    font-style: normal;

    &::after {
      content: '';
      position: absolute;
      z-index: -1;
      left: -3px;
      right: -7px;
      bottom: 1px;
      height: 13px;
      border-radius: 4px 9px 4px 8px;
      background: var(--color-accent);
      transform: rotate(-2deg);
    }
  }
}

.welcome p {
  margin: 0;
  color: var(--color-muted);
  font-size: 13px;
}

.setting-group {
  min-width: 0;
  margin: 0 0 24px;
  padding: 0;
  border: 0;

  legend {
    width: 100%;
    margin-bottom: 12px;
    color: var(--color-text);
    font-size: 14px;
    font-weight: 700;

    span {
      margin-right: 7px;
      color: var(--color-primary);
      font-family: var(--font-number);
      font-size: 11px;
    }
  }
}

.size-options {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.size-option {
  position: relative;
  min-height: 116px;
  padding: 14px 6px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 1.5px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
  color: var(--color-text);
  transition: transform 160ms ease, border-color 160ms ease, background-color 160ms ease;

  &.active {
    border-color: var(--color-primary);
    background: var(--color-primary-faint);
    box-shadow: 0 4px 12px var(--color-primary-shadow);
  }

  &:active {
    transform: scale(0.96);
  }

  strong {
    margin-top: 9px;
    font-family: var(--font-number);
    font-size: 15px;
    line-height: 1.2;
  }

  small {
    margin-top: 3px;
    color: var(--color-muted);
    font-size: 10px;
  }
}

.mini-grid {
  width: 33px;
  height: 33px;
  display: grid;
  gap: 2px;
  padding: 3px;
  border: 1.5px solid var(--color-primary);
  border-radius: 5px;

  i {
    border-radius: 1px;
    background: var(--color-primary-soft);

    &.shaded {
      background: var(--color-primary);
    }
  }
}

.selected-check {
  position: absolute;
  top: 7px;
  right: 7px;
  width: 17px;
  height: 17px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--color-primary);
  color: var(--color-on-primary);
}

.difficulty-options {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 5px;
  padding: 5px;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface-muted);

  button {
    min-height: 39px;
    padding: 0 4px;
    border: 0;
    border-radius: 10px;
    background: var(--color-transparent);
    color: var(--color-muted);
    font-size: 13px;
    transition: background-color 160ms ease, color 160ms ease, box-shadow 160ms ease;

    &.active {
      background: var(--color-surface);
      color: var(--color-primary-dark);
      font-weight: 700;
      box-shadow: 0 2px 7px var(--color-shadow-soft);
    }
  }
}

.difficulty-copy {
  margin: 8px 2px 0;
  color: var(--color-muted);
  font-size: 11px;
}

.start-button {
  width: 100%;
  min-height: 56px;
  padding: 6px 7px 6px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 0;
  border-radius: 16px;
  background: var(--color-primary);
  color: var(--color-on-primary);
  font-size: 15px;
  font-weight: 700;
  box-shadow: 0 5px 0 var(--color-primary-dark), 0 10px 20px var(--color-primary-shadow);
  transition: transform 150ms ease, box-shadow 150ms ease;

  &:active {
    transform: translateY(3px);
    box-shadow: 0 2px 0 var(--color-primary-dark), 0 5px 12px var(--color-primary-shadow);
  }
}

.start-icon {
  width: 43px;
  height: 43px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: var(--color-accent);
  color: var(--color-text);
}

.unique-note {
  margin: 14px 0 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  color: var(--color-muted);
  font-size: 10px;
}

.help-details {
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px dashed var(--color-border-strong);
  color: var(--color-muted);
  font-size: 11px;

  summary {
    min-height: 32px;
    color: var(--color-primary-dark);
    font-weight: 600;
  }

  p {
    line-height: 1.8;
  }

  kbd {
    padding: 1px 4px;
    border: 1px solid var(--color-border);
    border-radius: 4px;
    background: var(--color-surface);
    font-family: var(--font-number);
  }
}

@media (min-width: 1024px) {
  .welcome h1 {
    font-size: 36px;
  }
}
</style>
