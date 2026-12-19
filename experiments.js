/*
 * Experiments content — everything rendered on experiments.html.
 *
 * To add work:
 *   - Drop media files under EXPERIMENTS/.
 *   - Append an entry to `experiments` below.
 *
 * Paths are relative to the site root. Fields:
 *   file    media path (image, gif, or video)
 *   title   shown in the hover tooltip and viewer
 *   w / h   pixel dimensions — used for the cell shape and column balance
 *   poster  still image shown before a video loads (EXPERIMENTS/posters/)
 *   heavy   don't autoplay on touch devices (large files)
 *   frames  optional extra views: [{ file, label }] — `file` is the first view
 */

const experiments = [
    { file: 'EXPERIMENTS/Untitled_Artwork 2.PNG', title: 'Knightmosh', w: 2676, h: 3289 },
    {
        file: 'EXPERIMENTS/sleepy.mp4',
        title: 'Sleepy / Wake Up',
        w: 448,
        h: 358,
        poster: 'EXPERIMENTS/posters/sleepy.gif',
        frames: [
            { file: 'EXPERIMENTS/sleepy.mp4', label: 'Sleepy' },
            { file: 'EXPERIMENTS/wakeup.mp4', label: 'Wake Up' },
        ],
    },
    { file: 'EXPERIMENTS/watchingfromthewindow.MP4', title: 'Watching From The Window', w: 640, h: 480, poster: 'EXPERIMENTS/posters/watchingfromthewindow.gif', heavy: true },
    {
        file: 'EXPERIMENTS/GREENSCREEN/greenscreen-1.mp4',
        title: 'Green Screen',
        w: 800,
        h: 450,
        poster: 'EXPERIMENTS/posters/greenscreen-1.gif',
        frames: [
            { file: 'EXPERIMENTS/GREENSCREEN/greenscreen-1.mp4', label: '1' },
            { file: 'EXPERIMENTS/GREENSCREEN/greenscreen-2.mp4', label: '2' },
            { file: 'EXPERIMENTS/GREENSCREEN/greenscreen-3.mp4', label: '3' },
        ],
    },
    { file: 'EXPERIMENTS/24FPS.jpg', title: '24 FPS', w: 1440, h: 1476 },
    { file: 'EXPERIMENTS/nahidlawakosaimo.jpg', title: 'Nahidlaw Ako Sa Imo', w: 1440, h: 1152 },
    { file: 'EXPERIMENTS/palangga.jpg', title: 'Palangga', w: 1440, h: 766 },
    { file: 'EXPERIMENTS/self-portrait.jpg', title: 'Self Portrait', w: 1080, h: 1256 },
    { file: 'EXPERIMENTS/squeakyclean-poster.jpg', title: 'Squeaky Clean', w: 1080, h: 1350 },
    {
        file: 'EXPERIMENTS/garden sigils_Thorn.PNG',
        title: 'Garden Sigils',
        w: 2388,
        h: 1444,
        frames: [
            { file: 'EXPERIMENTS/garden sigils_Thorn.PNG', label: 'Thorn' },
            { file: 'EXPERIMENTS/garden sigils_Petal.PNG', label: 'Petal' },
            { file: 'EXPERIMENTS/garden sigils_BW.PNG', label: 'BW' },
        ],
    },
    {
        file: 'EXPERIMENTS/LINES/Artboard 2-1.PNG',
        title: 'Line Studies',
        w: 2400,
        h: 3000,
        frames: [
            { file: 'EXPERIMENTS/LINES/Artboard 2-1.PNG', label: '1' },
            { file: 'EXPERIMENTS/LINES/Artboard 2.PNG', label: '2' },
            { file: 'EXPERIMENTS/LINES/Artboard 3.PNG', label: '3' },
        ],
    },
    { file: 'EXPERIMENTS/audreyhobert-animation.gif', title: 'Audrey Hobert Animation', w: 2388, h: 1668 },
    { file: 'EXPERIMENTS/beabadoobee-animationgif.gif', title: 'Beabadoobee Animation', w: 2041, h: 631 },
    { file: 'EXPERIMENTS/hearts2hearts_animation.gif', title: 'Hearts 2 Hearts', w: 2408, h: 767 },
    { file: 'EXPERIMENTS/joyful_flight.jpg', title: 'Joyful Flight', w: 2400, h: 3000 },
    { file: 'EXPERIMENTS/onward.PNG', title: 'Onward', w: 3000, h: 2400 },
    { file: 'EXPERIMENTS/rockplaydate.mp4', title: 'Rock Playdate', w: 800, h: 640, poster: 'EXPERIMENTS/posters/rockplaydate.gif', heavy: true },
    {
        file: 'EXPERIMENTS/GREENSCREEN_SELFPORTRAIT/greenscreenportrait-1.mp4',
        title: 'Green Screen Self Portrait',
        w: 800,
        h: 599,
        poster: 'EXPERIMENTS/posters/greenscreenportrait-1.gif',
        frames: [
            { file: 'EXPERIMENTS/GREENSCREEN_SELFPORTRAIT/greenscreenportrait-1.mp4', label: '1' },
            { file: 'EXPERIMENTS/GREENSCREEN_SELFPORTRAIT/greenscreenportrait-2.jpg', label: '2' },
        ],
    },
    { file: 'EXPERIMENTS/IMG_9281.jpg', title: 'Calligraphy', w: 2194, h: 3239 },
    { file: 'EXPERIMENTS/runningalong.MP4', title: 'Running Along', w: 480, h: 270, poster: 'EXPERIMENTS/posters/runningalong.gif' },
    { file: 'EXPERIMENTS/swordfight.MP4', title: 'Sword Fight', w: 640, h: 360, poster: 'EXPERIMENTS/posters/swordfight.gif' },
    { file: 'EXPERIMENTS/keyvisualmotion_andteam.MP4', title: 'ANDTEAM Key Visual Motion', w: 640, h: 360, poster: 'EXPERIMENTS/posters/keyvisualmotion_andteam.gif' },
];

