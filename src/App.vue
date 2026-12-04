<script setup lang="ts">
import { computed, ref } from "vue";
import { ArrowLeft, Eraser, Leaf, Pause, Play } from "lucide-vue-next";
import AppHeader from "@/components/AppHeader.vue";
import NumberPad from "@/components/NumberPad.vue";
import SetupPanel from "@/components/SetupPanel.vue";
import SudokuBoard from "@/components/SudokuBoard.vue";
import WinDialog from "@/components/WinDialog.vue";
import { useMediaQuery } from "@/composables/useMediaQuery";
import { useSudoku } from "@/composables/useSudoku";
import { SIZE_CONFIG } from "@/game/sudoku";

const isMobile = useMediaQuery("(max-width: 1023px)");
const mobileView = ref<"setup" | "game">("setup");
const gameVisible = computed(
  () => !isMobile.value || mobileView.value === "game"
);

const {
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
} = useSudoku(gameVisible);

function beginGame() {
  startNewGame();
  mobileView.value = "game";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showSetup() {
  mobileView.value = "setup";
  window.scrollTo({ top: 0, behavior: "smooth" });
}
</script>

<template>
  <div class="app-shell">
    <AppHeader :elapsed="game.elapsed" @reset="resetGame" />

    <main class="workspace" :class="`mobile-${mobileView}-active`">
      <SetupPanel
        :size="draftSize"
        :difficulty="draftDifficulty"
        @update:size="draftSize = $event"
        @update:difficulty="draftDifficulty = $event"
        @start="beginGame"
      />

      <section class="play-panel" aria-label="数独棋盘区域">
        <div class="game-heading">
          <button type="button" class="mobile-back-button" @click="showSetup">
            <ArrowLeft :size="18" />
          </button>
          <div class="game-title">
            <p>
              <span /> {{ SIZE_CONFIG[size].label }} <b>·</b>
              {{ difficultyLabel }}
            </p>
          </div>
          <button
            type="button"
            class="pause-button"
            :disabled="game.status !== 'playing'"
            aria-label="清除当前格"
            title="清除当前格"
            @click="clearCell"
          >
            <Eraser :size="17" />
            <span>清除</span>
          </button>
          <button
            type="button"
            class="pause-button"
            :disabled="game.status === 'won'"
            :aria-label="game.status === 'paused' ? '继续游戏' : '暂停游戏'"
            @click="togglePause"
          >
            <Play
              v-if="game.status === 'paused'"
              :size="17"
              fill="currentColor"
            />
            <Pause v-else :size="17" fill="currentColor" />
            <span>{{ game.status === "paused" ? "继续" : "暂停" }}</span>
          </button>
        </div>

        <div class="progress-meta">
          <span>完成进度</span>
          <span
            ><strong>{{ completed }}</strong> / {{ totalToFill }} 格</span
          >
        </div>
        <div
          class="progress-track"
          role="progressbar"
          aria-label="完成进度"
          :aria-valuenow="progress"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <span :style="{ width: `${progress}%` }" />
        </div>

        <SudokuBoard
          :game="game"
          :size="size"
          :selected-cell="selectedCell"
          :selected-value="selectedValue"
          :conflicts="conflicts"
          @select="selectCell"
          @resume="togglePause"
        />

        <div
          class="game-status"
          :class="{ error: message.includes('不合适') }"
          aria-live="polite"
        >
          <span class="status-dot" />
          <p>{{ message }}</p>
        </div>
        <div class="game-stats">
          <span
            >错误 <strong>{{ game.mistakes }}</strong></span
          >
          <i />
          <span
            >提示 <strong>{{ game.hintsUsed }}</strong></span
          >
          <i />
          <span
            >题号
            <strong
              >#{{ String(game.puzzle.seed % 100000).padStart(5, "0") }}</strong
            ></span
          >
        </div>
      </section>

      <NumberPad
        :size="size"
        :board="game.board"
        :solution="solution"
        :selected-number="selectedNumber"
        :note-mode="noteMode"
        :can-undo="history.length > 0"
        :disabled="game.status !== 'playing'"
        @input="inputNumber"
        @hint="useHint"
        @undo="undo"
        @toggle-notes="toggleNotes"
      />
    </main>

    <footer class="footer-note">
      <span><Leaf :size="12" /> 每行、每列、每宫内的数字均不重复</span>
      <span>进度已自动保存</span>
    </footer>

    <WinDialog
      :open="winOpen"
      :elapsed="game.elapsed"
      :mistakes="game.mistakes"
      :hints-used="game.hintsUsed"
      @close="winOpen = false"
      @new-game="beginGame"
    />
  </div>
</template>

<style scoped lang="scss">
.app-shell {
  min-height: 100dvh;
}

.workspace {
  width: 100%;
  max-width: 1240px;
  margin: 0 auto;
  padding: 26px max(18px, env(safe-area-inset-right))
    calc(28px + env(safe-area-inset-bottom))
    max(18px, env(safe-area-inset-left));
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 28px;
  align-items: start;
}

.play-panel {
  min-width: 0;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
}

.game-heading {
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.game-title {
  min-width: 0;
  flex: 1;

  p {
    margin: 0 0 3px;
    display: flex;
    align-items: center;
    gap: 5px;
    color: var(--color-primary);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.06em;

    > span {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--color-primary-soft);
    }

    b {
      color: var(--color-border-strong);
    }
  }

  h1 {
    margin: 0;
    overflow: hidden;
    color: var(--color-text);
    font-size: clamp(18px, 5.4vw, 25px);
    line-height: 1.3;
    letter-spacing: -0.02em;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.mobile-back-button,
.pause-button {
  min-width: 36px;
  min-height: 36px;
  padding: 0 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 11px;

  &:active {
    transform: scale(0.95);
  }
}

.mobile-back-button {
  padding: 0;
}

.pause-button {
  color: var(--color-primary-dark);
}

.progress-meta {
  margin-bottom: 7px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--color-muted);
  font-size: 10px;

  strong {
    color: var(--color-primary-dark);
    font-family: var(--font-number);
  }
}

.progress-track {
  height: 5px;
  margin-bottom: 6px;
  overflow: hidden;
  border-radius: 10px;
  background: var(--color-progress-track);

  span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--color-primary-soft);
    transition: width 240ms ease;
  }
}

