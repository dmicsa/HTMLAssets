
// (c)2025 Dan Micsa

// --- Palettes ---
const allPalettes = {
    "GoogleSheet": [14711667, 16643811, 6601611],
    "GoogleSheet2": [14711667, 16777215, 6601611],
    "RG": ["oklch(0.75 0.2 25)", 16643811, "oklch(0.75 0.2 143)"],
    "RG2": ["oklch(0.75 0.2 25)", 16777215, "oklch(0.75 0.2 143)"],
    "RB": ["oklch(0.75 0.2 25)", 16643811, "oklch(0.75 0.2 264)"],
    "RB2": ["oklch(0.75 0.2 25)", 16777215, "oklch(0.75 0.2 264)"],
    "RG_": ["oklch(0.55 0.2 25)", 0x151515, "oklch(0.55 0.2 143)"],
    "RB_": ["oklch(0.55 0.2 25)", 0x151515, "oklch(0.55 0.2 264)"],
    "HSL60_1": [16724787, 16777011, 3407667],
    "HSL60_2": [13395558, 13421670, 6736998],
    "Berlin": [14096668, 16616764, 16250871, 8369109, 2851770],
    "BrBG": [5517317, 12550445, 16250871, 9487299, 15408],
    "Bwr": [6750239, 16250871, 356784, 2188972, 340065],
    "CoolWarm": [11797542, 16616764, 16250871, 8369109, 3886272],
    "Managua": [9306450, 14579630, 16250871, 8372091, 17435],
    "PRGn": [4194379, 12756431, 16250871, 8372091, 17435],
    "PiYG": [9306450, 15840986, 16250871, 14282635, 5083681],
    "PuOr": [8338184, 16627811, 16250871, 11709394, 1800247],
    "RdBu": [6750239, 16551257, 16250871, 9551835, 340065],
    "RdGy": [6750239, 16495801, 16250871, 14277081, 4210752],
    "RdYlBu": [9186564, 16551257, 16777151, 9551835, 3225237],
    "RdYlGn": [9186564, 16551257, 16777151, 10081684, 26679],
    "Seismic": [6750239, 16250871, 356784, 2851770, 340065],
    "Spectral": [10355010, 16625249, 16777151, 10934634, 3225237],
    "Vanimo": [4456788, 3887755, 2199948, 6211938, 16639781]
};

let currentPaletteName = "GoogleSheet";
let paletteColors = allPalettes[currentPaletteName];

// --- Helpers ---
// Parse OKLCH string like "oklch(0.5 0.2 25)" to RGB array
function parseOKLCH(oklchStr) {
    const match = oklchStr.match(/oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)\)/);
    if (!match) return null;
    const L = parseFloat(match[1]);
    const C = parseFloat(match[2]);
    const h = parseFloat(match[3]) * Math.PI / 180; // Convert degrees to radians
    return oklchToRGB(L, C, h);
}

function intToRGB(intColor) {
    if (Array.isArray(intColor)) return `rgb(${intColor[0]}, ${intColor[1]}, ${intColor[2]})`;
    if (typeof intColor === 'string' && intColor.startsWith('oklch')) {
        const rgb = parseOKLCH(intColor);
        return rgb ? `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})` : 'rgb(0, 0, 0)';
    }
    const r = (intColor >> 16) & 0xFF;
    const g = (intColor >> 8) & 0xFF;
    const b = intColor & 0xFF;
    return `rgb(${r}, ${g}, ${b})`;
}

function getGradientStyle(paletteNameOrColors) {
    let colors = paletteNameOrColors;
    if (typeof paletteNameOrColors === 'string') {
        colors = allPalettes[paletteNameOrColors];
    }
    if (!colors || !colors.length) return "#ccc";

    const steps = colors.map((c, i) => {
        const percent = (i / (colors.length - 1)) * 100;
        return `${intToRGB(c)} ${percent}%`;
    }).join(', ');
    return `linear-gradient(to right, ${steps})`;
}

// RGB to OKLCH color space conversion
// Based on Oklab color space (perceptually uniform)
function rgbToOKLCH(r, g, b) {
    // Normalize RGB to 0-1
    r = r / 255;
    g = g / 255;
    b = b / 255;
    
    // Linear RGB (gamma correction)
    const toLinear = (c) => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    r = toLinear(r);
    g = toLinear(g);
    b = toLinear(b);
    
    // Linear RGB to Oklab
    const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
    const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
    const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
    
    const l_ = Math.cbrt(l);
    const m_ = Math.cbrt(m);
    const s_ = Math.cbrt(s);
    
    const L = 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_;
    const a = 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_;
    const b_ = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_;
    
    // Convert to LCH (polar coordinates)
    const C = Math.sqrt(a * a + b_ * b_);
    const h = Math.atan2(b_, a);
    
    return {L, C, h};
}

// OKLCH to RGB conversion
function oklchToRGB(L, C, h) {
    // LCH to Lab
    const a = C * Math.cos(h);
    const b = C * Math.sin(h);
    
    // Oklab to Linear RGB
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    
    const l = l_ * l_ * l_;
    const m = m_ * m_ * m_;
    const s = s_ * s_ * s_;
    
    let r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
    let g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
    let b_ = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
    
    // Linear RGB to sRGB (gamma correction)
    const toSRGB = (c) => {
        c = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1/2.4) - 0.055;
        return Math.max(0, Math.min(1, c));
    };
    
    r = Math.round(toSRGB(r) * 255);
    g = Math.round(toSRGB(g) * 255);
    b_ = Math.round(toSRGB(b_) * 255);
    
    return [r, g, b_];
}

// Standardized getColor for value/min/max
// Returns CSS color string (rgb or rgba)
// Interpolates in OKLCH space for perceptually uniform color blending
let lastPaletteCall = null;

function getPaletteColor(value, minVal = -1, maxVal = 1, reverse = false) {
    const color = getPaletteColorRaw(value, minVal, maxVal, reverse);
    lastPaletteCall = { color, minVal, maxVal, reverse };
    return color;
}