const experimentImageExts = /\.(png|jpe?g|gif|webp|avif|svg|bmp)([?#].*)?$/i;

function experimentMediaType(src) {
    return experimentImageExts.test(src || '') ? 'image' : 'video';
}

function experimentFrames(item) {
    return item.frames?.length ? item.frames : [{ file: item.file, label: item.title }];
}

function prefersHoverPreview() {
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

function encodeExperimentPath(relativePath) {
    return relativePath
        .split('/')
        .map((segment) => encodeURIComponent(segment))
        .join('/');
}

let experimentsInitialized = false;
let experimentTooltip = null;

function bootExperiments() {
    if (experimentsInitialized || !document.getElementById('experimentsGallery')) return;
    experimentsInitialized = true;
    initExperimentsGallery();
    initExperimentZoom();
}

function initExperimentsGallery() {
    const gallery = document.getElementById('experimentsGallery');
    if (!gallery || gallery.dataset.ready === 'true') return;
    gallery.dataset.ready = 'true';

    const columns = [0, 1, 2].map(() => {
        const column = document.createElement('div');
        column.className = 'experiment-column';
        return column;
    });

    const accentColors = [
        'var(--accent-sky)',
        'var(--accent-green)',
        'var(--accent-yellow)',
        'var(--accent-orange)',
    ];

    const weightedItems = experiments.map((item, index) => {
        const first = experimentFrames(item)[0];
        const el = buildExperimentItem(item, index, first, accentColors[index % accentColors.length]);
        const weight = item.h && item.w ? item.h / item.w : 1;
        return { el, weight };
    });

    const columnHeights = [0, 0, 0];
    weightedItems.forEach(({ el, weight }) => {
        const target = columnHeights.indexOf(Math.min(...columnHeights));
        columnHeights[target] += weight;
        columns[target].appendChild(el);
    });
    columns.forEach((column) => gallery.appendChild(column));

    if (!experimentTooltip) {
        experimentTooltip = document.createElement('div');
        experimentTooltip.className = 'project-tooltip';
        document.body.appendChild(experimentTooltip);
    }

    initExperimentVideoPreviews(gallery);
    bindExperimentGallery(gallery);
}

function renderExperimentTooltip(item) {
    experimentTooltip.innerHTML = `<div class="project-tooltip-title">${item.dataset.tooltip || 'Experiment'}</div>`;
}

function bindExperimentTooltip(gallery) {
    gallery.addEventListener('mouseover', (e) => {
        const item = e.target.closest('.experiment-item');
        if (!item || !gallery.contains(item)) return;
        renderExperimentTooltip(item);
        experimentTooltip.style.opacity = '1';
        experimentTooltip.style.left = `${e.clientX + 5}px`;
        experimentTooltip.style.top = `${e.clientY + 5}px`;
    });

    gallery.addEventListener('mousemove', (e) => {
        if (!experimentTooltip || experimentTooltip.style.opacity !== '1') return;
        experimentTooltip.style.left = `${e.clientX + 5}px`;
        experimentTooltip.style.top = `${e.clientY + 5}px`;
    });

    gallery.addEventListener('mouseleave', () => {
        if (experimentTooltip) experimentTooltip.style.opacity = '0';
    });
}

function buildExperimentItem(item, index, first, accentColor) {
    const src = encodeExperimentPath(first.file);
    const isVideo = experimentMediaType(first.file) === 'video';
    const frameCount = experimentFrames(item).length;
    const title = item.title || 'Experiment';

    const el = document.createElement('div');
    el.className = 'experiment-item';
    el.dataset.index = String(index);
    el.dataset.tooltip = title;
    el.style.setProperty('--nav-color', accentColor);
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', frameCount > 1 ? `Open ${title}, ${frameCount} views` : `Open ${title}`);

    const mediaWrap = document.createElement('div');
    mediaWrap.className = 'experiment-item-media';
    if (item.w && item.h) {
        mediaWrap.style.aspectRatio = `${item.w} / ${item.h}`;
    }

    if (isVideo) {
        const video = document.createElement('video');
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = 'none';
        video.setAttribute('playsinline', '');
        video.setAttribute('webkit-playsinline', '');
        video.setAttribute('data-src', src);
        if (item.poster) video.setAttribute('poster', encodeExperimentPath(item.poster));
        if (item.heavy) video.dataset.heavy = 'true';
        mediaWrap.appendChild(video);
    } else {
        const img = document.createElement('img');
        img.src = src;
        img.alt = title;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.draggable = false;
        mediaWrap.appendChild(img);
    }

    el.appendChild(mediaWrap);
    return el;
}

function loadExperimentVideo(video, options = {}) {
    const { randomStart = true } = options;
    const lazySrc = video.getAttribute('data-src');
    if (!lazySrc) {
        video.play().catch(() => {});
        return;
    }
    if (video.dataset.loading === 'true') return;
    video.dataset.loading = 'true';

    video.src = lazySrc;
    video.removeAttribute('data-src');
    video.preload = 'metadata';
    video.load();
    video.addEventListener('loadedmetadata', () => {
        const duration = video.duration;
        if (randomStart && duration > 3) {
            video.currentTime = Math.random() * Math.max(0, duration - 3);
        }
        video.play().catch(() => {});
    }, { once: true });
    video.addEventListener('error', () => {
        delete video.dataset.loading;
    }, { once: true });
}

function initExperimentVideoPreviews(gallery) {
    gallery.querySelectorAll('.experiment-item-media video').forEach((video) => {
        const host = video.closest('.experiment-item');

        if (prefersHoverPreview()) {
            host.addEventListener('pointerenter', () => {
                loadExperimentVideo(video, { randomStart: false });
            }, { once: true });
            return;
        }

        if (video.dataset.heavy === 'true') return;

        if (!('IntersectionObserver' in window)) {
            loadExperimentVideo(video, { randomStart: false });
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    loadExperimentVideo(video, { randomStart: false });
                } else {
                    video.pause();
                }
            });
        }, { rootMargin: '40px 0px', threshold: 0.15 });
        observer.observe(video);
    });
}

