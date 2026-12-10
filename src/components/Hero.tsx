import { InfiniteZoomFader } from "infinite-zoom-fader";
import { useState } from "react";
import { heroPhotos } from "../photos";
import { Command } from "./Code";
import { GitHubIcon, PauseIcon, PlayIcon } from "./Icons";

export const LINKS = {
  github: "https://github.com/adivrskic/infinite-zoom-fader",
  site: "https://github.com/adivrskic/infinite-zoom-fader-app",
  npm: "https://www.npmjs.com/package/infinite-zoom-fader",
  changelog: "https://github.com/adivrskic/infinite-zoom-fader/blob/main/CHANGELOG.md",
};

export function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="/">
        <svg viewBox="0 0 64 64" width="22" height="22" aria-hidden focusable="false">
          <rect x="6" y="6" width="52" height="52" rx="10" fill="none" stroke="currentColor" strokeWidth="6" />
          <rect x="22" y="22" width="20" height="20" rx="4" fill="currentColor" />
        </svg>
        Infinite Zoom Fader
      </a>
      <nav aria-label="Sections" className="site-nav">
        <a href="#playground">Playground</a>
        <a href="#docs">Docs</a>
        <a href="#ai">AI assistants</a>
      </nav>
      <div className="header-end">
        <a className="icon-link" href={LINKS.github} aria-label="Source on GitHub">
          <GitHubIcon width={22} height={22} />
        </a>
        <a className="button button-light" href={LINKS.npm}>
          View on npm
        </a>
      </div>
    </header>
  );
}

export function Hero() {
  const [paused, setPaused] = useState(false);
  return (
    <section className="hero" aria-labelledby="hero-title">
      {/* style-ok: the component's own overlay keeps white text readable over bright photos (the snow and street shots). */}
      <InfiniteZoomFader images={heroPhotos} paused={paused} overlay="rgba(0, 0, 0, 0.32)" zoomScale={0.6} className="hero-fader">
        <div className="hero-inner">
          <h1 id="hero-title">Infinite Zoom Fader</h1>
          <p className="hero-lede">
            A React component that slowly zooms and cross-fades your photos, the Ken Burns effect, for full-screen backgrounds and hero
            sections.
          </p>
          <div className="hero-actions">
            <a className="button button-light" href="#playground">
              Open the playground
            </a>
            <Command command="npm i infinite-zoom-fader" className="command-on-photo" />
          </div>
        </div>
        <button
          type="button"
          className="button button-on-photo hero-pause"
          onClick={() => setPaused(!paused)}
          aria-pressed={paused}
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
          <span>{paused ? "Play slideshow" : "Pause slideshow"}</span>
        </button>
      </InfiniteZoomFader>
    </section>
  );
}
