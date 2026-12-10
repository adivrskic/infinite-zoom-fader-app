import { type FaderImage, InfiniteZoomFader } from "infinite-zoom-fader";
import {
  DEFAULT_OVERLAY,
  DEFAULT_SETTINGS,
  describeSettings,
  EASING_KEYWORDS,
  type FaderSettings,
  generateSnippet,
  isTimingFunction,
  LIMITS,
  normalizeSettings,
  settingsFromSearchParams,
  type ZoomDirection,
} from "infinite-zoom-fader/config";
import { type ChangeEvent, type DragEvent, type ReactNode, useEffect, useId, useMemo, useRef, useState } from "react";
import { previewPhotos } from "../photos";
import { Code } from "./Code";
import { CopyButton } from "./CopyButton";
import { ExpandIcon, ImageIcon, PauseIcon, PlayIcon } from "./Icons";

interface State {
  settings: FaderSettings;
  /** How dark the overlay is, from 0 (none) to 0.8. */
  overlay: number;
  /** Whether a heading is shown over the photos. */
  content: boolean;
}

const DEFAULT_OVERLAY_ALPHA = Number(/[\d.]+\)$/.exec(DEFAULT_OVERLAY)?.[0].slice(0, -1) ?? 0.35);
const DEFAULT_STATE: State = { settings: { ...DEFAULT_SETTINGS }, overlay: DEFAULT_OVERLAY_ALPHA, content: true };
const CONTENT = { heading: "Your heading", text: "One sentence about what you make.", button: "Get started" };
const CUSTOM_EASING = "cubic-bezier(0.4, 0, 0.2, 1)";
const MAX_PHOTOS = 30;

const overlayColor = (alpha: number) => `rgba(0, 0, 0, ${alpha})`;
const percent = (n: number) => `${Math.round(n * 100)}%`;
const secondsLabel = (n: number) => `${Number(n.toFixed(2))} s`;

/** The query string for a state: only what differs from the defaults. */
function search(state: State): string {
  const params = new URLSearchParams();
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof FaderSettings)[]) {
    if (state.settings[key] !== DEFAULT_SETTINGS[key]) params.set(key, String(state.settings[key]));
  }
  if (state.overlay !== DEFAULT_OVERLAY_ALPHA) params.set("overlay", String(state.overlay));
  if (!state.content) params.set("content", "0");
  const query = params.toString();
  return query ? `?${query}` : "";
}

function fromSearch(query: string): State | null {
  const params = new URLSearchParams(query);
  if (![...params.keys()].length) return null;
  const overlay = Number(params.get("overlay"));
  return {
    settings: normalizeSettings(settingsFromSearchParams(params)).settings,
    overlay: params.has("overlay") && Number.isFinite(overlay) ? Math.min(0.8, Math.max(0, overlay)) : DEFAULT_OVERLAY_ALPHA,
    content: params.get("content") !== "0",
  };
}

