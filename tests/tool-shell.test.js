const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const htmlPath = path.join(root, 'index.html');
const cssPath = path.join(root, 'shared', 'shell.css');
const jsPath = path.join(root, 'shared', 'shell.js');

assert(fs.existsSync(htmlPath), 'index.html must exist');
assert(fs.existsSync(cssPath), 'shared/shell.css must exist');
assert(fs.existsSync(jsPath), 'shared/shell.js must exist');

const html = fs.readFileSync(htmlPath, 'utf8');
const css = fs.readFileSync(cssPath, 'utf8');
const js = fs.readFileSync(jsPath, 'utf8');

[
    'staff-practice.html',
    'theory_practice.html',
    'rhythm-tester.html',
    'interval_memory.html'
].forEach(file => {
    assert(html.includes(file) || js.includes(file), `shell must link ${file}`);
});

assert.strictEqual((html.match(/class="tool-frame\b/g) || []).length, 4);
['staff', 'theory', 'rhythm', 'memory'].forEach(tool => {
    assert(html.includes(`data-frame="${tool}"`), `missing persistent frame: ${tool}`);
});
assert(html.includes('id="mobile-menu"'));
assert(html.includes('id="sidebar-scrim"'));
assert(html.includes('id="fullscreen-toggle"'));
assert(html.includes('aria-current'));
assert(css.includes('@media (max-width:'));
assert(css.includes('prefers-reduced-motion'));
assert(css.includes('touch-action: pan-y'));
assert(css.includes('@media (max-width: 1000px), (max-height: 600px)'));
assert(js.includes('new URLSearchParams'));
assert(js.includes("defaultTool = 'staff'"));
assert(js.includes('history.pushState'));
assert(js.includes('history.replaceState'));
assert(js.includes('popstate'));
assert(js.includes('Escape'));
assert(js.includes('requestFullscreen'));
assert(js.includes("toolId === 'theory'"));
assert(!html.includes('https://'));

console.log('tool-shell: all assertions passed');
