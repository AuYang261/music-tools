const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const staffCss = fs.readFileSync(path.join(root, 'staff-practice.css'), 'utf8');
const rhythmHtml = fs.readFileSync(path.join(root, 'rhythm-tester.html'), 'utf8');
const memoryHtml = fs.readFileSync(path.join(root, 'interval_memory.html'), 'utf8');

assert(staffCss.includes('height: 100dvh;'));
assert(staffCss.includes('overflow: hidden;'));
assert(staffCss.includes('.practice-layout') && staffCss.includes('min-height: 0;'));
assert(/#staff-svg\s*\{[^}]*height: 100%/s.test(staffCss));

assert(rhythmHtml.includes('height: 100dvh;'));
assert(/html,\s*body\s*\{[^}]*overflow:\s*hidden/s.test(rhythmHtml));
assert(/canvas\s*\{[^}]*width:\s*min\(100%,\s*600px\)/s.test(rhythmHtml));

assert(memoryHtml.includes('height: 100dvh;'));
assert(memoryHtml.includes('grid-template-columns: repeat(4, minmax(0, 1fr));'));
assert(/\.index-panel|\.page\s*\{[^}]*height:\s*100%/s.test(memoryHtml));

console.log('fit-screen: all assertions passed');
