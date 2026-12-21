/*
 * Sandbox content — everything rendered on sandbox.html.
 *
 * To add work:
 *   - Drop media files under SANDBOX/.
 *   - Append an entry to `sandbox` below.
 *
 * Paths are relative to the site root. Fields:
 *   file    media path (image, gif, or video)
 *   title   shown in the hover tooltip and viewer
 *   w / h   pixel dimensions — used for the cell shape and column balance
 *   poster  still image shown before a video loads (SANDBOX/posters/)
 *   heavy   don't autoplay on touch devices (large files)
 *   frames  optional extra views: [{ file, label }] — `file` is the first view
 */

const sandbox = [
    { file: 'SANDBOX/Untitled_Artwork 2.PNG', title: 'Knightmosh', w: 2676, h: 3289 },
    {
        file: 'SANDBOX/sleepy.mp4',
        title: 'Sleepy / Wake Up',
        w: 448,
        h: 358,
        poster: 'SANDBOX/posters/sleepy.gif',
        frames: [
            { file: 'SANDBOX/sleepy.mp4', label: 'Sleepy' },
            { file: 'SANDBOX/wakeup.mp4', label: 'Wake Up' },
        ],
    },
    { file: 'SANDBOX/watchingfromthewindow.MP4', title: 'Watching From The Window', w: 640, h: 480, poster: 'SANDBOX/posters/watchingfromthewindow.gif', heavy: true },
    {
        file: 'SANDBOX/GREENSCREEN/greenscreen-1.mp4',
        title: 'Green Screen',
        w: 800,
        h: 450,
        poster: 'SANDBOX/posters/greenscreen-1.gif',
        frames: [
            { file: 'SANDBOX/GREENSCREEN/greenscreen-1.mp4', label: '1' },
            { file: 'SANDBOX/GREENSCREEN/greenscreen-2.mp4', label: '2' },
            { file: 'SANDBOX/GREENSCREEN/greenscreen-3.mp4', label: '3' },
        ],
    },
    { file: 'SANDBOX/24FPS.jpg', title: '24 FPS', w: 1440, h: 1476 },
    { file: 'SANDBOX/nahidlawakosaimo.jpg', title: 'Nahidlaw Ako Sa Imo', w: 1440, h: 1152 },
    { file: 'SANDBOX/palangga.jpg', title: 'Palangga', w: 1440, h: 766 },
    { file: 'SANDBOX/self-portrait.jpg', title: 'Self Portrait', w: 1080, h: 1256 },
    { file: 'SANDBOX/squeakyclean-poster.jpg', title: 'Squeaky Clean', w: 1080, h: 1350 },
    {
        file: 'SANDBOX/garden sigils_Thorn.PNG',
        title: 'Garden Sigils',
        w: 2388,
        h: 1444,
        frames: [
            { file: 'SANDBOX/garden sigils_Thorn.PNG', label: 'Thorn' },
            { file: 'SANDBOX/garden sigils_Petal.PNG', label: 'Petal' },
            { file: 'SANDBOX/garden sigils_BW.PNG', label: 'BW' },
        ],
    },
    {
        file: 'SANDBOX/LINES/Artboard 2-1.PNG',
        title: 'Line Studies',
        w: 2400,
        h: 3000,
        frames: [
            { file: 'SANDBOX/LINES/Artboard 2-1.PNG', label: '1' },
            { file: 'SANDBOX/LINES/Artboard 2.PNG', label: '2' },
            { file: 'SANDBOX/LINES/Artboard 3.PNG', label: '3' },
        ],
    },
    { file: 'SANDBOX/audreyhobert-animation.gif', title: 'Audrey Hobert Animation', w: 2388, h: 1668 },
    { file: 'SANDBOX/beabadoobee-animationgif.gif', title: 'Beabadoobee Animation', w: 2041, h: 631 },
    { file: 'SANDBOX/hearts2hearts_animation.gif', title: 'Hearts 2 Hearts', w: 2408, h: 767 },
    { file: 'SANDBOX/joyful_flight.jpg', title: 'Joyful Flight', w: 2400, h: 3000 },
    { file: 'SANDBOX/onward.PNG', title: 'Onward', w: 3000, h: 2400 },
    { file: 'SANDBOX/rockplaydate.mp4', title: 'Rock Playdate', w: 800, h: 640, poster: 'SANDBOX/posters/rockplaydate.gif', heavy: true },
    {
        file: 'SANDBOX/GREENSCREEN_SELFPORTRAIT/greenscreenportrait-1.mp4',
        title: 'Green Screen Self Portrait',
        w: 800,
        h: 599,
        poster: 'SANDBOX/posters/greenscreenportrait-1.gif',
        frames: [
            { file: 'SANDBOX/GREENSCREEN_SELFPORTRAIT/greenscreenportrait-1.mp4', label: '1' },
            { file: 'SANDBOX/GREENSCREEN_SELFPORTRAIT/greenscreenportrait-2.jpg', label: '2' },
        ],
    },
    { file: 'SANDBOX/IMG_9281.jpg', title: 'Calligraphy', w: 2194, h: 3239 },
    { file: 'SANDBOX/runningalong.MP4', title: 'Running Along', w: 480, h: 270, poster: 'SANDBOX/posters/runningalong.gif' },
    { file: 'SANDBOX/swordfight.MP4', title: 'Sword Fight', w: 640, h: 360, poster: 'SANDBOX/posters/swordfight.gif' },
    { file: 'SANDBOX/keyvisualmotion_andteam.MP4', title: 'ANDTEAM Key Visual Motion', w: 640, h: 360, poster: 'SANDBOX/posters/keyvisualmotion_andteam.gif' },
];

