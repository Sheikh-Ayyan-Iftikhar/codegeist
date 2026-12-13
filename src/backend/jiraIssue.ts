import type { JiraStatus, JiraUser, ReadyForgeIssue } from "../shared/types/issue";

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function mapUser(value: unknown): JiraUser | null {
  if (value == null) return null;
  if (typeof value !== "object") return null;
  const v = value as { accountId?: unknown; displayName?: unknown };
  const accountId = asString(v.accountId);
  const displayName = asString(v.displayName);
  if (!accountId || !displayName) return null;
  return { accountId, displayName };
}

function mapStatus(value: unknown): JiraStatus | null {
  if (value == null) return null;
  if (typeof value !== "object") return null;
  const v = value as { name?: unknown; statusCategory?: { name?: unknown } };
  const name = asString(v.name);
  if (!name) return null;
  const category = asString(v.statusCategory?.name) ?? undefined;
  return { name, category };
}

function mapNamed(value: unknown): string | null {
  if (value == null) return null;
  if (typeof value !== "object") return null;
  const v = value as { name?: unknown };
  return asString(v.name);
}

function mapStringArray(value: unknown): string[] {
  if (value == null) return [];
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

function mapComponents(value: unknown): string[] {
  if (value == null) return [];
  if (!Array.isArray(value)) return [];
  const names: string[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const name = asString((item as { name?: unknown }).name);
    if (name) names.push(name);
  }
  return names;
}

type AdfNode = {
  type?: unknown;
  text?: unknown;
  content?: unknown;
  items?: unknown;
  attrs?: unknown;
};

function isAdfDoc(value: unknown): value is { type: "doc"; content?: unknown } {
  if (!value || typeof value !== "object") return false;
  return (value as { type?: unknown }).type === "doc";
}

function collectAdfText(node: unknown, depth: number): string {
  if (depth > 20) return "";
  if (node == null) return "";
  if (typeof node === "string") return node;
  if (Array.isArray(node)) {
    return node.map((n) => collectAdfText(n, depth + 1)).join("");
  }
  if (typeof node !== "object") return "";

  const n = node as AdfNode;
  const type = typeof n.type === "string" ? n.type : "";

  if (type === "text") {
    return typeof n.text === "string" ? n.text : "";
  }
  if (type === "hardBreak") {
    return "\n";
  }
  if (type === "mention") {
    const attrs = n.attrs as { text?: unknown } | undefined;
    const text = asString(attrs?.text);
    return text ?? "@mention";
  }
  if (type === "emoji") {
    const attrs = n.attrs as { shortName?: unknown; text?: unknown } | undefined;
    return asString(attrs?.text) ?? asString(attrs?.shortName) ?? "";
  }

  const content = Array.isArray(n.content) ? n.content : [];
  const childText = content.map((c) => collectAdfText(c, depth + 1)).join("");

  switch (type) {
    case "doc":
      return joinBlocks(content.map((c) => collectAdfText(c, depth + 1)));
    case "paragraph":
    case "heading":
      return childText.trimEnd();
    case "blockquote":
      return childText
        .split("\n")
        .map((line) => (line.length > 0 ? `> ${line}` : ">"))
        .join("\n")
        .trimEnd();
    case "codeBlock": {
      return childText.replace(/\n$/, "");
    }
    case "bulletList": {
      const items = content.filter((c) => (c as AdfNode)?.type === "listItem");
      return items
        .map((item) => formatListItem(item, "- ", depth + 1))
        .filter((s) => s.length > 0)
        .join("\n");
    }
    case "orderedList": {
      const items = content.filter((c) => (c as AdfNode)?.type === "listItem");
      return items
        .map((item, i) => formatListItem(item, `${i + 1}. `, depth + 1))
        .filter((s) => s.length > 0)
        .join("\n");
    }
    case "listItem": {
      // handled by list containers; fallback
      return childText.trim();
    }
    case "rule":
      return "---";
    case "panel": {
      return childText.trimEnd();
    }
    case "mediaSingle":
    case "mediaGroup":
    case "media":
      return "";
    case "table": {
      return formatTable(content, depth + 1);
    }
    default: {
      // Unknown block/inline: fall back to its textual content if any.
      if (childText.trim().length > 0) return childText.trimEnd();
      return "";
    }
  }
}

function joinBlocks(blocks: string[]): string {
  const cleaned = blocks
    .map((b) => b.replace(/\s+$/g, ""))
    .filter((b) => b.trim().length > 0);
  return cleaned.join("\n\n");
}

function formatListItem(item: unknown, prefix: string, depth: number): string {
  if (!item || typeof item !== "object") return "";
  const content = Array.isArray((item as AdfNode).content) ? ((item as AdfNode).content as unknown[]) : [];
  // A list item may contain paragraphs and nested lists.
  const parts: string[] = [];
  for (const c of content) {
    const t = (c as AdfNode)?.type;
    if (t === "bulletList" || t === "orderedList") {
      const nested = collectAdfText(c, depth + 1);
      if (nested.trim().length > 0) {
        const indented = nested
          .split("\n")
          .map((line) => (line.length > 0 ? `  ${line}` : line))
          .join("\n");
        parts.push(indented);
      }
    } else {
      const text = collectAdfText(c, depth + 1).trim();
      if (text.length > 0) parts.push(text);
    }
  }
  if (parts.length === 0) return "";
  const [first, ...rest] = parts;
  const lines = [`${prefix}${first}`];
  for (const r of rest) {
    // nested list or continuation
    if (r.startsWith("  - ") || r.startsWith("  1. ") || /^  \d+\. /.test(r)) {
      lines.push(r);
    } else {
      lines.push(`  ${r}`);
    }
  }
  return lines.join("\n");
}

function formatTable(rows: unknown[], depth: number): string {
  const lines: string[] = [];
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    if ((row as AdfNode).type !== "tableRow") continue;
    const cells = Array.isArray((row as AdfNode).content) ? ((row as AdfNode).content as unknown[]) : [];
    const cellTexts = cells.map((cell) => collectAdfText(cell, depth + 1).trim().replace(/\s+/g, " "));
    if (cellTexts.some((t) => t.length > 0)) {
      lines.push(`| ${cellTexts.join(" | ")} |`);
    }
  }
  return lines.join("\n");
}

