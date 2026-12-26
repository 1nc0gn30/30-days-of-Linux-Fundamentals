export interface ChmodBits {
  special: number; // 0..7 (SUID=4, SGID=2, Sticky=1)
  owner: number;   // 0..7 (R=4, W=2, X=1)
  group: number;   // 0..7
  other: number;   // 0..7
}

export interface ChmodResult {
  octal4: string;
  octalShort: string;
  symbolic9: string;
  lsMode: string;
  symbolicClause: string;
  command: string;
  risk: 'safe' | 'caution' | 'danger';
  note: string;
}

export function computeChmod(bits: ChmodBits, target = 'deploy.sh'): ChmodResult {
  const s = bits.special & 7;
  const u = bits.owner & 7;
  const g = bits.group & 7;
  const o = bits.other & 7;

  const octal4 = `${s}${u}${g}${o}`;
  const octalShort = s === 0 ? `${u}${g}${o}` : octal4;

  const uExec = s & 4 ? (u & 1 ? 's' : 'S') : u & 1 ? 'x' : '-';
  const gExec = s & 2 ? (g & 1 ? 's' : 'S') : g & 1 ? 'x' : '-';
  const oExec = s & 1 ? (o & 1 ? 't' : 'T') : o & 1 ? 'x' : '-';

  const uStr = (u & 4 ? 'r' : '-') + (u & 2 ? 'w' : '-') + uExec;
  const gStr = (g & 4 ? 'r' : '-') + (g & 2 ? 'w' : '-') + gExec;
  const oStr = (o & 4 ? 'r' : '-') + (o & 2 ? 'w' : '-') + oExec;

  const symbolic9 = `${uStr}${gStr}${oStr}`;
  const lsMode = `-${symbolic9}`;

  const toClause = (digit: number) =>
    `${digit & 4 ? 'r' : ''}${digit & 2 ? 'w' : ''}${digit & 1 ? 'x' : ''}`;
  const symbolicClause = `u=${toClause(u)},g=${toClause(g)},o=${toClause(o)}`;
  const cleanTarget = target.trim() || 'deploy.sh';
  const command = `chmod ${octal4} ${cleanTarget}`;

  let risk: ChmodResult['risk'] = 'safe';
  let note = `Owner=${uStr}, Group=${gStr}, Other=${oStr}.`;

  if ((o & 2) !== 0 && (s & 1) === 0) {
    risk = 'danger';
    note = 'World-writable without sticky bit! Any local user can overwrite or tamper with this file.';
  } else if ((s & 4) !== 0) {
    risk = 'caution';
    note = 'SUID bit set: executes with file owner privileges — audit carefully before deploying.';
  } else if (octal4 === '0755') {
    note = 'Standard executable script or directory: Owner rwx, Group & Others r-x.';
  } else if (octal4 === '0644') {
    note = 'Standard config/source file: Owner rw-, Group & Others read-only.';
  } else if (octal4 === '0600') {
    note = 'Private secret / SSH key: Owner rw- only; zero access for group/others.';
  } else if (octal4 === '0750') {
    note = 'Team service directory: Owner full, Group read/traverse, Others blocked.';
  } else if (octal4 === '1777') {
    note = 'Sticky shared dir (like /tmp): world-writable, but only owners can unlink their files.';
  }

  return {
    octal4,
    octalShort,
    symbolic9,
    lsMode,
    symbolicClause,
    command,
    risk,
    note,
  };
}

export function parseOctalToBits(octalStr: string): ChmodBits {
  const padded = octalStr.replace(/[^0-7]/g, '').padStart(4, '0').slice(-4);
  return {
    special: Number(padded[0]) || 0,
    owner: Number(padded[1]) || 0,
    group: Number(padded[2]) || 0,
    other: Number(padded[3]) || 0,
  };
}

const MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DOWS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function parseCronField(field: string, min: number, max: number): Set<number> | null {
  const trimmed = field.trim();
  if (!trimmed) return null;
  const out = new Set<number>();
  const chunks = trimmed.split(',');
  for (const chunk of chunks) {
    const slashParts = chunk.split('/');
    if (slashParts.length > 2) return null;
    const [rangePart, stepStr] = slashParts;
    const step = stepStr !== undefined ? Number.parseInt(stepStr, 10) : 1;
    if (!Number.isInteger(step) || step <= 0 || (stepStr !== undefined && !/^\d+$/.test(stepStr))) {
      return null;
    }

    let start = min;
    let end = max;
    if (rangePart !== '*') {
      if (rangePart.includes('-')) {
        const dashParts = rangePart.split('-');
        if (dashParts.length !== 2 || !/^\d+$/.test(dashParts[0]) || !/^\d+$/.test(dashParts[1])) {
          return null;
        }
        start = Number.parseInt(dashParts[0], 10);
        end = Number.parseInt(dashParts[1], 10);
      } else {
        if (!/^\d+$/.test(rangePart)) return null;
        const v = Number.parseInt(rangePart, 10);
        start = v;
        end = stepStr !== undefined ? max : v;
      }
    }
    if (start < min || end > max || start > end) return null;
    for (let v = start; v <= end; v += step) out.add(v);
  }
  return out.size > 0 ? out : null;
}

export interface CronRunEntry {
  iso: string;
  display: string;
  relative: string;
}

export interface CronSimulationResult {
  valid: boolean;
  expression: string;
  parts: [string, string, string, string, string];
  human: string;
  nextRuns: CronRunEntry[];
}

function formatRelativeDelta(diffMs: number): string {
  const totalMins = Math.max(1, Math.round(diffMs / 60_000));
  if (totalMins < 60) return `in ${totalMins}m`;
  const hrs = Math.floor(totalMins / 60);
  const remMins = totalMins % 60;
  if (hrs < 24) return remMins > 0 ? `in ${hrs}h ${remMins}m` : `in ${hrs}h`;
  const days = Math.floor(hrs / 24);
  const remHrs = hrs % 24;
  return remHrs > 0 ? `in ${days}d ${remHrs}h` : `in ${days}d`;
}

export function simulateCronSchedule(
  expr: string,
  count = 5,
  fromDate: Date = new Date()
): CronSimulationResult {
  const rawParts = expr.trim().split(/\s+/).filter(Boolean);
  const paddedParts: [string, string, string, string, string] = [
    rawParts[0] || '?',
    rawParts[1] || '?',
    rawParts[2] || '?',
    rawParts[3] || '?',
    rawParts[4] || '?',
  ];

  if (rawParts.length !== 5) {
    return {
      valid: false,
      expression: expr.trim(),
      parts: paddedParts,
      human: 'Expected 5 space-separated fields: minute hour day-of-month month day-of-week.',
      nextRuns: [],
    };
  }

  const [m, h, dom, mon, dow] = paddedParts;
  const mSet = parseCronField(m, 0, 59);
  const hSet = parseCronField(h, 0, 23);
  const domSet = parseCronField(dom, 1, 31);
  const monSet = parseCronField(mon, 1, 12);
  const dowSet = parseCronField(dow.replace(/7/g, '0'), 0, 6);

  if (!mSet || !hSet || !domSet || !monSet || !dowSet) {
    return {
      valid: false,
      expression: paddedParts.join(' '),
      parts: paddedParts,
      human: 'Invalid range or step syntax. Try "*/15 * * * *" or "30 9 * * 1-5".',
      nextRuns: [],
    };
  }

  const describeTime = () => {
    if (m === '*' && h === '*') return 'Every minute';
    if (m.startsWith('*/') && h === '*') return `Every ${m.slice(2)} minutes`;
    if (m === '0' && h === '*') return 'At the top of every hour';
    if (h.startsWith('*/')) return `At minute ${m} past every ${h.slice(2)} hours`;
    if (/^\d+$/.test(m) && /^\d+$/.test(h)) {
      return `At ${h.padStart(2, '0')}:${m.padStart(2, '0')}`;
    }
    return `At minute ${m}, hour ${h}`;
  };

  const describeDays = () => {
    const clauses: string[] = [];
    if (dom !== '*') clauses.push(`on day ${dom} of the month`);
    if (mon !== '*') {
      const monTxt = /^\d+$/.test(mon) ? MONTHS[Number(mon)] || mon : mon;
      clauses.push(`in ${monTxt}`);
    }
    if (dow !== '*') {
      if (dow === '1-5') clauses.push('Monday through Friday');
      else if (dow === '0,6' || dow === '6,0') clauses.push('on weekends');
      else if (/^\d$/.test(dow)) clauses.push(`on ${DOWS[Number(dow) % 7]}`);
      else clauses.push(`on weekday(s) ${dow}`);
    }
    return clauses.length > 0 ? clauses.join(', ') : 'every day';
  };

  const nextRuns: CronRunEntry[] = [];
  const baseMs = fromDate.getTime();
  const cursor = new Date(baseMs);
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  // Search up to 366 days ahead so yearly/monthly expressions always yield 5 exact runs
  const maxIter = 366 * 24 * 60;
  for (let i = 0; i < maxIter && nextRuns.length < count; i++) {
    const monMatch = monSet.has(cursor.getMonth() + 1);
    const domMatch = domSet.has(cursor.getDate());
    const dowMatch = dowSet.has(cursor.getDay());
    // Standard Vixie cron semantics: when both dom and dow are restricted, either matches; otherwise both match
    const dayMatch =
      dom !== '*' && dow !== '*' ? domMatch || dowMatch : domMatch && dowMatch;

    if (monMatch && dayMatch && hSet.has(cursor.getHours()) && mSet.has(cursor.getMinutes())) {
      const yr = cursor.getFullYear();
      const mo = String(cursor.getMonth() + 1).padStart(2, '0');
      const dy = String(cursor.getDate()).padStart(2, '0');
      const hr = String(cursor.getHours()).padStart(2, '0');
      const mn = String(cursor.getMinutes()).padStart(2, '0');
      const wday = DOWS[cursor.getDay()];
      nextRuns.push({
        iso: cursor.toISOString(),
        display: `${wday} ${yr}-${mo}-${dy} ${hr}:${mn}`,
        relative: formatRelativeDelta(cursor.getTime() - baseMs),
      });
    }
    cursor.setMinutes(cursor.getMinutes() + 1);
  }

  return {
    valid: true,
    expression: paddedParts.join(' '),
    parts: paddedParts,
    human: `${describeTime()}, ${describeDays()}.`,
    nextRuns,
  };
}

