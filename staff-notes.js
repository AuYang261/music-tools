(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) {
        module.exports = api;
    }
    if (root) {
        root.StaffNotes = api;
    }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
    const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

    const CLEFS = {
        treble: {
            id: 'treble',
            name: '高音谱号',
            symbol: '\uD834\uDD1E',
            bottomY: 180,
            topY: 100,
            lineGap: 20,
            bottomStep: 30,
            ranges: {
                basic: [28, 40],
                extended: [25, 42]
            }
        },
        bass: {
            id: 'bass',
            name: '低音谱号',
            symbol: '\uD834\uDD22',
            bottomY: 180,
            topY: 100,
            lineGap: 20,
            bottomStep: 18,
            ranges: {
                basic: [21, 29],
                extended: [16, 31]
            }
        }
    };

    function stepFromNote(letter, octave) {
        const upper = String(letter).toUpperCase();
        const letterIndex = LETTERS.indexOf(upper);
        if (letterIndex === -1 || !Number.isInteger(octave)) {
            throw new Error('Invalid natural note');
        }
        return octave * 7 + letterIndex;
    }

    function noteFromStep(step) {
        if (!Number.isInteger(step)) {
            throw new Error('Step must be an integer');
        }
        const octave = Math.floor(step / 7);
        const letter = LETTERS[((step % 7) + 7) % 7];
        return { letter, octave, step };
    }

    function getPool(clef, difficulty) {
        const clefIds = clef === 'mixed' ? ['treble', 'bass'] : [clef];
        const rangeKey = difficulty === 'extended' ? 'extended' : 'basic';
        const notes = [];

        clefIds.forEach(function (clefId) {
            const config = CLEFS[clefId];
            if (!config) {
                throw new Error('Unknown clef: ' + clefId);
            }
            const range = config.ranges[rangeKey];
            for (let step = range[0]; step <= range[1]; step += 1) {
                const note = noteFromStep(step);
                note.clef = clefId;
                notes.push(note);
            }
        });

        return notes;
    }

    function ledgerLinesFor(noteY, config) {
        const ledgerYs = [];
        const gap = config.lineGap;

        for (let y = config.topY - gap; y >= noteY; y -= gap) {
            ledgerYs.push(y);
        }
        for (let y = config.bottomY + gap; y <= noteY; y += gap) {
            ledgerYs.push(y);
        }

        return ledgerYs;
    }

    function geometryFor(note, clef) {
        const config = CLEFS[clef];
        if (!config) {
            throw new Error('Unknown clef: ' + clef);
        }

        const step = Number.isInteger(note.step)
            ? note.step
            : stepFromNote(note.letter, note.octave);
        const y = config.bottomY - (step - config.bottomStep) * (config.lineGap / 2);

        return {
            y,
            x: 330,
            stemDirection: y <= 140 ? 'down' : 'up',
            ledgerYs: ledgerLinesFor(y, config)
        };
    }

    function noteToFrequency(note) {
        const upper = String(note.letter).toUpperCase();
        const midi = 12 * (note.octave + 1) + SEMITONES[upper];
        return 440 * Math.pow(2, (midi - 69) / 12);
    }

    return {
        LETTERS,
        CLEFS,
        stepFromNote,
        noteFromStep,
        getPool,
        geometryFor,
        noteToFrequency
    };
}));
