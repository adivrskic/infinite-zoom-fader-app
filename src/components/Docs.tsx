import { generateSnippet, IMAGE_FIELDS, NOTES, type PropDoc, PROPS } from "infinite-zoom-fader/config";
import { Code, Command, Prose } from "./Code";
import { LINKS } from "./Hero";

const usage = generateSnippet({
  settings: { zoom: "in", zoomTime: 8 },
  content: { heading: "Your heading", button: "Get started" },
}).code;

const phoneExample = `<InfiniteZoomFader
  images={{ desktop: widePhotos, mobile: tallPhotos }}
  breakpoint={768}
/>`;

const pauseExample = `const [paused, setPaused] = useState(false);

<InfiniteZoomFader images={images} paused={paused}>
  <button type="button" onClick={() => setPaused(!paused)}>
    {paused ? "Play slideshow" : "Pause slideshow"}
  </button>
</InfiniteZoomFader>`;

function PropList({ items }: { items: PropDoc[] }) {
  return (
    <div className="props">
      {items.map((p) => (
        <div className="prop" key={p.name} id={`prop-${p.name.split(",")[0]}`}>
          <div className="prop-head">
            <code className="prop-name">{p.name}</code>
            <code className="prop-type">{p.type}</code>
            {p.required ? <span className="prop-default">Required</span> : null}
            {!p.required && p.default ? (
              <span className="prop-default">
                {/* A default written as a phrase, such as "true when there are children", stays plain text. */}
                Default {p.default.includes(" ") ? p.default : <code>{p.default}</code>}
              </span>
            ) : null}
          </div>
          <p>{p.description}</p>
        </div>
      ))}
    </div>
  );
}

export function Docs() {
  return (
    <section id="docs" className="section" aria-labelledby="docs-title">
      <div className="container container-narrow prose">
        <h2 id="docs-title">Docs</h2>

        <h3 id="install">Install</h3>
        <Command command="npm i infinite-zoom-fader" />
        <Prose text={NOTES.install.split("\n\n").slice(1).join("\n\n")} />
        <p>It needs React 18.2 or later and has no other dependencies.</p>

        <h3 id="usage">Usage</h3>
        <Prose text={NOTES.usage} />
        <Code code={usage} copyLabel="Copy code" title="Hero.tsx" />

        <h3 id="props">Props</h3>
        <PropList items={PROPS} />

        <h3 id="images">Images</h3>
        <p>
          Pass <code>images</code> as one list, or as <code>{"{ desktop, mobile }"}</code> to use portrait crops on narrow screens. If one of
          the two lists is missing, the other is used everywhere. Each image has these fields:
        </p>
        <PropList items={IMAGE_FIELDS} />
        <Code code={phoneExample} copyLabel="Copy code" />

        <h3 id="accessibility">Accessibility</h3>
        <Prose text={NOTES.accessibility} />
        <Code code={pauseExample} copyLabel="Copy code" />

        <h3 id="server-rendering">Server rendering and Next.js</h3>
        <Prose text={NOTES.ssr} />

        <h3 id="performance">Performance</h3>
        <Prose text={NOTES.performance} />

        <h3 id="upgrading">Upgrading from version 3</h3>
        <p>
          Most code keeps working as it is. Version 4 adds React 19 support (in version 3 every setting was ignored there), stops injecting
          a stylesheet and makes <code>transitionTime</code> set the length of the fade. The{" "}
          <a href={LINKS.changelog}>changelog</a> lists every change.
        </p>
      </div>
    </section>
  );
}
