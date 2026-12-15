import {spawn} from 'node:child_process';
import {join,parse} from 'node:path';
function browserExecutable() {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN;
  if (process.platform === 'darwin') {
    return join(parse(process.execPath).root, 'Applications', 'Google Chrome.app', 'Contents', 'MacOS', 'Google Chrome');
  }
  if (process.platform === 'win32') {
    return join(process.env.PROGRAMFILES, 'Google', 'Chrome', 'Application', 'chrome.exe');
  }
  return 'google-chrome';
}

// Chrome's debugging pipe stays inside this process tree and listens on no network port.
export function openBrowser(profile) {
  const args = ['--headless','--remote-debugging-pipe','--no-first-run','--no-default-browser-check',
    '--disable-background-networking','--disable-extensions','--disable-component-update',
    ...(process.env.RENDER_GPU ? [] : ['--use-angle=swiftshader','--enable-unsafe-swiftshader']),'--window-size=960,760',
    '--user-data-dir='+profile,'about:blank'];
  const child = spawn(browserExecutable(), args, {stdio:['ignore','ignore','pipe','pipe','pipe']});
  let serial = 0, buffer = '', stderr = '';
  const pending = new Map();
  child.stderr.setEncoding('utf8').on('data', chunk => { stderr = (stderr+chunk).slice(-6000); });
  child.stdio[4].setEncoding('utf8').on('data', chunk => {
    buffer += chunk;
    let end;
    while ((end = buffer.indexOf('\0')) !== -1) {
      const msg = JSON.parse(buffer.slice(0,end));
      buffer = buffer.slice(end+1);
      const request = pending.get(msg.id);
      if (!request) continue;
      pending.delete(msg.id);
      clearTimeout(request.timer);
      if (msg.error) request.reject(new Error(msg.error.message));
      else request.resolve(msg.result);
    }
  });
  function rejectAll(error) {
    for (const req of pending.values()) { clearTimeout(req.timer); req.reject(error); }
    pending.clear();
  }
  child.on('error', rejectAll);
  child.on('exit', code => rejectAll(new Error('Chrome exited ('+code+'). '+stderr)));
  child.stdio[3].on('error', rejectAll);
  function command(method, params={}, sessionId) {
    const id = ++serial;
    return new Promise((resolve,reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error('Timed out waiting for '+method+'. '+stderr));
      }, 120000);
      pending.set(id,{resolve,reject,timer});
      child.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0');
    });
  }
  return {child, command};
}
