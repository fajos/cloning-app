let globalLastResult = null;
let trendingNichesList = [];
let currentNicheCategory = 'Finance & Wealth';
let activeNicheFilter = 'all';
let activeNicheSort = 'default';

const PARTNER_LINKS = {
    elevenlabs: 'https://elevenlabs.io/affiliates',
    vidiq: 'https://vidiq.com/affiliates'
};

window.toggleModal = toggleModal;
window.toggleNicheExplorer = toggleNicheExplorer;
window.switchNicheCategory = switchNicheCategory;
window.searchCustomNiche = searchCustomNiche;
window.launchNicheChannel = launchNicheChannel;
window.cloneChannelUrl = cloneChannelUrl;
window.generateScriptForTopic = generateScriptForTopic;
window.openPartnerTool = openPartnerTool;
window.loadSampleVisualDashboard = loadSampleVisualDashboard;
window.applyNicheFilter = applyNicheFilter;
window.applyNicheSort = applyNicheSort;
window.scrollToSection = scrollToSection;

function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function loadSampleVisualDashboard() {
    if (!window.TubeVisuals) return;
    const sample = window.TubeVisuals.getSampleResult();
    globalLastResult = sample;
    renderResults(sample);
    showResults();
    showToast('Loaded Interactive Visual Studio Demo!');
}

function toggleModal(modalId, show) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    if (show) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    } else {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('niche-search-input');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                searchCustomNiche();
            }
        });
    }

    setupTabs();

    const analyzeForm = document.getElementById('analyze-form');
    if (analyzeForm) {
        analyzeForm.addEventListener('submit', handleFormSubmit);
    }

    loadTrendingNiches(currentNicheCategory);
});

function openPartnerTool(toolName) {
    const url = PARTNER_LINKS[toolName] || 'https://elevenlabs.io/affiliates';
    window.open(url, '_blank', 'noopener,noreferrer');
}

function searchCustomNiche() {
    const input = document.getElementById('niche-search-input');
    if (!input) return;
    const query = input.value.trim();
    if (!query) {
        showToast('Please enter a search keyword', 'error');
        return;
    }
    switchNicheCategory(query);
}

