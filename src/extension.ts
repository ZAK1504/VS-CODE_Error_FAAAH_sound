import * as vscode from 'vscode';
import * as path from 'path';
import * as os from 'os';
import { spawn, exec, ChildProcess } from 'child_process';

let psProcess: ChildProcess | undefined;
let playerReady = false;

export function activate(context: vscode.ExtensionContext): void {
  const mp3 = path.join(context.extensionPath, 'media', 'faaaaaah.mp3');

  // Pre-warm: spawn a persistent PowerShell, load WPF assembly and open the
  // audio file once. After that every play is a near-instant seek + play.
  initPlayer(mp3);

  context.subscriptions.push(
    vscode.window.onDidEndTerminalShellExecution((event) => {
      const cfg = vscode.workspace.getConfiguration('errorSound');
      if (!cfg.get<boolean>('enabled', true)) { return; }
      if (event.exitCode !== undefined && event.exitCode !== 0) { playSound(mp3); }
    })
  );

  context.subscriptions.push(
    vscode.tasks.onDidEndTaskProcess((event) => {
      const cfg = vscode.workspace.getConfiguration('errorSound');
      if (!cfg.get<boolean>('enabled', true)) { return; }
      if (event.exitCode !== undefined && event.exitCode !== 0) { playSound(mp3); }
    })
  );
}

export function deactivate(): void {
  psProcess?.kill();
  psProcess = undefined;
  playerReady = false;
}

// ---------------------------------------------------------------------------
// Persistent player
// ---------------------------------------------------------------------------

function initPlayer(mp3: string): void {
  if (os.platform() !== 'win32') { return; }

  playerReady = false;
  psProcess = spawn(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-NoExit', '-Command', '-'],
    { stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true }
  );

  const fileUri = 'file:///' + mp3.replace(/\\/g, '/').replace(/ /g, '%20');

  // Single line: load assembly, create player, open file, wait for it to
  // buffer (2 s is generous), then write READY so we know it's usable.
  const setup =
    `Add-Type -AssemblyName presentationCore; ` +
    `$global:_p = [System.Windows.Media.MediaPlayer]::new(); ` +
    `$global:_p.Open([uri]'${fileUri}'); ` +
    `Start-Sleep -Seconds 2; ` +
    `Write-Output READY\r\n`;

  psProcess.stdin!.write(setup);

  let buf = '';
  psProcess.stdout!.on('data', (chunk: Buffer) => {
    buf += chunk.toString();
    if (!playerReady && buf.includes('READY')) {
      playerReady = true;
      console.log('[ErrorSound] Player ready — plays will now be instant');
    }
  });

  psProcess.on('exit', () => { psProcess = undefined; playerReady = false; });
}

// ---------------------------------------------------------------------------
// Play
// ---------------------------------------------------------------------------

function playSound(mp3: string): void {
  if (os.platform() !== 'win32') {
    exec(os.platform() === 'darwin'
      ? `afplay "${mp3}"`
      : `paplay "${mp3}" 2>/dev/null || aplay "${mp3}"`);
    return;
  }

  // Happy path: player pre-loaded, instant seek + play.
  if (psProcess && psProcess.exitCode === null && playerReady) {
    psProcess.stdin!.write(`$global:_p.Position=[TimeSpan]::Zero;$global:_p.Play()\r\n`);
    return;
  }

  // Not ready yet (still warming up or process died) — fall back to one-shot.
  if (!psProcess || psProcess.exitCode !== null) { initPlayer(mp3); }
  const fileUri = 'file:///' + mp3.replace(/\\/g, '/').replace(/ /g, '%20');
  exec(
    `powershell -NoProfile -NonInteractive -Command ` +
    `"Add-Type -AssemblyName presentationCore;` +
    `$p=[System.Windows.Media.MediaPlayer]::new();` +
    `$p.Open([uri]'${fileUri}');$p.Play();Start-Sleep 5;$p.Close()"`
  );
}


