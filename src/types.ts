export interface Choice {
  text: string;
  /** Изменения ресурсов: имя ресурса и число, на которое он меняется. */
  effects?: Record<string, number>;
  /** id следующей карточки. Выбор без next завершает цепочку. */
  next?: string;
}

export interface Card {
  id: string;
  text: string;
  /** С этой карточки может начаться цепочка. */
  start?: boolean;
  choices: Choice[];
}

export interface Config {
  /** Имена ресурсов, которые разрешены в effects. */
  resources: string[];
}

export interface Issue {
  severity: "error" | "warning";
  /** Постоянное имя проблемы, например "duplicate-id". */
  code: string;
  /** Объяснение для автора карточек, на русском. */
  message: string;
  cardId?: string;
  /** Номер выбора в массиве choices, с нуля. */
  choice?: number;
}

/** Правило смотрит на все карточки сразу и возвращает найденные проблемы. */
export type Rule = (cards: readonly Card[], config: Config) => Issue[];