export interface SystemdUnitConfig {
  name: string;
  description?: string;
  execStart: string;
  user: string;
  workingDirectory?: string;
  restart: 'on-failure' | 'always' | 'on-abnormal' | 'no';
  restartSec?: number;
  hardened?: boolean;
}

export interface SystemdUnitOutput {
  unitName: string;
  unitPath: string;
  unitFile: string;
  systemctlCommands: string;
}

export function generateSystemdUnit(cfg: SystemdUnitConfig): SystemdUnitOutput {
  const unitName =
    (cfg.name || 'app-worker')
      .trim()
      .replace(/\.service$/i, '')
      .replace(/[^a-zA-Z0-9_.-]/g, '-') || 'app-worker';
  const user = (cfg.user || 'www-data').trim() || 'www-data';
  const execStart = (cfg.execStart || '/usr/bin/node /opt/app/server.js').trim();
  const workingDirectory = (cfg.workingDirectory || `/opt/${unitName}`).trim();
  const description = (cfg.description || `${unitName} Production Service`).trim();
  const restart = cfg.restart || 'on-failure';
  const restartSec = Math.max(1, Math.min(120, Number(cfg.restartSec) || 3));

  const lines = [
    '[Unit]',
    `Description=${description}`,
    'After=network-online.target',
    'Wants=network-online.target',
    '',
    '[Service]',
    'Type=simple',
    `User=${user}`,
    `WorkingDirectory=${workingDirectory}`,
    `ExecStart=${execStart}`,
    `Restart=${restart}`,
    `RestartSec=${restartSec}`,
  ];

  if (cfg.hardened) {
    lines.push(
      'NoNewPrivileges=true',
      'PrivateTmp=true',
      'ProtectSystem=strict',
      `ReadWritePaths=${workingDirectory}`
    );
  }

  lines.push('', '[Install]', 'WantedBy=multi-user.target');

  const unitPath = `/etc/systemd/system/${unitName}.service`;
  const systemctlCommands = [
    `sudo systemctl daemon-reload`,
    `sudo systemctl enable --now ${unitName}.service`,
    `sudo systemctl status ${unitName}.service --no-pager`,
    `journalctl -u ${unitName}.service -n 50 --no-pager`,
  ].join('\n');

  return {
    unitName,
    unitPath,
    unitFile: lines.join('\n'),
    systemctlCommands,
  };
}
