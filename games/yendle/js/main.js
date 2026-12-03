import { loadAllData } from './dataloader.js';
import * as UI from './ui.js';
import { roundKey, restoreRound } from './round-save.js';
import * as Graphs from './graphs.js';
import {
  buildDisplayNames,
  canonicalId,
  createGame,
  displayName,
  getHint,
  getNextPendingId,
  markSilhouetteHint,
  normalizeHints,
  progress,
  resolveGuess,
  validateGuess
} from './game.js';
import { DEFAULT_DIFFICULTY, DEFAULT_PACK, DIFICULTADES, HINTS_LIMIT, PACKS, resolvePackId } from './constants.js';
import {
  buildShareText,
  getBuenosAiresDateKey,
  markTutorialSeen,
  shouldShowTutorial,
  playCue,
  readSoundEnabled,
  readStats,
  recordResult,
  seededRandom,
  setSoundEnabled,
  shareText,
  statsSummary
} from './pro.js';

const mapContainer = document.getElementById('map-container');
const statusEl = document.getElementById('status');

function readGameOptions() {
  const params = new URLSearchParams(location.search);
  const packId = resolvePackId(params.get('p') || localStorage.getItem('yendle_pack') || localStorage.getItem('travle_pack') || DEFAULT_PACK);
  const pack = PACKS[packId] || PACKS[DEFAULT_PACK];
  const dailyOnly = !!pack.routeRules?.dailyOnly;
  const rawDifficultySource = dailyOnly
    ? pack.defaultDifficulty
    : (params.get('d') || localStorage.getItem('yendle_dificultad') || localStorage.getItem('travle_dificultad') || pack.defaultDifficulty || DEFAULT_DIFFICULTY);
  const rawDifficulty = String(rawDifficultySource || DEFAULT_DIFFICULTY).toLowerCase();
  const allowedDifficulties = pack.routeRules?.availableDifficulties || ['facil', 'medio', 'dificil'];
  const fallbackDifficulty = allowedDifficulties.includes(pack.defaultDifficulty) ? pack.defaultDifficulty : allowedDifficulties[0] || DEFAULT_DIFFICULTY;
  const difficulty = allowedDifficulties.includes(rawDifficulty) ? rawDifficulty : fallbackDifficulty;
  const isDaily = dailyOnly || params.get('daily') === '1';
  localStorage.setItem('yendle_pack', packId);
  return {
    packId,
    difficulty,
    isDaily,
    dateKey: getBuenosAiresDateKey()
  };
}

function setStatus(message, tone = 'neutral') {
  if (statusEl) {
    statusEl.textContent = message;
    statusEl.dataset.tone = tone;
  }
}

if (!mapContainer) {
  // Index page: main.js is intentionally inert there.
} else {
  init();
}

