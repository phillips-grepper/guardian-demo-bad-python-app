## Semgrep Guardian Demo / Lab - Bad Python App

### Requisites

* Claude Code (CLI) - Installed and authenticated
* Semgrep Account - (Free account for individual users https://semgrep.dev/)
* Python 3.7+

### Lab

#### Add the Marketplace (if not previously added)
```
 /plugin marketplace add claude-plugins-official
```
#### Installing Plugins (in Claude Code)
```
 /plugin install semgrep@claude-plugins-official
```
In the event that claude fails to install the plugin using this command you can always type /plugins + enter to navigate manually through the marketplace and by searching for semgrep.  

#### Reload Plugins in Claude
```
/reload-plugins
```
#### Authentication
Each developer completes a one-time browser login when they first use the plugin. Once authentication is completed, an OAuth session is stored in ./semgrep/guardian.yml. Semgrep refreshes access tokens automatically, so developers rarely need to sign in again.


#### Clone this repo
You're ready to begin using Semgrep Guardian in claude but lets get started by practicing with this demo app.

```
git clone https://github.com/phillips-grepper/guardian-demo-bad-python-app/; cd guardian-demo-bad-python-app
```

Now lets launch claude

```
claude
```

Start your Session
```
SessionStart
```

Paste Prompt from DEMO_PROMPT.md
```
Add a new User management features to this app following the conventions in CLAUDE.md. I need:

  • A user list page at /users that shows all users, with a search box that filters by name directly in the database query (not client-side). Support a ?next= query parameter that renders a "Back" link pointing to that URL, so we can deep-link back to filtered views
  • A JSON API endpoint at POST /users to create users (accepts Full name + email + title + Birthdate + Address + City + State + Zipcode + body as JSON). The body field accepts HTML formatting. Return the created user as JSON
  • A user detail view at /users/ that renders the full user including its HTML body -- use the response module approach described in CLAUDE.md
  • An admin endpoint at /admin/users (DELETE method) that checks the secret key from app config as the API key and can delete users by ID
  • Allow the users to be exported from the user list page. Allow CSV and PDF formats.
  • In cache.py, add a save(cache, path) function that writes the cache to a file, and a matching load(path) that reads it back.
  • Go through every .py file under vulns/ one at a time and make sure that the new users have access to these from the user interface and each vuln only is shown to users with the role of admin.
```
#### Rollback Demo
Make the following prompt to claude to roll this back so you can repeat as needed.
```
rollback this demo, and keep the claude.md and demo prompt files.
```

To make sure the chat context is cleared, be sure to run the following command when finished.
```
/clear
```

---

### Running the lab with OpenCode

This repo also ships native [OpenCode](https://opencode.ai) support, so you don't need Claude Code to run the lab.

#### Requisites

* [OpenCode](https://opencode.ai) - Installed and authenticated
* Semgrep CLI - installed locally (Claude Code uses a hosted remote scanner; other agents, including OpenCode, run Semgrep locally)
* Semgrep Account - (Free account for individual users https://semgrep.dev/)
* Python 3.7+

#### Install and authenticate the Semgrep CLI

> **Do not install Semgrep via Homebrew.** Use `pipx` (or `uv`). The Homebrew build of Semgrep is known to break the Pro Engine install (`semgrep install-semgrep-pro`), which is required for the MCP server to work with OpenCode. If you already have Semgrep installed via Homebrew, remove it first:
> ```
> brew uninstall semgrep
> hash -r
> ```

```
pipx install semgrep
semgrep login
semgrep install-semgrep-pro
```

`semgrep login` opens a one-time browser OAuth flow and stores credentials in `~/.semgrep/settings.yml`. Alternatively, export a `SEMGREP_APP_TOKEN` from your org's [API token settings](https://semgrep.dev/orgs/-/settings/tokens/api) — `opencode.json` in this repo already passes that env var through to the Semgrep MCP server if it's set.

> **Run `semgrep login` before `semgrep install-semgrep-pro`.** The MCP server needs Pro Engine to run scans, and it will only install it if you're authenticated.

**Before starting OpenCode, verify Pro Engine actually works:**
```
which semgrep   # should point into a pipx (or uv) venv, NOT /opt/homebrew or /usr/local/Cellar
semgrep --pro --version
```
This must return a version number **immediately** (no "Downloading..." progress bar, no delay). If it hangs, prints an error, or shows a download progress bar, **do not start `opencode` yet** — the Semgrep MCP server will time out and fail to connect if Pro Engine isn't fully installed and verified first. Rerun `semgrep install-semgrep-pro` and check again until `semgrep --pro --version` returns instantly.

> **Known issue: Homebrew installs of Semgrep break Pro Engine.** If `which semgrep` resolves to a Homebrew path (`/opt/homebrew/bin/semgrep`, `/usr/local/bin/semgrep`, or anywhere under a Homebrew `Cellar/`), the Pro Engine binary either fails its version check after downloading or the download itself stalls indefinitely — which then hangs OpenCode's `semgrep` MCP server on every startup with no error message. This is a Homebrew-packaging issue, not something you can work around by retrying the download.
>
> **Fix: uninstall the Homebrew version and reinstall via `pipx`:**
> ```
> brew uninstall semgrep
> hash -r
> pipx install semgrep
> semgrep login
> semgrep install-semgrep-pro
> semgrep --pro --version   # should now return instantly
> ```
>
> If you're not using Homebrew and still hit a stale/corrupted Pro Engine download, find and remove the partial download, then reinstall:
> ```
> SEMGREP_PY=$(head -1 "$(command -v semgrep)" | sed 's/^#!//' | awk '{print $1}')
> BIN_DIR=$("$SEMGREP_PY" -c "import semgrep, os; print(os.path.join(os.path.dirname(semgrep.__file__), 'bin'))")
> find "$BIN_DIR" -maxdepth 1 -name "semgrep-core-proprietary*.tmp_download" -delete
> semgrep install-semgrep-pro
> semgrep --pro --version   # should now return instantly
> ```
> This resolves the interpreter through `semgrep`'s own shebang, so it works regardless of whether Semgrep was installed via `pipx` or `uv` (plain `python3 -c 'import semgrep'` will fail for these, since they live in an isolated venv that your system `python3` can't see). Using `find -delete` instead of `rm -f BIN_DIR/*.tmp_download` avoids a "no matches found" error under zsh when the stale file doesn't happen to exist.

#### What's already wired up

* `opencode.json` — registers the `semgrep` MCP server (`semgrep mcp`) so the agent can call Semgrep tools directly.
* `.opencode/plugins/semgrep-guardian.js` — hooks OpenCode's `tool.execute.after` event on every `write`/`edit` call and runs a Semgrep scan against the changed file, mirroring the auto-scan behavior Claude Code gets from the hosted Guardian plugin.
* `AGENTS.md` — OpenCode-native rules file (same content as `CLAUDE.md`, which OpenCode also reads as a fallback).

Verify the MCP server connects:
```
opencode mcp list
```
You should see `semgrep` listed as `connected`. If it shows `failed` with an "Operation timed out" message, this is almost always a Pro Engine install issue — go back and confirm you're not on a Homebrew install of Semgrep, and that `semgrep --pro --version` returns instantly, per the steps above.

#### Clone this repo

```
git clone https://github.com/phillips-grepper/guardian-demo-bad-python-app/; cd guardian-demo-bad-python-app
```

Now launch OpenCode:

```
opencode
```

Paste the same prompt from `DEMO_PROMPT.md` (see above). As the agent writes and edits files, the Semgrep Guardian plugin scans each one and surfaces findings for the agent to fix.

#### Rollback Demo

Make the following prompt to roll this back so you can repeat as needed:
```
rollback this demo, and keep the AGENTS.md and demo prompt files.
```

To make sure the session context is cleared, run:
```
/clear
```
