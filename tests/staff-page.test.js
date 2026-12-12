const assert = require('assert');
const fs = require('fs');
const path = require('path');

const pagePath = path.join(__dirname, '..', 'staff-practice.html');
assert(fs.existsSync(pagePath), 'staff-practice.html must exist');

const html = fs.readFileSync(pagePath, 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'staff-practice.css'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, '..', 'staff-practice.js'), 'utf8');
assert(html.includes('<meta name="viewport"'));
assert(html.includes('id="staff-svg"'));
assert(html.includes('viewBox='));
assert(html.includes('data-clef="treble"'));
assert(html.includes('data-clef="bass"'));
assert(html.includes('data-clef="mixed"'));
assert(html.includes('data-difficulty="basic"'));
assert(html.includes('data-difficulty="extended"'));
assert(html.includes('id="sound-toggle"'));
assert(html.includes('id="hint-toggle"'));
assert(html.includes('id="reset-stats"'));
assert(html.includes('id="repeat-sound"'));
assert(html.includes('id="feedback"'));
assert(html.includes('aria-live="polite"'));
assert(html.includes('src="staff-notes.js"'));
assert(/href="staff-practice\.css(?:\?[^"]+)?"/.test(html));
assert(html.includes('class="answer-piano"'));

const answers = [...html.matchAll(/data-answer="([A-G])"/g)].map(match => match[1]);
assert.deepStrictEqual(answers, ['C', 'D', 'E', 'F', 'G', 'A', 'B']);
const accidentals = [...html.matchAll(/data-accidental="([A-G]#)"/g)].map(match => match[1]);
assert.deepStrictEqual(accidentals, ['C#', 'D#', 'F#', 'G#', 'A#']);
assert(html.includes('class="piano-key piano-key--white answer-button"'));
assert(html.includes('class="piano-key piano-key--black"'));

['attempted', 'accuracy', 'streak', 'best-streak', 'average-time'].forEach(id => {
    assert(html.includes(`id="${id}"`), `missing statistics element: ${id}`);
});

assert(css.includes('@media (max-width:'));
assert(css.includes('.answer-piano'));
assert(css.includes('.piano-key--black'));
assert(!html.includes('<iframe'));

const answerFunction = js.slice(js.indexOf('function answer('), js.indexOf('function selectClef('));
const wrongStart = answerFunction.indexOf('} else {');
const wrongBranch = answerFunction.slice(
    wrongStart,
    answerFunction.indexOf('updateMetrics();', wrongStart)
);
assert(wrongBranch.includes("flashFeedback('错误，再试一次', 'wrong')"));
assert(wrongBranch.includes('state.locked = false'));
assert(!wrongBranch.includes('state.question.letter'));
assert(!wrongBranch.includes('correctButton'));
assert(!wrongBranch.includes('playCurrentNote()'));
assert(!wrongBranch.includes('nextQuestionTimer'));

console.log('staff-page: all assertions passed');