function toggleNicheExplorer() {
    const sec = document.getElementById('niche-explorer-section');
    if (!sec) return;
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function switchNicheCategory(cat, clickedBtn) {
    currentNicheCategory = cat;

    const btns = document.querySelectorAll('.niche-cat-btn');
    btns.forEach(b => {
        b.className = 'niche-cat-btn px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100 whitespace-nowrap cursor-pointer';
    });

    if (clickedBtn) {
        clickedBtn.className = 'niche-cat-btn px-3 py-1.5 text-xs font-bold rounded-lg bg-[#EEF2FF] text-[#1638C9] border border-[#C7D2FE] whitespace-nowrap cursor-pointer';
    }

    await loadTrendingNiches(cat);
}

function applyNicheFilter(filterKey, btn) {
    activeNicheFilter = filterKey;
    document.querySelectorAll('.niche-filter-chip').forEach(b => {
        b.className = 'niche-filter-chip px-3 py-1.5 rounded-full text-xs font-semibold bg-white text-slate-600 border border-slate-200 hover:border-slate-300 whitespace-nowrap cursor-pointer';
    });
    if (btn) {
        btn.className = 'niche-filter-chip px-3 py-1.5 rounded-full text-xs font-bold bg-slate-900 text-white whitespace-nowrap cursor-pointer';
    }
    renderFilteredSortedNiches();
}

function applyNicheSort(sortKey, btn) {
    activeNicheSort = sortKey;
    document.querySelectorAll('.niche-sort-btn').forEach(b => {
        b.className = 'niche-sort-btn text-slate-500 hover:text-slate-900 cursor-pointer';
    });
    if (btn) {
        btn.className = 'niche-sort-btn font-bold text-[#1638C9] cursor-pointer';
    }
    renderFilteredSortedNiches();
}

function renderFilteredSortedNiches() {
    let list = [...trendingNichesList];
    if (activeNicheFilter === 'outliers') {
        list = list.filter(n => (Number(n.outlier_score) || 3.5) >= 4.0);
    } else if (activeNicheFilter === 'high-cpm') {
        list = list.filter(n => (Number(n.cpm_max) || 30) >= 30);
    } else if (activeNicheFilter === 'low-comp') {
        list = list.filter(n => String(n.competition_level || '').toLowerCase().includes('low'));
    } else if (activeNicheFilter === 'high-demand') {
        list = list.filter(n => (Number(n.demand_num) || 95) >= 96);
    }

    if (activeNicheSort === 'cpm') {
        list.sort((a, b) => (Number(b.cpm_max) || 0) - (Number(a.cpm_max) || 0));
    } else if (activeNicheSort === 'outlier') {
        list.sort((a, b) => (Number(b.outlier_score) || 0) - (Number(a.outlier_score) || 0));
    } else if (activeNicheSort === 'demand') {
        list.sort((a, b) => (Number(b.demand_num) || 0) - (Number(a.demand_num) || 0));
    }

    renderNicheCards(list);
}

async function loadTrendingNiches(category = 'Finance & Wealth') {
    const grid = document.getElementById('niche-cards-grid');
    if (!grid) return;
    grid.innerHTML = `<div class="p-8 text-center text-xs font-semibold text-[#1638C9] bg-[#F8FAFC] rounded-xl border border-slate-200"><i class="fa-solid fa-spinner fa-spin mr-2"></i>Fetching live YouTube channels, thumbnails &amp; outlier scores in "${escapeHtml(category)}"...</div>`;

    const provider = localStorage.getItem('ai_provider') || 'deepseek';
    let apiKey = localStorage.getItem(`${provider}_api_key`) || localStorage.getItem('deepseek_api_key') || localStorage.getItem('gemini_api_key') || '';

    try {
        const url = `/api/trending-niches?category=${encodeURIComponent(category)}&api_key=${encodeURIComponent(apiKey)}&ai_provider=${encodeURIComponent(provider)}`;
        const res = await fetch(url);
        const rawText = await res.text();
        let data = {};
        try {
            data = JSON.parse(rawText);
        } catch (pErr) {
            const errSnippet = rawText ? escapeHtml(rawText.substring(0, 150)) : 'Empty Response';
            grid.innerHTML = `<p class="text-xs text-red-600 p-4 text-center">Server Response Error (${res.status}): ${errSnippet}</p>`;
            return;
        }

        if (data.success && data.niches && data.niches.length > 0) {
            trendingNichesList = data.niches;
            renderFilteredSortedNiches();
        } else {
            grid.innerHTML = '<p class="text-xs text-slate-500 p-4 text-center">No niche results returned. Please try another category.</p>';
        }
    } catch (err) {
        grid.innerHTML = `<p class="text-xs text-red-600 p-4 text-center">Failed to load trending niches: ${escapeHtml(err.message)}</p>`;
    }
}

function buildOutlierBars(score) {
    const filled = Math.min(5, Math.max(1, Math.round((Number(score) || 4.0) / 1.6)));
    return Array.from({ length: 5 }, (_, i) =>
        `<span class="inline-block w-3 h-1.5 rounded-full ${i < filled ? 'bg-emerald-500' : 'bg-slate-200'}"></span>`
    ).join('');
}

function renderNicheCards(niches) {
    try {
        const grid = document.getElementById('niche-cards-grid');
        const countBadge = document.getElementById('niche-results-count');
        if (countBadge) countBadge.innerText = `${Array.isArray(niches) ? niches.length : 0} Results`;
        if (!grid) return;

        if (!Array.isArray(niches) || niches.length === 0) {
            grid.innerHTML = '<div class="p-8 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">No channels match this filter. Try clicking "All Niches".</div>';
            return;
        }

        grid.innerHTML = niches.map((n, idx) => {
            const nicheName = n.niche_name || n.name || 'Trending Niche';
            const catName = n.category || 'General';
            const cpm = n.cpm_estimate || '$20 - $35';
            const desc = n.description || 'High-demand creator niche.';
            const nicheId = n.id || nicheName.toLowerCase().replace(/[^a-z0-9]/g, '-');
            const channels = Array.isArray(n.suggested_channels) ? n.suggested_channels : [];
            const topics = Array.isArray(n.example_topics) ? n.example_topics : [];

            const primaryCh = channels[0] && typeof channels[0] === 'object' ? channels[0] : {};
            const chName = primaryCh.name || (typeof channels[0] === 'string' ? channels[0] : nicheName);
            const chUrl = primaryCh.url || `https://www.youtube.com/${chName}`;
            const chSubs = primaryCh.subscriber_highlight || 'Verified Outlier';
            const chAvatar = primaryCh.avatar || '';
            const initials = chName.trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || 'YT';
            const encodedUrl = encodeURIComponent(String(chUrl));

            const avgViews = primaryCh.avg_views_formatted || n.avg_views_formatted || '240K';
            const estRev = primaryCh.estimated_video_earnings || n.est_revenue_formatted || '$6.8K - $14.2K';
            const outlierScore = Number(primaryCh.outlier_score || n.outlier_score || 4.8).toFixed(2);
            const popularVideos = Array.isArray(primaryCh.popular_videos) && primaryCh.popular_videos.length > 0
                ? primaryCh.popular_videos.slice(0, 4)
                : topics.slice(0, 4).map((t, tIdx) => ({
                    title: t,
                    views: `${185 + tIdx * 70}K views`,
                    published: `${tIdx + 1} months ago`,
                    duration: `${9 + tIdx}:${14 + tIdx * 11}`,
                    url: chUrl,
                    thumbnail: primaryCh.thumbnail || ''
                }));

            return `
                <div class="nexlev-card rounded-2xl p-4 sm:p-5 space-y-4 hover:border-[#1638C9]/40 transition-all">
                    <!-- Top Channel + AI Badge Row (Nexlev Weird Finance Style) -->
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div class="flex items-center gap-3 min-w-0">
                            <div class="relative w-11 h-11 flex-shrink-0">
                                <div class="w-11 h-11 rounded-full bg-gradient-to-br from-[#1638C9] to-[#0EA5E9] text-white text-xs font-extrabold flex items-center justify-center shadow-sm">${escapeHtml(initials)}</div>
                                ${chAvatar ? `<img src="${escapeHtml(chAvatar)}" referrerpolicy="no-referrer" alt="${escapeHtml(chName)}" class="absolute inset-0 w-11 h-11 rounded-full object-cover border border-slate-200" onerror="this.remove()">` : ''}
                            </div>
                            <div class="min-w-0 space-y-1">
                                <div class="flex items-center gap-2 flex-wrap">
                                    <span class="text-base sm:text-lg font-extrabold text-slate-900 truncate">${escapeHtml(chName)}</span>
                                    <span class="w-5 h-5 rounded-full bg-emerald-600 text-white text-xs font-extrabold inline-flex items-center justify-center" title="Monetized High-CPM">$</span>
                                    <span class="picked-ai-badge px-2.5 py-0.5 rounded-full text-xs font-bold text-slate-900 inline-flex items-center gap-1">
                                        <i class="fa-solid fa-sparkles text-[#1638C9] text-[11px]"></i> Picked by AI
                                    </span>
                                    <span class="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 border border-slate-200 text-xs font-semibold">${escapeHtml(catName)}</span>
                                </div>
                                <div class="text-[13px] text-slate-700 flex items-center gap-2 flex-wrap font-medium">
                                    <span class="font-bold text-slate-800">${escapeHtml(nicheName)}</span>
                                    <span>•</span>
                                    <span class="text-slate-700">${escapeHtml(chSubs)}</span>
                                </div>
                            </div>
                        </div>

                        <div class="flex items-center gap-2 flex-shrink-0">
                            <button type="button" onclick="cloneChannelUrl('${encodedUrl}')" class="px-4 py-2 nexlev-btn text-[13px] font-bold rounded-xl flex items-center gap-1.5 cursor-pointer">
                                <i class="fa-solid fa-clone"></i> Clone Channel
                            </button>
                            <button type="button" onclick="launchNicheChannel('${escapeHtml(nicheId)}')" class="px-4 py-2 bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#1638C9] border border-[#C7D2FE] text-[13px] font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors">
                                <i class="fa-solid fa-rocket"></i> Launch Niche
                            </button>
                        </div>
                    </div>

                    <p class="text-[13px] sm:text-sm text-slate-700 leading-relaxed font-medium">${escapeHtml(desc)}</p>

                    <!-- 4 Nested Metric Tiles (Exact Nexlev Metric Strip) -->
                    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                            <div class="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                                <i class="fa-regular fa-eye text-slate-600"></i> Avg. Views Per Video
                            </div>
                            <div class="text-lg sm:text-xl font-extrabold text-slate-900 font-mono">${escapeHtml(avgViews)}</div>
                        </div>
                        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                            <div class="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                                <i class="fa-solid fa-sack-dollar text-emerald-600"></i> Est. Video Revenue
                            </div>
                            <div class="text-lg sm:text-xl font-extrabold text-emerald-800 font-mono">${escapeHtml(estRev)}</div>
                        </div>
                        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                            <div class="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                                <i class="fa-solid fa-chart-line text-[#1638C9]"></i> Advertiser CPM Range
                            </div>
                            <div class="text-lg sm:text-xl font-extrabold text-[#1638C9] font-mono">${escapeHtml(cpm)}</div>
                        </div>
                        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                            <div class="flex items-center justify-between gap-1">
                                <span class="text-xs font-bold text-slate-700 flex items-center gap-1">
                                    <i class="fa-solid fa-bolt text-emerald-600"></i> Outlier Score
                                </span>
                                <span class="inline-flex items-center gap-0.5">${buildOutlierBars(outlierScore)}</span>
                            </div>
                            <div class="text-lg sm:text-xl font-extrabold text-slate-900 font-mono">${outlierScore}x</div>
                        </div>
                    </div>

                    <!-- Most Popular Videos Horizontal 4-Card Thumbnail Strip -->
                    ${popularVideos.length > 0 ? `
                    <div class="space-y-2.5 pt-1">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <span class="text-[13px] font-extrabold text-slate-900">Most Popular Videos <span class="text-slate-600 font-semibold">(Click any thumbnail to clone)</span></span>
                            <span class="text-xs text-slate-700 font-bold">Demand ${n.demand_num || 95}/100 • ${escapeHtml(n.competition_level || 'Low')} Comp.</span>
                        </div>
                        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                            ${popularVideos.map((vid, vIdx) => {
                                const fallbackSvg = window.TubeVisuals ? window.TubeVisuals.buildVideoThumbSvgDataUri(vid.title, idx + vIdx) : '';
                                const thumbSrc = vid.thumbnail || fallbackSvg;
                                const cloneTarget = vid.url || vid.title || chUrl;
                                return `
                                    <button type="button" onclick="cloneChannelUrl('${encodeURIComponent(String(cloneTarget))}')" class="group text-left space-y-1.5 cursor-pointer">
                                        <div class="relative w-full aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shadow-xs group-hover:border-[#1638C9] transition-all">
                                            <img src="${escapeHtml(thumbSrc)}" referrerpolicy="no-referrer" alt="${escapeHtml(vid.title)}"
                                                 class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                                                 loading="lazy"
                                                 onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${fallbackSvg.replace(/'/g, '%27')}';}">
                                            ${vid.duration ? `<span class="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/85 text-white text-[11px] font-mono font-bold">${escapeHtml(vid.duration)}</span>` : ''}
                                        </div>
                                        <div class="text-[13px] font-bold text-slate-900 group-hover:text-[#1638C9] line-clamp-2 leading-snug transition-colors">${escapeHtml(vid.title)}</div>
                                        <div class="text-xs font-semibold text-slate-700">${escapeHtml(vid.views || '240K views')} • ${escapeHtml(vid.published || 'Recently')}</div>
                                    </button>
                                `;
                            }).join('')}
                        </div>
                    </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    } catch (err) {
        console.error("Error in renderNicheCards:", err);
    }
}

function cloneChannelUrl(encodedUrl) {
    const url = decodeURIComponent(encodedUrl);
    const urlInput = document.getElementById('youtube-url');
    if (urlInput) {
        urlInput.value = url;
        showToast(`Loading 12-State Clone Blueprint for: ${url.split('/').pop() || url.substring(0, 32)}...`);
        const analyzeForm = document.getElementById('analyze-form');
        if (analyzeForm) {
            analyzeForm.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        }
    }
}

async function launchNicheChannel(nicheId) {
    showLoadingState(true);
    hideResults();
    showToast('Building complete Channel Setup Package...');

    try {
        const url = `/api/launch-niche-channel?niche_id=${encodeURIComponent(nicheId)}`;
        const response = await fetch(url);
        const rawText = await response.text();
        let result = {};
        try {
            result = JSON.parse(rawText);
        } catch (pErr) {
            throw new Error('Server returned unexpected response format.');
        }

        if (!response.ok || !result.success) {
            throw new Error(result.error || 'Failed to launch niche channel');
        }

        globalLastResult = result;
        renderResults(result);
        showResults();
        showToast('Niche Channel Launch Package Generated!');
    } catch (err) {
        showToast(err.message, 'error');
        showErrorOnScreen(err.message);
    } finally {
        showLoadingState(false);
    }
}

function setupTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-tab');

            tabBtns.forEach(b => {
                b.classList.remove('tab-active');
                b.classList.add('text-slate-600', 'bg-white');
            });
            tabContents.forEach(c => c.classList.add('hidden'));

            btn.classList.add('tab-active');
            btn.classList.remove('text-slate-600', 'bg-white');

            const activeContent = document.getElementById(`tab-${target}`);
            if (activeContent) {
                activeContent.classList.remove('hidden');
            }
        });
    });
}

