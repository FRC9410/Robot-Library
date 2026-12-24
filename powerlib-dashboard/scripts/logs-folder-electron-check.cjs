// Run from powerlib-dashboard/ after a build, with: npx electron scripts/logs-folder-electron-check.cjs
// The production app with a fake folder picker and a fake robot; no robot connections.
const { app, dialog, ipcMain } = require('electron');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const project = path.resolve(__dirname, '..');
const fixture = path.join(project, '../build/dashboard-checks/logs-folder-' + Date.now());
const picked = path.join(fixture, 'my logs');
const other = path.join(fixture, 'other logs');
const runName = 'KSLA_Q6_rio_2026-03-20_14-39-56.wpilog';
for (const folder of [picked, other]) fs.mkdirSync(folder, { recursive: true });
fs.mkdirSync(path.join(fixture, 'logs'));
fs.writeFileSync(path.join(fixture, 'logs', 'KSLA_Q9_rio_2026-03-20_16-00-00.wpilog'), 'project log');
fs.writeFileSync(path.join(picked, runName), 'saved log');
fs.writeFileSync(path.join(fixture, 'build.gradle'), '// isolated UI check');
process.chdir(fixture);
app.setPath('userData', path.join(fixture, 'profile'));
process.on('uncaughtException', error => { console.error(error); app.exit(1); });
process.on('unhandledRejection', error => { console.error(error); app.exit(1); });
setTimeout(() => { console.error('Logs folder check timed out.'); app.exit(1); }, 30000).unref();

let answer = null;
let asked = 0;
dialog.showOpenDialog = async () => { asked++; return answer ? { canceled: false, filePaths: [answer] } : { canceled: true, filePaths: [] }; };

let window;
const evaluate = code => window.webContents.executeJavaScript(code);
const wait = async (predicate, what) => {
  for (let i = 0; i < 200; i++) { if (await predicate()) return; await new Promise(resolve => setTimeout(resolve, 25)); }
  throw Error('Timed out waiting for ' + what);
};
const shows = text => evaluate(`document.body.textContent.includes(${JSON.stringify(text)})`);
const click = async text => {
  const find = `[...document.querySelectorAll('button,[role=tab]')].filter(el=>el.textContent===${JSON.stringify(text)}&&!el.disabled).at(-1)`;
  await wait(() => evaluate(`!!${find}`), `the ${text} button`);
  await evaluate(`${find}.click()`);
};
const screenshot = async name => {
  await new Promise(resolve => setTimeout(resolve, 500)); // let the popup finish fading in
  fs.writeFileSync(path.join(fixture, name + '.png'), (await window.webContents.capturePage()).toPNG());
};

app.on('browser-window-created', (_event, created) => {
  window = created; window.hide(); window.webContents.setBackgroundThrottling(false);
  window.webContents.on('console-message', details => { if (details.level === 'error') console.error(details.message); });
  window.webContents.session.webRequest.onBeforeRequest({ urls: ['ws://*/*', 'wss://*/*'] }, (_details, done) => done({ cancel: true }));
  window.webContents.once('did-finish-load', async () => {
    const downloads = [];
    for (const [channel, reply] of [
      ['find-robot', () => 'fake-robot'],
      ['list-robot-logs', () => ({ host: 'fake-robot', username: 'lvuser', files: [{ path: '/U/logs/' + runName.replace('Q6', 'Q7'), folder: '/U/logs', name: runName.replace('Q6', 'Q7'), modifiedMs: 0, size: 9 }] })],
      ['download-robot-logs', (_e, _items, root) => { downloads.push(root); return []; }]
    ]) { ipcMain.removeHandler('powerlib:' + channel); ipcMain.handle('powerlib:' + channel, reply); }
    try {
      window.setContentSize(1280, 720);
      await window.loadURL(pathToFileURL(path.join(project, 'dist-renderer/index.html')).href);
      await click('Logs');

      // Get logs from robot asks first, and backing out of the picker changes nothing.
      await click('Get logs from robot');
      await wait(() => shows('Pick the folder to save robot logs in'), 'the robot folder prompt');
      assert.equal(await shows('Qual 7'), false, 'Robot runs wait until there is somewhere to save them');
      await click('Choose logs folder');
      await wait(() => asked === 1, 'the folder picker');
      assert.equal(await shows('Pick the folder to save robot logs in'), true, 'Canceling the picker still asks');
      await screenshot('robot-prompt');
      await click('Cancel');
      await wait(async () => !(await shows('Pick the folder to save robot logs in')), 'the robot window to close');

      // Open log asks too, and never lists the project's own logs folder by itself.
      await click('Open log');
      await wait(() => shows('Pick the folder your logs are in.'), 'the open log prompt');
      assert.equal(await shows('Qual 9'), false, "The project's logs folder isn't used unless it's picked");
      await screenshot('open-prompt');
      answer = picked;
      await click('Choose logs folder');
      await wait(() => shows('Qual 6'), 'the picked folder to be listed');
      await screenshot('open-list');

      // A changed folder reaches the start page's robot window too.
      answer = other;
      await click('Change');
      await wait(() => shows('No .hoot or .wpilog files in this folder.'), 'the other folder');
      await evaluate(`document.querySelector('[aria-label="Close logs"]').click()`);
      await wait(async () => !(await shows('Robot logs')), 'the list to close');
      await click('Get logs from robot');
      await wait(() => shows('Qual 7'), 'the robot runs');
      await evaluate(`document.querySelector('[role=dialog] input[type=checkbox]').click()`);
      await click('Download and open');
      await wait(() => downloads.length === 1, 'the download');
      assert.equal(downloads[0], other, 'Downloads go to the folder picked in the list');

      // Remembered after a restart.
      await window.loadURL(pathToFileURL(path.join(project, 'dist-renderer/index.html')).href);
      await click('Logs'); await click('Open log');
      await wait(() => shows('No .hoot or .wpilog files in this folder.'), 'the remembered folder');
      assert.equal(await shows('Choose logs folder'), false);
      assert.equal(asked, 3, 'The picker only opens when asked for');
      console.log('Logs folder desktop checks passed: asks before opening or downloading, cancel, no default, shared folder and remembered choice. Screenshots: ' + fixture);
      app.exit(0);
    } catch (error) { await screenshot('failure').catch(() => {}); console.error(error, 'Screenshots: ' + fixture); app.exit(1); }
  });
});
import(pathToFileURL(path.join(project, 'dist-electron/main.js')).href).catch(error => { console.error(error); app.exit(1); });
