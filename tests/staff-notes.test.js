const assert = require('assert');
const {
    CLEFS,
    noteFromStep,
    stepFromNote,
    getPool,
    geometryFor,
    noteToFrequency
} = require('../staff-notes.js');

assert.deepStrictEqual(noteFromStep(stepFromNote('E', 4)), {
    letter: 'E',
    octave: 4,
    step: 30
});
assert.deepStrictEqual(noteFromStep(stepFromNote('C', 6)), {
    letter: 'C',
    octave: 6,
    step: 42
});

const trebleBasic = getPool('treble', 'basic');
const bassBasic = getPool('bass', 'basic');
const mixedBasic = getPool('mixed', 'basic');
assert.strictEqual(trebleBasic.length, 13);
assert.strictEqual(trebleBasic[0].letter, 'C');
assert.strictEqual(trebleBasic[0].octave, 4);
assert.strictEqual(trebleBasic.at(-1).letter, 'A');
assert.strictEqual(trebleBasic.at(-1).octave, 5);
assert.strictEqual(bassBasic.length, 9);
assert.strictEqual(bassBasic[0].letter, 'C');
assert.strictEqual(bassBasic[0].octave, 3);
assert.strictEqual(bassBasic.at(-1).letter, 'D');
assert.strictEqual(bassBasic.at(-1).octave, 4);
assert.strictEqual(mixedBasic.length, trebleBasic.length + bassBasic.length);
assert(mixedBasic.some(note => note.clef === 'treble'));
assert(mixedBasic.some(note => note.clef === 'bass'));

assert.strictEqual(getPool('treble', 'extended').length, 18);
assert.strictEqual(getPool('bass', 'extended').length, 16);

const trebleE4 = geometryFor({ letter: 'E', octave: 4 }, 'treble');
const trebleF5 = geometryFor({ letter: 'F', octave: 5 }, 'treble');
const trebleC4 = geometryFor({ letter: 'C', octave: 4 }, 'treble');
const trebleA5 = geometryFor({ letter: 'A', octave: 5 }, 'treble');
const trebleC6 = geometryFor({ letter: 'C', octave: 6 }, 'treble');
const bassG2 = geometryFor({ letter: 'G', octave: 2 }, 'bass');
assert.strictEqual(trebleE4.y, CLEFS.treble.bottomY);
assert.strictEqual(trebleF5.y, CLEFS.treble.topY);
assert.strictEqual(trebleC4.y, 200);
assert.deepStrictEqual(trebleC4.ledgerYs, [200]);
assert.deepStrictEqual(trebleA5.ledgerYs, [80]);
assert.deepStrictEqual(trebleC6.ledgerYs, [80, 60]);
assert.strictEqual(bassG2.y, CLEFS.bass.bottomY);

assert(Math.abs(noteToFrequency({ letter: 'A', octave: 4 }) - 440) < 0.0001);
assert(Math.abs(noteToFrequency({ letter: 'E', octave: 2 }) - 82.4069) < 0.001);

console.log('staff-notes: all assertions passed');
