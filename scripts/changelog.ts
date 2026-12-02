import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// Runs before version-bump-prompt bumps package.json, so the next version is
// computed here from the current one (release type must match the bump script)
const releaseType = process.argv[2] ?? 'patch'

const root = join(import.meta.dir, '..')
const git = (args: string) => execSync(`git ${args}`, { cwd: root, encoding: 'utf8' }).trim()

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(pkg.version)
const [major, minor, patch] = match ? match.slice(1).map(Number) : []
const nextVersion = !match ? undefined : { major: `${major + 1}.0.0`, minor: `${major}.${minor + 1}.0`, patch: `${major}.${minor}.${patch + 1}` }[releaseType]
if (!nextVersion) {
    console.error(`Cannot bump version "${pkg.version}" as "${releaseType}"`)
    process.exit(1)
}

// Also matches the older "0.17.3 release & ..." commits made before this script existed
const releaseCommit = '^(release v[0-9]|v?[0-9]+\\.[0-9]+\\.[0-9]+ release)'
const lastRelease = git(`log -1 --format=%H -E --grep='${releaseCommit}'`)
const range = lastRelease ? `${lastRelease}..HEAD` : 'HEAD'
const subjects = git(`log --no-merges --format=%s ${range}`)
    .split('\n')
    .filter(subject => subject && !new RegExp(releaseCommit).test(subject))

if (subjects.length === 0) {
    console.warn(`No commits since last release, changelog.md unchanged`)
    process.exit(0)
}

const changelogPath = join(root, 'changelog.md')
const changelog = readFileSync(changelogPath, 'utf8')
const section = `## v${nextVersion}\n\n${subjects.map(subject => `- ${subject}`).join('\n')}\n`

let updated: string
if (changelog.includes(`## v${nextVersion}\n`)) {
    // Section already generated (e.g. a previous bump aborted) — regenerate it
    const escaped = nextVersion.replace(/\./g, '\\.')
    updated = changelog.replace(new RegExp(`## v${escaped}\\n[\\s\\S]*?(?=## v|$)`), `${section}\n`)
} else {
    updated = changelog.replace('# Changelog\n', `# Changelog\n\n${section}`)
}

writeFileSync(changelogPath, updated)
console.log(`changelog.md updated for v${nextVersion} (${subjects.length} commits)`)
