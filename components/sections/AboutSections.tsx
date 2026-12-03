"use client";

// Landing sections adapted from Watermelon UI (ui.watermelon.sh): hero-1, feature-3 and cta-1.
// Their navbar, photos, gradients, blur blobs and demo copy are removed; colours come from the project tokens.
import CardFlip from "@/components/ui/card-flip";
import SlideTextButton from "@/components/ui/slide-text-button";

const CHECKS = [
  "Mini-sector track map: pick a segment and compare drivers there",
  "Telemetry lab: 2 to 4 drivers, delta trace, one shared cursor",
  "Chaos meter: expected disruptive events with a p10 to p90 range",
  "Stewards chat: every claim links to the quoted source text",
  "3D replay of each circuit with a live timing tower",
];

const CARDS = [
  { title: "The API", front: "Django REST Framework with cached answers and honest pending states.", back: "PostgreSQL, Redis and tiered Celery workers behind nginx, on one ARM VM.", href: "https://api.f1controlroomdocs.com/api/docs/", link: "OpenAPI reference" },
  { title: "The web app", front: "Next.js and React: race hub, telemetry, drivers, chaos, stewards, 3D.", back: "uPlot for telemetry, ECharts for strategy, react-three-fiber for the replay.", href: "https://github.com/iyin141/F1-project", link: "Source code" },
  { title: "The docs site", front: "Search every endpoint with Ctrl or Cmd + K and run real requests.", back: "Copy any request as curl, Python or JavaScript.", href: "https://f1-control-room-docs-one.vercel.app", link: "Open the docs" },
];

function Face({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col gap-3 p-5">
      <h3 className="font-display text-lg font-bold">{title}</h3>
      <div className="text-sm leading-relaxed text-text-dim">{children}</div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="border-b border-border-subtle py-14">
      <p className="label-mono">About</p>
      <h1 className="mt-2 max-w-3xl font-display text-4xl font-bold leading-tight md:text-5xl">
        Formula 1 telemetry, timing and race analysis in one place.
      </h1>
      <p className="mt-4 max-w-2xl text-text-dim">
        F1 Control Room is an open-source project: a public REST API, this web app and a documentation site.
        It is not affiliated with Formula 1 or the FIA.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <SlideTextButton href="/" text="Open the season hub" />
        <SlideTextButton href="/stewards" text="Ask the stewards" variant="ghost" />
      </div>
    </section>
  );
}

export function Features() {
  return (
    <section className="grid gap-10 py-14">
      <div>
        <h2 className="font-display text-2xl font-bold">What you can do here</h2>
        <ul className="mt-5 space-y-3">
          {CHECKS.map((c) => (
            <li key={c} className="flex gap-3 text-sm text-text-dim">
              <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-sm bg-red" />
              {c}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap justify-center gap-4">
        {CARDS.map((c) => (
          <CardFlip
            key={c.title}
            label={c.title}
            className="aspect-[4/5] w-[200px]"
            front={<Face title={c.title}><p>{c.front}</p><p className="mt-3 font-mono text-[11px]">Click to flip</p></Face>}
            back={<Face title={c.title}><p>{c.back}</p><a className="mt-3 inline-block underline" href={c.href} target="_blank" rel="noopener noreferrer">{c.link}</a></Face>}
          />
        ))}
      </div>
    </section>
  );
}

export function Cta() {
  return (
    <section className="mb-14 flex flex-col items-center justify-between gap-6 rounded-lg border border-border-subtle bg-panel p-8 md:flex-row">
      <div>
        <h2 className="font-display text-2xl font-bold">Build on the same data</h2>
        <p className="mt-1 text-sm text-text-dim">The API behind this app is public and documented.</p>
      </div>
      <SlideTextButton href="https://f1-control-room-docs-one.vercel.app" text="Read the API docs" target="_blank" rel="noopener noreferrer" />
    </section>
  );
}
