import { spawn } from 'node:child_process';
import process from 'node:process';

const ports = [4200, 4201, 4202];

function stopListeningProcesses() {
  return new Promise((resolve) => {
    const ps = spawn(
      'powershell',
      [
        '-NoProfile',
        '-Command',
        `Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -in ${ports.join(',')} } | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { try { Stop-Process -Id $_ -Force -ErrorAction Stop } catch {} }`,
      ],
      { stdio: 'ignore' },
    );
    ps.on('exit', () => resolve());
  });
}

function runCommand(name, commandLine, cwd = process.cwd()) {
  const child = spawn(commandLine, {
    cwd,
    stdio: 'inherit',
    shell: true,
    env: process.env,
    windowsHide: false,
  });

  child.on('error', (error) => {
    console.error(`[${name}] failed to start: ${error.message}`);
  });

  return child;
}

async function main() {
  await stopListeningProcesses();

  const children = [
    runCommand('host', 'npm run start -- --host 0.0.0.0 --port 4200 --strictPort'),
    runCommand('country-explorer', 'npm --prefix ../code-assignment--country-explorer run serve:single-spa -- --host 0.0.0.0 --port 4201'),
    runCommand('social', 'npm --prefix ../nx-angular-social run serve:single-spa -- --host 0.0.0.0 --port 4202'),
    runCommand('conduit-backend', 'npm --prefix ../typescript-firestore-terraform-realworld-backend run start'),
  ];

  let shuttingDown = false;
  const shutdown = () => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    children.forEach((child) => {
      if (!child.killed) {
        child.kill('SIGTERM');
      }
    });
    setTimeout(() => process.exit(0), 200);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  children.forEach((child, index) => {
    const labels = ['host', 'country-explorer', 'social', 'conduit-backend'];
    child.on('exit', (code, signal) => {
      if (shuttingDown) {
        return;
      }
      const label = labels[index];
      if (signal) {
        console.error(`[${label}] stopped with signal ${signal}`);
      } else if (code !== 0) {
        console.error(`[${label}] exited with code ${code}`);
      }
      process.exit(code && code !== 0 ? code : 0);
    });
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
