import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');

function assert(cond, msg) {
  if (!cond) {
    console.error(`VALIDATION_ERROR: ${msg}`);
    process.exit(1);
  }
}

// 1. JSON files
const portfolio = JSON.parse(fs.readFileSync(path.join(root, 'src/data/portfolio.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'public/manifest.json'), 'utf8'));
const firebaseCfg = JSON.parse(fs.readFileSync(path.join(root, 'firebase.json'), 'utf8'));

assert(!portfolio.profile.phone, 'portfolio.json must not expose profile.phone');
assert(portfolio.projects.length === 9, `Expected 9 projects, found ${portfolio.projects.length}`);
assert(portfolio.skills.length === 30, `Expected 30 skills, found ${portfolio.skills.length}`);
assert(manifest.icons?.length >= 3, 'manifest.json must declare icons');
assert(firebaseCfg.hosting?.public === 'dist', 'firebase.json hosting.public must be dist');

// 2. Skill -> Project reference integrity
const projectIds = new Set(portfolio.projects.map((p) => p.id));
for (const skill of portfolio.skills) {
  assert(skill.id && skill.name && skill.cat, `Invalid skill record: ${JSON.stringify(skill)}`);
  for (const pid of skill.projectIds || []) {
    assert(projectIds.has(pid), `Skill "${skill.id}" references missing project "${pid}"`);
  }
}

// 3. Sitemap & Robots checks
const sitemap = fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf8');
const robots = fs.readFileSync(path.join(root, 'public/robots.txt'), 'utf8');
assert(sitemap.includes('<loc>https://portfolio-135c5.web.app/</loc>'), 'sitemap.xml missing canonical URL');
assert(!sitemap.includes('piyushsonawane.dev'), 'sitemap.xml contains legacy domain');
assert(robots.includes('Sitemap: https://portfolio-135c5.web.app/sitemap.xml'), 'robots.txt missing sitemap');

// 4. Dist build checks
assert(fs.existsSync(distDir), 'dist/ directory missing; run npm run build first');
const distHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
assert(distHtml.includes('https://portfolio-135c5.web.app/assets/images/og-cover.jpg'), 'dist/index.html missing og-cover.jpg');
assert(!distHtml.includes('piyushsonawane.dev'), 'dist/index.html contains legacy domain');

const ldMatch = distHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
assert(ldMatch, 'dist/index.html missing JSON-LD');
const jsonLd = JSON.parse(ldMatch[1]);
assert(jsonLd['@type'] === 'ProfilePage' && jsonLd.mainEntity?.name === 'Piyush Sonawane', 'Invalid JSON-LD');
assert(!jsonLd.mainEntity?.worksFor, 'JSON-LD must not imply ongoing employment via worksFor');

// 5. Public asset & exposure checks
const requiredDistAssets = [
  'sw.js',
  'manifest.json',
  'robots.txt',
  'sitemap.xml',
  'assets/images/portrait-bw.webp',
  'assets/images/portrait-color.webp',
  'assets/images/pic2.webp',
  'assets/images/avatar-wave.webp',
  'assets/images/og-cover.jpg',
  'assets/resume/Piyush_Sonawane_Software_Engineer_Intern.pdf',
  'assets/experience/MCMH_Internship_Experience_Letter.pdf'
];
for (const rel of requiredDistAssets) {
  assert(fs.existsSync(path.join(distDir, rel)), `Missing required dist asset: ${rel}`);
}
for (const p of portfolio.projects) {
  if (p.previewImage) {
    assert(fs.existsSync(path.join(distDir, p.previewImage.replace(/^\//, ''))), `Missing project preview in dist: ${p.previewImage}`);
  }
}

assert(!fs.existsSync(path.join(distDir, 'assets/signatures')), 'signatures/ must not be in dist');
assert(!fs.existsSync(path.join(distDir, 'PORTFOLIO_COMPLETE_AUDIT.md')), 'internal docs must not be in dist');

const jsFiles = fs.readdirSync(path.join(distDir, 'assets')).filter((f) => f.endsWith('.js'));
for (const f of jsFiles) {
  const code = fs.readFileSync(path.join(distDir, 'assets', f), 'utf8');
  assert(!code.includes('7030883504'), `Phone number leaked in ${f}`);
}

console.log('ALL_VALIDATION_CHECKS_PASSED');
