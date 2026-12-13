#!/usr/bin/env nu
use shared.nu [clean_environment repo_root resolve_tool protected private_directory]

# A release may not silently pick up a different config or an environment file.
def validate_target [] {
  let cfg = (open --raw wrangler.jsonc | from json)
  let allowed = [name compatibility_date workers_dev preview_urls assets]
  if (($cfg | columns | sort) != ($allowed | sort)) or ($cfg.name != 'gobbi-landing-page') or $cfg.workers_dev or $cfg.preview_urls {
    error make --unspanned {msg: 'Unexpected Wrangler target or binding settings.'}
  }
  if ($cfg.assets != {directory: './dist', html_handling: 'auto-trailing-slash', not_found_handling: 'none'}) {
    error make --unspanned {msg: 'Only the checked dist/ asset directory is allowed.'}
  }
  if (glob '.env*' | is-not-empty) or (glob '.dev.vars*' | is-not-empty) {
    error make --unspanned {msg: 'Remove local environment files before invoking Wrangler.'}
  }
}

def fingerprint [] {
  let files = (glob 'dist/**/*' --no-dir | sort)
  $files | each { |file| [$file (open --raw $file | hash sha256)] } | to json --raw | hash sha256
}

def publish_assets [bin: string, args: list<string>, revision: record, checked: string] {
  private_directory
  let release = (protected publish { |auth, previous|
    if (fingerprint) != $checked { error make --unspanned {msg: 'Build changed after validation.'} }
    validate_target
    let outcome = (with-env $auth { ^$bin ...$args | complete })
    if $outcome.exit_code != 0 {
      {ok: false, msg: 'Wrangler failed. Verify the active version before retrying.'}
    } else {
      let match = ($outcome.stdout | parse --regex '(?i)Current Version ID:\s*(?<id>[a-f0-9-]{36})')
      if ($match | length) == 1 {
        {ok: true, previous: $previous, version: $match.0.id, source: $revision}
      } else {
        {ok: false, msg: 'Upload may have succeeded, but the version was not reported. Check the deployment before retrying.'}
      }
    }
  })
  $release | to json | save $'.release/($release.version).json'
  print $'Published ($revision.commit) as ($release.version); see the local receipt for rollback.'
}

def main [--dry-run, --publish] {
  cd (repo_root)
  clean_environment
  if $dry_run == $publish { error make --unspanned {msg: 'Choose exactly one: --dry-run or --publish.'} }
  if $publish and ($env.LANDING_FRESH_AUTH_CONFIRMED? != 'yes') {
    error make --unspanned {msg: 'Verify fresh authentication and review the dry run before publishing.'}
  }
  validate_target
  let bin = (resolve_tool wrangler)
  ^mise exec -- npm run build
  ^mise exec -- npm test
  let revision = (open dist/version.json)
  if $publish and $revision.dirty { error make --unspanned {msg: 'Refusing to publish a dirty checkout.'} }
  let checked = (fingerprint)
  let args = [deploy --config wrangler.jsonc --no-autoconfig --strict]
  let preview = (^$bin ...$args --dry-run | complete)
  if $preview.exit_code != 0 { error make --unspanned {msg: 'Local Wrangler validation failed.'} }
  if $dry_run {
    print $'Dry run only: ($revision.commit) checked locally. No credentials or upload.'
    return
  }
  publish_assets $bin $args $revision $checked
}