export function Playground() {
  const [state, setState] = useState<State>(DEFAULT_STATE);
  const [language, setLanguage] = useState<"tsx" | "jsx">("tsx");
  const [paused, setPaused] = useState(false);
  const [slide, setSlide] = useState(0);
  const [own, setOwn] = useState<{ url: string; name: string }[]>([]);
  const [useOwn, setUseOwn] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const preview = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);

  // Settings come from the link after the page has loaded, so the server's HTML still matches.
  useEffect(() => {
    const fromLink = fromSearch(window.location.search);
    if (fromLink) setState(fromLink);
    loaded.current = true;
    setCanFullscreen(!!document.fullscreenEnabled);
    const onFullscreen = () => setFullscreen(document.fullscreenElement === preview.current);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => document.removeEventListener("fullscreenchange", onFullscreen);
  }, []);

  // Keeps the address in step, so the page can be shared or reloaded as it is.
  useEffect(() => {
    if (!loaded.current) return;
    const id = setTimeout(() => {
      const url = `${window.location.pathname}${search(state)}${window.location.hash}`;
      window.history.replaceState(window.history.state, "", url);
    }, 250);
    return () => clearTimeout(id);
  }, [state]);

  // Gives back the memory of photos picked from the device.
  const ownRef = useRef(own);
  ownRef.current = own;
  useEffect(() => () => ownRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  const update = (settings: Partial<FaderSettings>) =>
    setState((s) => ({ ...s, settings: normalizeSettings({ ...s.settings, ...settings }).settings }));

  const ownImages: FaderImage[] = useMemo(() => own.map((p) => ({ src: p.url, alt: "" })), [own]);
  const images = useOwn && ownImages.length ? ownImages : previewPhotos;
  const { settings } = state;

  const snippet = useMemo(() => {
    let overlay: string | boolean | undefined;
    if (state.content) overlay = state.overlay === 0 ? false : state.overlay === DEFAULT_OVERLAY_ALPHA ? undefined : overlayColor(state.overlay);
    else overlay = state.overlay === 0 ? undefined : overlayColor(state.overlay);
    return generateSnippet({
      settings,
      images: useOwn && own.length ? own.map((p) => ({ src: `/photos/${p.name}`, alt: "" })) : undefined,
      content: state.content ? CONTENT : null,
      overlay,
      language,
    });
  }, [settings, state.content, state.overlay, useOwn, own, language]);

  function pickPhotos(files: FileList | null) {
    const picked = Array.from(files ?? [])
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, MAX_PHOTOS);
    if (!picked.length) return;
    own.forEach((p) => URL.revokeObjectURL(p.url));
    setOwn(picked.map((f) => ({ url: URL.createObjectURL(f), name: f.name.replace(/[^\w.-]+/g, "-") })));
    setUseOwn(true);
    setSlide(0);
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    pickPhotos(e.dataTransfer.files);
  };

  const fadeMax = Math.max(0, settings.zoomTime - LIMITS.minHold);

  return (
    <section id="playground" className="section" aria-labelledby="playground-title">
      <div className="container">
        <h2 id="playground-title">Playground</h2>
        <p className="section-lede">
          Change a setting and the preview follows. The code under it always matches what you see, ready to copy. Settings are saved in the
          address, so you can share a link.
        </p>

        <div className="playground">
          <div
            ref={preview}
            className={`preview${dragging ? " is-dragging" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            <InfiniteZoomFader
              key={useOwn && own.length ? own[0]!.url : "samples"}
              images={images}
              {...settings}
              height={null}
              className="preview-fader"
              paused={paused}
              priority={false}
              overlay={state.overlay === 0 ? false : overlayColor(state.overlay)}
              onChange={(i) => setSlide(i)}
              aria-label="Preview"
            >
              {state.content ? (
                <div className="preview-content">
                  <p className="preview-heading">{CONTENT.heading}</p>
                  <p>{CONTENT.text}</p>
                  <span className="button button-light" aria-hidden>
                    {CONTENT.button}
                  </span>
                </div>
              ) : null}
            </InfiniteZoomFader>
            <div className="preview-bar">
              <span className="preview-count" aria-hidden>
                {slide + 1} / {images.length}
              </span>
              <div className="preview-actions">
                <button type="button" className="button button-on-photo" onClick={() => setPaused(!paused)} aria-pressed={paused}>
                  {paused ? <PlayIcon /> : <PauseIcon />}
                  <span>{paused ? "Play" : "Pause"}</span>
                </button>
                {canFullscreen && (
                  <button
                    type="button"
                    className="button button-on-photo"
                    onClick={() => (fullscreen ? document.exitFullscreen() : preview.current?.requestFullscreen())}
                  >
                    <ExpandIcon />
                    <span>{fullscreen ? "Exit full screen" : "Full screen"}</span>
                  </button>
                )}
              </div>
            </div>
            {dragging && (
              <div className="drop-hint" aria-hidden>
                <ImageIcon width={28} height={28} />
                Drop photos to preview them
              </div>
            )}
          </div>

          <form className="controls" onSubmit={(e) => e.preventDefault()} aria-label="Settings">
            <h3 className="controls-title">Motion</h3>
            <Segmented
              legend="Zoom"
              prop="zoom"
              value={settings.zoom}
              options={[
                ["in", "In"],
                ["out", "Out"],
                ["none", "None"],
              ]}
              onChange={(zoom) => update({ zoom: zoom as ZoomDirection })}
            />
            <Range
              label="Zoom range"
              prop="zoomMax"
              hint="How far above full size a photo can grow."
              min={0}
              max={1}
              step={0.01}
              value={settings.zoomMax}
              format={percent}
              disabled={settings.zoom === "none"}
              onChange={(zoomMax) => update({ zoomMax })}
            />
            <Range
              label="Zoom travel"
              prop="zoomScale"
              hint="How much of that range each photo covers while it is on screen."
              min={0}
              max={1}
              step={0.01}
              value={settings.zoomScale}
              format={percent}
              disabled={settings.zoom === "none"}
              onChange={(zoomScale) => update({ zoomScale })}
            />
            <Easing value={settings.zoomTimingFunction} disabled={settings.zoom === "none"} onChange={(zoomTimingFunction) => update({ zoomTimingFunction })} />

            <h3 className="controls-title">Timing</h3>
            <Range
              label="Time on screen"
              prop="zoomTime"
              hint="How long each photo shows, fades included."
              min={2}
              max={30}
              step={0.5}
              value={settings.zoomTime}
              format={secondsLabel}
              onChange={(zoomTime) => update({ zoomTime })}
            />
            <Range
              label="Fade"
              prop="transitionTime"
              hint="How long one photo takes to fade into the next."
              min={0}
              max={fadeMax}
              step={0.1}
              value={settings.transitionTime}
              format={secondsLabel}
              onChange={(transitionTime) => update({ transitionTime })}
            />

            <h3 className="controls-title">Look</h3>
            <Range
              label="Overlay"
              prop="overlay"
              hint="Darkens the photos so text on top stays readable."
              min={0}
              max={0.8}
              step={0.05}
              value={state.overlay}
              format={(n) => (n === 0 ? "None" : percent(n))}
              onChange={(overlay) => setState((s) => ({ ...s, overlay }))}
            />
            <label className="check">
              <input type="checkbox" checked={state.content} onChange={(e) => setState((s) => ({ ...s, content: e.target.checked }))} />
              <span>
                Show a heading on top <code>children</code>
              </span>
            </label>

            <h3 className="controls-title">Photos</h3>
            <PhotoSource useOwn={useOwn} hasOwn={own.length > 0} count={own.length} onUseOwn={setUseOwn} onPick={pickPhotos} />

            <p className="controls-summary">{describeSettings(settings, images.length)}</p>
            <div className="controls-actions">
              <CopyButton label="Copy link" className="button" text={() => `${window.location.origin}${window.location.pathname}${search(state)}#playground`} />
              <button type="button" className="button button-quiet" onClick={() => setState(DEFAULT_STATE)}>
                Reset settings
              </button>
            </div>
          </form>

          <Code
            className="playground-code"
            code={snippet.code}
            title="Code for these settings"
            copyLabel="Copy code"
            tools={
              <SegmentedButtons
                label="Language"
                value={language}
                options={[
                  ["tsx", "TSX"],
                  ["jsx", "JSX"],
                ]}
                onChange={(v) => setLanguage(v as "tsx" | "jsx")}
              />
            }
          />
        </div>
      </div>
    </section>
  );
}

