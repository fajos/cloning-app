// TubeClone AI - Nexlev-Inspired Light SaaS Visual Studio Renderers
(function (global) {
    const PALETTES = {
        nexlev_blue: {
            name: 'Nexlev Royal',
            bg1: '#0f172a',
            bg2: '#1638C9',
            accent: '#38bdf8',
            accent2: '#84cc16',
            glow: 'rgba(22, 56, 201, 0.38)',
            text: '#f0f9ff'
        },
        stealth_gold: {
            name: 'Stealth Gold',
            bg1: '#0f172a',
            bg2: '#291d0a',
            accent: '#f59e0b',
            accent2: '#fbbf24',
            glow: 'rgba(245, 158, 11, 0.35)',
            text: '#fef3c7'
        },
        crimson_drama: {
            name: 'Crimson',
            bg1: '#18090d',
            bg2: '#3f0d19',
            accent: '#ef4444',
            accent2: '#fb923c',
            glow: 'rgba(239, 68, 68, 0.38)',
            text: '#fee2e2'
        },
        emerald_wealth: {
            name: 'Emerald',
            bg1: '#071a14',
            bg2: '#0b382a',
            accent: '#10b981',
            accent2: '#84cc16',
            glow: 'rgba(16, 185, 129, 0.35)',
            text: '#d1fae5'
        }
    };

    function esc(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function detectPaletteKey(text) {
        const t = String(text || '').toLowerCase();
        if (t.includes('gold') || t.includes('wealth') || t.includes('stoic') || t.includes('amber')) return 'stealth_gold';
        if (t.includes('crime') || t.includes('horror') || t.includes('dark') || t.includes('red') || t.includes('danger')) return 'crimson_drama';
        if (t.includes('money') || t.includes('finance') || t.includes('cash') || t.includes('real estate') || t.includes('emerald')) return 'emerald_wealth';
        return 'nexlev_blue';
    }

    function getInitials(name) {
        const words = String(name || 'TC').trim().split(/\s+/).filter(Boolean);
        if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
        return String(name || 'TC').replace(/[^a-zA-Z0-9]/g, '').substring(0, 2).toUpperCase() || 'TC';
    }

    function slugifyHandle(name) {
        const clean = String(name || 'TubeCloneChannel').replace(/[^a-zA-Z0-9]/g, '');
        return '@' + (clean || 'TubeCloneStudio');
    }

    function hashNum(str) {
        let h = 0;
        const s = String(str || '');
        for (let i = 0; i < s.length; i++) {
            h = ((h << 5) - h) + s.charCodeAt(i);
            h |= 0;
        }
        return Math.abs(h);
    }

    function buildVideoThumbSvgDataUri(title, idx) {
        const keys = ['nexlev_blue', 'emerald_wealth', 'stealth_gold', 'crimson_drama'];
        const pal = PALETTES[keys[(idx || 0) % keys.length]];
        const words = String(title || 'VIRAL VIDEO').replace(/[^\w\s$%]/g, '').trim().split(/\s+/).slice(0, 4);
        const line1 = esc((words.slice(0, 2).join(' ') || 'VIRAL TOPIC').toUpperCase());
        const line2 = esc((words.slice(2, 4).join(' ') || 'BREAKDOWN').toUpperCase());
        return 'data:image/svg+xml;utf8,' + encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">
                <defs>
                    <linearGradient id="tg" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="${pal.bg1}"/>
                        <stop offset="100%" stop-color="${pal.bg2}"/>
                    </linearGradient>
                </defs>
                <rect width="320" height="180" fill="url(#tg)"/>
                <circle cx="250" cy="90" r="65" fill="${pal.accent}" fill-opacity="0.22"/>
                <circle cx="250" cy="70" r="22" fill="#0f172a" stroke="${pal.accent2}" stroke-width="2.5"/>
                <path d="M 205 180 Q 250 105 295 180 Z" fill="#0f172a" stroke="${pal.accent}" stroke-width="2.5"/>
                <path d="M 140 112 Q 180 105 205 80" fill="none" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
                <polygon points="212,72 197,79 207,89" fill="#ef4444"/>
                <text x="18" y="82" fill="${pal.accent2}" font-family="Inter, sans-serif" font-weight="900" font-size="22">${line1}</text>
                <text x="18" y="109" fill="#ffffff" font-family="Inter, sans-serif" font-weight="900" font-size="22">${line2}</text>
                <rect x="18" y="124" width="84" height="18" rx="4" fill="#ef4444"/>
                <text x="60" y="136" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-weight="800" font-size="9">OUTLIER HIT</text>
            </svg>`
        );
    }

    // ---------------------------------------------------------
    // 1. BRAND IDENTITY STUDIO (SVG Banner + Logo + Channel Page)
    // ---------------------------------------------------------
    let brandState = {
        selectedName: '',
        paletteKey: 'nexlev_blue',
        tagline: '',
        avatarUrl: ''
    };

    function buildLogoSvg(name, paletteKey) {
        const p = PALETTES[paletteKey] || PALETTES.nexlev_blue;
        const initials = esc(getInitials(name));
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" class="w-full h-full">
            <defs>
                <linearGradient id="logoBg-${paletteKey}" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="${p.bg2}"/>
                    <stop offset="100%" stop-color="${p.bg1}"/>
                </linearGradient>
                <linearGradient id="logoRing-${paletteKey}" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="${p.accent}"/>
                    <stop offset="100%" stop-color="${p.accent2}"/>
                </linearGradient>
            </defs>
            <rect width="160" height="160" rx="80" fill="url(#logoBg-${paletteKey})"/>
            <circle cx="80" cy="80" r="68" fill="none" stroke="url(#logoRing-${paletteKey})" stroke-width="4" stroke-dasharray="18 6"/>
            <circle cx="80" cy="80" r="56" fill="${p.accent}" fill-opacity="0.14"/>
            <text x="80" y="92" text-anchor="middle" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-weight="800" font-size="44" letter-spacing="2">${initials}</text>
        </svg>`;
    }

    function buildBannerSvg(name, tagline, paletteKey) {
        const p = PALETTES[paletteKey] || PALETTES.nexlev_blue;
        const safeName = esc(name || 'New Creator Channel');
        const safeTag = esc((tagline || 'HIGH-RETENTION AI STORYTELLING & INSIGHTS').slice(0, 64));
        const seed = hashNum(name);
        const bars = Array.from({ length: 18 }, (_, i) => {
            const h = 18 + ((seed + i * 37) % 68);
            const x = 40 + i * 44;
            return `<rect x="${x}" y="${175 - h}" width="18" height="${h}" rx="4" fill="${i % 2 === 0 ? p.accent : p.accent2}" fill-opacity="0.18"/>`;
        }).join('');

        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 220" class="w-full h-full">
            <defs>
                <linearGradient id="bannerGrad-${paletteKey}" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="${p.bg1}"/>
                    <stop offset="55%" stop-color="${p.bg2}"/>
                    <stop offset="100%" stop-color="${p.bg1}"/>
                </linearGradient>
            </defs>
            <rect width="880" height="220" fill="url(#bannerGrad-${paletteKey})"/>
            ${bars}
            <rect x="220" y="52" width="440" height="116" rx="16" fill="#070a12" fill-opacity="0.72" stroke="${p.accent}" stroke-opacity="0.55" stroke-width="1.5"/>
            <text x="440" y="106" text-anchor="middle" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-weight="800" font-size="30" letter-spacing="1">${safeName}</text>
            <text x="440" y="138" text-anchor="middle" fill="${p.accent2}" font-family="JetBrains Mono, monospace" font-weight="700" font-size="12" letter-spacing="2">${safeTag.toUpperCase()}</text>
        </svg>`;
    }

    function renderBrandStudio(brief, metadata, styleDna) {
        const container = document.getElementById('brand-studio-mockup');
        if (!container) return;

        const names = Array.isArray(brief.suggested_channel_names) && brief.suggested_channel_names.length
            ? brief.suggested_channel_names
            : [metadata.author || 'Apex Narrative'];
        if (!brandState.selectedName || !names.includes(brandState.selectedName)) {
            brandState.selectedName = names[0];
            brandState.paletteKey = detectPaletteKey((brief.banner_generation_prompt || '') + ' ' + (styleDna?.niche || ''));
            brandState.tagline = styleDna?.niche || metadata.title || 'Automated Creator Blueprint';
            brandState.avatarUrl = metadata.avatar || '';
        }

        const p = PALETTES[brandState.paletteKey] || PALETTES.nexlev_blue;
        const descPreview = (brief.channel_description_variants && brief.channel_description_variants[0])
            ? brief.channel_description_variants[0]
            : 'High-retention insights, deep breakdowns, and cinematic visual storytelling.';
        const handle = slugifyHandle(brandState.selectedName);

        container.innerHTML = `
            <div class="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
                <!-- Palette Switcher Bar -->
                <div class="px-4 py-3 bg-[#EEF2FF] border-b border-[#DCE3FB] flex flex-wrap items-center justify-between gap-2">
                    <span class="text-xs font-extrabold uppercase tracking-wider text-[#1638C9] flex items-center gap-1.5">
                        <i class="fa-solid fa-wand-magic-sparkles"></i> Interactive Channel Brand Mockup
                    </span>
                    <div class="flex flex-wrap items-center gap-1.5">
                        ${Object.entries(PALETTES).map(([key, pal]) => `
                            <button type="button" onclick="window.TubeVisuals.setBrandPalette('${key}')"
                                class="px-3 py-1 rounded-lg text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${brandState.paletteKey === key ? 'border-[#1638C9] bg-white text-[#1638C9] shadow-sm' : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'}">
                                <span class="w-2.5 h-2.5 rounded-full inline-block" style="background:${pal.accent}"></span>
                                ${pal.name}
                            </button>
                        `).join('')}
                    </div>
                </div>

                <!-- Simulated YouTube Banner -->
                <div class="relative w-full aspect-[4/1] min-h-[115px] bg-slate-900 overflow-hidden">
                    ${buildBannerSvg(brandState.selectedName, brandState.tagline, brandState.paletteKey)}
                    <button type="button" onclick="window.TubeVisuals.downloadSvg('banner')"
                        class="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-xs font-bold text-slate-900 shadow cursor-pointer transition-colors">
                        <i class="fa-solid fa-download mr-1"></i> Save Banner SVG
                    </button>
                </div>

                <!-- Simulated YouTube Channel Header Row (Clean Light YouTube Studio Look) -->
                <div class="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 bg-white">
                    <div class="flex items-center gap-4">
                        <div class="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-4 border-white -mt-8 sm:-mt-10 bg-slate-900 shadow-lg flex-shrink-0">
                            ${buildLogoSvg(brandState.selectedName, brandState.paletteKey)}
                        </div>
                        <div class="space-y-1 min-w-0">
                            <div class="flex items-center gap-2 flex-wrap">
                                <h5 class="text-base sm:text-lg font-extrabold text-slate-900 truncate">${esc(brandState.selectedName)}</h5>
                                <span class="picked-ai-badge px-2.5 py-0.5 rounded-full text-xs font-bold text-slate-900">
                                    <i class="fa-solid fa-circle-check text-[#1638C9] mr-0.5"></i> Brand Preview
                                </span>
                            </div>
                            <p class="text-xs font-semibold text-slate-700 font-mono">${esc(handle)} • 0 → 100K Target • High-CPM Format</p>
                            <p class="text-[13px] text-slate-800 line-clamp-1">${esc(descPreview)}</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 flex-shrink-0">
                        <button type="button" onclick="window.TubeVisuals.downloadSvg('logo')"
                            class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold cursor-pointer transition-colors">
                            <i class="fa-solid fa-download mr-1"></i> Logo SVG
                        </button>
                        <span class="px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-bold shadow-sm">Subscribe</span>
                    </div>
                </div>

                <!-- Clickable Suggested Names Selector -->
                <div class="px-5 py-3 bg-slate-50 flex flex-wrap items-center gap-2">
                    <span class="text-xs font-extrabold uppercase tracking-wider text-slate-700 mr-1">Preview Name:</span>
                    ${names.map(n => `
                        <button type="button" onclick="window.TubeVisuals.setBrandName('${encodeURIComponent(String(n))}')"
                            class="px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${brandState.selectedName === n ? 'bg-[#1638C9] border-[#1638C9] text-white' : 'bg-white border-slate-300 text-slate-800 hover:border-slate-400'}">
                            ${esc(n)}
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // ---------------------------------------------------------
    // 2. STYLE DNA TELEMETRY + RETENTION CURVE + CHAPTER TIMELINE
    // ---------------------------------------------------------
    let scriptViewMode = 'chapters';
    let teleprompterTimer = null;

    function parseScriptChapters(fullScript) {
        const text = String(fullScript || '');
        const regex = /\[(\d{1,2}:\d{2}(?:\s*-\s*\d{1,2}:\d{2})?[^\]]*)\]/g;
        const matches = [...text.matchAll(regex)];
        if (matches.length === 0) {
            const paras = text.split(/\n{2,}/).filter(p => p.trim());
            return (paras.length ? paras : [text]).map((p, i) => ({
                label: i === 0 ? 'Opening Hook' : `Section ${i + 1}`,
                body: p.trim(),
                words: p.trim().split(/\s+/).filter(Boolean).length
            }));
        }
        const chapters = [];
        for (let i = 0; i < matches.length; i++) {
            const m = matches[i];
            const start = m.index + m[0].length;
            const end = i + 1 < matches.length ? matches[i + 1].index : text.length;
            const body = text.slice(start, end).trim();
            chapters.push({
                label: m[1].trim(),
                body: body || '(Visual / transition beat)',
                words: body.split(/\s+/).filter(Boolean).length
            });
        }
        return chapters;
    }

    function highlightScriptCues(text) {
        const escaped = esc(text);
        return escaped.replace(/\[([^\]]+)\]/g, (_, inner) =>
            `<span class="inline-flex items-center gap-1 px-2 py-0.5 mx-0.5 my-0.5 rounded-md bg-[#EEF2FF] text-[#1638C9] border border-[#C7D2FE] font-mono text-[11px] font-bold"><i class="fa-solid fa-clapperboard text-[9px]"></i> ${inner}</span>`
        );
    }

    function buildRetentionCurveSvg() {
        const pts = [
            { x: 40, y: 26, label: '0:00 Hook', val: '96%' },
            { x: 145, y: 46, label: 'Context', val: '82%' },
            { x: 260, y: 58, label: 'Deep Dive', val: '74%' },
            { x: 375, y: 42, label: 'Plot Twist', val: '79%' },
            { x: 485, y: 54, label: 'Playbook', val: '71%' },
            { x: 580, y: 70, label: 'CTA Outro', val: '62%' }
        ];
        const pathD = pts.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(' ');
        const areaD = `${pathD} L 580 120 L 40 120 Z`;

        return `<svg viewBox="0 0 620 148" class="w-full h-36">
            <defs>
                <linearGradient id="retGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#1638C9" stop-opacity="0.28"/>
                    <stop offset="100%" stop-color="#1638C9" stop-opacity="0.02"/>
                </linearGradient>
                <linearGradient id="retLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#1638C9"/>
                    <stop offset="55%" stop-color="#0EA5E9"/>
                    <stop offset="100%" stop-color="#84CC16"/>
                </linearGradient>
            </defs>
            <g stroke="#E2E8F0" stroke-width="1" stroke-dasharray="4 4">
                <line x1="40" y1="30" x2="590" y2="30"/>
                <line x1="40" y1="60" x2="590" y2="60"/>
                <line x1="40" y1="90" x2="590" y2="90"/>
                <line x1="40" y1="120" x2="590" y2="120"/>
            </g>
            <text x="8" y="34" fill="#334155" font-size="11" font-weight="600" font-family="monospace">100%</text>
            <text x="14" y="64" fill="#334155" font-size="11" font-weight="600" font-family="monospace">75%</text>
            <text x="14" y="94" fill="#334155" font-size="11" font-weight="600" font-family="monospace">50%</text>
            <path d="${areaD}" fill="url(#retGrad)"/>
            <path d="${pathD}" fill="none" stroke="url(#retLine)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
            ${pts.map(p => `
                <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#FFFFFF" stroke="#1638C9" stroke-width="2.5"/>
                <text x="${p.x}" y="${p.y - 10}" text-anchor="middle" fill="#0F172A" font-size="11" font-weight="bold" font-family="monospace">${p.val}</text>
                <text x="${p.x}" y="139" text-anchor="middle" fill="#334155" font-size="11" font-weight="600" font-family="Inter, sans-serif">${p.label}</text>
            `).join('')}
        </svg>`;
    }

    function renderStyleDnaVisuals(styleDna, scriptObj) {
        const dnaContainer = document.getElementById('res-style-dna-visuals');
        const scriptVisualContainer = document.getElementById('res-script-visual-container');
        const fullScript = scriptObj.full_script || scriptObj.script || '';
        const chapters = parseScriptChapters(fullScript);
        const totalWords = chapters.reduce((acc, c) => acc + c.words, 0) || fullScript.split(/\s+/).filter(Boolean).length;

        const wpsRaw = parseFloat(String(styleDna.words_per_second || '2.5').replace(/[^0-9.]/g, '')) || 2.5;
        const wpsPct = Math.min(100, Math.max(20, (wpsRaw / 4.0) * 100));
        const estMinutes = Math.max(1, Math.round((totalWords / (wpsRaw * 60)) * 10) / 10);

        if (dnaContainer) {
            dnaContainer.innerHTML = `
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div class="lg:col-span-5 grid grid-cols-2 gap-3">
                        <div class="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1.5">
                            <span class="text-xs font-extrabold uppercase text-[#1638C9]">Speaking Pace</span>
                            <div class="text-xl font-extrabold text-slate-900">${esc(wpsRaw)} <span class="text-xs font-semibold text-slate-700">words/sec</span></div>
                            <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div class="h-full bg-gradient-to-r from-[#1638C9] to-[#84CC16] rounded-full" style="width:${wpsPct}%"></div>
                            </div>
                        </div>
                        <div class="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1.5">
                            <span class="text-xs font-extrabold uppercase text-emerald-800">Script Volume</span>
                            <div class="text-xl font-extrabold text-slate-900">${totalWords.toLocaleString()} <span class="text-xs font-semibold text-slate-700">words</span></div>
                            <div class="text-xs text-emerald-700 font-bold">~${estMinutes} min spoken runtime</div>
                        </div>
                        <div class="col-span-2 p-3.5 rounded-xl bg-white border border-slate-200 space-y-2">
                            <span class="text-xs font-extrabold uppercase text-slate-700 block">Style DNA Matrix</span>
                            <div class="flex flex-wrap gap-1.5">
                                ${styleDna.niche ? `<span class="px-3 py-1 rounded-full bg-[#EEF2FF] text-[#1638C9] border border-[#C7D2FE] text-xs font-bold"><i class="fa-solid fa-bullseye mr-1"></i>${esc(styleDna.niche)}</span>` : ''}
                                ${styleDna.tone ? `<span class="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold"><i class="fa-solid fa-sliders mr-1"></i>${esc(styleDna.tone)}</span>` : ''}
                                ${styleDna.emotional_triggers ? `<span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold"><i class="fa-solid fa-heart-pulse mr-1"></i>${esc(styleDna.emotional_triggers)}</span>` : ''}
                            </div>
                        </div>
                    </div>

                    <div class="lg:col-span-7 p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <span class="text-xs font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                                <i class="fa-solid fa-chart-area text-[#1638C9]"></i> Predicted Retention &amp; Curiosity Gap Curve
                            </span>
                            <span class="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                                Re-Hook Pacing Active
                            </span>
                        </div>
                        ${buildRetentionCurveSvg()}
                    </div>
                </div>
            `;
        }

        if (scriptVisualContainer) {
            const chapterColors = [
                'from-[#1638C9] to-sky-500',
                'from-sky-500 to-cyan-500',
                'from-emerald-500 to-[#84CC16]',
                'from-indigo-600 to-blue-500',
                'from-amber-500 to-orange-500'
            ];
            const timelineHtml = `
                <div class="space-y-1.5">
                    <div class="flex items-center justify-between text-xs text-slate-700 uppercase font-bold">
                        <span>Chapter Pacing Timeline (${chapters.length} Segments)</span>
                        <span>${totalWords.toLocaleString()} Words Total</span>
                    </div>
                    <div class="flex w-full h-3 rounded-full overflow-hidden bg-slate-100 border border-slate-200 gap-0.5 p-0.5">
                        ${chapters.map((c, idx) => {
                            const pct = Math.max(8, Math.round((c.words / Math.max(1, totalWords)) * 100));
                            return `<div title="${esc(c.label)} (${c.words} words)" class="h-full rounded-full bg-gradient-to-r ${chapterColors[idx % chapterColors.length]}" style="width:${pct}%"></div>`;
                        }).join('')}
                    </div>
                </div>
            `;

            const cardsHtml = chapters.map((c, idx) => `
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#1638C9]/40 transition-all space-y-2">
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2">
                            <span class="w-6 h-6 rounded-lg bg-gradient-to-br ${chapterColors[idx % chapterColors.length]} text-white text-xs font-bold flex items-center justify-center">${idx + 1}</span>
                            <span class="text-sm font-extrabold text-slate-900">${esc(c.label)}</span>
                        </div>
                        <span class="text-xs font-mono px-2.5 py-0.5 rounded-md bg-white text-slate-800 border border-slate-300 font-bold">${c.words} words</span>
                    </div>
                    <div class="text-[13px] sm:text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">${highlightScriptCues(c.body)}</div>
                </div>
            `).join('');

            const teleprompterHtml = `
                <div class="rounded-xl bg-slate-950 border border-slate-800 p-5 space-y-4">
                    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                        <span class="text-xs font-bold text-sky-300 uppercase tracking-wider"><i class="fa-solid fa-display mr-1.5"></i>Studio Teleprompter Reader</span>
                        <div class="flex items-center gap-2">
                            <button type="button" onclick="window.TubeVisuals.toggleTeleprompterScroll()" id="tp-play-btn" class="px-3 py-1 rounded-lg bg-[#1638C9] hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">
                                <i class="fa-solid fa-play mr-1"></i> Auto-Scroll
                            </button>
                            <button type="button" onclick="window.TubeVisuals.resetTeleprompter()" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer">
                                Reset
                            </button>
                        </div>
                    </div>
                    <div id="teleprompter-viewport" class="h-80 overflow-y-auto px-4 sm:px-10 py-6 text-center space-y-6 scroll-smooth">
                        ${chapters.map(c => `
                            <div class="space-y-2">
                                <div class="text-[11px] font-mono uppercase tracking-widest text-[#84CC16]">[ ${esc(c.label)} ]</div>
                                <p class="text-lg sm:text-2xl font-semibold text-white leading-relaxed">${esc(c.body)}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;

            scriptVisualContainer.innerHTML = `
                <div class="flex flex-wrap items-center justify-between gap-2 pb-2">
                    <div class="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                        <button type="button" onclick="window.TubeVisuals.setScriptMode('chapters')" class="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${scriptViewMode === 'chapters' ? 'bg-white text-[#1638C9] shadow-sm' : 'text-slate-600 hover:text-slate-900'}">
                            <i class="fa-solid fa-layer-group mr-1"></i> Visual Chapters
                        </button>
                        <button type="button" onclick="window.TubeVisuals.setScriptMode('teleprompter')" class="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${scriptViewMode === 'teleprompter' ? 'bg-white text-[#1638C9] shadow-sm' : 'text-slate-600 hover:text-slate-900'}">
                            <i class="fa-solid fa-tv mr-1"></i> Teleprompter
                        </button>
                        <button type="button" onclick="window.TubeVisuals.setScriptMode('raw')" class="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${scriptViewMode === 'raw' ? 'bg-white text-[#1638C9] shadow-sm' : 'text-slate-600 hover:text-slate-900'}">
                            <i class="fa-solid fa-code mr-1"></i> Raw Script
                        </button>
                    </div>
                </div>
                ${timelineHtml}
                <div class="${scriptViewMode === 'chapters' ? 'space-y-3 pt-2' : 'hidden'}">${cardsHtml}</div>
                <div class="${scriptViewMode === 'teleprompter' ? 'pt-2' : 'hidden'}">${teleprompterHtml}</div>
                <div class="${scriptViewMode === 'raw' ? 'pt-2' : 'hidden'}">
                    <div class="bg-slate-950 p-4 sm:p-5 rounded-xl border border-slate-800 overflow-x-auto">
                        <pre class="text-xs sm:text-sm text-slate-100 whitespace-pre-wrap font-mono leading-relaxed">${esc(fullScript)}</pre>
                    </div>
                </div>
            `;
        }
    }

    // ---------------------------------------------------------
    // 3. VISUAL STORYBOARD STUDIO (BEAT PROMPTS)
    // ---------------------------------------------------------
    let storyboardAspect = '16:9';

    function getMotionBadge(motionPrompt) {
        const m = String(motionPrompt || '').toLowerCase();
        if (m.includes('zoom in') || m.includes('push')) return { icon: 'fa-magnifying-glass-plus', label: 'PUSH IN' };
        if (m.includes('zoom out') || m.includes('pull')) return { icon: 'fa-magnifying-glass-minus', label: 'PULL BACK' };
        if (m.includes('pan left')) return { icon: 'fa-arrow-left', label: 'PAN LEFT' };
        if (m.includes('pan right') || m.includes('pan')) return { icon: 'fa-arrow-right', label: 'PAN RIGHT' };
        if (m.includes('drone') || m.includes('aerial') || m.includes('rise') || m.includes('tilt up')) return { icon: 'fa-arrow-up', label: 'CRANE UP' };
        if (m.includes('orbit') || m.includes('rotate')) return { icon: 'fa-arrows-rotate', label: 'ORBIT' };
        return { icon: 'fa-film', label: 'CINEMATIC' };
    }

    function buildBeatSceneSvg(sc, idx) {
        const palKey = detectPaletteKey(`${sc.lighting || ''} ${sc.mood || ''} ${sc.image_prompt || ''}`);
        const p = PALETTES[palKey];
        const angle = String(sc.camera_angle || 'Wide').toLowerCase();
        const isPortrait = storyboardAspect === '9:16';
        const w = isPortrait ? 240 : 360;
        const h = isPortrait ? 340 : 202;

        let sceneGlyph = '';
        if (angle.includes('close') || angle.includes('portrait')) {
            sceneGlyph = `
                <circle cx="${w / 2}" cy="${h * 0.42}" r="${Math.min(w, h) * 0.16}" fill="${p.accent}" fill-opacity="0.22" stroke="${p.accent2}" stroke-width="1.5"/>
                <path d="M ${w * 0.25} ${h * 0.92} Q ${w / 2} ${h * 0.56} ${w * 0.75} ${h * 0.92} Z" fill="${p.accent}" fill-opacity="0.18" stroke="${p.accent}" stroke-opacity="0.5" stroke-width="1.5"/>
            `;
        } else if (angle.includes('drone') || angle.includes('aerial') || angle.includes('high')) {
            sceneGlyph = `
                <polygon points="${w * 0.15},${h * 0.78} ${w * 0.42},${h * 0.45} ${w * 0.85},${h * 0.78}" fill="${p.accent}" fill-opacity="0.18" stroke="${p.accent2}" stroke-width="1.3"/>
                <polygon points="${w * 0.35},${h * 0.82} ${w * 0.62},${h * 0.50} ${w * 0.92},${h * 0.82}" fill="${p.accent2}" fill-opacity="0.14" stroke="${p.accent}" stroke-width="1.1"/>
                <circle cx="${w * 0.72}" cy="${h * 0.28}" r="18" fill="${p.accent2}" fill-opacity="0.28"/>
            `;
        } else {
            sceneGlyph = `
                <rect x="${w * 0.14}" y="${h * 0.34}" width="${w * 0.22}" height="${h * 0.50}" rx="4" fill="${p.accent}" fill-opacity="0.16" stroke="${p.accent}" stroke-opacity="0.45"/>
                <rect x="${w * 0.40}" y="${h * 0.24}" width="${w * 0.24}" height="${h * 0.60}" rx="4" fill="${p.accent2}" fill-opacity="0.20" stroke="${p.accent2}" stroke-opacity="0.55"/>
                <rect x="${w * 0.68}" y="${h * 0.42}" width="${w * 0.18}" height="${h * 0.42}" rx="4" fill="${p.accent}" fill-opacity="0.14" stroke="${p.accent}" stroke-opacity="0.35"/>
            `;
        }

        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" class="w-full h-full">
            <defs>
                <linearGradient id="beatBg-${idx}" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="${p.bg1}"/>
                    <stop offset="100%" stop-color="${p.bg2}"/>
                </linearGradient>
            </defs>
            <rect width="${w}" height="${h}" fill="url(#beatBg-${idx})"/>
            ${sceneGlyph}
            <g stroke="#ffffff" stroke-opacity="0.12" stroke-width="0.8">
                <line x1="${w / 3}" y1="0" x2="${w / 3}" y2="${h}"/>
                <line x1="${(w * 2) / 3}" y1="0" x2="${(w * 2) / 3}" y2="${h}"/>
                <line x1="0" y1="${h / 3}" x2="${w}" y2="${h / 3}"/>
                <line x1="0" y1="${(h * 2) / 3}" x2="${w}" y2="${(h * 2) / 3}"/>
            </g>
            <g stroke="${p.accent2}" stroke-opacity="0.75" stroke-width="1.8" fill="none">
                <path d="M 10 22 L 10 10 L 22 10"/>
                <path d="M ${w - 22} 10 L ${w - 10} 10 L ${w - 10} 22"/>
                <path d="M 10 ${h - 22} L 10 ${h - 10} L 22 ${h - 10}"/>
                <path d="M ${w - 22} ${h - 10} L ${w - 10} ${h - 10} L ${w - 10} ${h - 22}"/>
            </g>
        </svg>`;
    }

    function renderStoryboardStudio(visuals) {
        const container = document.getElementById('res-visuals-container');
        if (!container) return;

        if (!Array.isArray(visuals) || visuals.length === 0) {
            container.innerHTML = '<p class="text-xs text-slate-500 p-4">No storyboard beats available.</p>';
            return;
        }

        const isPortrait = storyboardAspect === '9:16';
        const gridCols = isPortrait ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 md:grid-cols-2';

        container.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2 pb-2">
                <span class="text-[13px] text-slate-800 font-extrabold">${visuals.length} Visual Storyboard Shots Ready</span>
                <div class="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                    <button type="button" onclick="window.TubeVisuals.setStoryboardAspect('16:9')" class="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${!isPortrait ? 'bg-white text-[#1638C9] shadow-sm' : 'text-slate-700 hover:text-slate-900'}">
                        <i class="fa-solid fa-tv mr-1"></i> 16:9 Landscape
                    </button>
                    <button type="button" onclick="window.TubeVisuals.setStoryboardAspect('9:16')" class="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${isPortrait ? 'bg-white text-[#1638C9] shadow-sm' : 'text-slate-700 hover:text-slate-900'}">
                        <i class="fa-solid fa-mobile-screen mr-1"></i> 9:16 Shorts
                    </button>
                </div>
            </div>
            <div class="grid ${gridCols} gap-4">
                ${visuals.map((sc, idx) => {
                    const segText = sc.script_segment || sc.section_name || `Beat #${sc.beat_num || idx + 1}`;
                    const imgPrompt = sc.image_prompt || sc.ai_image_prompt || 'Visual scene prompt';
                    const vidPrompt = sc.video_motion_prompt || 'Smooth cinematic push-in';
                    const camera = sc.camera_angle || 'Wide';
                    const lighting = sc.lighting || 'Cinematic';
                    const mood = sc.mood || 'Engaging';
                    const motion = getMotionBadge(vidPrompt);
                    const encodedImg = encodeURIComponent(String(imgPrompt));

                    return `
                        <div class="rounded-2xl bg-white border border-slate-200 hover:border-[#1638C9]/50 shadow-sm transition-all overflow-hidden flex flex-col justify-between">
                            <div class="relative w-full ${isPortrait ? 'aspect-[9/12] max-h-72 mx-auto' : 'aspect-video'} bg-slate-900 overflow-hidden border-b border-slate-200">
                                ${buildBeatSceneSvg(sc, idx)}
                                <div class="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                                    <span class="px-2 py-0.5 rounded-md bg-slate-950/85 text-[11px] font-bold text-sky-300 font-mono">
                                        SHOT #${String(sc.beat_num || idx + 1).padStart(2, '0')}
                                    </span>
                                    <span class="px-2 py-0.5 rounded-md bg-slate-950/85 text-[11px] font-semibold text-white">
                                        <i class="fa-solid fa-camera mr-1 text-amber-400"></i>${esc(camera)}
                                    </span>
                                </div>
                                <div class="absolute top-2.5 right-2.5">
                                    <span class="px-2 py-0.5 rounded-md bg-[#1638C9] text-[11px] font-bold text-white flex items-center gap-1 shadow">
                                        <i class="fa-solid ${motion.icon}"></i> ${motion.label}
                                    </span>
                                </div>
                                <div class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent p-3 pt-8">
                                    <p class="text-xs font-semibold text-white line-clamp-2 leading-snug">${esc(segText)}</p>
                                </div>
                            </div>

                            <div class="p-4 space-y-2.5">
                                <div class="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                                    <span class="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">💡 ${esc(lighting)}</span>
                                    <span class="px-2.5 py-0.5 rounded-full bg-[#EEF2FF] text-[#1638C9] border border-[#C7D2FE]">🎭 ${esc(mood)}</span>
                                </div>
                                <p class="text-[13px] text-slate-800 leading-relaxed line-clamp-2"><span class="text-slate-900 font-extrabold">Scene:</span> ${esc(imgPrompt)}</p>
                                <p class="text-[13px] text-[#1638C9] font-medium leading-relaxed line-clamp-1"><span class="font-extrabold">Motion:</span> ${esc(vidPrompt)}</p>
                                <div class="pt-1 flex items-center justify-between gap-2">
                                    <span class="text-xs font-mono font-semibold text-slate-600 truncate">${esc(sc.action || 'Runway / Midjourney Ready')}</span>
                                    <button type="button" onclick="copyEncoded('${encodedImg}')" class="px-3 py-1.5 bg-slate-100 hover:bg-[#1638C9] text-slate-800 hover:text-white rounded-lg text-xs font-bold flex-shrink-0 cursor-pointer transition-colors">
                                        <i class="fa-regular fa-copy mr-1"></i> Copy Prompt
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    // ---------------------------------------------------------
    // 4. INTERACTIVE YOUTUBE THUMBNAIL STUDIO
    // ---------------------------------------------------------
    let thumbState = {
        index: 0,
        customOverlay: null,
        styleKey: 'nexlev_blue'
    };

    function renderThumbnailStudio(thumbs, metadata, titles) {
        const container = document.getElementById('thumbnail-studio-container');
        if (!container) return;

        const list = Array.isArray(thumbs) && thumbs.length ? thumbs : [{
            title: 'Primary Concept',
            visual_concept: 'Dramatic high-contrast focal subject with bold arrow and curiosity framing',
            text_overlay: 'SILENT WEALTH',
            emotion_trigger: 'Curiosity Gap',
            midjourney_prompt: 'High contrast YouTube thumbnail, dramatic rim lighting'
        }];

        if (thumbState.index >= list.length) thumbState.index = 0;
        const active = list[thumbState.index];
        const overlayText = thumbState.customOverlay !== null
            ? thumbState.customOverlay
            : (active.text_overlay || 'SECRET STRATEGY');
        const p = PALETTES[thumbState.styleKey] || PALETTES.nexlev_blue;
        const previewTitle = (Array.isArray(titles) && titles[thumbState.index])
            ? titles[thumbState.index]
            : (active.title || metadata.title || 'How Silent Habits Quietly Outperform Everyone');
        const authorName = metadata.author || 'TubeClone Creator';

        container.innerHTML = `
            <div class="space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-3">
                    <div class="flex flex-wrap items-center gap-1.5">
                        ${list.map((t, i) => `
                            <button type="button" onclick="window.TubeVisuals.setThumbIndex(${i})"
                                class="px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${thumbState.index === i ? 'bg-[#1638C9] border-[#1638C9] text-white' : 'bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100'}">
                                Concept #${i + 1}
                            </button>
                        `).join('')}
                    </div>
                    <div class="flex flex-wrap items-center gap-1.5">
                        ${Object.entries(PALETTES).map(([key, pal]) => `
                            <button type="button" onclick="window.TubeVisuals.setThumbStyle('${key}')"
                                class="px-3 py-1 rounded-lg text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${thumbState.styleKey === key ? 'border-[#1638C9] bg-[#EEF2FF] text-[#1638C9]' : 'border-slate-300 bg-white text-slate-800'}">
                                <span class="w-2.5 h-2.5 rounded-full" style="background:${pal.accent}"></span>${pal.name}
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <!-- Simulated Clean YouTube Feed Card -->
                    <div class="lg:col-span-7 bg-white rounded-2xl p-4 border border-slate-200 space-y-3 shadow-sm">
                        <div class="relative w-full aspect-video rounded-xl overflow-hidden border border-slate-200" style="background: radial-gradient(circle at 72% 45%, ${p.glow}, ${p.bg1} 70%), linear-gradient(135deg, ${p.bg1}, ${p.bg2});">
                            <svg viewBox="0 0 640 360" class="absolute inset-0 w-full h-full">
                                <circle cx="480" cy="175" r="145" fill="${p.accent}" fill-opacity="0.16"/>
                                <circle cx="480" cy="175" r="98" fill="${p.accent2}" fill-opacity="0.20"/>
                                <circle cx="480" cy="135" r="46" fill="#0f172a" stroke="${p.accent2}" stroke-width="3"/>
                                <path d="M 385 360 Q 480 205 575 360 Z" fill="#0f172a" stroke="${p.accent}" stroke-width="3"/>
                                <path d="M 290 220 Q 355 210 405 155" fill="none" stroke="#ef4444" stroke-width="6" stroke-linecap="round"/>
                                <polygon points="415,143 392,152 407,168" fill="#ef4444"/>
                            </svg>

                            <div class="relative z-10 h-full w-3/5 p-5 sm:p-6 flex flex-col justify-center">
                                <span class="inline-block self-start px-2.5 py-0.5 mb-2 rounded text-xs font-extrabold uppercase tracking-wider bg-red-600 text-white shadow">
                                    ${esc(active.emotion_trigger || 'VIRAL HOOK')}
                                </span>
                                <div id="thumb-live-overlay-text" class="text-2xl sm:text-3xl font-black uppercase leading-none tracking-tight text-white" style="text-shadow: 0 3px 0 #000, 0 6px 18px rgba(0,0,0,0.9); color: ${p.accent2};">
                                    ${esc(overlayText)}
                                </div>
                            </div>

                            <span class="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/85 text-white font-mono text-xs font-bold">09:42</span>
                        </div>

                        <div class="flex items-start gap-3 px-1">
                            <div class="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 border border-slate-200">
                                ${buildLogoSvg(authorName, thumbState.styleKey)}
                            </div>
                            <div class="min-w-0 flex-1 space-y-0.5">
                                <div class="text-sm sm:text-base font-extrabold text-slate-900 line-clamp-2 leading-snug">${esc(previewTitle)}</div>
                                <div class="text-xs font-semibold text-slate-700">${esc(authorName)} • 482K views • 2 days ago</div>
                            </div>
                        </div>
                    </div>

                    <!-- Live Customizer & Prompt Details -->
                    <div class="lg:col-span-5 space-y-3 text-[13px]">
                        <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                            <label class="text-xs font-extrabold uppercase text-[#1638C9] block">Live Edit Thumbnail Text Overlay</label>
                            <input type="text" value="${esc(overlayText)}" oninput="window.TubeVisuals.setThumbOverlayText(this.value)"
                                class="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg text-sm font-bold text-slate-900 focus:outline-none focus:border-[#1638C9]"
                                placeholder="Type 2-4 punchy words...">
                        </div>
                        <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                            <span class="text-xs font-extrabold uppercase text-slate-700">Visual Layout Concept</span>
                            <p class="text-slate-800 leading-relaxed font-medium">${esc(active.visual_concept || active.visual_description || 'N/A')}</p>
                        </div>
                        <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                            <div class="flex items-center justify-between">
                                <span class="text-xs font-extrabold uppercase text-[#1638C9]">Midjourney / Image Prompt</span>
                                <button type="button" onclick="copyEncoded('${encodeURIComponent(String(active.midjourney_prompt || active.ai_image_prompt || ''))}')"
                                    class="px-2.5 py-1 bg-white hover:bg-[#1638C9] text-slate-800 hover:text-white border border-slate-300 rounded text-xs font-bold cursor-pointer">
                                    <i class="fa-regular fa-copy mr-1"></i> Copy
                                </button>
                            </div>
                            <p class="font-mono text-xs text-slate-800 leading-relaxed">${esc(active.midjourney_prompt || active.ai_image_prompt || 'N/A')}</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // ---------------------------------------------------------
    // 5. WATCH PAGE SEO PREVIEW
    // ---------------------------------------------------------
    function renderWatchPageSeoPreview(seo, titles, metadata) {
        const container = document.getElementById('res-seo-preview');
        if (!container) return;
        const sampleTitle = (Array.isArray(titles) && titles[0]) ? titles[0] : (metadata.title || 'Video Title Preview');
        const tags = Array.isArray(seo.tags) ? seo.tags : [];
        const hashtags = Array.isArray(seo.hashtags) ? seo.hashtags : [];
        const tagScore = Math.min(100, 45 + tags.length * 6);

        container.innerHTML = `
            <div class="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-sm">
                <div class="flex items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                    <span class="text-xs font-extrabold uppercase tracking-wider text-slate-900"><i class="fa-brands fa-youtube text-red-500 mr-1.5"></i>YouTube Watch Page Preview</span>
                    <div class="flex items-center gap-2">
                        <span class="text-xs text-slate-700 font-bold">SEO Tag Density:</span>
                        <div class="w-24 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                            <div class="h-full bg-emerald-500 rounded-full" style="width:${tagScore}%"></div>
                        </div>
                        <span class="text-xs font-extrabold text-emerald-800">${tagScore}/100</span>
                    </div>
                </div>
                <div class="space-y-1">
                    <div class="text-base sm:text-lg font-extrabold text-slate-900">${esc(sampleTitle)}</div>
                    <div class="flex flex-wrap items-center gap-2 text-[13px] text-[#1638C9] font-bold">
                        ${hashtags.slice(0, 4).map(h => `<span>${esc(h)}</span>`).join(' ')}
                    </div>
                </div>
                <div class="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-slate-100">
                    <div class="flex items-center gap-2.5">
                        <div class="w-9 h-9 rounded-full overflow-hidden border border-slate-200">${buildLogoSvg(metadata.author || 'Creator', 'emerald_wealth')}</div>
                        <div>
                            <div class="text-[13px] font-bold text-slate-900">${esc(metadata.author || 'Channel Name')}</div>
                            <div class="text-xs font-semibold text-slate-600">Creator Studio Preview</div>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 text-xs font-bold">
                        <span class="px-3 py-1.5 rounded-full bg-slate-100 text-slate-800"><i class="fa-regular fa-thumbs-up mr-1"></i> 24K</span>
                        <span class="px-3 py-1.5 rounded-full bg-slate-100 text-slate-800"><i class="fa-solid fa-share mr-1"></i> Share</span>
                    </div>
                </div>
            </div>
        `;
    }

    // ---------------------------------------------------------
    // 6. MONETIZATION & INTERACTIVE REVENUE SIMULATOR
    // ---------------------------------------------------------
    let simViews = 500000;

    function formatMoney(v) {
        if (v >= 1000000) return `$${(v / 1000000).toFixed(2)}M`;
        if (v >= 1000) return `$${(v / 1000).toFixed(1)}K`;
        return `$${Math.round(v)}`;
    }

    function renderRevenueSimulator(metadata) {
        const container = document.getElementById('res-revenue-simulator');
        if (!container) return;

        const cpmRangeStr = metadata?.estimated_earnings?.cpm_rpm_range || '$15 - $32 RPM';
        const nums = cpmRangeStr.match(/\d+/g)?.map(Number) || [15, 32];
        const rpmLow = nums[0] || 12;
        const rpmHigh = nums[1] || rpmLow + 15;
        const rpmMid = Math.round((rpmLow + rpmHigh) / 2);

        const tiers = [
            { label: 'Conservative', rpm: rpmLow, color: '#0EA5E9', rev: (simViews / 1000) * rpmLow },
            { label: 'Target Niche', rpm: rpmMid, color: '#1638C9', rev: (simViews / 1000) * rpmMid },
            { label: 'Top Q4 / Sponsors', rpm: rpmHigh, color: '#10B981', rev: (simViews / 1000) * rpmHigh }
        ];
        const maxRev = Math.max(1, tiers[2].rev);

        container.innerHTML = `
            <div class="nexlev-card rounded-2xl p-5 space-y-5">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#1638C9] flex items-center gap-1.5">
                            <i class="fa-solid fa-chart-column"></i> RPM Predictor &amp; Revenue Simulator
                        </h4>
                        <p class="text-[13px] font-medium text-slate-700">Drag the view milestone slider to visualize projected AdSense earnings (${esc(cpmRangeStr)})</p>
                    </div>
                    <div class="px-3.5 py-2 rounded-xl bg-[#EEF2FF] border border-[#C7D2FE] text-right">
                        <div class="text-xs text-[#1638C9] uppercase font-bold">Simulated Monthly Views</div>
                        <div class="text-lg font-extrabold text-slate-900 font-mono">${simViews.toLocaleString()}</div>
                    </div>
                </div>

                <div class="space-y-1">
                    <input type="range" min="50000" max="5000000" step="50000" value="${simViews}"
                        oninput="window.TubeVisuals.setSimViews(Number(this.value))"
                        class="w-full accent-[#1638C9] cursor-pointer">
                    <div class="flex justify-between text-xs font-mono font-semibold text-slate-700">
                        <span>50K views</span><span>1M views</span><span>2.5M views</span><span>5M views</span>
                    </div>
                </div>

                <div class="grid grid-cols-3 gap-4 items-end h-44 pt-4 px-2 bg-slate-50 rounded-xl border border-slate-200 p-4">
                    ${tiers.map(t => {
                        const pct = Math.max(18, Math.round((t.rev / maxRev) * 100));
                        return `
                            <div class="flex flex-col items-center justify-end h-full gap-1.5">
                                <div class="text-sm sm:text-base font-extrabold text-slate-900 font-mono">${formatMoney(t.rev)}</div>
                                <div class="w-full max-w-[72px] rounded-t-lg transition-all duration-300" style="height:${pct}%; background: linear-gradient(180deg, ${t.color}, ${t.color}AA);"></div>
                                <div class="text-center">
                                    <div class="text-xs font-extrabold text-slate-900">${t.label}</div>
                                    <div class="text-xs font-semibold text-slate-700 font-mono">$${t.rpm} RPM</div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    // ---------------------------------------------------------
    // 7. BUILT-IN VISUAL SAMPLE DATA
    // ---------------------------------------------------------
    const SAMPLE_THUMB_URI = buildVideoThumbSvgDataUri('4 Silent Wealth Habits', 2);

    const SAMPLE_RESULT = {
        success: true,
        platform: 'Interactive Visual Demo',
        video_metadata: {
            title: 'Why 4 Silent Wealth Habits Outperform High Income',
            author: '@StealthWealthLab',
            thumbnail: SAMPLE_THUMB_URI,
            view_count: 640000,
            estimated_earnings: {
                cpm_rpm_range: '$24 - $42 RPM',
                earnings_formatted: '$15.4K - $26.9K'
            }
        },
        transcript_status: { word_count: 1680, status: 'Visual Demo Loaded' },
        data: {
            stage2_branding_brief: {
                suggested_channel_names: ['Silent Capital', 'Stealth Ledger', 'Quiet Compound', 'Vault Psychology', 'Apex Wealth Lab'],
                channel_description_variants: [
                    'Deconstructing quiet wealth habits, asymmetric investing, and behavioral finance through cinematic essays.',
                    'Weekly high-signal breakdowns of how silent millionaires structure cashflow, tax efficiency, and focus.'
                ],
                logo_generation_prompt: 'Minimalist gold geometric vault emblem on obsidian dark background, luxury fintech vector icon',
                banner_generation_prompt: 'Dark obsidian financial war room, warm gold rim lighting, minimalist stock geometry, cinematic widescreen'
            },
            stage4_topic_and_ideas: [
                'Why 4 Silent Habits Quietly Build Wealth Faster Than High Income',
                'The Stealth Wealth Blueprint: Living Rich Without Looking Rich',
                '3 Psychological Money Traps Keeping Smart Earners Broke',
                'How Quiet Compounding Beats Hustle Culture Every Single Decade',
                'What Happens When You Automate 40% of Every Paycheck'
            ],
            stage5_style_dna: {
                niche: 'Stealth Wealth & Financial Psychology',
                target_audience: 'Ambitious 24-45 professionals seeking financial independence',
                hook_style: 'Contrarian curiosity gap opening in the first 3 seconds with sharp visual contrast.',
                script_flow: 'Hook -> Core Contrast -> Case Study -> Counter-Intuitive Twist -> Playbook -> Outro',
                sentence_rhythm: 'Crisp punchy sentences alternating with rhythmic storytelling cadence',
                tone: 'Calm Authority & Cinematic Curiosity',
                curiosity_gaps: 'Open loops every 45 seconds before each chapter transition',
                emotional_triggers: 'Financial relief, quiet confidence, urgency',
                retention_techniques: 'Pattern-interrupt B-roll every 4 seconds + visual number callouts',
                words_per_second: '2.6',
                target_word_count: '1,650 words'
            },
            stage6_script: {
                hook: 'Most people earning $200,000 a year are secretly one missed paycheck away from panic—while quiet earners on half that income retire 15 years early.',
                full_script: `[0:00 - 0:45 Hook & Teaser]
[SFX: Deep sub-bass hit] Most people earning $200,000 a year are secretly one missed paycheck away from panic. [VISUAL: Split-screen luxury car vs quiet minimalist desk] Meanwhile, quiet earners making half as much are building invisible cashflow machines that pay them while they sleep.

[0:45 - 2:30 Chapter 1: The Visibility Trap]
[VISUAL: Slow push-in on glowing ledger chart] Society rewards visible status, not invisible equity. When income rises, lifestyle creep silently absorbs 88% of every raise before it ever touches an asset column. [SFX: Crisp cash-register click]

[2:30 - 5:00 Chapter 2: Asymmetric Cashflow Systems]
[VISUAL: Animated compound curve rising exponentially] High earners trade hours for dollars; stealth builders convert surplus into automated cashflow buckets on payday.

[5:00 - 7:30 Chapter 3: The Counter-Intuitive Twist]
[VISUAL: Noir chiaroscuro shot of chess piece moving] Frugality alone never made anyone wealthy—focused margin expansion paired with zero status debt did. [SFX: Clock tick transition]

[7:30 - 9:30 Chapter 4: Your 30-Day Playbook & Outro]
[VISUAL: Clean step-by-step checklist overlay] Audit your top three recurring status expenses tonight, automate one wealth transfer tomorrow morning, and subscribe for next week's breakdown.`,
                outro: 'Subscribe and tap the notification bell for next week’s breakdown on automated cashflow architectures.'
            },
            stage7_8_9_beat_prompts: [
                {
                    beat_num: 1,
                    script_segment: '[0:00 - 0:25] Split contrast between loud luxury debt and quiet compounding freedom.',
                    image_prompt: 'Dark obsidian minimalist desk with warm gold lamp and glowing compound chart',
                    video_motion_prompt: 'Slow cinematic push-in toward glowing monitor',
                    camera_angle: 'Close-Up',
                    lighting: 'Warm gold rim lighting',
                    mood: 'Mysterious & Focused',
                    action: 'Smooth camera push-in'
                },
                {
                    beat_num: 2,
                    script_segment: '[0:25 - 0:50] Visualizing lifestyle creep absorbing every paycheck raise.',
                    image_prompt: 'Dramatic wide shot of modern glass skyscraper at dusk with neon reflections',
                    video_motion_prompt: 'Aerial crane up with parallax glow',
                    camera_angle: 'Drone Aerial',
                    lighting: 'Twilight neon cyan & gold',
                    mood: 'Cinematic Scale',
                    action: 'Rising drone reveal'
                },
                {
                    beat_num: 3,
                    script_segment: '[0:50 - 1:15] Automated capital routing into compounding asset buckets.',
                    image_prompt: 'Futuristic glass vault blueprint with emerald light streams, 8k octane render',
                    video_motion_prompt: 'Pan right across glowing financial blueprint',
                    camera_angle: 'Wide Establishing',
                    lighting: 'Emerald studio key light',
                    mood: 'Analytical & Sharp',
                    action: 'Lateral tracking pan'
                },
                {
                    beat_num: 4,
                    script_segment: '[1:15 - 1:40] The strategic chess move: protecting a 45% savings margin.',
                    image_prompt: 'Macro close-up of brushed obsidian king chess piece on dark slate',
                    video_motion_prompt: 'Orbit 15 degrees around chess piece',
                    camera_angle: 'Macro Close-Up',
                    lighting: 'Noir chiaroscuro',
                    mood: 'Tactical & Bold',
                    action: 'Slow orbit rotation'
                }
            ],
            stage10_11_thumbnails: [
                {
                    title: 'Why 4 Silent Habits Build Wealth Faster',
                    visual_concept: 'Split contrast silhouette under warm gold spotlight with red arrow pointing to silent ledger',
                    text_overlay: 'SILENT WEALTH',
                    emotion_trigger: 'Curiosity Gap',
                    midjourney_prompt: 'High contrast YouTube thumbnail, dark obsidian background, glowing gold vault door, sharp red arrow'
                },
                {
                    title: 'The 88% Income Trap',
                    visual_concept: 'Glowing red bar chart dropping next to calm gold compound curve',
                    text_overlay: 'STOP DOING THIS',
                    emotion_trigger: 'Urgency & Warning',
                    midjourney_prompt: 'Dramatic finance YouTube thumbnail, glowing crimson warning graph vs golden upward curve'
                },
                {
                    title: '4 Quiet Rules',
                    visual_concept: 'Minimalist figure standing before colossal glowing vault monolith',
                    text_overlay: '4 QUIET RULES',
                    emotion_trigger: 'Authority & Secrets',
                    midjourney_prompt: 'Cinematic minimalist thumbnail, solitary silhouette facing towering golden monolith'
                }
            ],
            seo_package: {
                description: 'Discover the 4 silent wealth habits that quietly outperform high income without flashy lifestyle inflation.\n\n00:00 The Visibility Trap\n02:30 Asymmetric Cashflow Systems\n05:00 The Margin Twist\n07:30 30-Day Playbook',
                tags: ['stealth wealth', 'quiet millionaire habits', 'personal finance psychology', 'high cpm youtube', 'financial freedom'],
                hashtags: ['#StealthWealth', '#FinancePsychology', '#WealthHabits']
            },
            monetization_growth_tips: [
                'Pair long-form 9-minute breakdowns with mid-roll ad slots at 02:30 and 05:30 to double RPM.',
                'Pin a high-converting financial toolkit or newsletter magnet in the first comment to capture off-platform LTV.',
                'Repurpose Beats #1-#4 into a 45-second YouTube Short linking back to the full deep-dive video.'
            ]
        }
    };

    let cachedResult = null;

    global.TubeVisuals = {
        buildVideoThumbSvgDataUri,
        renderAll(res) {
            cachedResult = res;
            const data = res?.data || {};
            const meta = res?.video_metadata || {};
            brandState.selectedName = '';
            thumbState.index = 0;
            thumbState.customOverlay = null;
            thumbState.styleKey = detectPaletteKey((data.stage5_style_dna?.niche || '') + ' ' + (meta.title || ''));

            renderBrandStudio(data.stage2_branding_brief || {}, meta, data.stage5_style_dna || {});
            renderStyleDnaVisuals(data.stage5_style_dna || data.original_analysis || {}, data.stage6_script || data.cloned_content || {});
            renderStoryboardStudio(data.stage7_8_9_beat_prompts || data.scene_visuals || []);
            renderThumbnailStudio(
                data.stage10_11_thumbnails || (data.thumbnail_concept ? [data.thumbnail_concept] : []),
                meta,
                data.stage4_topic_and_ideas || data.titles || []
            );
            renderWatchPageSeoPreview(data.seo_package || {}, data.stage4_topic_and_ideas || data.titles || [], meta);
            renderRevenueSimulator(meta);
        },
        setBrandName(encoded) {
            brandState.selectedName = decodeURIComponent(encoded);
            if (cachedResult) renderBrandStudio(cachedResult.data?.stage2_branding_brief || {}, cachedResult.video_metadata || {}, cachedResult.data?.stage5_style_dna || {});
        },
        setBrandPalette(key) {
            brandState.paletteKey = key;
            if (cachedResult) renderBrandStudio(cachedResult.data?.stage2_branding_brief || {}, cachedResult.video_metadata || {}, cachedResult.data?.stage5_style_dna || {});
        },
        downloadSvg(kind) {
            const svgMarkup = kind === 'logo'
                ? buildLogoSvg(brandState.selectedName, brandState.paletteKey)
                : buildBannerSvg(brandState.selectedName, brandState.tagline, brandState.paletteKey);
            const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${(brandState.selectedName || 'channel').replace(/\s+/g, '_')}_${kind}.svg`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        },
        setScriptMode(mode) {
            if (teleprompterTimer) {
                clearInterval(teleprompterTimer);
                teleprompterTimer = null;
            }
            scriptViewMode = mode;
            if (cachedResult) renderStyleDnaVisuals(cachedResult.data?.stage5_style_dna || {}, cachedResult.data?.stage6_script || {});
        },
        toggleTeleprompterScroll() {
            const vp = document.getElementById('teleprompter-viewport');
            const btn = document.getElementById('tp-play-btn');
            if (!vp) return;
            if (teleprompterTimer) {
                clearInterval(teleprompterTimer);
                teleprompterTimer = null;
                if (btn) btn.innerHTML = '<i class="fa-solid fa-play mr-1"></i> Auto-Scroll';
            } else {
                if (btn) btn.innerHTML = '<i class="fa-solid fa-pause mr-1"></i> Pause';
                teleprompterTimer = setInterval(() => {
                    vp.scrollTop += 1;
                    if (vp.scrollTop + vp.clientHeight >= vp.scrollHeight) {
                        clearInterval(teleprompterTimer);
                        teleprompterTimer = null;
                        if (btn) btn.innerHTML = '<i class="fa-solid fa-play mr-1"></i> Auto-Scroll';
                    }
                }, 35);
            }
        },
        resetTeleprompter() {
            const vp = document.getElementById('teleprompter-viewport');
            if (vp) vp.scrollTop = 0;
        },
        setStoryboardAspect(aspect) {
            storyboardAspect = aspect;
            if (cachedResult) renderStoryboardStudio(cachedResult.data?.stage7_8_9_beat_prompts || cachedResult.data?.scene_visuals || []);
        },
        setThumbIndex(idx) {
            thumbState.index = idx;
            thumbState.customOverlay = null;
            if (cachedResult) {
                const data = cachedResult.data || {};
                renderThumbnailStudio(data.stage10_11_thumbnails || [], cachedResult.video_metadata || {}, data.stage4_topic_and_ideas || []);
            }
        },
        setThumbStyle(key) {
            thumbState.styleKey = key;
            if (cachedResult) {
                const data = cachedResult.data || {};
                renderThumbnailStudio(data.stage10_11_thumbnails || [], cachedResult.video_metadata || {}, data.stage4_topic_and_ideas || []);
            }
        },
        setThumbOverlayText(val) {
            thumbState.customOverlay = val;
            const el = document.getElementById('thumb-live-overlay-text');
            if (el) el.textContent = val || '';
        },
        setSimViews(val) {
            simViews = val;
            if (cachedResult) renderRevenueSimulator(cachedResult.video_metadata || {});
        },
        getSampleResult() {
            return JSON.parse(JSON.stringify(SAMPLE_RESULT));
        }
    };
})(window);