async function handleFormSubmit(e) {
    e.preventDefault();

    const youtubeUrl = document.getElementById('youtube-url').value.trim();
    if (!youtubeUrl) {
        showToast('Please enter a valid Video or Channel URL', 'error');
        return;
    }

    const targetFormat = document.querySelector('input[name="format"]:checked')?.value || 'Auto-Detect';
    const targetTone = document.querySelector('input[name="tone"]:checked')?.value || 'Auto-Detect';

    showLoadingState(true);
    hideResults();

    try {
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                youtube_url: youtubeUrl,
                target_format: targetFormat,
                target_tone: targetTone
            })
        });

        const rawText = await response.text();
        let result = {};
        try {
            result = JSON.parse(rawText);
        } catch (pErr) {
            throw new Error('Analysis returned invalid response.');
        }

        if (!response.ok || !result.success) {
            const errDetail = result.error || result.detail || 'Failed to analyze channel';
            throw new Error(errDetail);
        }

        globalLastResult = result;
        renderResults(result);
        showResults();
        showToast('12-State Channel Clone Package Generated!');
    } catch (err) {
        showToast(err.message, 'error');
        showErrorOnScreen(err.message);
    } finally {
        showLoadingState(false);
    }
}

function generateScriptForTopic(encodedTitle) {
    const topicText = decodeURIComponent(encodedTitle);
    const urlInput = document.getElementById('youtube-url');
    if (urlInput) {
        urlInput.value = topicText;
        showToast(`Generating full script & prompts for: "${topicText.substring(0, 35)}..."`);
        const analyzeForm = document.getElementById('analyze-form');
        if (analyzeForm) {
            analyzeForm.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        }
    }
}