const sandboxImageExts = /\.(png|jpe?g|gif|webp|avif|svg|bmp)([?#].*)?$/i;

function sandboxMediaType(src) {
    return sandboxImageExts.test(src || '') ? 'image' : 'video';
}

function sandboxFrames(item) {
    return item.frames?.length ? item.frames : [{ file: item.file, label: item.title }];
}

function prefersHoverPreview() {
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

function encodeSandboxPath(relativePath) {
    return relativePath
        .split('/')
        .map((segment) => encodeURIComponent(segment))
        .join('/');
}

let sandboxInitialized = false;
let sandboxTooltip = null;

function bootSandbox() {
    if (sandboxInitialized || !document.getElementById('sandboxGallery')) return;
    sandboxInitialized = true;
    initSandboxGallery();
    initSandboxZoom();
}

function initSandboxGallery() {
    const gallery = document.getElementById('sandboxGallery');
    if (!gallery || gallery.dataset.ready === 'true') return;
    gallery.dataset.ready = 'true';

    const columns = [0, 1, 2].map(() => {
        const column = document.createElement('div');
        column.className = 'sandbox-column';
        return column;
    });

    const accentColors = [
        'var(--accent-sky)',
        'var(--accent-green)',
        'var(--accent-yellow)',
        'var(--accent-orange)',
    ];

    const weightedItems = sandbox.map((item, index) => {
        const first = sandboxFrames(item)[0];
        const el = buildSandboxItem(item, index, first, accentColors[index % accentColors.length]);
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

    if (!sandboxTooltip) {
        sandboxTooltip = document.createElement('div');
        sandboxTooltip.className = 'project-tooltip';
        document.body.appendChild(sandboxTooltip);
    }

    initSandboxVideoPreviews(gallery);
    bindSandboxGallery(gallery);
}

function renderSandboxTooltip(item) {
    sandboxTooltip.innerHTML = `<div class="project-tooltip-title">${item.dataset.tooltip || 'Sandbox'}</div>`;
}

function bindSandboxTooltip(gallery) {
    gallery.addEventListener('mouseover', (e) => {
        const item = e.target.closest('.sandbox-item');
        if (!item || !gallery.contains(item)) return;
        renderSandboxTooltip(item);
        sandboxTooltip.style.opacity = '1';
        sandboxTooltip.style.left = `${e.clientX + 5}px`;
        sandboxTooltip.style.top = `${e.clientY + 5}px`;
    });

    gallery.addEventListener('mousemove', (e) => {
        if (!sandboxTooltip || sandboxTooltip.style.opacity !== '1') return;
        sandboxTooltip.style.left = `${e.clientX + 5}px`;
        sandboxTooltip.style.top = `${e.clientY + 5}px`;
    });

    gallery.addEventListener('mouseleave', () => {
        if (sandboxTooltip) sandboxTooltip.style.opacity = '0';
    });
}

function buildSandboxItem(item, index, first, accentColor) {
    const src = encodeSandboxPath(first.file);
    const isVideo = sandboxMediaType(first.file) === 'video';
    const frameCount = sandboxFrames(item).length;
    const title = item.title || 'Sandbox';

    const el = document.createElement('div');
    el.className = 'sandbox-item';
    el.dataset.index = String(index);
    el.dataset.tooltip = title;
    el.style.setProperty('--nav-color', accentColor);
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', frameCount > 1 ? `Open ${title}, ${frameCount} views` : `Open ${title}`);

    const mediaWrap = document.createElement('div');
    mediaWrap.className = 'sandbox-item-media';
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
        if (item.poster) video.setAttribute('poster', encodeSandboxPath(item.poster));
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

function loadSandboxVideo(video, options = {}) {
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

function initSandboxVideoPreviews(gallery) {
    gallery.querySelectorAll('.sandbox-item-media video').forEach((video) => {
        const host = video.closest('.sandbox-item');

        if (prefersHoverPreview()) {
            host.addEventListener('pointerenter', () => {
                loadSandboxVideo(video, { randomStart: false });
            }, { once: true });
            return;
        }

        if (video.dataset.heavy === 'true') return;

        if (!('IntersectionObserver' in window)) {
            loadSandboxVideo(video, { randomStart: false });
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    loadSandboxVideo(video, { randomStart: false });
                } else {
                    video.pause();
                }
            });
        }, { rootMargin: '40px 0px', threshold: 0.15 });
        observer.observe(video);
    });
}

function bindSandboxGallery(gallery) {
    const activate = (item) => {
        const index = Number(item.dataset.index);
        openSandboxZoom(index, 0);
    };

    gallery.addEventListener('click', (e) => {
        const item = e.target.closest('.sandbox-item');
        if (item) activate(item);
    });

    gallery.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const item = e.target.closest('.sandbox-item');
        if (!item) return;
        e.preventDefault();
        activate(item);
    });

    bindSandboxTooltip(gallery);
}

/* ---------- Zoom viewer ---------- */

let currentSandboxIndex = 0;
let currentSandboxFrame = 0;
let sandboxZoomBound = false;

function currentSandbox() {
    return sandbox[currentSandboxIndex];
}

function currentSandboxMedia() {
    const frames = sandboxFrames(currentSandbox());
    return frames[Math.min(currentSandboxFrame, frames.length - 1)];
}

function initSandboxZoom() {
    const modal = document.getElementById('imageZoomModal');
    const closeBtn = document.getElementById('imageZoomClose');
    const prevBtn = document.getElementById('imageZoomPrev');
    const nextBtn = document.getElementById('imageZoomNext');
    if (!modal || !closeBtn || sandboxZoomBound) return;
    sandboxZoomBound = true;

    closeBtn.addEventListener('click', closeSandboxZoom);
    prevBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateSandbox(-1);
    });
    nextBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateSandbox(1);
    });

    modal.addEventListener('click', (e) => {
        if (e.target.closest('#zoomedImage, #zoomedIllustrationVideo, .image-zoom-nav, .image-zoom-close, .image-zoom-frame-tabs, .image-zoom-tab')) {
            return;
        }
        closeSandboxZoom();
    });
}

