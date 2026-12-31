import { exercises, type Exercise } from '@workout/shared'

export type Group = Exercise['group']

/** Looks in the name, the main muscle and the kit. Ones with it in the name come first. */
export function findExercises(typed: string, group: Group | undefined): Exercise[] {
  const words = plain(typed).split(' ').filter(Boolean)
  const hasEveryWord = (text: string) => words.every((word) => plain(text).includes(word))

  const inGroup = exercises.filter((exercise) => !group || exercise.group === group)
  const byName = inGroup.filter(({ name }) => hasEveryWord(name))
  const byAnything = inGroup.filter(({ name, main, kit }) => hasEveryWord([name, main, ...kit.flat()].join(' ')))
  return [...new Set([...byName, ...byAnything])]
}

/** So "press up", "press-up" and "Pressup" all find the same thing. */
function plain(text: string): string {
  return text.toLowerCase().replaceAll('-', '')
}
