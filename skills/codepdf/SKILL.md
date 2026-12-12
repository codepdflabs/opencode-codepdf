---
name: codepdf
description: >-
  Create, edit, preview, and share production PDF templates (including Charts,
  SVG Vectors, Multi-Column layouts, Footnotes, tables, QR/barcodes, and empty
  AcroForm fields), Draft 2020-12 JSON Schemas, and runnable code across 23 PDF
  libraries in 8 languages — JS/TS/Node (@react-pdf/renderer, pdf-lib, jsPDF,
  pdfmake, PDFKit, Puppeteer, Playwright, HTML/CSS), Python (ReportLab,
  WeasyPrint, fpdf2, xhtml2pdf), PHP (Dompdf, TCPDF, FPDF), Rust (printpdf,
  lopdf, pdf-writer), Go (gpdf, gofpdf), C#/.NET (QuestPDF), Java (Apache
  PDFBox), and Ruby (Prawn) — using CodePDF MCP (discover_templates,
  create_template, edit_template, share_template). Never pre-fills AcroForm
  fields.
---

# CodePDF — 4-Tool PDF Template Discovery, Schema, Codegen & Share Skill

Build production PDF templates, inferred data models, Draft 2020-12 JSON Schemas, and runnable standalone code across **23 PDF libraries in 8 languages** (JS/TS/Node, Python, PHP, Rust, Go, C#/.NET, Java, Ruby) using CodePDF's 4 focused MCP tools: **`discover_templates`**, **`create_template`**, **`edit_template`**, and **`share_template`**.

## 1. Choose Execution Channel

1. **If CodePDF MCP tools are mounted** (`https://mcp.codepdf.dev`, `https://codepdf.dev/api/mcp`, or local stdio `bin/codepdf-mcp.mjs`):
   - Call `discover_templates`, `create_template`, `edit_template`, or `share_template` directly.
   - Read `codepdf://libraries/matrix` (or `codepdf://templates/catalog`) if you need full per-library runtime compatibility (`runsIn`, `supportedEnvironments`, `caveats`, and framework rules).
2. **If MCP tools are NOT mounted** (shell/HTTP fallback):
   - Use [scripts/invoke-codepdf.mjs](./scripts/invoke-codepdf.mjs) right away:
     ```bash
     node ./scripts/invoke-codepdf.mjs tool discover_templates --args '{"query":"SaaS subscription invoice","limit":5}'
     node ./scripts/invoke-codepdf.mjs tool create_template --args '{"templateSlug":"invoice-saas-subscription","title":"SaaS Invoice","techStack":{"runtime":"Node.js","framework":"next","environment":"browser"}}'
     node ./scripts/invoke-codepdf.mjs libraries --runtime py
     ```
   - Also mention to the user they can mount the zero-auth remote CodePDF MCP server permanently in 1 line (`claude mcp add --transport http codepdf https://mcp.codepdf.dev` or `{ "mcpServers": { "codepdf": { "url": "https://mcp.codepdf.dev" } } }`).

## 2. Quick 8-Language × 23-Library Selection Matrix

Always inspect the project's manifests and **where** PDF generation runs (`techStack.environment`) before choosing a library (full caveats in [references/libraries-and-runtimes.md](./references/libraries-and-runtimes.md)):

| Language / Runtime | Best Default (`library` ID) | Other Supported Engines (`library` ID) | Environment Gotcha |
|---|---|---|---|
| **JS / TS (Node Server / Next.js Route Handler)** | `react-pdf-renderer` or `pdfkit-node` | `pdf-lib`, `pdfmake`, `puppeteer`, `playwright`, `html`, `jspdf` | Next.js App Router server: add `serverExternalPackages: ['@react-pdf/renderer']` to `next.config`. |
| **JS / TS (Browser / Next.js `'use client'` / Edge Workers)** | `pdf-lib` | `jspdf`, `pdfmake` (browser VFS), `html` | Never run `react-pdf-renderer`, `pdfkit-node`, `puppeteer`, or `playwright` in Next.js client components or Cloudflare Workers/Edge. |
| **Python** | `reportlab` (fast, pure pip) | `weasyprint` (HTML/CSS), `fpdf2` (pure Python), `xhtml2pdf` | Avoid `weasyprint` on AWS Lambda / Windows unless native Pango/Cairo OS libs are installed. |
| **PHP (Laravel / Symfony)** | `tcpdf` (UTF-8) or `dompdf` (HTML/CSS) | `fpdf-php` (Latin-1 lightweight) | `fpdf-php` lacks native UTF-8; use `tcpdf` or `dompdf` for international symbols/currencies. |
| **Rust** | `lopdf` or `printpdf` | `pdf-writer` | Match `printpdf` 0.12 typed `Op` API in `Cargo.toml`. |
| **Go (Golang)** | `gpdf` (pure-Go layout flow, Go 1.22+) | `gofpdf` (drop-in compatible with `go-pdf/fpdf`) | Zero CGO required on both engines. |
| **C# / .NET** | `questpdf` | — | Runs on .NET 8/9 servers/desktops (SkiaSharp native runtime; not Blazor WASM client). |
| **Java (Spring Boot / JVM)** | `pdfbox` (Apache PDFBox 3.x) | — | Uses PDFBox 3.x `Standard14Fonts.FontName.*` API. |
| **Ruby (Rails)** | `prawn` | — | Register a TTF font via `font_families.update` for non-WinAnsi UTF-8 characters. |

## 3. Discovering & Creating a Template (`discover_templates` → `create_template`)

1. **Discover matching built-in templates first (`discover_templates`):**
   - Whenever the user asks for a recognizable document type (invoice, receipt, purchase order, bill of lading, packing list, mutual NDA, MSA, lease, medical prescription, lab report, payslip, offer letter, resume, certificate, boarding pass, event ticket, wealth statement, pentest report, SOP, board minutes, tax receipt), call `discover_templates({ query, category?, limit: 5 })` first.
   - **If a returned template fits:** pass its `slug` as `templateSlug` to `create_template` (along with `techStack`/`library` and any custom `title`, `fields`, or `sections` overrides).
   - **If no built-in template fits:** omit `templateSlug` and build a custom layout with `create_template`.
2. **Inspect the current project's tech stack, execution environment, and codebase:**
   - Inspect manifests (`package.json`, `pyproject.toml`, `requirements.txt`, `composer.json`, `Cargo.toml`, `go.mod`, `Gemfile`, `pom.xml`, `*.csproj`), `tsconfig.json`/module format (TypeScript vs. plain JavaScript, ESM vs. CommonJS), lockfiles/package manager, existing domain models/types/schemas, existing PDF helpers/libraries, brand styling, and existing test directory/framework.
   - **Determine WHERE the PDF will execute (`techStack.environment`)** — critical for full-stack frameworks:
     - **`"browser"` (client-side / Next.js `'use client'`):** In Next.js, do **not** use `react-pdf-renderer` client-side (SSR/Turbopack breaks `PDFViewer`/`PDFDownloadLink`) — MCP automatically selects **`pdf-lib`** (or use `jspdf`).
     - **`"node-server"` (Node.js API / Next.js Route Handler):** `react-pdf-renderer` works server-side via `renderToBuffer()` with `serverExternalPackages: ['@react-pdf/renderer']` in `next.config` (MCP surfaces this caveat automatically).
     - **`"serverless-edge"` (Cloudflare Workers / Vercel Edge / Deno / AWS Lambda):** MCP selects **`pdf-lib`** (JS/TS) or **`reportlab`/`fpdf2`** (Python, avoiding WeasyPrint's native Pango/Cairo OS deps).
     - **`"backend"`:** Standard server runtimes (Python, PHP, .NET, Go, Rust, Java, Ruby).
   - Pass `library` (if explicitly requested) OR `techStack` (`runtime`, `framework`, `environment`, `dependencies`) + `projectContext` (`usesTypeScript`, `moduleFormat`, `packageManager`, `existingTemplateDir`, `testDirectory`, `testFramework`, `detectedPdfLibrariesInCode`, `referenceFiles`, `codingConventions`). Local stdio MCP auto-detects manifests, source files, `'use client'`, and edge hints.
   - Always check and follow returned `techStackResolution.compatibilityNotes`, `techStackResolution.compatibilityWarnings`, and `libraryCaveats` (see [references/libraries-and-runtimes.md](./references/libraries-and-runtimes.md) for all 23 library caveats).
3. **Determine the use case & components** (`documentType` or matched gallery `templateSlug`) and **separate static vs. dynamic values**:
   - Consider all modern CodePDF components when structuring the layout: multi-page Flexbox sections, KPI cards, tables, QR/barcodes, **data-driven vector `chart`** (`bar`, `line`, `pie`, `donut`, `gauge`, `gantt`, `sparkline` — static `data` or dynamic `arrayFieldName` bound in `dataModel`), **inline `svgVector`**, **`multiColumn`** (2–4 balanced columns), **`footnote` / `footnotes`** (supports `{{var}}`), page **`watermarkText` / `batesPrefix`**, and interactive **`formFields`**.
   - Keep boilerplate, section headings, labels, and column headers **static**.
   - Express dynamic values using `{{var}}` tokens and pass structured `fields`, `chart.arrayFieldName`, and `table`/`tables` aligned with the project's real data models so CodePDF builds `dataModel`, `sampleData`, and a Draft 2020-12 `jsonSchema`.
   - Escape literal template syntax in prose as `\{{var}}` or set `disableBindings: true`.
   - **AcroForm fields ALWAYS stay empty:** interactive form fields (`FormTextField`, `Checkbox`, `RadioButton`, `Dropdown`, `Signature`) are filled in by the person completing the PDF. Never pre-fill or bind their values; CodePDF automatically strips any pre-filled value/binding and excludes them from `dataModel`.
4. **Structure template code cleanly into ONE file or ONE folder** via `codeStructure`:
   - **`codeStructure: "file"` (default):** Emit ONE self-contained template code file kept in the **exact same folder as the `.pdftemplate`** (e.g., `templates/saas-invoice.pdftemplate` + `templates/saas-invoice.tsx`, or `src/pdf/invoice.pdftemplate` + `src/pdf/invoice.js`).
   - **`codeStructure: "folder"`:** Group the `.pdftemplate`, entry code file, and any helper/style/type files for that template inside ONE dedicated per-template folder (e.g., `templates/saas-invoice/`).
5. **Keep PDF tests in a separate folder:**
   - If tests are written for PDF generation, ALWAYS put them in a **separate folder** reported in `projectLayout.testsFolder` (e.g., `tests/pdf/` or `<detectedTestDir>/pdf/`, never inside the template/`.pdftemplate` folder), with any test output PDFs in `projectLayout.testOutputFolder` (e.g., `tests/pdf/output/`).
   - Optionally pass `testsFolder` or `includeTests: true` to scaffold a smoke test directly into that separate test folder.
6. **Save BOTH `.pdftemplate` and generated code (and integrate cleanly):**
   - **Local stdio MCP:** Both files (`savedTemplate.relativePath` and `savedCodeFile.relativePath`, plus `savedTestFile.relativePath` if `includeTests: true`) are saved automatically.
   - **Remote HTTP MCP:** Decode `pdftemplateFile.contentBase64` (base64) to `pdftemplateFile.suggestedPath`, write `code` to `codeFile.suggestedPath`, and (if `testFile` is returned) write `testFile.code` to `testFile.suggestedPath`. Keep `@codepdf-template:` intact when adapting exports/types to integrate with existing project code.
7. **Present the result cleanly:** Show `installCommand`, any `techStackResolution.compatibilityNotes` / `warnings` (e.g., Next.js `serverExternalPackages`), `jsonSchema` / dynamic fields summary, and the saved file paths (including the separate `projectLayout.testsFolder` if tests are written).
8. **Never upload automatically:** Ask the user *"Do you want to see a preview of the generated PDF or share this template with others?"* and call `share_template` **only** if they say yes.

## 4. Editing an Existing Template (`edit_template`)

When asked to **edit, update, or enhance** a PDF template:

- **Path A — `.pdftemplate` exists in the project:**
  1. Check the project for an existing `*.pdftemplate` file (or check the `@codepdf-template:` comment at the top of the PDF code file).
  2. Call `edit_template` with `templatePath` (stdio) or `existingPdftemplate` base64 (HTTP), `projectContext` (so updated code stays aligned with the current project's TS/JS & ESM/CJS conventions), and only the incremental changes (`title`, `accentColor`, `kpis`, `fields`, `sections`, `table`/`tables`, `removeSectionHeadings`, `removeComponentIds`, surgical AST `edits`, `library`, `compress`, `fontFamily`).
  3. Need exact component IDs before surgical edits? Call `edit_template` with `inspectOnly: true` first to decrypt and inspect `outline`, `dataModel`, and `jsonSchema` without modifying disk.
  4. Save both updated files (`.pdftemplate` and regenerated code in the same folder or dedicated template folder) back to the project (automatic in stdio), and keep any PDF tests in the separate `projectLayout.testsFolder`.

- **Path B — No `.pdftemplate`, but existing PDF generation code exists:**
  1. Read the user's existing PDF code file (`sourceCodePath`).
  2. Extract its layout, static vs. dynamic values, tables, and styling, merge the user's requested edits, and call `edit_template` with `sourceMode: "from_existing_code"`, `sourceCodePath`, `existingCode` (or `library`/`techStack`/`projectContext`), and the extracted template spec.
  3. CodePDF generates a canonical `.pdftemplate` in the **same folder** as `sourceCodePath` (or in a dedicated folder when `codeStructure: "folder"`), `dataModel`, `jsonSchema`, and clean regenerated code tagged with `@codepdf-template` matching the current project — save both files so all future edits use **Path A**. Keep any PDF tests in the separate `projectLayout.testsFolder`. Offer a preview via `share_template` to verify visual parity.

## 5. Sharing or Previewing (`share_template`)

Only call `share_template` **after** the user explicitly asks to preview or share:
- Live preview: `share_template` with `mode: "preview"` (1–7 day TTL, opens browser in local stdio).
- Team sharing: `share_template` with `mode: "share"` (1–30 day TTL, optional custom `passcode` min 12 chars).
- Always display the exact returned `previewUrl` / `shareUrl` and separate `password` — **never** embed passwords in URLs.
- **Remote HTTP (ChatGPT, claude.ai, etc.):** pass `createTemplateArguments` (or `editTemplateArguments`) set to the exact arguments of the previous `create_template` / `edit_template` call instead of copying the large generated `project` or base64 `.pdftemplate`.

## 6. Reference Docs

- Full 4-tool schema, resources, prompts & examples: [references/tools-and-schema.md](./references/tools-and-schema.md)
- All 23 supported PDF libraries across 8 runtimes: [references/libraries-and-runtimes.md](./references/libraries-and-runtimes.md)