function getPaletteColorRaw(value, minVal = -1, maxVal = 1, reverse = false) {
    if (value === null || isNaN(value)) return "transparent";

    let t = 0;
    if (maxVal !== minVal) {
        t = (value - minVal) / (maxVal - minVal);
    }
    t = Math.max(0, Math.min(1, t));
    
    if (reverse) t = 1 - t;

    const segmentCount = paletteColors.length - 1;
    const scaledT = t * segmentCount;
    const index = Math.floor(scaledT);
    const frac = scaledT - index;

    if (index >= segmentCount) {
        return intToRGB(paletteColors[segmentCount]);
    }

    let c1 = paletteColors[index];
    let c2 = paletteColors[index + 1];

    // Handle OKLCH strings
    if (typeof c1 === 'string' && c1.startsWith('oklch')) c1 = parseOKLCH(c1);
    if (typeof c2 === 'string' && c2.startsWith('oklch')) c2 = parseOKLCH(c2);

    if(!Array.isArray(c1)) c1 = [(c1 >> 16) & 0xFF, (c1 >> 8) & 0xFF, c1 & 0xFF];
    if(!Array.isArray(c2)) c2 = [(c2 >> 16) & 0xFF, (c2 >> 8) & 0xFF, c2 & 0xFF];

    // Convert to OKLCH
    const oklch1 = rgbToOKLCH(c1[0], c1[1], c1[2]);
    const oklch2 = rgbToOKLCH(c2[0], c2[1], c2[2]);

    // Interpolate in OKLCH space
    // Handle hue interpolation (circular, take shortest path)
    const h1 = oklch1.h;
    const h2 = oklch2.h;
    let dh = h2 - h1;
    if (dh > Math.PI) dh -= 2 * Math.PI;
    if (dh < -Math.PI) dh += 2 * Math.PI;
    
    const L = oklch1.L + (oklch2.L - oklch1.L) * frac;
    const C = oklch1.C + (oklch2.C - oklch1.C) * frac;
    const h = h1 + dh * frac;

    // Convert back to RGB
    const [r, g, b] = oklchToRGB(L, C, h);

    return `rgb(${r}, ${g}, ${b})`;
}

// Get contrasting foreground color (black/white) for a given background Int/RGB
function getContrastColor(r, g, b) {
    if (Array.isArray(r)) {
        [r, g, b] = r;
    }

    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum > 0.45 ? "black" : "white";
}

function getContrastColorForCss(color, fallback = "inherit") {
    if (!color || color === "transparent") return fallback;

    const match = String(color).match(/\d+/g);
    if (!match || match.length < 3) return fallback;

    return getContrastColor(
        parseInt(match[0], 10),
        parseInt(match[1], 10),
        parseInt(match[2], 10),
    );
}

function applyBackgroundWithContrast(element, color, fallback = "inherit") {
    if (!element) return;

    element.style.backgroundColor = color;
    if (element.dataset && color && color !== "transparent" && lastPaletteCall && lastPaletteCall.color === color) {
        element.dataset.paletteMin = String(lastPaletteCall.minVal);
        element.dataset.paletteMax = String(lastPaletteCall.maxVal);
        element.dataset.paletteReverse = lastPaletteCall.reverse ? "1" : "0";
    }
    if (!color || color === "transparent") {
        element.style.color = fallback;
        refreshAggregateFooterPaletteIfBodyCell(element);
        return;
    }

    element.style.color = getContrastColorForCss(color, fallback);
    refreshAggregateFooterPaletteIfBodyCell(element);
}

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function hashText(value) {
    let hash = 0;
    const text = String(value ?? "");
    for (let i = 0; i < text.length; i++) {
        hash = text.charCodeAt(i) + ((hash << 5) - hash);
        hash |= 0;
    }
    return hash;
}

function isLightTheme() {
    const className = (document.body && document.body.className) ? document.body.className : "";
    const classes = className.split(/\s+/).filter(Boolean);
    if (!classes.length) return true;
    return !classes.some(name => name === "dark" || name === "oil" || name === "rust-brown" || name.endsWith("-dark"));
}

function getMetaChipColors(value, kind = "meta") {
    const text = String(value ?? "").trim();
    if (!text) {
        return { fg: "inherit", bg: "transparent", border: "transparent" };
    }

    const seed = `${kind}:${text.toLowerCase()}`;
    const hue = Math.abs(hashText(seed)) % 360;
    const chroma = kind === "category" ? 0.08 : 0.06;
    const lightTone = `oklch(0.96 ${chroma} ${hue})`;
    const darkTone = `oklch(0.28 ${chroma} ${hue})`;
    const borderTone = `oklch(${isLightTheme() ? "0.70" : "0.56"} ${chroma} ${hue})`;

    if (isLightTheme()) {
        return { fg: darkTone, bg: lightTone, border: borderTone };
    }

    return { fg: lightTone, bg: darkTone, border: borderTone };
}

function renderMetaChipHTML(value, kind = "meta") {
    const text = String(value ?? "").trim();
    if (!text) {
        return "";
    }

    const colors = getMetaChipColors(text, kind);
    return `<span class="meta-chip meta-chip-${kind}" style="color:${colors.fg}; background:${colors.bg}; border-color:${colors.border};">${escapeHtml(text)}</span>`;
}

function applyMetaChip(cell, kind, value) {
    if (!cell) return;

    const text = String(value ?? "").trim();
    cell.classList.add("col-meta");
    cell.setAttribute("data-meta-kind", kind || "meta");
    cell.setAttribute("data-meta-value", text);
    cell.setAttribute("data-val", text);
    cell.innerHTML = renderMetaChipHTML(text, kind || "meta");
}

function refreshMetaChips(root = document) {
    if (!root || typeof root.querySelectorAll !== "function") return;

    root.querySelectorAll("[data-meta-kind]").forEach((cell) => {
        const kind = cell.getAttribute("data-meta-kind") || "meta";
        const value = cell.getAttribute("data-meta-value") || cell.getAttribute("data-val") || cell.textContent || "";
        applyMetaChip(cell, kind, value);
    });
}

