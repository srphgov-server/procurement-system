# Workspace Auto-Sync Rule (GitHub MCP Server)

Whenever project files in this workspace (`d:\CODING LESSION\PROCURMENT`) are created, updated, or deleted:

1. **Verify Before Syncing**: Ensure syntax checks and relevant verification scripts pass and existing Procurement, Hospital User-Fee Revenue (Report 1), and Hospital Income & Expenditure functionality remains intact.
2. **Automatically Push via `github-mcp-server`**:
   - Automatically call `github-mcp-server` `push_files` (via `call_mcp_tool`) targeting:
     - `owner`: `srphgov-server`
     - `repo`: `procurement-system`
     - `branch`: `main`
   - Include all created or modified tracked project files (never include ignored/temporary files such as `node_modules/`, `*.log`, IDE config folders, or scratch verification scripts) with exact UTF-8 (`\n`) contents and a concise commit message.
   - Verify the pushed commit on `main` using `github-mcp-server` `get_file_contents` (`ref: "main"`, comparing remote blob `sha` against local `git hash-object`).
3. **Keep Local Git Aligned**:
   - After MCP commits update `origin/main`, fetch and realign local `HEAD`/index when clean (`git fetch origin`, confirm `git merge-base --is-ancestor HEAD origin/main`, then `git reset --mixed origin/main`) so `git status` reflects zero pending tracked changes.
   - If using local `git commit` instead of MCP, `.git/hooks/post-commit` is also configured to push `main` to `origin` automatically.
