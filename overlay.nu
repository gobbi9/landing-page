use ./scripts/shared.nu [repo_root]

export def --wrapped terraform [...args: string] {
  let wrapper = ((repo_root) | path join '.local' 'bin' 'terraform')
  ^$wrapper ...$args
}

export alias tf = terraform

export def --wrapped deploy [...args: string] {
  let wrapper = ((repo_root) | path join 'scripts' 'deploy.nu')
  ^$wrapper ...$args
}
