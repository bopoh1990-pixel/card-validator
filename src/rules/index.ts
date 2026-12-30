import type { Rule } from "../types.js";
import { duplicateId } from "./duplicate-id.js";
import { emptyChoice } from "./empty-choice.js";
import { missingNext } from "./missing-next.js";
import { noExit } from "./no-exit.js";
import { unknownResource } from "./unknown-resource.js";
import { unreachableCard } from "./unreachable-card.js";

/** Все правила в том порядке, в котором их проблемы попадают в отчёт. */
export const rules: readonly Rule[] = [
  duplicateId,
  missingNext,
  unknownResource,
  emptyChoice,
  unreachableCard,
  noExit,
];
