/**
 * OpenCode Plugin for CodePDF.
 *
 * Exposes 1-call multi-page PDF template + 23-library codegen + zero-knowledge
 * encrypted preview tools directly inside OpenCode sessions, backed by
 * https://codepdf.dev/api/plugin/generate and https://codepdf.dev/api/mcp.
 */

const DEFAULT_BASE_URL = 'https://codepdf.dev';

export interface OpenCodeToolDefinition {
  description: string;
  args: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<string>;
}

export interface OpenCodePluginHooks {
  tool: Record<string, OpenCodeToolDefinition>;
}

function getBaseUrl(): string {
  const raw =
    (typeof process !== 'undefined' && process.env?.CODEPDF_BASE_URL) || DEFAULT_BASE_URL;
  return raw.replace(/\/+$/, '');
}

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  const apiKey = typeof process !== 'undefined' ? process.env?.CODEPDF_API_KEY : undefined;
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }
  return headers;
}

async function callMcpTool(name: string, args: Record<string, unknown>): Promise<string> {
  const res = await fetch(`${getBaseUrl()}/api/mcp`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'tools/call',
      params: { name, arguments: args },
    }),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`CodePDF MCP error (${res.status}): ${text}`);
  }
  const parsed = JSON.parse(text) as {
    error?: { code: number; message: string };
    result?: { content?: Array<{ text?: string }>; structuredContent?: unknown };
  };
  if (parsed.error) {
    throw new Error(`CodePDF MCP JSON-RPC ${parsed.error.code}: ${parsed.error.message}`);
  }
  if (parsed.result?.structuredContent) {
    return JSON.stringify(parsed.result.structuredContent, null, 2);
  }
  return parsed.result?.content?.[0]?.text || JSON.stringify(parsed.result ?? parsed, null, 2);
}

export const CodePdfPlugin = async (): Promise<OpenCodePluginHooks> => {
  return {
    tool: {
      codepdf_discover: {
        description:
          'Discover Templates: Search CodePDF’s 100 built-in production PDF templates by use case, natural-language query, category, or exact slug before building from scratch. Pass a matching templateSlug into codepdf_create.',
        args: {
          query: {
            type: 'string',
            description: 'Natural-language use case or keywords (e.g., "SaaS subscription invoice", "bill of lading").',
          },
          category: {
            type: 'string',
            description: 'Optional category filter (e.g., Business, Finance, Legal, Healthcare, HR, Logistics, Certificates, Forms).',
          },
          slug: {
            type: 'string',
            description: 'Optional exact template slug to inspect.',
          },
          limit: {
            type: 'number',
            description: 'Max matching templates to return (1-50, default 10).',
          },
        },
        execute: async (input) => callMcpTool('discover_templates', input),
      },
      codepdf_create: {
        description:
          '1-Call Create: Classify static vs. dynamic values, build a multi-page Flexbox PDF template, generate dataModel + Draft 2020-12 JSON Schema, auto-match the best library from your techStack across 23 PDF libraries, and return .pdftemplate + runnable code (never uploads automatically).',
        args: {
          library: {
            type: 'string',
            description:
              'Optional target PDF library (auto-selected from existing project code & techStack if omitted; supports react-pdf-renderer, reportlab, weasyprint, pdf-lib, jspdf, pdfmake, questpdf, gofpdf, printpdf, dompdf, pdfbox, prawn, etc.).',
          },
          techStack: {
            type: 'object',
            description: 'Optional { runtime?, dependencies?, devDependencies?, framework?, environment? } from the workspace.',
          },
          projectContext: {
            type: 'object',
            description:
              'Optional current-project codebase context ({ language?, usesTypeScript?, moduleFormat?, packageManager?, existingTemplateDir?, testDirectory?, testFramework?, detectedPdfLibrariesInCode?, referenceFiles?, codingConventions? }).',
          },
          codeStructure: {
            type: 'string',
            description: '"file" (default — one file kept in same folder as .pdftemplate) | "folder" (dedicated per-template folder).',
          },
          documentType: {
            type: 'string',
            description: 'invoice | receipt | resume | certificate | report | proposal | letter | custom',
          },
          layoutMode: { type: 'string', description: 'auto | flow | absolute' },
          title: { type: 'string' },
          subtitle: { type: 'string' },
          companyName: { type: 'string' },
          accentColor: { type: 'string' },
          templateSlug: { type: 'string' },
          folder: { type: 'string', description: 'Target folder for .pdftemplate and generated code (default "templates").' },
          testsFolder: { type: 'string', description: 'Separate folder for PDF tests (never inside template folder; default "tests/pdf").' },
          includeTests: { type: 'boolean', description: 'Optionally emit a lightweight smoke test scaffold into testsFolder.' },
          pills: { type: 'array' },
          qrValue: { type: 'string' },
          kpis: { type: 'array' },
          fields: { type: 'array' },
          table: { type: 'object' },
          tables: { type: 'array' },
          sections: { type: 'array' },
        },
        async execute(args) {
          return callMcpTool('create_template', args);
        },
      },
      codepdf_edit: {
        description:
          'Edit an existing .pdftemplate incrementally (Path A, or inspectOnly: true) — or bootstrap a canonical .pdftemplate + updated code from existing PDF generation code (Path B, sourceMode: "from_existing_code"). Keeps template code cleanly structured and PDF tests in a separate folder.',
        args: {
          sourceMode: { type: 'string', description: 'auto | pdftemplate | from_existing_code' },
          inspectOnly: { type: 'boolean' },
          existingPdftemplate: { type: 'string' },
          sourceCodePath: { type: 'string' },
          existingCode: { type: 'string' },
          library: { type: 'string' },
          techStack: { type: 'object' },
          projectContext: { type: 'object' },
          codeStructure: { type: 'string', description: 'file | folder' },
          testsFolder: { type: 'string' },
          includeTests: { type: 'boolean' },
          title: { type: 'string' },
          accentColor: { type: 'string' },
          fields: { type: 'array' },
          sections: { type: 'array' },
          edits: { type: 'array' },
        },
        async execute(args) {
          return callMcpTool('edit_template', args);
        },
      },
      codepdf_share: {
        description:
          'Create a zero-knowledge AES-GCM encrypted live PDF preview (mode="preview") or team share link (mode="share") + separate decryption password ONLY after the user confirms.',
        args: {
          mode: { type: 'string', description: 'preview | share' },
          project: { type: 'object' },
          existingPdftemplate: { type: 'string' },
          templateSlug: { type: 'string' },
          passcode: { type: 'string' },
          ttlDays: { type: 'number' },
        },
        async execute(args) {
          return callMcpTool('share_template', args);
        },
      },
    },
  };
};

export default CodePdfPlugin;
