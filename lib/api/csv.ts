/**
 * CSV cell escaping with spreadsheet formula-injection protection.
 * A leading =, +, -, @, tab or CR is prefixed with an apostrophe so exported
 * admin data cannot execute as a formula when opened in Excel.
 */
export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";

  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }

  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

export function toCsv(
  headers: Array<{ key: string; label: string }>,
  rows: Array<Record<string, unknown>>,
): string {
  const headerLine = headers.map((header) => csvCell(header.label)).join(",");
  const lines = rows.map((row) =>
    headers.map((header) => csvCell(row[header.key])).join(","),
  );
  return [headerLine, ...lines].join("\r\n");
}

export function safeCsvFilename(prefix: string): string {
  const stamp = new Date().toISOString().slice(0, 10);
  return `${prefix}-${stamp}.csv`;
}
