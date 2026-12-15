export def repo_root []: nothing -> string {
  let root = (^git --no-pager rev-parse --show-toplevel | complete)
  if $root.exit_code != 0 { error make --unspanned {msg: 'Run from the landing-page checkout.'} }
  let path = ($root.stdout | str trim)
  if not (($path | path join 'wrangler.jsonc') | path exists) {
    error make --unspanned {msg: 'Missing site configuration.'}
  }
  $path
}

export def --env clean_environment [] {
  let names = ($env | columns | where { |key|
    $key =~ '^(?:CLOUDFLARE_|CF_|OP_|TF_|WRANGLER_|CLOUDFLARE$|TERRAFORM_CONFIG$)'
  })
  if ($names | is-not-empty) { hide-env --ignore-errors ...$names }
  $env.WRANGLER_SEND_METRICS = 'false'
  # Wrangler prints the version receipt at "log", which "info" suppresses.
  $env.WRANGLER_LOG = 'log'
  $env.WRANGLER_WRITE_LOGS = 'false'
  $env.CHECKPOINT_DISABLE = '1'
  $env.TF_WORKSPACE = 'default'
}

export def resolve_tool [tool: string]: nothing -> string {
  let result = (^mise which $tool | complete)
  let path = ($result.stdout | str trim)
  if ($result.exit_code != 0) or ($path | is-empty) or (not ($path | path exists)) or ($path | str ends-with '/.local/bin/terraform') {
    error make --unspanned {msg: $'Cannot resolve mise-managed ($tool). Check mise install.'}
  }
  $path
}

def sign_out [account: string] {
  let result = (^op signout --account $account | complete)
  if $result.exit_code != 0 { error make --unspanned {msg: '1Password sign-out failed. Stop and verify the session.'} }
}

def read_required [account: string, ref: string]: nothing -> string {
  if not ($ref | str starts-with 'op://') { error make --unspanned {msg: 'Expected a 1Password reference.'} }
  let result = (^op read --account $account --no-newline $ref | complete)
  if ($result.exit_code != 0) or ($result.stdout | str trim | is-empty) {
    error make --unspanned {msg: '1Password denied access or returned an empty value.'}
  }
  $result.stdout | str trim
}

# Run in a private child scope and discard failed command output. Never include
# external stderr or the original exception in a credential-backed error.
export def protected [operation: string, run: closure] {
  let account = ($env.LANDING_OP_ACCOUNT? | default '')
  let token_ref = ($env.LANDING_TOKEN_REF? | default '')
  let id_ref = ($env.LANDING_ACCOUNT_REF? | default '')
  if ($account | is-empty) or ($token_ref | is-empty) or ($id_ref | is-empty) {
    error make --unspanned {msg: 'Set LANDING_OP_ACCOUNT, LANDING_TOKEN_REF and LANDING_ACCOUNT_REF first.'}
  }
  let node = (resolve_tool node)
  sign_out $account
  let result = (try {
    let token = (read_required $account $token_ref)
    let id = (read_required $account $id_ref)
    if $id !~ '^[0-9a-fA-F]{32}$' { error make --unspanned {msg: 'Invalid account ID.'} }
    let auth = {CLOUDFLARE_API_TOKEN: $token, CLOUDFLARE_ACCOUNT_ID: $id}
    let check = (with-env $auth { ^$node tools/preflight.ts $operation | complete })
    if $check.exit_code != 0 {
      {ok: false, msg: 'Ownership, zone, DNS, rules or permissions check failed. No write attempted.'}
    } else {
      do $run $auth ($check.stdout | from json)
    }
  } catch {
    {ok: false, msg: 'Protected operation aborted. Check authorization and local configuration.'}
  })
  sign_out $account
  if not $result.ok { error make --unspanned {msg: $result.msg} }
  $result
}

export def private_directory [] {
  mkdir .release
  ^chmod 700 .release
}
