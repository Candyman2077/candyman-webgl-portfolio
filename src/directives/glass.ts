import type { Directive } from "vue";

/**
 * v-glass — liquid-glass backdrop for arbitrary elements.
 *
 * Generates one SVG filter per element, sized to the element itself, so the
 * lens map (a blurred rounded-rect height field) lines up with the host box.
 * A single fixed-size map cannot serve a 40px logo, a 44px button and a
 * responsive card at once; the map has to be rebuilt per element and on resize.
 *
 * Based on the 420x280 recipe: neutral #808080 field, Y/X screen gradients,
 * a blurred rounded rect that flattens the centre, and three displacement
 * passes for chromatic fringing at the rim.
 */

export interface GlassOptions {
  /** Corner radius of the lens in px. Defaults to a full round. */
  radius?: number;
  /** Backdrop blur in px. */
  blur?: number;
  /** Displacement strength as a fraction of the smaller side. */
  strength?: number;
  /** Chromatic fringe scale in px. Set 0 to disable the extra passes. */
  chroma?: number;
  /** Set false for large surfaces: frosted blur only, no displacement filter. */
  lens?: boolean;
}

const NS = "http://www.w3.org/2000/svg";

type Entry = {
  svg: SVGSVGElement;
  image: SVGFEImageElement;
  maps: SVGElement[];
  observer: ResizeObserver;
  visibility: IntersectionObserver;
  id: string;
  width: number;
  height: number;
  options: Required<GlassOptions>;
  visible: boolean;
  lens: boolean;
};

const registry = new WeakMap<HTMLElement, Entry>();

const uid = () =>
  `lg-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function buildMap(width: number, height: number, radius: number, softness: number) {
  const inset = clamp(Math.round(Math.min(width, height) * 0.04), 1, 8);
  const inner = Math.max(0, Math.min(width, height) / 2 - inset);
  const rx = clamp(radius, 0, inner);
  const fieldBlur = clamp(Math.round(Math.min(width, height) * 0.007), 1, 3);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="Y" x1="0" x2="0" y1="3%" y2="97%">
      <stop offset="0%" stop-color="#0F0"/><stop offset="100%" stop-color="#000"/>
    </linearGradient>
    <linearGradient id="X" x1="2%" x2="98%" y1="0" y2="0">
      <stop offset="0%" stop-color="#F00"/><stop offset="100%" stop-color="#000"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="#808080"/>
  <g filter="blur(${fieldBlur}px)">
    <rect width="${width}" height="${height}" fill="#000080"/>
    <rect width="${width}" height="${height}" fill="url(#Y)" style="mix-blend-mode:screen"/>
    <rect width="${width}" height="${height}" fill="url(#X)" style="mix-blend-mode:screen"/>
    <rect x="${inset}" y="${inset}" width="${Math.max(0, width - inset * 2)}" height="${Math.max(0, height - inset * 2)}"
      rx="${rx}" ry="${rx}" fill="#808080" filter="blur(${Math.round(softness)}px)"/>
  </g>
</svg>`;
}

function createEntry(id: string, chroma: number, lens: boolean): Entry {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:absolute;width:0;height:0;pointer-events:none";

  const filter = document.createElementNS(NS, "filter");
  filter.setAttribute("id", id);
  filter.setAttribute("x", "0");
  filter.setAttribute("y", "0");
  filter.setAttribute("width", "100%");
  filter.setAttribute("height", "100%");
  filter.setAttribute("color-interpolation-filters", "sRGB");

  const image = document.createElementNS(NS, "feImage");
  image.setAttribute("result", "displacementMap");
  image.setAttribute("preserveAspectRatio", "none");
  filter.appendChild(image);

  const maps: SVGElement[] = [];
  const passes = chroma > 0 ? [0, -1, -2] : [0];
  const channels = [
    "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
    "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
    "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
  ];

  passes.forEach((offset, index) => {
    const displace = document.createElementNS(NS, "feDisplacementMap");
    displace.setAttribute("in", "SourceGraphic");
    displace.setAttribute("in2", "displacementMap");
    displace.setAttribute("xChannelSelector", "R");
    displace.setAttribute("yChannelSelector", "G");
    displace.setAttribute("data-offset", String(offset));
    maps.push(displace);

    if (passes.length === 1) {
      filter.appendChild(displace);
      return;
    }

    displace.setAttribute("result", `pass-${index}`);
    filter.appendChild(displace);

    const matrix = document.createElementNS(NS, "feColorMatrix");
    matrix.setAttribute("in", `pass-${index}`);
    matrix.setAttribute("type", "matrix");
    matrix.setAttribute("values", channels[index] ?? channels[0] ?? "");
    matrix.setAttribute("result", `channel-${index}`);
    filter.appendChild(matrix);

    if (index > 0) {
      const blend = document.createElementNS(NS, "feBlend");
      blend.setAttribute("in", index === 1 ? "channel-0" : "blend-1");
      blend.setAttribute("in2", `channel-${index}`);
      blend.setAttribute("mode", "screen");
      blend.setAttribute("result", `blend-${index}`);
      filter.appendChild(blend);
    }
  });

  svg.appendChild(filter);
  document.body.appendChild(svg);

  return {
    svg,
    image,
    maps,
    observer: new ResizeObserver(() => {}),
    visibility: new IntersectionObserver(() => {}),
    id,
    width: 0,
    height: 0,
    options: { radius: 999, blur: 8, strength: 0.42, chroma: 2, lens: true },
    visible: true,
    lens,
  } as Entry;
}

