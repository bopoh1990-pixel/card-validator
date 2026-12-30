import type { Issue } from "./types.js";

function countErrors(issues: readonly Issue[]): number {
  return issues.filter((issue) => issue.severity === "error").length;
}

/** Текстовый отчёт: строка на проблему и итог. */
export function formatText(issues: readonly Issue[]): string {
  if (issues.length === 0) return "Проблем не найдено";
  const lines = issues.map((issue) => {
    const kind = issue.severity === "error" ? "ошибка" : "предупреждение";
    return `${kind} [${issue.code}]: ${issue.message}`;
  });
  const errors = countErrors(issues);
  return [...lines, `Ошибок: ${errors}, предупреждений: ${issues.length - errors}`].join("\n");
}

/** JSON-отчёт: количества проблем и сами проблемы. */
export function formatJson(issues: readonly Issue[]): string {
  const errors = countErrors(issues);
  return JSON.stringify({ errors, warnings: issues.length - errors, issues });
}
