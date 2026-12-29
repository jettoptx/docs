# Local gitleaks pre-commit hook

CI on this repo runs [gitleaks](https://github.com/gitleaks/gitleaks) **8.30.1** over full git history on every push and pull request. A local pre-commit hook runs the same scanner on what you are about to commit, so a credential is caught before it enters history.

This page is install instructions only. It does not install anything, and it does not add a hook to the repo. `.git/hooks/pre-commit` lives in each clone. Set it up on each machine, in each clone you commit from.

Use the git you actually commit with. On the Corsair that is the WSL distro, unless you commit with Git for Windows.

## Install 8.30.1

Pin the same version CI uses. Download the archive for that machine, check the SHA-256, then install the binary as `gitleaks` on `PATH`.

| Machine | Archive | SHA-256 |
| --- | --- | --- |
| Corsair (WSL, x86_64) | `gitleaks_8.30.1_linux_x64.tar.gz` | `551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb` |
| Corsair (Git for Windows, x86_64) | `gitleaks_8.30.1_windows_x64.zip` | `d29144deff3a68aa93ced33dddf84b7fdc26070add4aa0f4513094c8332afc4e` |
| MacBook (Apple silicon) | `gitleaks_8.30.1_darwin_arm64.tar.gz` | `b40ab0ae55c505963e365f271a8d3846efbc170aa17f2607f13df610a9aeb6a5` |
| MacBook (Intel) | `gitleaks_8.30.1_darwin_x64.tar.gz` | `dfe101a4db2255fc85120ac7f3d25e4342c3c20cf749f2c20a18081af1952709` |
| Origin host (Ubuntu, arm64) | `gitleaks_8.30.1_linux_arm64.tar.gz` | `e4a487ee7ccd7d3a7f7ec08657610aa3606637dab924210b3aee62570fb4b080` |

Checksums are from the v8.30.1 release file `gitleaks_8.30.1_checksums.txt`.

### Corsair (Windows with WSL)

Install inside the WSL distro where you run `git commit`. A Windows install is not on the WSL `PATH`.

```sh
cd /tmp
curl -sSfL -o gitleaks.tar.gz \
  https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz
echo "551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb  gitleaks.tar.gz" | sha256sum -c -
tar -xzf gitleaks.tar.gz gitleaks
sudo install -m 0755 gitleaks /usr/local/bin/gitleaks
gitleaks version
```

`gitleaks version` should print `8.30.1`.

If you commit with Git for Windows instead, install `gitleaks.exe` from `gitleaks_8.30.1_windows_x64.zip` onto the Windows `PATH`. Check the hash with `certutil -hashfile gitleaks.zip SHA256` and expect `d29144deff3a68aa93ced33dddf84b7fdc26070add4aa0f4513094c8332afc4e`. The hook file below still works under Git Bash when the shell line is `#!/bin/sh`.

### MacBook (Homebrew)

```sh
brew install gitleaks
gitleaks version
```

Homebrew installs the current formula, which may be newer than 8.30.1. The hook command below is the 8.30 CLI. To pin 8.30.1, skip Homebrew and install the tarball. Use `shasum` on macOS (`sha256sum` is not always there):

```sh
cd /tmp
# Apple silicon. Intel Macs: darwin_x64 and the Intel hash from the table.
curl -sSfL -o gitleaks.tar.gz \
  https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_darwin_arm64.tar.gz
echo "b40ab0ae55c505963e365f271a8d3846efbc170aa17f2607f13df610a9aeb6a5  gitleaks.tar.gz" | shasum -a 256 -c -
tar -xzf gitleaks.tar.gz gitleaks
sudo install -m 0755 gitleaks /usr/local/bin/gitleaks
gitleaks version
```

### Origin host (Ubuntu, arm64)

Use the arm64 archive. The x86_64 binary will not run on the origin host.

```sh
cd /tmp
curl -sSfL -o gitleaks.tar.gz \
  https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_arm64.tar.gz
echo "e4a487ee7ccd7d3a7f7ec08657610aa3606637dab924210b3aee62570fb4b080  gitleaks.tar.gz" | sha256sum -c -
tar -xzf gitleaks.tar.gz gitleaks
sudo install -m 0755 gitleaks /usr/local/bin/gitleaks
gitleaks version
```

## Hook

From the root of a clone:

```sh
cat > .git/hooks/pre-commit << 'EOF'
#!/bin/sh
gitleaks git --pre-commit --staged --redact
EOF
chmod +x .git/hooks/pre-commit
```

Write the file with LF line endings. On the Corsair, create it from WSL (or from Git Bash if that is the git you commit with).

`gitleaks git --pre-commit --staged --redact` scans the index only, redacts matches in its output, and exits non-zero when it finds one. Git then aborts the commit.

The hook is not in git. New clones do not get it until you copy it again.

## pre-commit framework

If you already use the [pre-commit](https://pre-commit.com) framework, you can skip the shell hook and use the upstream hook, which runs `gitleaks git --pre-commit --redact --staged`.

Install the framework:

- MacBook: `brew install pre-commit`
- Corsair (WSL) and the origin host: `pipx install pre-commit` (or `pip install --user pre-commit`)

Add this to `.pre-commit-config.yaml` in the repo where you want the hook (this repo does not ship that file):

```yaml
repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.30.1
    hooks:
      - id: gitleaks
```

Then, in that clone:

```sh
pre-commit install
```

Use either this framework hook or `.git/hooks/pre-commit`, not both. If both exist, Git runs only `.git/hooks/pre-commit` unless `core.hooksPath` points somewhere else.

## Verify

```sh
gitleaks version
command -v gitleaks
test -x .git/hooks/pre-commit && echo "hook ok"
gitleaks git --pre-commit --staged --redact
echo "exit:$?"
```

With a clean index the last command exits 0.

To prove the hook blocks a commit, stage a scratch file that contains a fake credential you type yourself, then run `git commit`. The commit should stop. Unstage and delete that file (`git restore --staged` on the path, then delete it). Do not commit the scratch file, and do not type a real token into it.

If a normal `git commit` never prints gitleaks output, the commit is using a different git than the one whose hooks you edited, or `gitleaks` is not on that git's `PATH`.

## Bypass

`git commit --no-verify` skips the hook. With the framework hook, `SKIP=gitleaks git commit` skips gitleaks and still runs other hooks.

Both are for emergencies only: the hook binary is broken, or you must land a commit that has no credentials while you fix the hook. CI still scans full history on push and pull request. Skipping the local hook does not skip that scan. Do not use either bypass to commit a key, a token, or a password.