function renderSandboxFrameTabs() {
    const wrap = document.getElementById('imageZoomFrameTabs');
    if (!wrap) return;
    const frames = sandboxFrames(currentSandbox());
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
        const active = index === currentSandboxFrame;
        button.classList.toggle('is-active', active);
        button.textContent = frame.label || `View ${index + 1}`;
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
        button.addEventListener('click', (event) => {
            event.stopPropagation();
            currentSandboxFrame = index;
            showCurrentSandboxMedia();
        });
        wrap.appendChild(button);
    });
}

function showCurrentSandboxMedia() {
    const item = currentSandbox();
    const media = currentSandboxMedia();
    const src = encodeSandboxPath(media.file);
    const isVideo = sandboxMediaType(media.file) === 'video';

    const img = document.getElementById('zoomedImage');
    const video = document.getElementById('zoomedIllustrationVideo');
    const titleEl = document.getElementById('imageZoomTitle');

    if (titleEl) titleEl.textContent = item?.title || 'Sandbox';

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
        img.alt = item?.title || 'Sandbox';
    }

    renderSandboxFrameTabs();
}

function openSandboxZoom(index, frameIndex = 0) {
    const modal = document.getElementById('imageZoomModal');
    if (!modal || !sandbox.length) return;

    currentSandboxIndex = ((index % sandbox.length) + sandbox.length) % sandbox.length;
    currentSandboxFrame = frameIndex;

    showCurrentSandboxMedia();

    modal.style.display = 'flex';
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleSandboxKeydown);
}

function closeSandboxZoom() {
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
    document.removeEventListener('keydown', handleSandboxKeydown);
}

function navigateSandbox(direction) {
    if (!sandbox.length) return;
    currentSandboxIndex = (currentSandboxIndex + direction + sandbox.length) % sandbox.length;
    currentSandboxFrame = 0;
    showCurrentSandboxMedia();
}

function handleSandboxKeydown(e) {
    if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateSandbox(-1);
    } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateSandbox(1);
    } else if (e.key === 'Escape') {
        closeSandboxZoom();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSandbox);
} else {
    bootSandbox();
}

function placeSandboxNote() {
    const note = document.querySelector('.sandbox-running-head');
    const paper = document.querySelector('.info-about-paper');
    if (note && paper && note.parentElement !== paper) {
        paper.appendChild(note);
    }
}

if (document.readyState === 'loading' || document.readyState === 'interactive') {
    document.addEventListener('DOMContentLoaded', placeSandboxNote);
} else {
    placeSandboxNote();
}
