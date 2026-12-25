/** A name to show, built from its parts. The full name is never stored (CLAUDE.md sec. 5.4). */
export function personName(person: { firstName: string; lastName: string }): string {
  return `${person.firstName} ${person.lastName}`;
}
