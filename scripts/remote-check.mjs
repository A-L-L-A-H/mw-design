/**
 * Remote mode for sync-consumers: read consumer manifests straight from GitHub
 * so the drift radar runs without sibling checkouts. Read-only by design; use
 * --write locally instead. Dependencies are injected to keep the CLI script
 * the single owner of manifest parsing and semver helpers.
 */
export async function runRemoteCheck({
  options,
  versions,
  fetchRemoteManifests,
  declaredTargets,
  satisfiesRange,
}) {
  let drift = 0;
  let current = 0;
  let errors = 0;
  for (const consumer of options.consumers) {
    let manifests;
    try {
      manifests = await fetchRemoteManifests(consumer, options.remoteConfig);
    } catch (error) {
      process.stderr.write(`[remote] ${consumer}: ${error.message}\n`);
      errors += 1;
      continue;
    }
    const targets = declaredTargets(manifests, options.packages);
    if (targets.length === 0) {
      process.stdout.write(`${consumer}: no matching @moonwitness dependency found\n`);
      continue;
    }
    for (const target of targets) {
      const version = versions.get(target.name);
      if (satisfiesRange(target.current, version)) {
        current += 1;
        process.stdout.write(`${consumer}  ${target.path}  ${target.name}  ${target.current} (current)\n`);
        continue;
      }
      drift += 1;
      process.stdout.write(`${consumer}  ${target.path}  ${target.name}  ${target.current} -> ${version} (update)\n`);
    }
  }
  process.stdout.write(`\nRemote check: ${drift} drift, ${current} in sync, ${errors} error(s).\n`);
  if (errors > 0) process.exitCode = 2;
  else if (drift > 0) process.exitCode = 1;
}