interface RangeProps {
  label: string;
  prop: string;
  hint: string;
  min: number;
  max: number;
  step: number;
  value: number;
  format: (n: number) => string;
  onChange: (n: number) => void;
  disabled?: boolean;
}

function Range({ label, prop, hint, min, max, step, value, format, onChange, disabled }: RangeProps) {
  const id = useId();
  return (
    <div className={`control${disabled ? " is-disabled" : ""}`}>
      <div className="control-head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{format(value)}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={format(value)}
        aria-describedby={`${id}-hint`}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(Number(e.target.value))}
      />
      <p className="control-hint" id={`${id}-hint`}>
        <code>{prop}</code> {hint}
      </p>
    </div>
  );
}

function Segmented({
  legend,
  prop,
  value,
  options,
  onChange,
}: {
  legend: string;
  prop: string;
  value: string;
  options: [string, string][];
  onChange: (v: string) => void;
}) {
  const name = useId();
  return (
    <fieldset className="control">
      <legend className="control-head">
        <span>{legend}</span>
        <code className="control-prop">{prop}</code>
      </legend>
      <div className="segmented">
        {options.map(([v, text]) => (
          <label key={v}>
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
            <span>{text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function SegmentedButtons({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div className="segmented segmented-small" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}

function Easing({ value, disabled, onChange }: { value: string; disabled: boolean; onChange: (v: string) => void }) {
  const id = useId();
  const isKeyword = EASING_KEYWORDS.slice(0, 5).includes(value);
  const [custom, setCustom] = useState(isKeyword ? CUSTOM_EASING : value);
  const [choice, setChoice] = useState(isKeyword ? value : "custom");
  const valid = isTimingFunction(custom);

  // Follows changes from outside, such as a shared link or Reset.
  useEffect(() => {
    const keyword = EASING_KEYWORDS.slice(0, 5).includes(value);
    setChoice(keyword ? value : "custom");
    if (!keyword) setCustom(value);
  }, [value]);

  return (
    <div className={`control${disabled ? " is-disabled" : ""}`}>
      <div className="control-head">
        <label htmlFor={id}>Easing</label>
        <code className="control-prop">zoomTimingFunction</code>
      </div>
      <select
        id={id}
        value={choice}
        disabled={disabled}
        onChange={(e) => {
          setChoice(e.target.value);
          onChange(e.target.value === "custom" ? (valid ? custom : CUSTOM_EASING) : e.target.value);
        }}
      >
        {EASING_KEYWORDS.slice(0, 5).map((k) => (
          <option key={k} value={k}>
            {k}
          </option>
        ))}
        <option value="custom">Custom curve</option>
      </select>
      {choice === "custom" && (
        <>
          <label className="visually-hidden" htmlFor={`${id}-custom`}>
            Custom easing
          </label>
          <input
            id={`${id}-custom`}
            className="text-input"
            type="text"
            spellCheck={false}
            value={custom}
            disabled={disabled}
            aria-invalid={!valid}
            aria-describedby={`${id}-error`}
            onChange={(e) => {
              setCustom(e.target.value);
              if (isTimingFunction(e.target.value)) onChange(e.target.value.trim());
            }}
          />
          <p className="control-hint" id={`${id}-error`}>
            {valid ? "Any CSS easing, such as cubic-bezier(), steps() or linear()." : "That isn't a CSS easing yet, so the last one that worked is used."}
          </p>
        </>
      )}
    </div>
  );
}

function PhotoSource({
  useOwn,
  hasOwn,
  count,
  onUseOwn,
  onPick,
}: {
  useOwn: boolean;
  hasOwn: boolean;
  count: number;
  onUseOwn: (v: boolean) => void;
  onPick: (files: FileList | null) => void;
}) {
  const fileId = useId();
  const name = useId();
  let note: ReactNode = "Pick or drop photos onto the preview to see them here. They stay on this device and are never uploaded.";
  if (hasOwn) note = `${count} of your photos, kept on this device only.`;
  return (
    <fieldset className="control">
      <legend className="visually-hidden">Photos</legend>
      <div className="segmented">
        <label>
          <input type="radio" name={name} checked={!useOwn || !hasOwn} onChange={() => onUseOwn(false)} />
          <span>Sample photos</span>
        </label>
        <label className={hasOwn ? "" : "is-disabled"}>
          <input type="radio" name={name} checked={useOwn && hasOwn} disabled={!hasOwn} onChange={() => onUseOwn(true)} />
          <span>Your photos</span>
        </label>
      </div>
      <div className="file-pick">
        <input id={fileId} className="visually-hidden" type="file" accept="image/*" multiple onChange={(e) => onPick(e.target.files)} />
        <label htmlFor={fileId} className="button">
          <ImageIcon />
          Choose photos
        </label>
      </div>
      <p className="control-hint">{note}</p>
    </fieldset>
  );
}
