// Clones or updates the OSCP vault into vendor/oscp for local development.
// In CI the GitHub workflow checks it out to the same path.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const REPO = 'https://github.com/ggrit/OSCP.git';
const DIR = 'vendor/oscp';

if (existsSync(`${DIR}/.git`)) {
  execFileSync('git', ['-C', DIR, 'pull', '--ff-only'], { stdio: 'inherit' });
} else {
  execFileSync('git', ['clone', '--depth', '1', REPO, DIR], { stdio: 'inherit' });
}