function render(el: HTMLElement, entry: Entry, options: Required<GlassOptions>) {
  const rect = el.getBoundingClientRect();
  const width = Math.round(rect.width);
  const height = Math.round(rect.height);
  if (!width || !height) return;
  if (width === entry.width && height === entry.height) return;

  entry.width = width;
  entry.height = height;

  const radius =
    options.radius >= Math.min(width, height) / 2
      ? Math.min(width, height) / 2
      : options.radius;
  const softness = clamp(Math.min(width, height) * 0.06, 2, 28);
  const strength = clamp(Math.min(width, height) * options.strength, 6, 148);

  if (!entry.lens) {
    paint(el, entry, options);
    return;
  }

  const href = `data:image/svg+xml;utf8,${encodeURIComponent(
    buildMap(width, height, radius, softness),
  )}`;

  entry.image.setAttribute("href", href);
  entry.image.setAttribute("x", "0");
  entry.image.setAttribute("y", "0");
  entry.image.setAttribute("width", String(width));
  entry.image.setAttribute("height", String(height));

  entry.maps.forEach((map) => {
    const offset = Number(map.getAttribute("data-offset") ?? 0);
    map.setAttribute("scale", String(Math.max(2, strength + offset * options.chroma)));
  });

  paint(el, entry, options);
}

function paint(el: HTMLElement, entry: Entry, options: Required<GlassOptions>) {
  if (!entry.visible) {
    el.style.backdropFilter = "";
    el.style.removeProperty("-webkit-backdrop-filter");
    return;
  }
  const blur = `blur(${options.blur}px) saturate(1.6) brightness(1.03)`;
  el.style.backdropFilter = entry.lens ? `url(#${entry.id}) ${blur}` : blur;
  el.style.setProperty("-webkit-backdrop-filter", blur);
}

function resolve(binding: { value?: GlassOptions }): Required<GlassOptions> {
  const value = binding.value ?? {};
  return {
    radius: value.radius ?? 999,
    blur: value.blur ?? 8,
    strength: value.strength ?? 0.42,
    chroma: value.chroma ?? 2,
    lens: value.lens ?? true,
  };
}

export const vGlass: Directive<HTMLElement, GlassOptions | undefined> = {
  mounted(el, binding) {
    const options = resolve(binding);
    const id = uid();
    const entry = createEntry(id, options.chroma, options.lens);
    registry.set(el, entry);

    el.dataset.glass = "on";
    entry.options = options;
    render(el, entry, options);

    entry.observer = new ResizeObserver(() => render(el, entry, options));
    entry.observer.observe(el);

    // A backdrop filter repaints on every scroll frame, so only keep it alive
    // while the element is actually near the viewport.
    entry.visibility = new IntersectionObserver(
      ([record]) => {
        const visible = Boolean(record?.isIntersecting);
        if (visible === entry.visible) return;
        entry.visible = visible;
        if (visible) {
          // Reuse the cached lens map: rebuilding it on every entry costs a
          // full data-URI encode plus a filter re-raster mid-scroll.
          render(el, entry, entry.options);
          paint(el, entry, entry.options);
        } else {
          paint(el, entry, entry.options);
        }
      },
      { rootMargin: "240px" },
    );
    entry.visibility.observe(el);
  },

  updated(el, binding) {
    const entry = registry.get(el);
    if (!entry) return;
    const options = resolve(binding);
    entry.options = options;
    entry.width = 0;
    entry.height = 0;
    render(el, entry, options);
  },

  unmounted(el) {
    const entry = registry.get(el);
    if (!entry) return;
    entry.observer.disconnect();
    entry.visibility.disconnect();
    entry.svg.remove();
    registry.delete(el);
  },
};
