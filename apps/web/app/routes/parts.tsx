import { useState, type ReactNode } from 'react'
import { Button, MainButton, TextButton } from '../parts/buttons'
import { Chip } from '../parts/Chip'
import { Field } from '../parts/Field'
import { NumberControl } from '../parts/NumberControl'
import { NumberPad } from '../parts/NumberPad'
import { Row } from '../parts/Row'
import { Screen } from '../parts/Screen'
import { Stepper } from '../parts/Stepper'
import { SwitchRow } from '../parts/SwitchRow'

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

      <Section title="A number you can change">
        <ExampleWeight />
      </Section>

      <Section title="A small one, for a list">
        <ExampleSets />
      </Section>

      <Section title="Finding things">
        <ExampleSearch />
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

function ExampleWeight() {
  const [weight, setWeight] = useState(100)
  const [typing, setTyping] = useState(false)

  return (
    <>
      <NumberControl
        label="kg"
        value={weight}
        step={2.5}
        min={0}
        onChange={setWeight}
        onType={() => setTyping(true)}
      />
      <NumberPad
        open={typing}
        title="Bench press, kg"
        value={weight}
        min={0}
        decimals
        onDone={(typed) => {
          setWeight(typed)
          setTyping(false)
        }}
        onClose={() => setTyping(false)}
      />
    </>
  )
}

function ExampleSets() {
  const [sets, setSets] = useState(3)
  return <Stepper label="Sets" value={sets} step={1} min={1} max={10} onChange={setSets} />
}

function ExampleSearch() {
  const [typed, setTyped] = useState('')
  const [on, setOn] = useState(true)
  const [everyTime, setEveryTime] = useState(true)
  return (
    <div className="flex flex-col gap-2">
      <Field type="search" label="Name, muscle or kit" value={typed} onChange={setTyped} />
      <div className="flex gap-2">
        <Chip on={on} onClick={() => setOn(!on)}>Legs</Chip>
        <Chip on={!on} onClick={() => setOn(!on)}>Push</Chip>
      </div>
      <SwitchRow label="Swap it every time" on={everyTime} onChange={setEveryTime} />
    </div>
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
