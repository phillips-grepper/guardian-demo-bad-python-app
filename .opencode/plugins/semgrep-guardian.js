// Semgrep Guardian equivalent for OpenCode.
//
// Claude Code gets a dedicated hosted "Semgrep Guardian" plugin
// (claude plugin install semgrep@claude-plugins-official) that scans
// every file the agent writes/edits via Claude's native hooks.
//
// OpenCode has no such hosted plugin, and `semgrep mcp -k post-tool-cli-scan`
// only understands two agent payload shapes: "claude" (reads tool_input off
// stdin) and "windsurf" (reads {tool_info: {file_path}} off stdin, then
// re-reads the file from disk). There is no "opencode" agent value.
//
// Since OpenCode's tool.execute.after hook fires after the file is already
// written to disk, we reuse the "windsurf" payload shape -- it only needs
// the file path, which it re-reads itself.
//
// Requires: Semgrep CLI installed locally and authenticated, with Pro
// Engine fully installed BEFORE starting OpenCode. Install via pipx (or
// uv), NOT Homebrew -- the Homebrew build of Semgrep is known to break
// the Pro Engine install and will hang this MCP server on startup:
//   brew uninstall semgrep   # only if previously installed via brew
//   pipx install semgrep
//   semgrep login
//   semgrep install-semgrep-pro
//   semgrep --pro --version   # must return instantly, or the MCP
//                             # handshake will time out on startup.
// See README.md "Running the lab with OpenCode" for full troubleshooting.

export const SemgrepGuardian = async ({ $ }) => {
  return {
    "tool.execute.after": async (input, output) => {
      if (!['write', 'edit'].includes(input.tool)) return

      const filePath = input.args?.filePath
      if (!filePath) {
        console.error(`[semgrep-guardian] ${input.tool} hook had no filePath`)
        return
      }

      const payload = JSON.stringify({ tool_info: { file_path: filePath } })

      try {
        await $`echo ${payload} | semgrep mcp -k post-tool-cli-scan -a windsurf`
        console.error(`[semgrep-guardian] scanned ${filePath}`)
      } catch (err) {
        console.error("[semgrep-guardian] scan failed:", err)
      }
    },
  }
}
