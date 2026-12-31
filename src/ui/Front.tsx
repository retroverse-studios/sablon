import { ASKED } from '../core/shelf';

export function Front({ question, ask, begin, shelf }: { question: string; ask: (q: string) => void; begin: () => void; shelf: React.ReactNode }) {
  return (
    <div className="front">
      <section className="hero">
        <img className="paint" src="./art/front.webp" width="1344" height="896" alt="A small sandy jerboa with long ears sits on the page of a very old open book, by a candle. The pages are blank, with a border of blue and gold. A crescent moon is at the window." />
        <form onSubmit={(e) => { e.preventDefault(); begin(); }}>
          <h1>SABLON</h1>
          <p className="lead">Make some marks without counting them, and watch them add up to an answer.</p>
          <label className="asked">What is on your mind? <input value={question} maxLength={ASKED} autoComplete="off" onChange={(e) => ask(e.target.value)} /></label>
          <p className="ways"><button className="go">Open the book</button> <a className="plain" href="#own">Use marks I made on paper</a></p>
        </form>
      </section>
      <section className="how">
        <h2>How it works</h2>
        <ol>
          <li><b>Tap out a row of marks.</b> As many as you like. If the number is odd, the row is one dot. If it is even, it is two.</li>
          <li><b>Four rows are a figure.</b> There are only <a href="#figures">sixteen</a>, and each has a name, such as the Prison, or the Girl.</li>
          <li><b>You make four, and they do the rest.</b> Four more come from their rows. Then they are added in pairs, until there is one.</li>
          <li><b>The last one is the Judge.</b> Argue with it. Everybody does.</li>
        </ol>
      </section>
      {shelf}
      <section className="letters">
        <div><h2>The science of the sand</h2>
          <p>That is what its Arabic name means, <i lang="ar-Latn">ʿilm al-raml</i>. People were doing it in North Africa, Egypt and Syria by the 1100s, in sand, or flour, or with ink. It came into Latin in Spain at about the same time.</p>
          <p>In 1377 the historian Ibn Khaldun described how it is done so exactly that you could learn it from him. Then he said that it was wishful thinking.</p></div>
        <div><h2>And it is a sum</h2>
          <p>Four figures of four rows are sixteen odds and evens. So there are 65,536 different charts, and each one is settled as soon as you stop tapping. The Judge always has an even number of dots, so it can only be one of eight.</p></div>
      </section>
      <section className="more">
        <a href="https://sablon-2600.retroverse.studio/sablon-book.pdf"><img src="./art/book.jpg" width="1000" height="709" alt="" loading="lazy" /><b>The book for beginners</b><span>How to do it with a pencil, all sixteen figures, and what the magician in Aladdin got wrong. 88 pages, and free.</span></a>
        <a href="https://sablon-2600.retroverse.studio/"><img src="./art/atari.png" width="640" height="424" alt="" loading="lazy" /><b>The Atari version</b><span>A cartridge where the fire button pokes the sand. The code it shows at the end opens here too.</span></a>
      </section>
    </div>
  );
}
