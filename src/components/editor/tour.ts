/** Помечает элемент, который урок может подсветить. */
export function tour(id: string, highlight: string | null) {
  return { "data-tour": id, "data-active": id === highlight || undefined };
}