function bindExperimentGallery(gallery) {
    const activate = (item) => {
        const index = Number(item.dataset.index);
        openExperimentZoom(index, 0);
    };

    gallery.addEventListener('click', (e) => {
        const item = e.target.closest('.experiment-item');
        if (item) activate(item);
    });

    gallery.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const item = e.target.closest('.experiment-item');
        if (!item) return;
        e.preventDefault();
        activate(item);
    });

    bindExperimentTooltip(gallery);
}

/* ---------- Zoom viewer ---------- */

let currentExperimentIndex = 0;
let currentExperimentFrame = 0;
let experimentZoomBound = false;

function currentExperiment() {
    return experiments[currentExperimentIndex];
}

function currentExperimentMedia() {
    const frames = experimentFrames(currentExperiment());
    return frames[Math.min(currentExperimentFrame, frames.length - 1)];
}

function initExperimentZoom() {
    const modal = document.getElementById('imageZoomModal');
    const closeBtn = document.getElementById('imageZoomClose');
    const prevBtn = document.getElementById('imageZoomPrev');
    const nextBtn = document.getElementById('imageZoomNext');
    if (!modal || !closeBtn || experimentZoomBound) return;
    experimentZoomBound = true;

    closeBtn.addEventListener('click', closeExperimentZoom);
    prevBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateExperiment(-1);
    });
    nextBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateExperiment(1);
    });

    modal.addEventListener('click', (e) => {
        if (e.target.closest('#zoomedImage, #zoomedIllustrationVideo, .image-zoom-nav, .image-zoom-close, .image-zoom-frame-tabs, .image-zoom-tab')) {
            return;
        }
        closeExperimentZoom();
    });
}