function showErrorOnScreen(msg) {
    const resultsSection = document.getElementById('results-section');
    if (resultsSection) {
        resultsSection.innerHTML = `
            <div class="nexlev-card rounded-2xl p-6 border-red-200 bg-red-50/70 text-center space-y-3">
                <div class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-100 text-red-600 text-xl">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                </div>
                <h3 class="text-base font-extrabold text-slate-900">Analysis Could Not Complete</h3>
                <p class="text-xs sm:text-sm text-red-700 font-medium max-w-lg mx-auto">${escapeHtml(msg)}</p>
            </div>
        `;
        resultsSection.classList.remove('hidden');
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function showLoadingState(loading) {
    const loader = document.getElementById('loading-section');
    const submitBtn = document.getElementById('submit-btn');
    if (!loader || !submitBtn) return;

    if (loading) {
        loader.classList.remove('hidden');
        submitBtn.disabled = true;
        submitBtn.classList.add('opacity-50', 'cursor-not-allowed');
        loader.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
        loader.classList.add('hidden');
        submitBtn.disabled = false;
        submitBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    }
}

function showResults() {
    const resultsSection = document.getElementById('results-section');
    if (resultsSection) {
        resultsSection.classList.remove('hidden');
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function hideResults() {
    const resultsSection = document.getElementById('results-section');
    if (resultsSection) {
        resultsSection.classList.add('hidden');
    }
}

function renderResults(res) {
    try {
        const metadata = res.video_metadata || {};
        const data = res.data || {};

        const resultsSection = document.getElementById('results-section');
        if (!resultsSection) return;

        const fallbackSvg = window.TubeVisuals ? window.TubeVisuals.buildVideoThumbSvgDataUri(metadata.title || 'Clone', 0) : '/static/img/icon.png';

        resultsSection.innerHTML = `
            <!-- Video Summary Card (Nexlev Light SaaS) -->
            <div class="nexlev-card rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-5">
                <div class="flex flex-col sm:flex-row items-center gap-5 w-full">
                    <img id="res-thumbnail" src="${metadata.thumbnail || fallbackSvg}" referrerpolicy="no-referrer" onerror="this.src='/static/img/icon.png'" alt="Thumbnail" class="w-full sm:w-44 h-28 object-cover rounded-xl border border-slate-200 flex-shrink-0 shadow-xs">
                    <div class="space-y-1.5 w-full text-center sm:text-left">
                        <div class="picked-ai-badge inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold text-slate-900">
                            <i class="fa-solid fa-circle-check text-emerald-600"></i> 12-State Channel Clone Complete
                        </div>
                        <h3 id="res-original-title" class="text-lg sm:text-xl font-extrabold text-slate-900 line-clamp-1">${escapeHtml(metadata.title || 'Channel / Video')}</h3>
                        <p class="text-[13px] text-slate-700 font-medium flex flex-wrap items-center justify-center sm:justify-start gap-2">
                            <span><i class="fa-solid fa-user text-slate-600"></i> <span id="res-author" class="font-bold text-slate-900">${escapeHtml(metadata.author || 'Unknown Channel')}</span></span>
                            <span>•</span>
                            <span><i class="fa-solid fa-file-lines text-slate-600"></i> <span id="res-word-count">${res.transcript_status?.word_count ? res.transcript_status.word_count + ' words analyzed' : 'Full 12-State Channel Brief'}</span></span>
                            <span>•</span>
                            <span class="text-emerald-800 font-bold px-3 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 inline-flex items-center gap-1 text-xs">
                                <i class="fa-solid fa-sack-dollar text-emerald-600"></i> Est. Video Revenue: ${escapeHtml(metadata.estimated_earnings?.earnings_formatted || '$12.5K - $32.0K')}
                            </span>
                        </p>
                    </div>
                </div>

                <button id="export-docx-btn" onclick="exportWordDoc()" class="w-full sm:w-auto px-4 py-3 nexlev-btn font-bold text-[13px] rounded-xl flex items-center justify-center gap-2 flex-shrink-0 cursor-pointer">
                    <i class="fa-solid fa-file-word text-sm"></i> Export Word (.docx)
                </button>
            </div>

            <!-- Pill Tab Navigation Bar -->
            <div class="flex items-center gap-2 overflow-x-auto pb-1">
                <button data-tab="branding" class="tab-btn tab-active px-4 py-2.5 rounded-xl border border-slate-200 text-[13px] sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap cursor-pointer">
                    <i class="fa-solid fa-palette text-[#1638C9]"></i> Branding Studio
                </button>
                <button data-tab="script" class="tab-btn bg-white text-slate-700 px-4 py-2.5 rounded-xl border border-slate-200 text-[13px] sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap hover:text-slate-900 cursor-pointer">
                    <i class="fa-solid fa-scroll text-sky-600"></i> Script &amp; Retention DNA
                </button>
                <button data-tab="visuals" class="tab-btn bg-white text-slate-700 px-4 py-2.5 rounded-xl border border-slate-200 text-[13px] sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap hover:text-slate-900 cursor-pointer">
                    <i class="fa-solid fa-clapperboard text-emerald-700"></i> Visual Storyboard
                </button>
                <button data-tab="titles" class="tab-btn bg-white text-slate-700 px-4 py-2.5 rounded-xl border border-slate-200 text-[13px] sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap hover:text-slate-900 cursor-pointer">
                    <i class="fa-solid fa-image text-amber-600"></i> Thumbnails &amp; Topics
                </button>
                <button data-tab="seo" class="tab-btn bg-white text-slate-700 px-4 py-2.5 rounded-xl border border-slate-200 text-[13px] sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap hover:text-slate-900 cursor-pointer">
                    <i class="fa-solid fa-magnifying-glass-chart text-indigo-700"></i> SEO Watch Preview
                </button>
                <button data-tab="monetization" class="tab-btn bg-white text-slate-700 px-4 py-2.5 rounded-xl border border-slate-200 text-[13px] sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap hover:text-slate-900 cursor-pointer">
                    <i class="fa-solid fa-sack-dollar text-emerald-700"></i> RPM &amp; Revenue
                </button>
            </div>

            <!-- TAB 0: BRANDING BRIEF -->
            <div id="tab-branding" class="tab-content space-y-6">
                <div id="brand-studio-mockup"></div>

                <div class="nexlev-card rounded-2xl p-5 space-y-4">
                    <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#1638C9] flex items-center gap-1.5">
                        <i class="fa-solid fa-id-card"></i> Suggested Clone Channel Names
                    </h4>
                    <div id="res-branding-names" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5"></div>

                    <div class="space-y-2 pt-2">
                        <h5 class="text-xs font-extrabold uppercase tracking-wider text-slate-800">Channel Description Variants</h5>
                        <div id="res-branding-desc" class="space-y-2.5 text-[13px] sm:text-sm text-slate-800"></div>
                    </div>

                    <div class="space-y-2.5 pt-2 border-t border-slate-200">
                        <div class="space-y-1">
                            <span class="text-xs font-bold text-[#1638C9]">Logo Prompt (Midjourney / AI Generator)</span>
                            <p id="res-logo-prompt" class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-[13px] font-mono text-slate-800">Logo prompt...</p>
                        </div>
                        <div class="space-y-1 pt-2">
                            <span class="text-xs font-bold text-slate-800">Banner Prompt (Midjourney / AI Generator)</span>
                            <p id="res-banner-prompt" class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-[13px] font-mono text-slate-800">Banner prompt...</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- TAB 1: SCRIPT & HOOK -->
            <div id="tab-script" class="tab-content hidden space-y-6">
                <div class="nexlev-soft-panel rounded-2xl p-5 space-y-3">
                    <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#1638C9] flex items-center gap-1.5">
                        <i class="fa-solid fa-dna"></i> Style DNA &amp; Hook Strategy
                    </h4>
                    <p id="res-hook-strategy" class="text-sm text-slate-800 font-medium">Analysis of the original hook mechanics...</p>
                    <div id="res-style-dna-visuals"></div>
                </div>

                <div class="nexlev-card rounded-2xl p-5 space-y-2">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-extrabold uppercase tracking-wider text-[#1638C9] flex items-center gap-1.5">
                            <i class="fa-solid fa-fire text-amber-500"></i> New 3-Second Retention Hook
                        </span>
                        <button onclick="copyToClipboard(document.getElementById('res-3sec-hook').innerText)" class="px-3 py-1.5 text-xs bg-[#EEF2FF] hover:bg-[#1638C9] text-[#1638C9] hover:text-white font-bold rounded-lg transition-colors cursor-pointer">
                            <i class="fa-regular fa-copy"></i> Copy Hook
                        </button>
                    </div>
                    <p id="res-3sec-hook" class="text-sm sm:text-base font-bold text-slate-900 bg-slate-50 p-4 rounded-xl border border-slate-200">
                        Opening line...
                    </p>
                </div>

                <div class="nexlev-card rounded-2xl p-5 space-y-3">
                    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <span class="text-xs font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                            <i class="fa-solid fa-align-left text-[#1638C9]"></i> Full AI Cloned Script Studio
                        </span>
                        <div class="flex items-center gap-2">
                            <button onclick="copyFullScript()" class="px-3 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer">
                                <i class="fa-regular fa-copy"></i> Copy Script
                            </button>
                            <button onclick="openPartnerTool('elevenlabs')" class="px-3 py-1.5 text-xs nexlev-btn font-bold rounded-lg flex items-center gap-1.5 cursor-pointer">
                                🎙️ Generate AI Voiceover (ElevenLabs)
                            </button>
                        </div>
                    </div>
                    <div id="res-script-visual-container" class="space-y-3"></div>
                </div>

                <div class="nexlev-card rounded-2xl p-4 space-y-1">
                    <span class="text-xs font-extrabold uppercase tracking-wider text-amber-700">Call To Action (Outro)</span>
                    <p id="res-cta" class="text-sm text-slate-800 font-medium">Outro line...</p>
                </div>
            </div>

            <!-- TAB 2: VISUAL STORYBOARD -->
            <div id="tab-visuals" class="tab-content hidden space-y-4">
                <div class="nexlev-card rounded-2xl p-5 space-y-4">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#1638C9] flex items-center gap-1.5">
                            <i class="fa-solid fa-clapperboard"></i> Visual Storyboard &amp; Motion Prompts (3-5s beats)
                        </h4>
                        <span class="text-xs text-slate-700 font-bold">Framing, Lighting &amp; Camera Motion</span>
                    </div>
                    <div id="res-visuals-container" class="space-y-3"></div>
                </div>
            </div>

            <!-- TAB 3: TOPIC IDEAS & THUMBNAIL STUDIO -->
            <div id="tab-titles" class="tab-content hidden space-y-6">
                <div class="nexlev-card rounded-2xl p-5 space-y-4">
                    <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#1638C9] flex items-center gap-1.5">
                        <i class="fa-solid fa-image"></i> Interactive YouTube Thumbnail Studio
                    </h4>
                    <div id="thumbnail-studio-container"></div>
                </div>

                <div class="nexlev-card rounded-2xl p-5 space-y-3">
                    <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                        <i class="fa-solid fa-arrow-trend-up text-[#1638C9]"></i> 5 Viral Topic &amp; Video Ideas
                    </h4>
                    <div id="res-titles-container" class="space-y-2.5"></div>
                </div>
            </div>

            <!-- TAB 4: SEO WATCH PAGE PREVIEW -->
            <div id="tab-seo" class="tab-content hidden space-y-6">
                <div id="res-seo-preview"></div>
                <div class="nexlev-card rounded-2xl p-5 space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <h4 class="text-xs font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                            <i class="fa-solid fa-file-lines"></i> Monetization SEO Description
                        </h4>
                        <div class="flex items-center gap-2">
                            <button onclick="copyToClipboard(document.getElementById('res-seo-desc').innerText)" class="px-3 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-lg transition-colors cursor-pointer">
                                <i class="fa-regular fa-copy"></i> Copy
                            </button>
                            <button onclick="openPartnerTool('vidiq')" class="px-3 py-1.5 text-xs bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white border border-emerald-300 rounded-lg transition-colors font-bold cursor-pointer">
                                📈 Boost Rank with VidIQ
                            </button>
                        </div>
                    </div>
                    <pre id="res-seo-desc" class="p-4 bg-slate-50 rounded-xl border border-slate-200 text-[13px] sm:text-sm text-slate-800 whitespace-pre-wrap font-sans leading-relaxed">Description...</pre>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="nexlev-card rounded-2xl p-4 space-y-2">
                        <h5 class="text-xs font-extrabold uppercase tracking-wider text-[#1638C9]">Search Tags</h5>
                        <div id="res-seo-tags" class="flex flex-wrap gap-1.5"></div>
                    </div>
                    <div class="nexlev-card rounded-2xl p-4 space-y-2">
                        <h5 class="text-xs font-extrabold uppercase tracking-wider text-slate-800">Trending Hashtags</h5>
                        <div id="res-seo-hashtags" class="flex flex-wrap gap-1.5"></div>
                    </div>
                </div>
            </div>

            <!-- TAB 5: MONETIZATION TIPS -->
            <div id="tab-monetization" class="tab-content hidden space-y-6">
                <div id="res-revenue-simulator"></div>
                <div class="nexlev-card rounded-2xl p-5 space-y-3">
                    <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                        <i class="fa-solid fa-chart-line text-emerald-600"></i> Algorithmic Retention &amp; Channel Growth Strategy
                    </h4>
                    <ul id="res-monetization-tips" class="space-y-2.5"></ul>
                </div>
            </div>
        `;

        setupTabs();

        const brief = data.stage2_branding_brief || {};
        const namesContainer = document.getElementById('res-branding-names');
        if (namesContainer) {
            namesContainer.innerHTML = (brief.suggested_channel_names || []).map(n => {
                const encoded = encodeURIComponent(String(n));
                return `<div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 flex items-center justify-between">
                    <span>${escapeHtml(n)}</span>
                    <button onclick="copyEncoded('${encoded}')" class="text-slate-400 hover:text-[#1638C9] cursor-pointer"><i class="fa-regular fa-copy"></i></button>
                 </div>`;
            }).join('');
        }

        const descContainer = document.getElementById('res-branding-desc');
        if (descContainer) {
            descContainer.innerHTML = (brief.channel_description_variants || []).map((d, i) =>
                `<div class="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <span class="text-[#1638C9] font-bold block mb-1">Variant #${i+1}</span>
                    <p class="italic text-slate-700">"${escapeHtml(d)}"</p>
                 </div>`
            ).join('');
        }

        const logoEl = document.getElementById('res-logo-prompt');
        if (logoEl) logoEl.innerText = brief.logo_generation_prompt || 'N/A';

        const bannerEl = document.getElementById('res-banner-prompt');
        if (bannerEl) bannerEl.innerText = brief.banner_generation_prompt || 'N/A';

        const styleDna = data.stage5_style_dna || data.original_analysis || {};
        const hookStratText = styleDna.hook_style || styleDna.hook_strategy || styleDna.hook || 'Analyzed channel hook pacing, sentence rhythm, and curiosity triggers.';
        const hookStratEl = document.getElementById('res-hook-strategy');
        if (hookStratEl) hookStratEl.innerText = hookStratText;

        const scriptObj = data.stage6_script || data.cloned_content || {};
        const hookLine = scriptObj.hook || 'Opening retention hook.';
        const ctaLine = scriptObj.outro || scriptObj.call_to_action || 'Subscribe call to action.';

        const hookEl = document.getElementById('res-3sec-hook');
        if (hookEl) hookEl.innerText = hookLine;

        const ctaEl = document.getElementById('res-cta');
        if (ctaEl) ctaEl.innerText = ctaLine;

        if (window.TubeVisuals) {
            window.TubeVisuals.renderAll(res);
        }

        const titles = data.stage4_topic_and_ideas || data.titles || [];
        const titlesContainer = document.getElementById('res-titles-container');
        if (titlesContainer) {
            titlesContainer.innerHTML = '';
            titles.forEach((title, idx) => {
                const encodedTitle = encodeURIComponent(String(title));
                const item = document.createElement('div');
                item.className = 'p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-[#1638C9]/40 transition-all';
                item.innerHTML = `
                    <div class="flex items-center gap-3 overflow-hidden flex-1">
                        <span class="w-7 h-7 rounded-full bg-[#EEF2FF] text-[#1638C9] flex items-center justify-center text-xs font-bold flex-shrink-0">${idx + 1}</span>
                        <span class="text-sm font-bold text-slate-800">${escapeHtml(title)}</span>
                    </div>
                    <div class="flex items-center gap-2 flex-shrink-0 w-full sm:w-auto justify-end">
                        <button onclick="copyEncoded('${encodedTitle}')" class="px-2.5 py-1.5 text-xs bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold rounded-lg transition-colors cursor-pointer">
                            <i class="fa-regular fa-copy"></i> Copy
                        </button>
                        <button onclick="generateScriptForTopic('${encodedTitle}')" class="px-3 py-1.5 text-xs nexlev-btn font-bold rounded-lg flex items-center gap-1.5 cursor-pointer">
                            <i class="fa-solid fa-bolt"></i> Generate Script &amp; Prompts
                        </button>
                    </div>
                `;
                titlesContainer.appendChild(item);
            });
        }

        const seo = data.seo_package || {};
        const seoDescEl = document.getElementById('res-seo-desc');
        if (seoDescEl) seoDescEl.innerText = seo.description || 'N/A';

        const tagsContainer = document.getElementById('res-seo-tags');
        if (tagsContainer) {
            tagsContainer.innerHTML = (seo.tags || []).map(t => `<span class="px-2.5 py-1 bg-[#EEF2FF] text-[#1638C9] border border-[#C7D2FE] rounded-full text-xs font-semibold">#${escapeHtml(t)}</span>`).join(' ');
        }

        const hashtagsContainer = document.getElementById('res-seo-hashtags');
        if (hashtagsContainer) {
            hashtagsContainer.innerHTML = (seo.hashtags || []).map(h => `<span class="px-2.5 py-1 bg-slate-100 text-slate-700 border border-slate-200 rounded-full text-xs font-semibold">${escapeHtml(h)}</span>`).join(' ');
        }

        const tips = data.monetization_growth_tips || [];
        const tipsContainer = document.getElementById('res-monetization-tips');
        if (tipsContainer) {
            tipsContainer.innerHTML = '';
            tips.forEach(tip => {
                const li = document.createElement('li');
                li.className = 'flex items-start gap-3 text-sm text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200 font-medium';
                li.innerHTML = `<i class="fa-solid fa-chart-line text-emerald-600 mt-0.5"></i> <span>${escapeHtml(tip)}</span>`;
                tipsContainer.appendChild(li);
            });
        }
    } catch (err) {
        console.error("Error rendering results:", err);
    }
}

async function exportWordDoc() {
    if (!globalLastResult || !globalLastResult.data) {
        showToast('No channel clone data available to export', 'error');
        return;
    }

    showToast('Generating Word Document (.docx)...');
    try {
        const response = await fetch('/api/export-docx', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(globalLastResult.data)
        });

        if (!response.ok) {
            throw new Error('Failed to generate Word document');
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Channel_Clone_Package.docx';
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);

        showToast('Word Document downloaded successfully!');
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function copyEncoded(encodedStr) {
    const text = decodeURIComponent(encodedStr);
    copyToClipboard(text);
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('Copied to clipboard!');
    }).catch(() => {
        showToast('Failed to copy text', 'error');
    });
}

function copyFullScript() {
    const hook = document.getElementById('res-3sec-hook')?.innerText || '';
    const scriptObj = globalLastResult?.data?.stage6_script || globalLastResult?.data?.cloned_content || {};
    const body = scriptObj.full_script || scriptObj.script || '';
    const cta = document.getElementById('res-cta')?.innerText || '';

    const fullText = `--- VIRAL 3-SECOND HOOK ---\n${hook}\n\n--- MAIN SCRIPT ---\n${body}\n\n--- CALL TO ACTION ---\n${cta}`;
    copyToClipboard(fullText);
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-msg');
    const toastIcon = document.getElementById('toast-icon');

    if (!toast || !toastMsg) return;

    toastMsg.innerText = message;
    if (type === 'error') {
        toast.className = 'fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 bg-red-600 text-white rounded-xl border border-red-500 shadow-2xl transition-all duration-300 text-xs font-bold';
        toastIcon.className = 'fa-solid fa-triangle-exclamation text-white';
    } else {
        toast.className = 'fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 bg-slate-900 text-white rounded-xl border border-slate-700 shadow-2xl transition-all duration-300 text-xs font-bold';
        toastIcon.className = 'fa-solid fa-circle-check text-[#84CC16]';
    }

    toast.classList.remove('hidden', 'translate-y-10', 'opacity-0');

    setTimeout(() => {
        toast.classList.add('translate-y-10', 'opacity-0');
        setTimeout(() => toast.classList.add('hidden'), 300);
    }, 3500);
}