const headerTooltipMap = {
    "Ix": "Index",
    "Universe Ix": "Universe Index",
    "Raw Count": "Raw Component Count",
    "Unique Count": "Unique Component Count",
    "Compute Sec": "Compute Time in Seconds",
    "Compute Min": "Compute Time in Minutes",
    "LS SR": "Long-Short Sharpe Ratio",
    "BH AR": "Buy-and-Hold Annual Return",
    "LS AR": "Long-Short Annual Return",
    "L AR": "Long Annual Return",
    "S AR": "Short Annual Return",
    "MaxDD": "Maximum Drawdown",
    "Trades/Y": "Trades per Year",
    "Win ratio": "Win Ratio",
    "optimizationAttempts": "Optimization Attempts",
    "SR5Y": "5-Year Sharpe Ratio",
    "SR Exp": "Expected Sharpe Ratio",
    "SD": "Standard Deviation",
    "Timer SD": "Timer Standard Deviation",
    "Timer": "Selected Timing Signal",
    "Strength": "Signal Strength",
    "BH": "Buy and Hold",
    "1D": "1-Day Return",
    "5D": "5-Day Return",
    "1M AR": "1-Month Annual Return",
    "3M AR": "3-Month Annual Return",
    "1Y AR": "1-Year Annual Return",
    "3Y AR": "3-Year Annual Return",
    "5Y AR": "5-Year Annual Return",
    "10Y AR": "10-Year Annual Return",
    "AbsWeightSum": "Absolute Weight Sum",
    "Avg Abs/Feature": "Average Absolute Weight per Feature",
    "Share %": "Share of Total Absolute Weight",
    "Mean Share %": "Mean Share of System Absolute Weight",
    "Median Share %": "Median Share of System Absolute Weight",
    "Mean AbsWeight": "Mean Absolute Weight Sum",
    "Systems": "Systems Containing This Signal",
    "Features": "Feature Count",
    "Top AbsWeight": "Top Signal Absolute Weight",
    "Top Features": "Top Signal Feature Count",
    "Target Systems": "Systems Where This Signal Is Dominant"
};

