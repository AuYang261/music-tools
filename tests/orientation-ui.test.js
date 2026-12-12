const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const theory = fs.readFileSync(path.join(root, 'theory_practice.html'), 'utf8');
const staffHtml = fs.readFileSync(path.join(root, 'staff-practice.html'), 'utf8');
const staffCss = fs.readFileSync(path.join(root, 'staff-practice.css'), 'utf8');
const shellJs = fs.readFileSync(path.join(root, 'shared', 'shell.js'), 'utf8');
const rhythm = fs.readFileSync(path.join(root, 'rhythm-tester.html'), 'utf8');

assert(!shellJs.includes('requestTheoryFullscreen'));
assert(shellJs.includes('autoFullscreenInFlight'));
assert(shellJs.includes('autoFullscreenPending'));
assert(shellJs.includes('requestQueuedAutoFullscreen'));
assert(shellJs.includes('fullscreenOrigin === \'auto\''));
assert(shellJs.includes('syncOrientationFullscreen'));
assert(theory.includes('横屏效果更佳'));
assert(!theory.includes('请旋转手机至横屏模式'));
assert(theory.includes('@media (orientation: portrait)'));
assert(theory.includes('@media (orientation: landscape)'));
assert(theory.includes('.piano .key:nth-child(n + 13)'));

assert(staffHtml.includes('class="orientation-tip"'));
assert(staffHtml.includes('class="landscape-settings"'));
assert(staffCss.includes('@media (orientation: landscape) and (max-height: 500px)'));
assert(fs.readFileSync(path.join(root, 'shared', 'shell.css'), 'utf8')
    .includes('(pointer: coarse) and (orientation: landscape)'));

assert(rhythm.includes('--rhythm-bg: #090c0f'));
assert(rhythm.includes('--rhythm-surface: #14191e'));
assert(!rhythm.includes('#2c3e50'));

console.log('orientation-ui: all assertions passed');
