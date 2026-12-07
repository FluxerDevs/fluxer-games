import { INVITE_URL } from '@/app/lib/site';

const features = [
  {
    title: 'Looking for group',
    body: 'Post the game and when you want to play, and see who joins.',
  },
  {
    title: 'Many languages',
    // TODO: list the languages members actually chat in.
    body: 'Members from different countries, chatting in several languages.',
  },
  {
    title: 'Clips and chat',
    // TODO: name the main games played on the server.
    body: "Share highlights and talk about what you're playing.",
  },
];

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 pb-16 pt-28 sm:px-10">
      <section className="flex w-full max-w-4xl flex-col items-center text-center">
        <h1 className="max-w-3xl font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-6xl lg:text-7xl">
          Find people to play with on Fluxer.
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-8 text-white/72 sm:text-lg">
          Fluxer Gaming is an unofficial community server. Say what you&apos;re playing, find a group, and share
          clips with people who play the same games.
        </p>

        <a
          href={INVITE_URL}
          className="mt-10 inline-flex h-14 items-center justify-center rounded-full bg-[#4440d8] px-8 text-sm font-semibold text-white transition-colors hover:bg-[#5b57e3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          Join the community
        </a>

        <ul className="mt-14 grid w-full gap-4 text-left sm:grid-cols-3">
          {features.map((feature) => (
            <li key={feature.title} className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4">
              <h2 className="font-display text-base font-semibold text-white">{feature.title}</h2>
              <p className="mt-1 text-sm leading-6 text-white/65">{feature.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