export function extractDescription(value: unknown): string | null {
  if (value == null) return null;
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (typeof value !== "object") return null;
  if (!isAdfDoc(value)) {
    // Unknown object shape: do not leak JSON; treat as unavailable.
    return null;
  }
  const text = collectAdfText(value, 0).trim();
  return text.length > 0 ? text : null;
}

export function isValidIssueKey(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  // Jira issue key: PROJECTKEY-123 (project key starts with letter, alphanum/underscore, then dash, then digits)
  return /^[A-Z][A-Z0-9_]+-\d+$/i.test(trimmed);
}

export function normalizeIssueKey(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!isValidIssueKey(trimmed)) return null;
  return trimmed.toUpperCase();
}

export function mapIssueResponse(data: unknown, requestedKey: string): ReadyForgeIssue {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Invalid Jira issue response: expected an object.");
  }
  const obj = data as { key?: unknown; fields?: unknown; id?: unknown };

  // Validate key
  const keyRaw = asString(obj.key);
  const key = keyRaw ? normalizeIssueKey(keyRaw) : null;
  const fallbackKey = normalizeIssueKey(requestedKey);
  const resolvedKey = key ?? fallbackKey;
  if (!resolvedKey) {
    throw new Error("Invalid Jira issue response: missing issue key.");
  }

  // Validate fields presence/shape
  if (!("fields" in obj)) {
    throw new Error("Invalid Jira issue response: missing fields.");
  }
  const fieldsValue = obj.fields;
  if (fieldsValue == null || typeof fieldsValue !== "object" || Array.isArray(fieldsValue)) {
    throw new Error("Invalid Jira issue response: malformed fields.");
  }
  const fields = fieldsValue as Record<string, unknown>;

  // Summary is required for a meaningful issue; if missing/malformed, treat as invalid response.
  if (!("summary" in fields) || typeof fields.summary !== "string") {
    throw new Error("Invalid Jira issue response: missing summary.");
  }
  const summary = fields.summary.trim();
  if (summary.length === 0) {
    throw new Error("Invalid Jira issue response: empty summary.");
  }

  // Validate known field types when present (detect malformed payloads)
  if ("labels" in fields && fields.labels != null && !Array.isArray(fields.labels)) {
    throw new Error("Invalid Jira issue response: malformed labels.");
  }
  if ("components" in fields && fields.components != null && !Array.isArray(fields.components)) {
    throw new Error("Invalid Jira issue response: malformed components.");
  }
  if ("assignee" in fields && fields.assignee != null && typeof fields.assignee !== "object") {
    throw new Error("Invalid Jira issue response: malformed assignee.");
  }
  if ("reporter" in fields && fields.reporter != null && typeof fields.reporter !== "object") {
    throw new Error("Invalid Jira issue response: malformed reporter.");
  }
  if ("status" in fields && fields.status != null && typeof fields.status !== "object") {
    throw new Error("Invalid Jira issue response: malformed status.");
  }
  if ("issuetype" in fields && fields.issuetype != null && typeof fields.issuetype !== "object") {
    throw new Error("Invalid Jira issue response: malformed issuetype.");
  }
  if ("priority" in fields && fields.priority != null && typeof fields.priority !== "object") {
    throw new Error("Invalid Jira issue response: malformed priority.");
  }

  return {
    key: resolvedKey,
    summary,
    description: extractDescription(fields.description),
    issueType: mapNamed(fields.issuetype),
    status: mapStatus(fields.status),
    priority: mapNamed(fields.priority),
    assignee: mapUser(fields.assignee),
    reporter: mapUser(fields.reporter),
    labels: mapStringArray(fields.labels),
    components: mapComponents(fields.components)
  };
}