function renderExperimentFrameTabs() {
    const wrap = document.getElementById('imageZoomFrameTabs');
    if (!wrap) return;
    const frames = experimentFrames(currentExperiment());
    wrap.replaceChildren();

    if (frames.length <= 1) {
        wrap.hidden = true;
        return;
    }

    wrap.hidden = false;
    frames.forEach((frame, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'image-zoom-tab image-zoom-frame-tab';
        const active = index === currentExperimentFrame;
        button.classList.toggle('is-active', active);
        button.textContent = frame.label || `View ${index + 1}`;
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
        button.addEventListener('click', (event) => {
            event.stopPropagation();
            currentExperimentFrame = index;
            showCurrentExperimentMedia();
        });
        wrap.appendChild(button);
    });
}

function showCurrentExperimentMedia() {
    const item = currentExperiment();
    const media = currentExperimentMedia();
    const src = encodeExperimentPath(media.file);
    const isVideo = experimentMediaType(media.file) === 'video';

    const img = document.getElementById('zoomedImage');
    const video = document.getElementById('zoomedIllustrationVideo');
    const titleEl = document.getElementById('imageZoomTitle');

    if (titleEl) titleEl.textContent = item?.title || 'Experiment';

    img.hidden = isVideo;
    video.hidden = !isVideo;

    if (isVideo) {
        img.removeAttribute('src');
        if (video.getAttribute('src') !== src) {
            video.src = src;
            video.load();
        }
        video.play().catch(() => {});
    } else {
        video.pause();
        video.removeAttribute('src');
        video.load();
        img.src = src;
        img.alt = item?.title || 'Experiment';
    }

    renderExperimentFrameTabs();
}

function openExperimentZoom(index, frameIndex = 0) {
    const modal = document.getElementById('imageZoomModal');
    if (!modal || !experiments.length) return;

    currentExperimentIndex = ((index % experiments.length) + experiments.length) % experiments.length;
    currentExperimentFrame = frameIndex;

    showCurrentExperimentMedia();

    modal.style.display = 'flex';
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleExperimentKeydown);
}

function closeExperimentZoom() {
    const modal = document.getElementById('imageZoomModal');
    const video = document.getElementById('zoomedIllustrationVideo');
    const img = document.getElementById('zoomedImage');
    if (!modal) return;

    video?.pause();
    video?.removeAttribute('src');
    video?.load();
    img?.removeAttribute('src');
    modal.style.display = 'none';
    modal.classList.remove('active');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', handleExperimentKeydown);
}

function navigateExperiment(direction) {
    if (!experiments.length) return;
    currentExperimentIndex = (currentExperimentIndex + direction + experiments.length) % experiments.length;
    currentExperimentFrame = 0;
    showCurrentExperimentMedia();
}

function handleExperimentKeydown(e) {
    if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateExperiment(-1);
    } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateExperiment(1);
    } else if (e.key === 'Escape') {
        closeExperimentZoom();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootExperiments);
} else {
    bootExperiments();
}

function placeExperimentsNote() {
    const note = document.querySelector('.experiments-running-head');
    const paper = document.querySelector('.info-about-paper');
    if (note && paper && note.parentElement !== paper) {
        paper.appendChild(note);
    }
}

if (document.readyState === 'loading' || document.readyState === 'interactive') {
    document.addEventListener('DOMContentLoaded', placeExperimentsNote);
} else {
    placeExperimentsNote();
}
