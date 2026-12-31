import type { ReactNode } from 'react'
import { TextLink } from '../parts/buttons'
import { Screen } from '../parts/Screen'

export const meta = () => [{ title: 'Your data, and the rules' }]

// Everything in [square brackets] has to be filled in before anyone else signs up.
// If you change what's kept about people, or who it's shared with, change this too.

export default function Privacy() {
  return (
    <Screen top={<TextLink to="/">Home</TextLink>}>
      <h1 className="font-display text-title font-extrabold">Your data, and the rules</h1>
      <p className="mt-4 font-bold">This is a draft. Nobody’s checked it yet.</p>

      <Part title="Who we are">
        <p>[Your name] runs this app. Ask anything, or ask for your data, at [an email address].</p>
      </Part>

      <Part title="If you don’t sign in">
        <p>What you make and log stays on your phone. We never see it.</p>
      </Part>

      <Part title="What we keep if you do">
        <ul className="flex list-disc flex-col gap-2 pl-6">
          <li>Your email address.</li>
          <li>The workouts you make, what you log in them and when, and your rest timer settings.</li>
          <li>When you signed in, and the internet address and browser you did it from.</li>
          <li>If you use Google: your name and picture. Google sends them, and we don’t use them.</li>
        </ul>
        <p>
          We use it to give you the app: to sign you in, keep your training safe and show it on your other phones. The
          law calls this a contract. There are no ads and no tracking, and we don’t sell anything. There’s one cookie,
          and it keeps you signed in.
        </p>
      </Part>

      <Part title="Who else handles it">
        <ul className="flex list-disc flex-col gap-2 pl-6">
          <li>Supabase keeps the database, in [the country you picked].</li>
          <li>Vercel runs the app, and keeps a short record of who’s asked for what.</li>
          <li>Resend sends the emails with your code in.</li>
          <li>Google, only if you sign in with it.</li>
        </ul>
        <p>Some of them are in the United States. [How that’s covered.]</p>
      </Part>

      <Part title="How long we keep it">
        <p>
          Until you delete your account. Then it all goes from the database straight away, and from any backups within
          [how many] days.
        </p>
      </Part>

      <Part title="What you can do">
        <p>
          On the account page you can download all of your training, or delete your account. You can also ask us what we
          have, or to put something right. If you’re not happy with what we do, you can complain to [who looks after
          this in your country].
        </p>
      </Part>

      <Part title="The rules">
        <ul className="flex list-disc flex-col gap-2 pl-6">
          <li>
            The app works out weights from what you did last time. It doesn’t know how you feel, or if you’re hurt. Stop
            if something’s wrong, and ask a doctor if you’re not sure you should be training.
          </li>
          <li>It’s free. We do our best, but we can’t promise it’ll always work or never lose anything.</li>
          <li>Don’t try to break it, or to see anyone else’s training. We can close your account if you do.</li>
          <li>If we ever stop running it, we’ll email you first, so you can download your training.</li>
        </ul>
      </Part>

      <p className="mt-10 text-dim">Last changed [date].</p>
    </Screen>
  )
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 flex flex-col gap-4 border-t-3 pt-4">
      <h2 className="text-heading font-bold">{title}</h2>
      {children}
    </section>
  )
}
