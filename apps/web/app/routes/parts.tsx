import type { ReactNode } from 'react'
import { Button, MainButton, TextButton } from '../parts/buttons'
import { Row } from '../parts/Row'
import { Screen } from '../parts/Screen'

export const meta = () => [{ title: 'Parts' }]

// Every shared piece on one page, so you can check the look without starting a workout.
export default function Parts() {
  return (
    <Screen action={<MainButton>Log set 1</MainButton>}>
      <h1 className="font-display text-title font-extrabold">Parts</h1>

      <Section title="Colours">
        <ul className="grid grid-cols-2 gap-2">
          <Colour className="bg-ground text-ink">Ground</Colour>
          <Colour className="bg-ink text-ground">Ink</Colour>
          <Colour className="bg-key text-ink">Key</Colour>
          <Colour className="bg-ground text-dim">Dim</Colour>
          <Colour className="scheme-light bg-rest text-ink">Rest</Colour>
          <Colour className="scheme-light bg-rest-spent text-ink">Rest spent</Colour>
          <Colour className="bg-ground text-error">Error</Colour>
        </ul>
      </Section>

      <Section title="Type">
        <p className="font-display text-number font-extrabold">102.5</p>
        <p className="mt-8 font-display text-next font-extrabold">102.5 × 12</p>
        <p className="mt-8 font-display text-clock font-extrabold tabular-nums">1:42</p>
        <p className="mt-8 font-display text-hero font-extrabold">Upper body 1</p>
        <p className="mt-6 font-display text-hero-long font-extrabold">Tuesday chest and arms, short</p>
        <p className="mt-6 font-display text-title font-extrabold">Bench press</p>
        <p className="mt-4 font-display text-action font-extrabold">Log set 1</p>
        <p className="mt-4 text-heading font-bold">Legs 1</p>
        <p className="mt-2">Set 1 of 3. Last time 8, 8 and 7</p>
        <p className="mt-2 text-small text-dim">Last done Tuesday 22 December</p>
      </Section>

      <Section title="Buttons">
        <Button>Save what I did</Button>
        <TextButton>Undo</TextButton>
      </Section>

      <Section title="Rows">
        <ul>
          <Row title="Legs 1" detail="Last done Wednesday 23 December" to="/parts" />
          <Row title="Chest-supported dumbbell row" detail="2 sets of 8 to 12" right="24 kg each" />
        </ul>
      </Section>
    </Screen>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10 border-t-3 pt-4">
      <h2 className="mb-4 text-heading font-bold">{title}</h2>
      {children}
    </section>
  )
}

function Colour({ className, children }: { className: string; children: ReactNode }) {
  return <li className={`rounded-key border border-line p-4 ${className}`}>{children}</li>
}