function normalizeHeaderLabel(value) {
    return String(value ?? "")
        .replace(/[\u2191\u2193\u21C5\u25B2\u25BC]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

function getHeaderTooltip(header) {
    if (!header) return "";

    const explicit = normalizeHeaderLabel(header.getAttribute("data-full-name") || header.getAttribute("title") || "");
    if (explicit) return explicit;

    const label = normalizeHeaderLabel(header.textContent);
    const universeMatch = label.match(/^U(\d+)$/);
    if (universeMatch) {
        return `Universe ${universeMatch[1]}`;
    }

    return headerTooltipMap[label] || label;
}

function applyHeaderTooltips(root = document) {
    if (!root || typeof root.querySelectorAll !== "function") return;

    root.querySelectorAll("th").forEach((header) => {
        const tooltip = getHeaderTooltip(header);
        if (tooltip) {
            header.setAttribute("title", tooltip);
        }
    });
}

function syncStickyReportHeaderHeight() {
    const header = document.querySelector('.report-header');
    if (!header) {
        document.documentElement.style.removeProperty('--ms-report-header-height');
        return;
    }
    document.documentElement.style.setProperty('--ms-report-header-height', `${Math.ceil(header.getBoundingClientRect().height)}px`);
}

function ensureStickyReportHeaderMetrics() {
    syncStickyReportHeaderHeight();
    if (!globalThis.__msReportHeaderMetricsBound) {
        globalThis.__msReportHeaderMetricsBound = true;
        globalThis.addEventListener('resize', syncStickyReportHeaderHeight);
    }
    if (typeof ResizeObserver === 'undefined') return;
    if (!globalThis.__msReportHeaderResizeObserver) {
        globalThis.__msReportHeaderResizeObserver = new ResizeObserver(() => syncStickyReportHeaderHeight());
    }
    document.querySelectorAll('.report-header').forEach(header => {
        globalThis.__msReportHeaderResizeObserver.observe(header);
    });
}

function ensureHeaderTooltipObserver() {
    if (globalThis.__msHeaderTooltipObserver || !document.body || typeof MutationObserver === "undefined") return;

    let queued = false;
    const refresh = () => {
        queued = false;
        applyHeaderTooltips(document);
    };

    const observer = new MutationObserver(() => {
        if (queued) return;
        queued = true;
        queueMicrotask(refresh);
    });

    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    globalThis.__msHeaderTooltipObserver = observer;
}

// --- UI Logic ---
function initDropdown() {
    const menu = document.getElementById('palette-menu');
    const label = document.getElementById('palette-btn-label');
    const nameSpan = document.getElementById('current-palette-name');

    if (!menu || !label || !nameSpan) return;

    menu.innerHTML = '';
    
    // Update button
    label.style.background = getGradientStyle(paletteColors);
    nameSpan.textContent = currentPaletteName;

    for (const [name, colors] of Object.entries(allPalettes)) {
        const item = document.createElement('div');
        item.className = 'palette-item';
        if (name === currentPaletteName) item.classList.add('selected');
        
        const text = document.createElement('span');
        text.textContent = name;
        
        const preview = document.createElement('div');
        preview.className = 'palette-preview';
        preview.style.background = getGradientStyle(colors);
        
        item.appendChild(text);
        item.appendChild(preview);
        
        item.onclick = () => {
            const toggle = document.getElementById('palette-toggle');
            if(toggle) toggle.checked = false; 
            setPalette(name);
        };
        menu.appendChild(item);
    }

    ensurePaletteDismissHandler();
}

function ensurePaletteDismissHandler() {
    if (globalThis.__msPaletteDismissHandlerBound || typeof document === "undefined") return;

    document.addEventListener("click", (event) => {
        const dropdown = document.querySelector(".palette-dropdown");
        if (dropdown && !dropdown.contains(event.target)) {
            const toggle = document.getElementById("palette-toggle");
            if (toggle) toggle.checked = false;
        }
    });

    globalThis.__msPaletteDismissHandlerBound = true;
}

function setPalette(name) {
    currentPaletteName = name;
    paletteColors = allPalettes[name];
    try { localStorage.setItem('ms_palette', name); } catch(_e) { /* ignore */ }
    
    initDropdown(); 
    if (typeof globalThis.onPaletteChange === 'function') globalThis.onPaletteChange();
    else if (typeof globalThis.onThemeChange === 'function') globalThis.onThemeChange();
    else if (typeof renderTable === 'function') renderTable();
    else refreshMetaChips(document);
    scheduleAggregateFooterPaletteSync();
}

const REPORT_FONTS = [
    { name: "JetBrains Mono", stack: '"JetBrains Mono", "Cascadia Mono", Consolas, monospace' },
    { name: "Cascadia Code", stack: '"Cascadia Code", "Cascadia Mono", Consolas, monospace' },
    { name: "Cascadia Mono", stack: '"Cascadia Mono", Consolas, monospace' },
    { name: "Consolas", stack: 'Consolas, "Courier New", monospace' },
    { name: "Courier New", stack: '"Courier New", Courier, monospace' },
    { name: "Fira Code", stack: '"Fira Code", Consolas, monospace' },
    { name: "Hack", stack: 'Hack, "Cascadia Mono", Consolas, monospace' },
    { name: "Source Code Pro", stack: '"Source Code Pro", "Cascadia Mono", Consolas, monospace' },
    { name: "Lucida Console", stack: '"Lucida Console", Monaco, monospace' },
    { name: "Roboto Mono", stack: '"Roboto Mono", Consolas, monospace' },
    { name: "Segoe UI", stack: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif' },
    { name: "Arial", stack: 'Arial, Helvetica, sans-serif' },
    { name: "Calibri", stack: 'Calibri, Candara, Segoe, sans-serif' },
    { name: "Cambria", stack: 'Cambria, Georgia, "Times New Roman", serif' },
    { name: "Georgia", stack: 'Georgia, "Times New Roman", serif' },
    { name: "Tahoma", stack: 'Tahoma, Geneva, Verdana, sans-serif' },
    { name: "Times New Roman", stack: '"Times New Roman", Times, serif' },
    { name: "Trebuchet MS", stack: '"Trebuchet MS", Helvetica, sans-serif' },
    { name: "Verdana", stack: 'Verdana, Geneva, sans-serif' },
    { name: "Roboto", stack: 'Roboto, "Segoe UI", Arial, sans-serif' },
    { name: "System UI", stack: 'system-ui, -apple-system, "Segoe UI", sans-serif' },
];

function savedReportFontName() {
    const saved = localStorage.getItem('ms_font');
    return REPORT_FONTS.some(font => font.name === saved) ? saved : REPORT_FONTS[0].name;
}

function applyReportFont(name) {
    const font = REPORT_FONTS.find(item => item.name === name) || REPORT_FONTS[0];
    document.documentElement.style.setProperty('--report-font', font.stack);
    return font.name;
}

function setReportFont(name) {
    const applied = applyReportFont(name);
    try { localStorage.setItem('ms_font', applied); } catch(_e) { /* ignore */ }
    const select = document.getElementById('fontSelect');
    if (select && select.value !== applied) select.value = applied;
    document.querySelectorAll('.grid-table').forEach(table => {
        if (typeof syncAggregateFooterStickyHeight === 'function') syncAggregateFooterStickyHeight(table);
    });
}

function ensureReportFontSelect() {
    const saved = savedReportFontName();
    document.querySelectorAll('.report-header').forEach(header => {
        const group = header.querySelector('.controls-group, .controls') || header;
        if (group.querySelector('#fontSelect')) return;
        const select = document.createElement('select');
        select.id = 'fontSelect';
        select.title = 'Select Font';
        select.setAttribute('aria-label', 'Select Font');
        select.style.width = '200px';
        REPORT_FONTS.forEach(font => {
            const option = document.createElement('option');
            option.value = font.name;
            option.textContent = font.name;
            select.appendChild(option);
        });
        select.value = saved;
        select.addEventListener('change', () => setReportFont(select.value));
        group.appendChild(select);
    });
    orderReportHeaderControls();
}

function orderReportHeaderControls() {
    document.querySelectorAll('.report-header').forEach(header => {
        const group = header.querySelector('.controls-group, .controls') || header;
        const fontSelect = group.querySelector('#fontSelect');
        const paletteDropdown = group.querySelector('.palette-dropdown');
        const themeSelect = group.querySelector('#themeSelect');
        if (fontSelect) group.appendChild(fontSelect);
        if (paletteDropdown) group.appendChild(paletteDropdown);
        if (themeSelect) group.appendChild(themeSelect);
    });
}

function ensureThemeOptions(themeSelect) {
    if (!themeSelect) return;

    const themeGroups = [
        {
            label: 'Light Themes',
            options: [
                { value: 'light', label: 'Light' },
                { value: 'solarized-light', label: 'Solarized Light' },
                { value: 'kiwi-light', label: 'Kiwi Light' },
                { value: 'sage-sea', label: 'Sage Sea' },
                { value: 'mint-haze', label: 'Mint Haze' },
                { value: 'rose-linen', label: 'Rose Linen' },
                { value: 'petal-blush', label: 'Petal Blush' },
                { value: 'warm-sand', label: 'Warm Sand' },
            ]
        },
        {
            label: 'Dark Themes',
            options: [
                { value: 'dark', label: 'Dark' },
                { value: 'kiwi-dark', label: 'Kiwi Dark' },
                { value: 'oil', label: 'Oil' },
                { value: 'rust-brown', label: 'Rust Brown' },
                { value: 'sage-sea-dark', label: 'Sage Sea Dark' },
                { value: 'mint-haze-dark', label: 'Mint Haze Dark' },
                { value: 'rose-linen-dark', label: 'Rose Linen Dark' },
                { value: 'petal-blush-dark', label: 'Petal Blush Dark' },
                { value: 'warm-sand-dark', label: 'Warm Sand Dark' },
            ]
        }
    ];

    const selectedValue = themeSelect.value;
    themeSelect.innerHTML = '';

    themeGroups.forEach((groupDef) => {
        const group = document.createElement('optgroup');
        group.label = groupDef.label;

        groupDef.options.forEach((t) => {
            const opt = document.createElement('option');
            opt.value = t.value;
            opt.textContent = t.label;
            group.appendChild(opt);
        });

        themeSelect.appendChild(group);
    });

    const allValues = themeGroups.flatMap((group) => group.options.map((t) => t.value));
    themeSelect.value = allValues.includes(selectedValue) ? selectedValue : (allValues.includes('solarized-light') ? 'solarized-light' : allValues[0]);
}

function setTheme(theme) {
    try {
        document.body.className = theme;
        localStorage.setItem('ms_theme', theme);
        localStorage.setItem('masterSummaryTheme', theme); // legacy support
        if (typeof globalThis.onThemeChange === 'function') globalThis.onThemeChange();
        else if (typeof renderTable === 'function') renderTable();
        refreshMetaChips(document);
    } catch(_e) { /* ignore */ }
}

// deno-lint-ignore no-unused-vars
function initStandard() {
    ensureReportFontSelect();
    applyReportFont(savedReportFontName());

    // 1. Theme
    const savedTheme = localStorage.getItem('masterSummaryTheme') || localStorage.getItem('ms_theme') || 'solarized-light';
    const themeSelect = document.getElementById('themeSelect');
    if(themeSelect) {
        ensureThemeOptions(themeSelect);
        themeSelect.value = savedTheme;
    }
    setTheme(savedTheme);

    // 2. Palette
    const savedPalette = localStorage.getItem('ms_palette');
    if (savedPalette && allPalettes[savedPalette]) {
        currentPaletteName = savedPalette;
        paletteColors = allPalettes[savedPalette];
    }
    
    
    // 3. Dropdown
    initDropdown();
    orderReportHeaderControls();
    refreshMetaChips(document);
    applyHeaderTooltips(document);
    ensureHeaderTooltipObserver();
    applyStandardTableChrome();
    ensureStickyReportHeaderMetrics();
    applyAllTableAggregates();
    ensureAggregateFormattingObserver();
    
    // NOTE: initDragToScroll() must be called separately AFTER dynamic content is rendered
}

// --- Drag to Scroll --- DISABLED FOR NOW ---
// TODO: Revisit middle-mouse button panning implementation
// Issues: Sticky column borders, visual glitches during scroll
/*
function initDragToScroll() {
    const targets = document.querySelectorAll('.table-wrapper, #table-container, .card');

    targets.forEach(container => {
        let isDown = false;
        let startX, startY;
        let scrollLeft, scrollTop;

        container.addEventListener('mousedown', (e) => {
            // Only allow Middle Mouse Button (1) for panning
            if (e.button !== 1) return;
            
            e.preventDefault(); 
            e.stopPropagation();
            
            isDown = true;
            document.body.style.cursor = 'grabbing';
            startX = e.clientX;
            startY = e.clientY;
            scrollLeft = container.scrollLeft;
            scrollTop = container.scrollTop;
        });

        container.addEventListener('mouseleave', () => {
            isDown = false;
            document.body.style.cursor = '';
        });

        container.addEventListener('mouseup', () => {
            isDown = false;
            document.body.style.cursor = '';
        });

        container.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            e.stopPropagation();
            
            const x = e.clientX;
            const y = e.clientY;
            const walkX = (startX - x) * 2;
            const walkY = (startY - y) * 2;
            container.scrollLeft = scrollLeft + walkX;
            container.scrollTop = scrollTop + walkY;
        });
    });
}
*/
// --- End Drag to Scroll ---

// deno-lint-ignore no-unused-vars
function updateTableColors() {
    const table = document.getElementById('summaryTable');
    if (!table) return;

    // Fields that have palettes
    // LS AR, BH AR, Win ratio, SD, MaxDD
    const fields = [
        { name: 'LS AR', min: 0.1, max: 0.3 },
        { name: 'BH AR', min: 0.1, max: 0.3 },
        { name: 'L AR', min: 0.1, max: 0.3 },
        { name: 'S AR', min: 0.1, max: 0.3 },
        { name: 'LS SR', min: 1.0, max: 3.0 },
        { name: 'SR', min: 1.0, max: 3.0 },
        { name: 'Win ratio', min: 0.4, max: 0.7 },
        { name: 'SD', min: 0.1, max: 0.3, reverse: true },
        { name: 'MaxDD', min: 0.1, max: 0.3, reverse: true } // Abs value handled in loop
    ];

    fields.forEach(f => {
        const rows = table.querySelectorAll('tbody tr');
        rows.forEach(row => {
            Array.from(row.children).forEach(cell => {
                let match = false;
                // Use data-field attribute - Sum.cpp generates explicit data-field="Name"
                const fieldAttr = cell.getAttribute('data-field');
                if (fieldAttr === f.name) match = true;
                // Fallback to class search if needed (though Sum.cpp doesn't generate space-separated classes correctly for these)
                else if (cell.className.indexOf('col-' + f.name) >= 0) match = true;

                if (match) {
                    const val = parseFloat(cell.getAttribute('data-val'));
                    if (!isNaN(val)) {
                        // Clamp value to min/max range for consistent coloring
                        const clampedVal = Math.max(f.min, Math.min(f.max, Math.abs(val)));
                        
                        const rgb = getPaletteColor(clampedVal, f.min, f.max, f.reverse);
                        applyBackgroundWithContrast(cell, rgb);
                    }
                }
            });
        });
    });
}

// --- Table Copy ---
function copyTableToClipboard(button) {
    const explicitTableId = button ? button.getAttribute('data-table-id') : '';
    let table = explicitTableId ? document.getElementById(explicitTableId) : null;

    if (!table) {
        const tableContainer = button.closest('.card') || button.closest('.table-shell') || button.closest('.table-wrapper') || button.parentElement;
        table = tableContainer ? tableContainer.querySelector('table') : null;
    }

    if (!table) return;

    const defaultIcon = getCopyButtonIconMarkup();
    const successIcon = getCopySuccessIconMarkup();
    
    const text = [];
    const rows = table.querySelectorAll('tr');
    rows.forEach(row => {
        const rowText = [];
        row.querySelectorAll('th, td').forEach(cell => {
            let val = cell.innerText.trim();
            // Optional: fallback to data-val or data-metric if innerText is missing
            if(!val && cell.hasAttribute('data-metric')) {
                val = cell.getAttribute('data-metric');
            } else if (!val && cell.hasAttribute('data-val')) {
                val = cell.getAttribute('data-val');
            }
            rowText.push(val);
        });
        text.push(rowText.join('\t'));
    });
    
    navigator.clipboard.writeText(text.join('\n')).then(() => {
        button.innerHTML = successIcon;
        button.style.color = '#10b981';
        setTimeout(() => {
            button.innerHTML = defaultIcon;
            button.style.color = '';
        }, 1200);
        }).catch(() => {});

    ensurePaletteDismissHandler();
}

function getCopyButtonIconMarkup() {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="10" height="10" rx="2"></rect><path d="M5 15V7a2 2 0 0 1 2-2h8"></path></svg>';
}

function getCopySuccessIconMarkup() {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7.5"></path></svg>';
}

function humanizeTableName(value) {
    const raw = String(value || '').trim();
    if (!raw) return '';
    const withoutTableSuffix = raw.replace(/Table$/i, '');
    const withSpaces = withoutTableSuffix
        .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .replace(/[_-]+/g, ' ')
        .trim();
    if (!withSpaces) return '';
    return withSpaces.charAt(0).toUpperCase() + withSpaces.slice(1);
}

function inferTableTitle(table) {
    const explicit = (table.getAttribute('data-title') || table.getAttribute('aria-label') || '').trim();
    if (explicit) return explicit;

    let node = table.previousElementSibling;
    while (node) {
        if (/^H[1-6]$/.test(node.tagName || '')) {
            const text = (node.textContent || '').trim();
            if (text) return text;
        }
        node = node.previousElementSibling;
    }

    const pageTitle = document.querySelector('h1');
    if (pageTitle) {
        const text = (pageTitle.textContent || '').trim();
        if (text && document.querySelectorAll('table').length === 1) return text;
    }

    const inferred = humanizeTableName(table.id);
    if (inferred) return inferred;

    if (table.id && table.id.trim()) return table.id.trim();
    return 'Table';
}

function inferTableDescription(table) {
    return (table.getAttribute('data-description') || '').trim();
}

function ensureTableChrome(root = document) {
    if (!root || typeof root.querySelectorAll !== 'function') return;

    if (typeof globalThis.__msTableCounter !== 'number') globalThis.__msTableCounter = 0;

    root.querySelectorAll('table').forEach((table) => {
        if (table.getAttribute('data-no-table-chrome') === '1') return;

        if (!table.id) {
            globalThis.__msTableCounter += 1;
            table.id = `ms-table-${globalThis.__msTableCounter}`;
        }

        let bar = table.previousElementSibling;
        if (!bar || !bar.classList || !bar.classList.contains('ms-table-titlebar')) {
            bar = document.createElement('div');
            bar.className = 'ms-table-titlebar';
            bar.style.display = 'flex';
            bar.style.alignItems = 'center';
            bar.style.gap = '10px';
            bar.style.padding = '8px';
            bar.style.background = 'var(--accent, var(--header-bg, #2563eb))';
            bar.style.color = 'var(--accent-fg, var(--fg-color, #ffffff))';
            bar.style.borderRadius = '12px';
            bar.style.marginTop = '8px';
            bar.style.marginBottom = '8px';
            bar.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.08)';

            const copyBtn = document.createElement('button');
            copyBtn.type = 'button';
            copyBtn.className = 'control-btn ms-table-copy-btn';
            copyBtn.style.background = 'color-mix(in srgb, var(--accent-fg, #ffffff) 12%, transparent)';
            copyBtn.style.border = '1px solid color-mix(in srgb, var(--accent-fg, #ffffff) 45%, transparent)';
            copyBtn.style.color = 'inherit';
            copyBtn.style.padding = '4px 8px';
            copyBtn.style.flexShrink = '0';
            copyBtn.style.display = 'inline-flex';
            copyBtn.style.alignItems = 'center';
            copyBtn.style.justifyContent = 'center';
            copyBtn.innerHTML = getCopyButtonIconMarkup();
            copyBtn.setAttribute('aria-label', 'Copy table');
            copyBtn.setAttribute('title', 'Copy table');
            copyBtn.onclick = function () { copyTableToClipboard(copyBtn); };

            const title = document.createElement('div');
            title.className = 'ms-table-title';
            title.style.fontWeight = '400';
            title.style.letterSpacing = '0.01em';

            bar.appendChild(copyBtn);
            bar.appendChild(title);
            table.parentElement.insertBefore(bar, table);
        }

        const titleNode = bar.querySelector('.ms-table-title');
        if (titleNode) {
            const title = inferTableTitle(table);
            const description = inferTableDescription(table);
            titleNode.textContent = '';

            const label = document.createElement('span');
            label.textContent = title;
            label.style.fontWeight = '700';
            titleNode.appendChild(label);

            if (description) {
                const detail = document.createElement('em');
                detail.textContent = ` - ${description}`;
                detail.style.fontWeight = '400';
                detail.style.fontStyle = 'italic';
                detail.style.opacity = '0.9';
                detail.style.marginLeft = '0.35em';
                titleNode.appendChild(detail);
            }
        }

        const button = bar.querySelector('.ms-table-copy-btn');
        if (button) button.setAttribute('data-table-id', table.id);
    });
}

// --- Table Aggregate Footer ---

// Detect the display format of a column by sampling body cells
function detectColDisplayFormat(bodyCells) {
    for (const cell of bodyCells) {
        const text = (cell.textContent || '').trim();
        if (!text || text === '-') continue;
        if (text.endsWith('%')) return 'pct';
        if (/^[+-]?\d+$/.test(text)) return 'int';
        if (/^[+-]?\d+\.\d+$/.test(text)) return 'dec';
    }
    return 'dec';
}

// Format an aggregate value using the detected column format
function formatAggregateValue(val, fmt) {
    if (val === null || !Number.isFinite(val)) return '';
    switch (fmt) {
        case 'pct': return (val * 100).toFixed(1) + '%';
        case 'int': return Math.round(val).toString();
        default:    return val.toFixed(2);
    }
}

// Parse a numeric string strictly; rejects mixed text like ticker names.
function parseStrictNumber(raw) {
    if (raw === null || raw === undefined) return null;
    let text = String(raw).trim();
    if (!text || text.toLowerCase() === 'null' || text.toLowerCase() === 'nan') return null;

    text = text.replace(/,/g, '').replace(/^\+/, '');
    const pctMatch = text.match(/^(-?(?:\d+\.\d+|\d+|\.\d+))%$/);
    if (pctMatch) {
        const n = Number(pctMatch[1]);
        return Number.isFinite(n) ? n / 100 : null;
    }

    if (!/^-?(?:\d+\.\d+|\d+|\.\d+)$/.test(text)) return null;
    const n = Number(text);
    return Number.isFinite(n) ? n : null;
}

function addTableAggregates(table) {
    if (!table || !table.tHead || !table.tBodies.length) return;
    const oldFoot = table.tFoot;
    if (oldFoot) oldFoot.remove();

    const tbody = table.tBodies[0];
    const rows = Array.from(tbody.rows);
    if (!rows.length) return;

    const numCols = rows[0].cells.length;
    const headerCells = Array.from(table.tHead.rows[0].cells);

    const firstHeaderText = (headerCells[0]?.textContent || '').trim().toLowerCase();
    const firstColIsIndex = firstHeaderText === 'ix' || firstHeaderText === 'index';
    const labelColIndex = firstColIsIndex && numCols > 1 ? 1 : 0;

    const colNums = [];
    const colCells = [];
    for (let c = 0; c < numCols; c++) {
        const nums = [];
        const cells = [];
        let allRowsNumeric = true;
        rows.forEach(row => {
            const cell = row.cells[c];
            if (!cell) return;
            cells.push(cell);
            const raw = cell.getAttribute('data-metric') ?? cell.getAttribute('data-val') ?? cell.textContent.trim();
            const n = parseStrictNumber(raw);
            if (n === null) {
                allRowsNumeric = false;
                return;
            }
            nums.push(n);
        });
        colNums.push(allRowsNumeric ? nums : []);
        colCells.push(cells);
    }

    if (!colNums.some(nums => nums.length > 0)) return;

    const colFormats = colCells.map(cells => detectColDisplayFormat(cells));

    function median(arr) {
        if (!arr.length) return null;
        const s = [...arr].sort((a, b) => a - b);
        const mid = Math.floor(s.length / 2);
        return s.length % 2 === 0 ? (s[mid - 1] + s[mid]) / 2 : s[mid];
    }

    const aggregates = [
        { label: 'Average', fn: nums => nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null },
        { label: 'Median',  fn: nums => median(nums) },
    ];

    const tfoot = table.createTFoot();

    aggregates.forEach(agg => {
        const tr = tfoot.insertRow();
        tr.setAttribute('data-aggregate', agg.label);

        for (let c = 0; c < numCols; c++) {
            const td = tr.insertCell();
            const nums = colNums[c];
            const headerCell = headerCells[c];
            const isText = headerCell && headerCell.classList.contains('col-text');
            const fmt = colFormats[c];

            if (c === labelColIndex) {
                td.textContent = agg.label;
                td.classList.add('col-text');
            } else if (firstColIsIndex && c === 0) {
                td.textContent = '';
            } else if (isText || nums.length === 0) {
                td.textContent = '';
            } else {
                const val = agg.fn(nums);
                if (val !== null) {
                    td.textContent = formatAggregateValue(val, fmt);
                    td.setAttribute('data-metric', val);
                    td.setAttribute('data-col-format', fmt);
                }
            }
        }
    });

    syncAggregateFooterStickyHeight(table);
    watchAggregateFooterTable(table);
    colorAggregateFooterRows(table);
}

function syncAggregateFooterStickyHeight(table) {
    if (!table || !table.tFoot) return;
    const rows = Array.from(table.tFoot.rows);
    let offset = 0;
    for (let i = rows.length - 1; i >= 0; i--) {
        const row = rows[i];
        const height = row.getBoundingClientRect().height;
        for (const cell of row.cells) {
            cell.style.bottom = `${Math.max(0, offset)}px`;
        }
        offset += height - 1;
    }
}

function watchAggregateFooterTable(table) {
    if (typeof ResizeObserver === 'undefined') return;
    if (!globalThis.__msFooterResizeObserver) {
        globalThis.__msFooterResizeObserver = new ResizeObserver(entries => {
            for (const entry of entries) {
                syncAggregateFooterStickyHeight(entry.target);
                colorAggregateFooterRows(entry.target);
            }
        });
    }
    globalThis.__msFooterResizeObserver.observe(table);
}

let aggregateFooterPaletteQueued = false;
let paletteLookupCache = null;

function parseRgbColor(color) {
    const match = String(color || "").match(/rgba?\(\s*(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)(?:[,\s/]+([\d.]+))?\s*\)/i);
    if (!match) return null;
    return {
        r: Number(match[1]),
        g: Number(match[2]),
        b: Number(match[3]),
        a: match[4] === undefined ? 1 : Number(match[4]),
    };
}

function rgbToOklabArray(color) {
    const rgb = parseRgbColor(color);
    if (!rgb) return null;
    const { L, C, h } = rgbToOKLCH(rgb.r, rgb.g, rgb.b);
    return [L, C * Math.cos(h), C * Math.sin(h)];
}

function getPaletteLookup() {
    if (paletteLookupCache && paletteLookupCache.palette === paletteColors) {
        return paletteLookupCache.entries;
    }
    const entries = [];
    const steps = 256;
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const lab = rgbToOklabArray(getPaletteColor(t, 0, 1, false));
        if (lab) entries.push({ t, lab });
    }
    paletteLookupCache = { palette: paletteColors, entries };
    return entries;
}

function invertPaletteColor(color, lookup) {
    const lab = rgbToOklabArray(color);
    if (!lab) return null;
    let bestT = null;
    let bestDist = Infinity;
    for (const entry of lookup) {
        const dl = entry.lab[0] - lab[0];
        const da = entry.lab[1] - lab[1];
        const db = entry.lab[2] - lab[2];
        const dist = dl * dl + da * da + db * db;
        if (dist < bestDist) {
            bestDist = dist;
            bestT = entry.t;
            if (dist === 0) break;
        }
    }
    return bestDist === Infinity ? null : { t: bestT, dist: Math.sqrt(bestDist) };
}

function buildColumnPaletteModel(values, ts) {
    let count = 0;
    let sumValue = 0;
    let sumT = 0;
    for (let i = 0; i < values.length; i++) {
        if (ts[i] > 0.02 && ts[i] < 0.98) {
            count += 1;
            sumValue += values[i];
            sumT += ts[i];
        }
    }
    if (count >= 2) {
        const meanValue = sumValue / count;
        const meanT = sumT / count;
        let covariance = 0;
        let variance = 0;
        for (let i = 0; i < values.length; i++) {
            if (ts[i] <= 0.02 || ts[i] >= 0.98) continue;
            const dv = values[i] - meanValue;
            covariance += dv * (ts[i] - meanT);
            variance += dv * dv;
        }
        if (variance > 1e-18) {
            const slope = covariance / variance;
            const intercept = meanT - slope * meanValue;
            return value => Math.max(0, Math.min(1, slope * value + intercept));
        }
    }
    return value => {
        let best = 0;
        let bestDelta = Infinity;
        for (let i = 0; i < values.length; i++) {
            const delta = Math.abs(values[i] - value);
            if (delta < bestDelta) {
                bestDelta = delta;
                best = i;
            }
        }
        return ts[best];
    };
}

function colorAggregateFooterRows(table) {
    if (!table || !table.tFoot || !table.tFoot.rows.length || !table.tBodies.length) return;
    const bodyRows = Array.from(table.tBodies[0].rows);
    if (!bodyRows.length) return;
    const numCols = bodyRows[0].cells.length;
    const lookup = getPaletteLookup();

    for (let c = 0; c < numCols; c++) {
        const values = [];
        const ts = [];
        let numericCells = 0;
        let taggedCells = 0;
        let exactSpec = null;
        let exactSpecMismatch = false;
        for (const row of bodyRows) {
            const cell = row.cells[c];
            if (!cell) continue;
            const raw = cell.getAttribute('data-metric') ?? cell.getAttribute('data-val') ?? cell.textContent.trim();
            const value = parseStrictNumber(raw);
            if (value === null) continue;
            numericCells += 1;
            const data = cell.dataset || {};
            if (data.paletteMin !== undefined && data.paletteMax !== undefined) {
                const spec = {
                    min: Number(data.paletteMin),
                    max: Number(data.paletteMax),
                    reverse: data.paletteReverse === "1",
                };
                if (Number.isFinite(spec.min) && Number.isFinite(spec.max)) {
                    taggedCells += 1;
                    if (!exactSpec) exactSpec = spec;
                    else if (spec.min !== exactSpec.min || spec.max !== exactSpec.max || spec.reverse !== exactSpec.reverse) {
                        exactSpecMismatch = true;
                    }
                }
            }
            const bg = getComputedStyle(cell).backgroundColor;
            const rgb = parseRgbColor(bg);
            if (!rgb || rgb.a === 0) continue;
            const inverted = invertPaletteColor(bg, lookup);
            if (inverted && inverted.dist <= 0.03) {
                values.push(value);
                ts.push(inverted.t);
            }
        }
        if (taggedCells > 0 && exactSpecMismatch) continue;
        const useExact = taggedCells > 0 && exactSpec !== null;
        if (!useExact && (!values.length || values.length < numericCells * 0.5)) continue;
        const predict = useExact ? null : buildColumnPaletteModel(values, ts);
        for (const footRow of Array.from(table.tFoot.rows)) {
            const cell = footRow.cells[c];
            if (!cell) continue;
            const metricAttr = cell.getAttribute('data-metric');
            const metric = metricAttr !== null ? parseFloat(metricAttr) : parseStrictNumber(cell.textContent.trim());
            if (!Number.isFinite(metric)) continue;
            const color = useExact
                ? getPaletteColor(metric, exactSpec.min, exactSpec.max, exactSpec.reverse)
                : getPaletteColor(predict(metric), 0, 1, false);
            applyBackgroundWithContrast(cell, color);
        }
    }
}

function scheduleAggregateFooterPaletteSync() {
    if (aggregateFooterPaletteQueued) return;
    aggregateFooterPaletteQueued = true;
    const run = () => {
        aggregateFooterPaletteQueued = false;
        document.querySelectorAll('.grid-table').forEach(table => colorAggregateFooterRows(table));
    };
    if (typeof queueMicrotask === 'function') queueMicrotask(run);
    else Promise.resolve().then(run);
}

function refreshAggregateFooterPaletteIfBodyCell(element) {
    if (!element || typeof element.closest !== 'function') return;
    const row = element.closest('tbody > tr');
    if (!row) return;
    const table = row.closest('table.grid-table');
    if (!table || !table.tFoot || !table.tFoot.rows.length) return;
    scheduleAggregateFooterPaletteSync();
}

// Re-format tfoot when the % toggle changes body cell display format
function refreshAggregateFormatting(table) {
    if (!table || !table.tFoot || !table.tBodies.length) return;
    const tbody = table.tBodies[0];
    const rows = Array.from(tbody.rows);
    if (!rows.length) return;
    const numCols = rows[0].cells.length;

    const newFormats = [];
    for (let c = 0; c < numCols; c++) {
        const cells = rows.map(r => r.cells[c]).filter(Boolean);
        newFormats.push(detectColDisplayFormat(cells));
    }

    Array.from(table.tFoot.rows).forEach(row => {
        if (row.getAttribute('data-aggregate') === null) return;
        for (let c = 1; c < numCols; c++) {
            const td = row.cells[c];
            if (!td || !td.hasAttribute('data-metric')) continue;
            const val = parseFloat(td.getAttribute('data-metric'));
            if (!Number.isFinite(val)) continue;
            td.textContent = formatAggregateValue(val, newFormats[c]);
            td.setAttribute('data-col-format', newFormats[c]);
        }
    });
    syncAggregateFooterStickyHeight(table);
    colorAggregateFooterRows(table);
}

function applyAllTableAggregates() {
    document.querySelectorAll('.grid-table').forEach(t => addTableAggregates(t));
}

function applyStandardTableChrome() {
    ensureTableChrome(document);
}

// Call after the % toggle fires to re-format all aggregate footers
function refreshAllAggregateFormatting() {
    document.querySelectorAll('.grid-table').forEach(t => refreshAggregateFormatting(t));
}

function ensureAggregateFormattingObserver() {
    if (globalThis.__msAggregateFormattingObserver || !document.body || typeof MutationObserver === 'undefined') return;

    let queued = false;
    const observer = new MutationObserver(mutations => {
        for (const mutation of mutations) {
            let node = mutation.target;
            if (node && node.nodeType === 3) node = node.parentNode;
            if (!node || typeof node.closest !== 'function') continue;
            const tbody = node.closest('tbody');
            if (tbody && tbody.closest('table.grid-table')) {
                if (!queued) {
                    queued = true;
                    const run = () => {
                        queued = false;
                        refreshAllAggregateFormatting();
                    };
                    if (typeof queueMicrotask === 'function') queueMicrotask(run);
                    else Promise.resolve().then(run);
                }
                return;
            }
        }
    });

    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    globalThis.__msAggregateFormattingObserver = observer;
}
