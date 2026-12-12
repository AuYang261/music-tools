(function () {
    'use strict';

    const SVG_NS = 'http://www.w3.org/2000/svg';
    const SETTINGS_KEY = 'music-tools.staff-practice.settings';
    const BEST_STREAK_KEY = 'music-tools.staff-practice.best-streak';
    const VALID_CLEFS = ['treble', 'bass', 'mixed'];
    const VALID_DIFFICULTIES = ['basic', 'extended'];

    const state = {
        clef: 'treble',
        difficulty: 'basic',
        sound: true,
        hint: false,
        question: null,
        locked: false,
        attempted: 0,
        correct: 0,
        streak: 0,
        bestStreak: 0,
        responseTotal: 0,
        questionStartedAt: 0,
        lastAttemptAt: 0
    };

    let audioContext = null;
    let nextQuestionTimer = null;

    const elements = {
        staffSvg: document.getElementById('staff-svg'),
        staffContent: document.getElementById('staff-content'),
        clefName: document.getElementById('clef-name'),
        rangeName: document.getElementById('range-name'),
        rangeNote: document.getElementById('range-note'),
        feedback: document.getElementById('feedback'),
        hintChip: document.getElementById('hint-chip'),
        soundToggle: document.getElementById('sound-toggle'),
        hintToggle: document.getElementById('hint-toggle'),
        resetStats: document.getElementById('reset-stats'),
        repeatSound: document.getElementById('repeat-sound'),
        attempted: document.getElementById('attempted'),
        accuracy: document.getElementById('accuracy'),
        streak: document.getElementById('streak'),
        bestStreak: document.getElementById('best-streak'),
        averageTime: document.getElementById('average-time'),
        answers: Array.from(document.querySelectorAll('[data-answer]')),
        clefButtons: Array.from(document.querySelectorAll('[data-clef]')),
        difficultyButtons: Array.from(document.querySelectorAll('[data-difficulty]'))
    };

    function readStoredSettings() {
        try {
            const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
            if (VALID_CLEFS.includes(saved.clef)) state.clef = saved.clef;
            if (VALID_DIFFICULTIES.includes(saved.difficulty)) state.difficulty = saved.difficulty;
            if (typeof saved.sound === 'boolean') state.sound = saved.sound;
            if (typeof saved.hint === 'boolean') state.hint = saved.hint;
            const best = Number(localStorage.getItem(BEST_STREAK_KEY));
            if (Number.isFinite(best) && best > 0) state.bestStreak = best;
        } catch (error) {
            // Storage can be blocked in private browsing; the trainer still works.
        }
    }

    function saveSettings() {
        try {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify({
                clef: state.clef,
                difficulty: state.difficulty,
                sound: state.sound,
                hint: state.hint
            }));
        } catch (error) {
            // Ignore storage availability failures.
        }
    }

    function saveBestStreak() {
        try {
            localStorage.setItem(BEST_STREAK_KEY, String(state.bestStreak));
        } catch (error) {
            // Ignore storage availability failures.
        }
    }

    function element(tagName, attributes) {
        const node = document.createElementNS(SVG_NS, tagName);
        Object.keys(attributes || {}).forEach(function (key) {
            node.setAttribute(key, attributes[key]);
        });
        return node;
    }

    function drawStaff() {
        const question = state.question;
        const config = StaffNotes.CLEFS[question.clef];
        const geometry = StaffNotes.geometryFor(question, question.clef);
        const content = elements.staffContent;
        content.replaceChildren();

        for (let index = 0; index < 5; index += 1) {
            const y = config.topY + index * config.lineGap;
            content.appendChild(element('line', {
                x1: 55,
                y1: y,
                x2: 645,
                y2: y,
                class: 'staff-line'
            }));
        }

        const clef = element('text', {
            x: question.clef === 'treble' ? 102 : 108,
            y: question.clef === 'treble' ? 211 : 172,
            class: 'staff-clef' + (question.clef === 'bass' ? ' staff-clef--bass' : ''),
            'aria-hidden': 'true'
        });
        clef.textContent = config.symbol;
        content.appendChild(clef);

        geometry.ledgerYs.forEach(function (y) {
            content.appendChild(element('line', {
                x1: geometry.x - 39,
                y1: y,
                x2: geometry.x + 39,
                y2: y,
                class: 'staff-ledger'
            }));
        });

        const noteHead = element('ellipse', {
            cx: geometry.x,
            cy: geometry.y,
            rx: 16,
            ry: 11,
            class: 'staff-note',
            transform: 'rotate(-15 ' + geometry.x + ' ' + geometry.y + ')'
        });
        content.appendChild(noteHead);

        const stemX = geometry.stemDirection === 'up' ? geometry.x + 14 : geometry.x - 14;
        const stemY = geometry.stemDirection === 'up' ? geometry.y - 72 : geometry.y + 72;
        content.appendChild(element('line', {
            x1: stemX,
            y1: geometry.y,
            x2: stemX,
            y2: stemY,
            class: 'staff-stem'
        }));

        if (state.hint) {
            const hint = element('text', {
                x: 444,
                y: geometry.y + 7,
                class: 'staff-hint-text',
                'aria-hidden': 'true'
            });
            hint.textContent = question.letter;
            content.appendChild(hint);
        }

        elements.staffSvg.setAttribute(
            'aria-label',
            config.name + '五线谱，请识别当前音符名称'
        );
        elements.clefName.textContent = config.name;
        elements.rangeName.textContent = state.difficulty === 'basic' ? '基础' : '扩展加线';
    }

    function updateContextText() {
        const isExtended = state.difficulty === 'extended';
        elements.rangeNote.textContent = isExtended
            ? '加入更多谱表外加线音'
            : '谱表内与单条加线音';
        elements.rangeName.textContent = isExtended ? '扩展加线' : '基础';
    }

    function flashFeedback(message, type) {
        elements.feedback.textContent = message;
        elements.feedback.className = 'feedback';
        if (type) elements.feedback.classList.add('is-' + type);
    }

    function updateMetrics() {
        const accuracy = state.attempted
            ? (state.correct / state.attempted) * 100
            : null;
        const average = state.attempted
            ? state.responseTotal / state.attempted / 1000
            : null;

        elements.attempted.textContent = String(state.attempted);
        elements.accuracy.textContent = accuracy === null ? '--' : accuracy.toFixed(1) + '%';
        elements.streak.textContent = String(state.streak);
        elements.bestStreak.textContent = String(state.bestStreak);
        elements.averageTime.textContent = average === null ? '--' : average.toFixed(1) + 's';
    }

    function resetAnswerButtons() {
        elements.answers.forEach(function (button) {
            button.disabled = false;
            button.classList.remove('is-correct', 'is-wrong');
        });
    }

    function newQuestion() {
        if (nextQuestionTimer) {
            clearTimeout(nextQuestionTimer);
            nextQuestionTimer = null;
        }

        const pool = StaffNotes.getPool(state.clef, state.difficulty);
        let candidate = pool[Math.floor(Math.random() * pool.length)];
        if (state.question && pool.length > 1) {
            let attempts = 0;
            while (
                candidate.letter === state.question.letter &&
                candidate.octave === state.question.octave &&
                candidate.clef === state.question.clef &&
                attempts < 8
            ) {
                candidate = pool[Math.floor(Math.random() * pool.length)];
                attempts += 1;
            }
        }

        state.question = candidate;
        state.locked = false;
        state.questionStartedAt = performance.now();
        state.lastAttemptAt = state.questionStartedAt;
        elements.hintChip.hidden = !state.hint;
        elements.hintChip.textContent = state.hint ? '提示：' + candidate.letter : '';
        resetAnswerButtons();
        flashFeedback('选择一个音名', null);
        drawStaff();
        updateContextText();
    }

    function ensureAudio() {
        if (!state.sound) return null;
        const AudioConstructor = window.AudioContext || window.webkitAudioContext;
        if (!AudioConstructor) return null;
        if (!audioContext) audioContext = new AudioConstructor();
        if (audioContext.state === 'suspended') {
            audioContext.resume().catch(function () {});
        }
        return audioContext;
    }

    function playCurrentNote() {
        if (!state.question) return;
        const context = ensureAudio();
        if (!context) return;

        const now = context.currentTime;
        const frequency = StaffNotes.noteToFrequency(state.question);
        const master = context.createGain();
        const fundamental = context.createOscillator();
        const overtone = context.createOscillator();
        const overtoneGain = context.createGain();
        const filter = context.createBiquadFilter();

        fundamental.type = 'triangle';
        fundamental.frequency.setValueAtTime(frequency, now);
        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(frequency * 2, now);
        overtoneGain.gain.setValueAtTime(0.16, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2400, now);
        master.gain.setValueAtTime(0.0001, now);
        master.gain.exponentialRampToValueAtTime(0.2, now + 0.012);
        master.gain.exponentialRampToValueAtTime(0.045, now + 0.3);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

        fundamental.connect(filter);
        overtone.connect(overtoneGain).connect(filter);
        filter.connect(master).connect(context.destination);
        fundamental.start(now);
        overtone.start(now);
        fundamental.stop(now + 1);
        overtone.stop(now + 1);
    }

    function answer(letter) {
        if (state.locked || !state.question) return;

        const now = performance.now();
        const elapsed = now - state.lastAttemptAt;
        const isCorrect = letter === state.question.letter;
        const selectedButton = elements.answers.find(function (button) {
            return button.dataset.answer === letter;
        });
        document.querySelectorAll('[data-answer].is-wrong').forEach(function (button) {
            button.classList.remove('is-wrong');
        });

        state.attempted += 1;
        state.responseTotal += elapsed;
        if (isCorrect) {
            state.locked = true;
            state.correct += 1;
            state.streak += 1;
            state.bestStreak = Math.max(state.bestStreak, state.streak);
            saveBestStreak();
            selectedButton.classList.add('is-correct');
            flashFeedback('正确，这个音是 ' + state.question.letter + ' · 听一遍答案音', 'correct');
            elements.answers.forEach(function (button) {
                button.disabled = true;
            });
            playCurrentNote();
            nextQuestionTimer = setTimeout(newQuestion, 760);
        } else {
            state.locked = false;
            state.streak = 0;
            selectedButton.classList.add('is-wrong');
            state.lastAttemptAt = now;
            flashFeedback('错误，再试一次', 'wrong');
        }

        updateMetrics();
    }

    function selectClef(clef) {
        if (!VALID_CLEFS.includes(clef)) return;
        state.clef = clef;
        elements.clefButtons.forEach(function (button) {
            const active = button.dataset.clef === clef;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        saveSettings();
        newQuestion();
    }

    function selectDifficulty(difficulty) {
        if (!VALID_DIFFICULTIES.includes(difficulty)) return;
        state.difficulty = difficulty;
        elements.difficultyButtons.forEach(function (button) {
            const active = button.dataset.difficulty === difficulty;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        saveSettings();
        newQuestion();
    }

    function toggleSound() {
        state.sound = !state.sound;
        elements.soundToggle.classList.toggle('is-active', state.sound);
        elements.soundToggle.setAttribute('aria-pressed', String(state.sound));
        elements.soundToggle.textContent = state.sound ? '声音 开' : '声音 关';
        saveSettings();
        if (state.sound) playCurrentNote();
    }

    function toggleHint() {
        state.hint = !state.hint;
        elements.hintToggle.classList.toggle('is-active', state.hint);
        elements.hintToggle.setAttribute('aria-pressed', String(state.hint));
        elements.hintChip.hidden = !state.hint;
        elements.hintChip.textContent = state.hint && state.question
            ? '提示：' + state.question.letter
            : '';
        saveSettings();
        drawStaff();
    }

    function resetStatistics() {
        state.attempted = 0;
        state.correct = 0;
        state.streak = 0;
        state.bestStreak = 0;
        state.responseTotal = 0;
        saveBestStreak();
        updateMetrics();
        newQuestion();
        flashFeedback('统计已重置，继续练习', null);
    }

    function setupListeners() {
        elements.clefButtons.forEach(function (button) {
            button.addEventListener('click', function () {
                selectClef(button.dataset.clef);
            });
        });
        elements.difficultyButtons.forEach(function (button) {
            button.addEventListener('click', function () {
                selectDifficulty(button.dataset.difficulty);
            });
        });
        elements.answers.forEach(function (button) {
            button.addEventListener('click', function () {
                answer(button.dataset.answer);
            });
        });
        elements.soundToggle.addEventListener('click', toggleSound);
        elements.hintToggle.addEventListener('click', toggleHint);
        elements.resetStats.addEventListener('click', resetStatistics);
        elements.repeatSound.addEventListener('click', playCurrentNote);

        document.addEventListener('keydown', function (event) {
            if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
            const target = event.target;
            if (target && /^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) return;
            const letter = event.key.toUpperCase();
            if (/^[A-G]$/.test(letter)) {
                event.preventDefault();
                answer(letter);
            }
        });
    }

    function init() {
        readStoredSettings();
        elements.soundToggle.classList.toggle('is-active', state.sound);
        elements.soundToggle.setAttribute('aria-pressed', String(state.sound));
        elements.soundToggle.textContent = state.sound ? '声音 开' : '声音 关';
        elements.hintToggle.classList.toggle('is-active', state.hint);
        elements.hintToggle.setAttribute('aria-pressed', String(state.hint));
        elements.clefButtons.forEach(function (button) {
            const active = button.dataset.clef === state.clef;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        elements.difficultyButtons.forEach(function (button) {
            const active = button.dataset.difficulty === state.difficulty;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        setupListeners();
        updateMetrics();
        newQuestion();
    }

    init();
}());