.game-status {
  min-height: 37px;
  padding: 9px 2px 5px;
  display: flex;
  align-items: flex-start;
  gap: 7px;

  p {
    margin: 0;
    color: var(--color-muted);
    font-size: 10px;
    line-height: 1.6;
  }

  &.error p {
    color: var(--color-danger);
  }
}

.status-dot {
  width: 6px;
  height: 6px;
  margin-top: 5px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: var(--color-primary);
}

.error .status-dot {
  background: var(--color-danger);
}

.game-stats {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--color-muted);
  font-size: 9px;

  strong {
    margin-left: 3px;
    color: var(--color-text);
    font-family: var(--font-number);
    font-weight: 600;
  }

  i {
    width: 1px;
    height: 9px;
    background: var(--color-border-strong);
  }
}

.footer-note {
  padding: 0 18px calc(22px + env(safe-area-inset-bottom));
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px 16px;
  color: var(--color-muted);
  font-size: 9px;

  span {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
}

@media (max-width: 1023px) {
  .mobile-setup-active {
    max-width: 500px;

    .play-panel,
    :deep(.input-panel) {
      display: none;
    }
  }

  .mobile-game-active {
    max-width: 590px;
    padding-top: 10px;
    gap: 6px;

    :deep(.setup-panel) {
      display: none;
    }
  }
}

@media (min-width: 1024px) {
  .workspace {
    padding: 38px 26px 28px;
    grid-template-columns: minmax(215px, 0.8fr) minmax(390px, 1.5fr) minmax(
        205px,
        0.78fr
      );
    gap: clamp(22px, 2.5vw, 38px);
  }

  .mobile-back-button {
    display: none;
  }

  .game-heading {
    margin-bottom: 16px;
  }

  .footer-note {
    max-width: 1240px;
    margin: 0 auto;
    justify-content: space-between;
    padding: 0 28px 24px;
  }
}

@media (min-width: 1200px) {
  .workspace {
    padding-top: 44px;
  }
}
</style>
