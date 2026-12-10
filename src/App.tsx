import { AiSection } from "./components/AiSection";
import { Docs } from "./components/Docs";
import { Header, Hero, LINKS } from "./components/Hero";
import { Playground } from "./components/Playground";

export function App() {
  return (
    <>
      <a className="skip-link" href="#playground">
        Skip to the playground
      </a>
      <Header />
      <main>
        <Hero />
        <Playground />
        <Docs />
        <AiSection />
      </main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <p>Infinite Zoom Fader is MIT licensed, made by Adi Vrskic.</p>
          <nav aria-label="Elsewhere" className="footer-links">
            <a href={LINKS.github}>Component source</a>
            <a href={LINKS.site}>Site source</a>
            <a href={LINKS.npm}>npm</a>
            <a href={LINKS.changelog}>Changelog</a>
            <a href="/llms.txt">llms.txt</a>
          </nav>
        </div>
      </footer>
    </>
  );
}
