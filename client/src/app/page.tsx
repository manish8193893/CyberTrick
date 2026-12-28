import Link from "next/link";
import ProductCatalog from "@/app/components/ProductCatalog";

export default function HomePage() {
  return (
    <>
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-line" /> The Forma edit · Vol. 01</span>
          <h1>Make room<br />for <em>the good</em><br />things.</h1>
          <p>Everyday objects with a little more thought behind them. Useful, enduring, and quietly beautiful.</p>
          <div className="hero-actions"><Link className="button button-dark" href="/products">Explore the collection <span>↗</span></Link><span className="hero-note">A better kind of everyday.</span></div>
          <div className="hero-stats"><div><strong>01—</strong><span>Less, but better</span></div><div><strong>✳</strong><span>Made to be kept</span></div></div>
        </div>
        <div className="hero-art" aria-label="Modern objects and natural textures">
          <div className="art-sun" /><div className="art-card art-card-back"><span>FORM<br />FOLLOWS<br />FEELING.</span></div><div className="art-card art-card-front"><div className="vase-neck" /><div className="vase-body" /><div className="vase-shadow" /></div>
          <div className="art-caption"><span>Objects for living</span><span>01 / 04</span></div><span className="art-side-label">A study in slow living</span>
        </div>
        <div className="hero-index">F—001</div>
      </section>
      <section className="perks-strip"><span>✳ Thoughtfully sourced</span><span>✦ Small-batch makers</span><span>✳ Designed for everyday</span><span>✦ Made to last</span></section>
      <section className="section-wrap home-collection">
        <div className="section-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> A few favorites</span><h2>Considered <em>pieces.</em></h2></div><Link className="underlined-link" href="/products">View everything <span>↗</span></Link></div>
        <ProductCatalog featuredOnly />
      </section>
      <section className="manifesto"><div className="manifesto-mark">f.</div><div><span className="eyebrow">Our point of view</span><h2>Good things don’t<br />need to shout.</h2><p>We look for the pieces that make a day feel a little more like your own. The objects you reach for, return to, and pass along.</p><Link className="underlined-link" href="/products">Find your everyday <span>↗</span></Link></div><span className="manifesto-coordinate">40° 43′ 55.3″ N</span></section>
    </>
  );
}
