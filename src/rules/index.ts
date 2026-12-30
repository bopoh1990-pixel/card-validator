import type { Rule } from "../types.js";
import { duplicateId } from "./duplicate-id.js";

/** Все правила в том порядке, в котором их проблемы попадают в отчёт. */
export const rules: readonly Rule[] = [duplicateId];
