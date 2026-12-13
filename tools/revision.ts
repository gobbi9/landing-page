import { execFileSync } from 'node:child_process';

export interface Revision {
  commit: string;
  tag: string | null;
  dirty: boolean;
}

function git(...args: string[]): string {
  return execFileSync('git', ['--no-pager', '--no-optional-locks', ...args], { encoding: 'utf8' }).trim();
}

export function revision(): Revision {
  const commit = git('rev-parse', '--verify', 'HEAD');
  const tag = git('for-each-ref', '--points-at=HEAD', '--sort=-version:refname', '--format=%(refname:strip=2)', 'refs/tags').split('\n')[0] || null;
  if (!/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(commit)) throw new Error('Expected a full Git object ID');
  if (tag && !/^[a-zA-Z0-9][a-zA-Z0-9._/+\-]{0,100}$/.test(tag)) throw new Error('HEAD tag is not suitable for public release metadata');
  return { commit, tag, dirty: git('status', '--porcelain', '--untracked-files=normal') !== '' };
}
