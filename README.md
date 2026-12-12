# CodePDF for OpenCode (`opencode-codepdf`)

Provides three ways to use CodePDF inside **OpenCode** (`opencode.ai`):

1. **Zero-install Remote MCP (`opencode.json`):** Copy `opencode.json` into your project root or `~/.config/opencode/opencode.json`.
2. **npm Plugin (`opencode-codepdf`):** Registers `codepdf_create`, `codepdf_edit`, and `codepdf_share` tools natively via `index.ts`.
3. **Agent Skill (`SKILL.md`):** OpenCode natively discovers `.opencode/skills/codepdf/SKILL.md`, `.agents/skills/codepdf/SKILL.md`, and `npx skills add`.

## Publish to npm & OpenCode Community Directories

```bash
cd integrations/packages/opencode
npm publish --access public
```

Then optionally submit your listing to community catalogs:
- **opencode.cafe** (submit plugin + remote MCP entry)
- **`awesome-opencode`** (open a PR listing `opencode-codepdf` and `https://codepdf.dev/api/mcp`)