async function init() {
  const options = readGameOptions();
  const initialPack = PACKS[options.packId] || PACKS[DEFAULT_PACK];
  document.title = (initialPack.gameTitle || 'YENDLE') + ' | Juego';
  UI.setPackLabels(initialPack);
  UI.updateAciertos({ aciertos: 0, total: 0 });

  try {
    setStatus('Cargando datos...');

    const data = await loadAllData(options.packId);
    const hints = normalizeHints(data.pistas);
    const names = buildDisplayNames(data.barrios);
    let state;
    let roundAttempts = 0;
    let roundStartedAt = Date.now();
    let lastShareText = '';
    let lastResult = null;
    const saveKey = roundKey(options);
    let actions = [];
    let storedRound = null;
    const readRound = () => {
      try { return localStorage.getItem(saveKey); } catch { return null; }
    };

    function isCurrentRound() {
      if (!options.isDaily) return true;
      if (getBuenosAiresDateKey() === options.dateKey && readRound() === storedRound) return true;
      location.reload();
      return false;
    }

    function saveAction(kind, value) {
      if (!options.isDaily) return;
      actions.push(value === undefined ? {kind} : {kind,value});
      const snapshot = JSON.stringify({route:state.targetPath.join('|'), actions});
      try {
        localStorage.setItem(saveKey,snapshot);
        storedRound = snapshot;
      } catch { /* The round remains playable when storage is full. */ }
    }

    const pack = data.pack;
    const routeRules = pack.routeRules || {};
    document.title = (pack.gameTitle || 'YENDLE') + ' | Juego';
    const difficultyLabel = DIFICULTADES[options.difficulty]?.label || 'Turista';
    const label = (id) => names[canonicalId(id)] || displayName(id);
    const autocompleteItems = () => Array.from(state.graph.keys())
      .filter((id) => id !== state.start && id !== state.end && !state.excludedRouteIds?.has(id))
      .map((id) => ({ id, label: label(id) }))
      .sort((a, b) => a.label.localeCompare(b.label, 'es'));

    function randomForCurrentMode() {
      if (!options.isDaily) return Math.random;
      return seededRandom('yendle:' + options.packId + ':' + options.dateKey + ':' + options.difficulty);
    }

    function createRound() {
      state = createGame(data.relaciones, options.difficulty, randomForCurrentMode(), {
        unitSingular: pack.unitSingular,
        unitPlural: pack.unitPlural,
        mapLabel: pack.label,
        routeRules: pack.routeRules,
        geojson: data.barrios
      });
      roundAttempts = 0;
      roundStartedAt = Date.now();
      lastShareText = '';
      lastResult = null;
    }

    function syncHeader() {
      UI.setPartidaInfo(label(state.start));
      UI.setLlegada(label(state.end));
      UI.updateAciertos(progress(state));
      UI.setModeBadge(
        options.isDaily ? 'Ruta diaria · ' + options.dateKey : 'Ruta aleatoria · ' + difficultyLabel,
        options.isDaily ? 'daily' : 'random'
      );
      UI.setDailyModeActions(options.isDaily, {
        disableNewRoute: !!routeRules.disableNewRoute
      });
    }

    function syncStats() {
      UI.renderStats(statsSummary(readStats()));
    }

    function drawInitialRoute() {
      Graphs.clearHighlights();
      Graphs.highlightRoute([state.start, state.end]);
    }

    function startRandomRoute() {
      if (routeRules.dailyOnly || routeRules.disableNewRoute) {
        UI.showToast('Esta versión tiene una única ruta diaria. Mañana hay una nueva.', true);
        return;
      }
      options.isDaily = false;
      history.replaceState(null, '', 'yendle.html?p=' + encodeURIComponent(options.packId) + '&d=' + encodeURIComponent(options.difficulty));
      UI.showToast('Saliste de la ruta diaria. Ahora jugás una ruta aleatoria.');
      resetGame();
    }

    function resetCurrentRoute() {
      if (routeRules.disableRetry) {
        UI.showToast('La ruta diaria no se puede reintentar. Mañana hay una nueva.', true);
        return;
      }

      const route = state.targetPath.slice();
      const graph = state.graph;
      state = {
        graph,
        difficulty: options.difficulty,
        targetPath: route,
        start: route[0],
        end: route[route.length - 1],
        guessed: new Set(),
        wrongGuesses: [],
        usedHints: {},
        revealedHints: [],
        usedHintCount: 0,
        status: 'playing',
        excludedRouteIds: new Set(state.excludedRouteIds || []),
        unitSingular: pack.unitSingular,
        unitPlural: pack.unitPlural,
        mapLabel: pack.label
      };
      roundAttempts = 0;
      roundStartedAt = Date.now();
      lastShareText = '';
      lastResult = null;
      UI.resetGameUI();
      syncHeader();
      syncStats();
      drawInitialRoute();
      UI.setupAutocomplete(autocompleteItems(), handleGuess);
    }

    function resetGame() {
      createRound();
      UI.resetGameUI();
      syncHeader();
      syncStats();
      drawInitialRoute();
      UI.setupAutocomplete(autocompleteItems(), handleGuess);
    }

    function revealRoute() {
      Graphs.clearHighlights();
      Graphs.highlightRoute(state.targetPath);
      for (const id of state.targetPath.slice(1, -1)) {
        Graphs.highlightNode(id, true);
      }
    }

    function buildResult(status) {
      return {
        completionId: options.isDaily
          ? 'daily:' + options.packId + ':' + options.dateKey + ':' + options.difficulty
          : 'round:' + roundStartedAt,
        status,
        isDaily: options.isDaily,
        dateKey: options.dateKey,
        packId: options.packId,
        packLabel: pack.label,
        gameLabel: pack.gameTitle,
        difficulty: options.difficulty,
        difficultyLabel,
        attempts: roundAttempts,
        hintsUsed: state.usedHintCount,
        routeLabel: label(state.start) + ' → ' + label(state.end),
        pathLabel: state.targetPath.map(label).join(' → ')
      };
    }

    function showRoundEnd() {
      const won = state.status === 'won';
      UI.showStatus(won ? 'Ruta completada. Felicitaciones.' : 'Esta era la ruta correcta.', won ? 'success' : 'error');
      let message;
      if (routeRules.dailyOnly) {
        message = won ? 'Compartí tu resultado. Mañana hay una nueva ruta diaria.'
          : 'Mañana vas a tener una nueva ruta diaria para volver a intentar.';
      } else if (options.isDaily) {
        message = 'Compartí, reintentá la diaria o pasá a una ruta libre.';
      } else {
        message = 'Compartí el resultado, reintentá esta ruta o pedí una nueva.';
      }
      UI.showEndGame({
        title:won ? (options.isDaily ? 'Ruta diaria completada' : 'Ruta completada') : 'Ruta revelada',
        message, tone:won ? 'success' : 'error',
        canRetry:!routeRules.disableRetry, canNewRoute:!routeRules.disableNewRoute
      });
    }

    function completeRound(status) {
      lastResult = buildResult(status);
      const stats = recordResult(lastResult);
      lastShareText = buildShareText(lastResult, stats);
      syncStats();
      return lastResult;
    }

    async function handleGuess(rawGuess) {
      if (!isCurrentRound()) return;
      const resolvedGuess = resolveGuess(rawGuess, autocompleteItems());
      if (resolvedGuess.type === 'ambiguous') {
        const options = resolvedGuess.matches.slice(0, 4).map((match) => match.label).join(', ');
        UI.showToast('Hay varias opciones para "' + resolvedGuess.input + '": ' + options + '. Escribí un poco más.', true);
        UI.triggerInputFeedback('error');
        playCue('error');
        return;
      }

      const result = validateGuess(state, resolvedGuess.type === 'resolved' ? resolvedGuess.id : rawGuess);

      if (['invalid','wrong','correct'].includes(result.type)) {
        saveAction('guess', resolvedGuess.type === 'resolved' ? resolvedGuess.id : rawGuess);
      }

      if (result.type === 'empty') {
        UI.showToast(result.message, true);
        UI.triggerInputFeedback('error');
        playCue('error');
        return;
      }

      if (result.type === 'invalid') {
        roundAttempts += 1;
        UI.showToast(result.message, true);
        UI.addGuessResult(rawGuess, 'incorrect', result.id);
        UI.triggerInputFeedback('error');
        UI.clearInput();
        playCue('error');
        return;
      }

      if (result.type === 'revealed' || result.type === 'duplicate' || result.type === 'finished') {
        UI.showToast(result.message, result.type !== 'duplicate');
        UI.clearInput();
        return;
      }

      if (result.type === 'correct') {
        roundAttempts += 1;
        UI.showStatus('Correcto: ' + label(result.id), 'success');
        Graphs.highlightNode(result.id, true);
        UI.addGuessResult(label(result.id), 'correct', result.id);
        UI.triggerInputFeedback('success');
        UI.updateAciertos(progress(state));
        UI.clearInput();
        playCue(result.finished ? 'win' : 'success');

        if (result.finished) {
          completeRound('won');
          revealRoute();
          UI.startWinAnimation();
          showRoundEnd();
        }
        return;
      }

      if (result.type === 'wrong') {
        roundAttempts += 1;
        UI.showStatus('Incorrecto: ' + label(result.id), 'error');
        Graphs.highlightNode(result.id, false);
        UI.addGuessResult(label(result.id), 'incorrect', result.id);
        UI.triggerInputFeedback('error');
        UI.clearInput();
        playCue('error');
      }
    }

    UI.setupUI();
    UI.registerHandlers({
      onGuess: handleGuess,
      onSilhouette: () => {
        if (!isCurrentRound() || state.status !== 'playing') return;
        if (state.usedHintCount >= HINTS_LIMIT) {
          UI.showToast('No quedan pistas disponibles.', true);
          playCue('error');
          return;
        }

        const target = getNextPendingId(state);
        if (!target) {
          UI.showToast('No quedan ' + (pack.unitPlural || 'barrios') + ' pendientes.', true);
          return;
        }

        if (!markSilhouetteHint(state, target)) {
          UI.showToast('La silueta de este tramo ya fue usada.', true);
          return;
        }

        saveAction('silhouette');
        Graphs.showSilhouette(target);
        UI.showToast('Silueta revelada para el próximo barrio pendiente.');
        playCue('hint');
      },
      onHint: () => {
        if (!isCurrentRound() || state.status !== 'playing') return;
        const hint = getHint(state, hints);
        if (!hint.ok) {
          UI.showToast(hint.message, true);
          playCue('error');
          return;
        }

        saveAction('hint');
        UI.showHint(hint.text, state.usedHintCount, HINTS_LIMIT);
        playCue('hint');
      },
      onReset: () => UI.showHintList(state.revealedHints),
      onGiveUp: () => {
        if (!isCurrentRound() || state.status !== 'playing') return;
        saveAction('giveup');
        state.status = 'gave_up';
        completeRound('gave_up');
        revealRoute();
        UI.startDefeatAnimation();
        showRoundEnd();
        playCue('giveup');
      },
      onNewRoute: () => {
        if (routeRules.disableNewRoute) {
          UI.showToast('Esta versión tiene una única ruta diaria. Mañana hay una nueva.', true);
          return;
        }
        if (options.isDaily) {
          startRandomRoute();
          return;
        }
        resetGame();
      },
      onRetryRoute: resetCurrentRoute,
      onShare: async () => {
        if (!lastShareText && lastResult) lastShareText = buildShareText(lastResult, readStats());
        if (!lastShareText) {
          UI.showToast('Terminá la partida para compartir el resultado.', true);
          return;
        }
        try {
          const message = await shareText(lastShareText);
          UI.showToast(message);
        } catch {
          UI.showToast('No se pudo compartir el resultado.', true);
        }
      },
      onTutorialClose: markTutorialSeen,
      onSoundToggle: () => {
        const enabled = !readSoundEnabled();
        setSoundEnabled(enabled);
        UI.updateSoundToggle(enabled);
        if (enabled) playCue('success');
      },
      onHistoryClick: (id, status) => {
        Graphs.toggleHighlight(id, status === 'correct');
      }
    });

    UI.setPackLabels(pack);
    createRound();
    storedRound = options.isDaily ? readRound() : null;
    const restored = restoreRound(storedRound, state, hints);
    actions = restored.actions;
    roundAttempts = restored.history.length;
    for (const attempt of restored.history) {
      UI.addGuessResult(attempt.type === 'invalid' ? attempt.input : label(attempt.id),
        attempt.type === 'correct' ? 'correct' : 'incorrect', attempt.id);
    }

    function drawSavedRound() {
      drawInitialRoute();
      if (state.status !== 'playing') return revealRoute();
      for (const attempt of restored.history) {
        if (attempt.type !== 'invalid') Graphs.highlightNode(attempt.id, attempt.type === 'correct');
      }
      if (restored.silhouette === getNextPendingId(state) && restored.silhouette) {
        Graphs.showSilhouette(restored.silhouette);
      }
    }
    Graphs.renderMap(mapContainer, null, data.barrios, drawSavedRound, {
      decorativeRegions: pack.decorativeRegions || {}
    });
    syncHeader();
    syncStats();
    UI.updateSoundToggle(readSoundEnabled());
    UI.setupAutocomplete(autocompleteItems(), handleGuess);
    UI.clearInput();
    if (state.status === 'playing') {
      const latest = actions.at(-1);
      if (latest?.kind === 'hint') UI.showHint(state.revealedHints.at(-1), state.usedHintCount, HINTS_LIMIT);
      else setStatus(actions.length ? 'Retomaste la ruta diaria.' : '');
    } else {
      completeRound(state.status);
      showRoundEnd();
    }
    if (shouldShowTutorial()) UI.showTutorial();
    window.addEventListener('storage', event => {
      if (event.key === saveKey || event.key === null) isCurrentRound();
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) isCurrentRound();
    });
  } catch (error) {
    console.error(error);
    setStatus('Error inicializando el juego: ' + error.message, 'error');
  }
}
