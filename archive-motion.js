// Archive content lives in archive.js (archiveProjects, archiveExternal, archiveStudies).

const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

function prefersHoverPreview() {
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

let motionInitialized = false;
let motionArchiveTooltip = null;
let activeArchiveVideoLoads = 0;
const archiveVideoLoadQueue = [];
const MAX_ARCHIVE_VIDEO_LOADS = 3;

function scheduleMotionWork(fn) {
    if ('requestIdleCallback' in window) {
        requestIdleCallback(fn, { timeout: 250 });
    } else {
        setTimeout(fn, 16);
    }
}

function bootMotion() {
    if (motionInitialized || !document.getElementById('motionGallery')) return;
    motionInitialized = true;
    if (document.getElementById('videoZoomModal')) {
        initVideoZoom();
    }
    scheduleMotionWork(() => {
        initMotionGallery();
        if (isSafari) initArchivePlayAll();
    });
}

function initArchivePlayAll() {
    const overlay = document.getElementById('safariPlayOverlay');
    const playAllButton = document.getElementById('safariPlayAll');

    const playAllVideos = () => {
        document.querySelectorAll('#motionGallery video').forEach((video) => {
            const rect = video.getBoundingClientRect();
            const inView = rect.bottom > 0 && rect.top < window.innerHeight + 200;
            if (!inView) return;
            playLazyArchiveVideo(video, { prioritize: true });
        });
        localStorage.setItem('safariVideosPlayed', 'true');
    };

    const hasVisitedBefore = localStorage.getItem('safariHasVisited') === 'true';
    const hasPlayedBefore = localStorage.getItem('safariVideosPlayed') === 'true';
    localStorage.setItem('safariHasVisited', 'true');

    if (hasVisitedBefore) {
        if (overlay) overlay.style.display = 'none';
        if (hasPlayedBefore) {
            setTimeout(playAllVideos, 500);
        }
    } else if (overlay) {
        overlay.style.display = 'flex';
        overlay.querySelector('.safari-play-button')?.addEventListener('click', () => {
            playAllVideos();
            overlay.style.display = 'none';
        });
    }

    if (playAllButton) {
        playAllButton.style.display = 'block';
        playAllButton.addEventListener('click', playAllVideos);
    }
}

function initMotionVisibilityHandler() {
    document.addEventListener('visibilitychange', () => {
        if (!motionInitialized) return;
        if (document.hidden) {
            document.querySelectorAll('#motionGallery video').forEach((v) => v.pause());
        } else {
            requestAnimationFrame(() => {
                document.querySelectorAll('#motionGallery video').forEach((v) => {
                    if (v.getAttribute('data-src')) return;
                    const r = v.getBoundingClientRect();
                    if (r.bottom > 0 && r.top < window.innerHeight) {
                        v.play().catch(() => {});
                    }
                });
            });
        }
    });
}

function setupMotionOnPage() {
    if (!document.getElementById('motionGallery')) return;

    if (!document.getElementById('archivePanels') && document.getElementById('videoZoomModal')) {
        initVideoZoom();
    }

    if (document.getElementById('archivePanels')) {
        if (typeof registerArchivePanelBoot === 'function') {
            registerArchivePanelBoot('motion', bootMotion);
        }
        if (document.querySelector('.archive-panel[data-panel="motion"]')?.classList.contains('archive-panel--open')) {
            bootMotion();
        }
    } else {
        bootMotion();
        initMotionVisibilityHandler();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupMotionOnPage);
} else {
    setupMotionOnPage();
}

function bindArchivePreviewInteraction(video, options = {}) {
    const { heavy = false } = options;
    const host = video.closest('a, .motion-featured, .motion-video-item') || video;

    if (prefersHoverPreview()) {
        const start = () => playLazyArchiveVideo(video, { randomStart: false });
        host.addEventListener('pointerenter', start, { once: true });
        return;
    }

    // Touch: keep heavy masters as posters; only stream lighter clips near viewport.
    if (heavy || video.dataset.heavy === 'true') {
        return;
    }

    if (!('IntersectionObserver' in window)) {
        playLazyArchiveVideo(video, { randomStart: false });
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                playLazyArchiveVideo(video, { randomStart: false });
            } else {
                video.pause();
            }
        });
    }, { rootMargin: '40px 0px', threshold: 0.15 });

    observer.observe(video);
}

function queueArchiveVideoLoad(vid, options) {
    if (vid.dataset.loadQueued === 'true') return;
    vid.dataset.loadQueued = 'true';
    archiveVideoLoadQueue.push({ vid, options });
    drainArchiveVideoLoadQueue();
}

function drainArchiveVideoLoadQueue() {
    while (activeArchiveVideoLoads < MAX_ARCHIVE_VIDEO_LOADS && archiveVideoLoadQueue.length) {
        const { vid, options } = archiveVideoLoadQueue.shift();
        delete vid.dataset.loadQueued;
        loadLazyArchiveVideo(vid, options);
    }
}

function loadLazyArchiveVideo(vid, options = {}) {
    const { prioritize = false, randomStart = true } = options;
    const lazySrc = vid.getAttribute('data-src');
    if (!lazySrc) {
        vid.play().catch(() => {});
        return;
    }

    if (vid.dataset.loading === 'true') return;
    vid.dataset.loading = 'true';
    activeArchiveVideoLoads += 1;
    let settled = false;
    const done = () => {
        if (settled) return;
        settled = true;
        delete vid.dataset.loading;
        activeArchiveVideoLoads = Math.max(0, activeArchiveVideoLoads - 1);
        drainArchiveVideoLoadQueue();
    };

    vid.src = lazySrc;
    vid.removeAttribute('data-src');
    vid.preload = 'metadata';
    vid.load();
    vid.addEventListener('loadedmetadata', () => {
        const duration = vid.duration;
        if (randomStart && duration > 3) {
            vid.currentTime = Math.random() * Math.max(0, duration - 3);
        }
        vid.play().catch(() => {});
        done();
    }, { once: true });
    vid.addEventListener('error', done, { once: true });
}

function playLazyArchiveVideo(vid, options = {}) {
    const { prioritize = false } = options;
    const panel = vid.closest('.archive-panel[data-panel="motion"]');
    if (panel && !panel.classList.contains('archive-panel--open')) return;

    const lazySrc = vid.getAttribute('data-src');
    if (lazySrc) {
        if (!prioritize && activeArchiveVideoLoads >= MAX_ARCHIVE_VIDEO_LOADS) {
            queueArchiveVideoLoad(vid, options);
            return;
        }
        loadLazyArchiveVideo(vid, options);
        return;
    }
    vid.play().catch(() => {});
}

function renderMotionTooltip(item) {
    const title = item.dataset.tooltip || 'More Motion';
    const subtitle = item.dataset.tooltipSubtitle || '';
    if (subtitle) {
        motionArchiveTooltip.classList.add('project-tooltip--multiline');
        motionArchiveTooltip.innerHTML = `<div class="project-tooltip-title">${title}</div><div class="project-tooltip-subtitle">${subtitle}</div>`;
    } else {
        motionArchiveTooltip.classList.remove('project-tooltip--multiline');
        motionArchiveTooltip.innerHTML = `<div class="project-tooltip-title">${title}</div>`;
    }
}

function syncArchiveItemRatio(item) {
    const media = item.querySelector('video, img');
    if (!media) return;

    const apply = () => {
        const w = media.videoWidth || media.naturalWidth;
        const h = media.videoHeight || media.naturalHeight;
        if (w && h) {
            item.style.aspectRatio = `${w} / ${h}`;
        }
    };

    if (media.tagName === 'VIDEO') {
        if (media.readyState >= 1) apply();
        else media.addEventListener('loadedmetadata', apply, { once: true });
    } else if (media.complete && media.naturalWidth) {
        apply();
    } else {
        media.addEventListener('load', apply, { once: true });
    }
}

function initMotionGallery() {
    const gallery = document.getElementById('motionGallery');
    if (!gallery || gallery.dataset.ready === 'true') return;
    gallery.dataset.ready = 'true';

    if (!motionArchiveTooltip) {
        motionArchiveTooltip = document.createElement('div');
        motionArchiveTooltip.className = 'project-tooltip';
        document.body.appendChild(motionArchiveTooltip);
    }

    const columns = [0, 1, 2].map(() => {
        const column = document.createElement('div');
        column.className = 'motion-column';
        return column;
    });
    const archiveItems = [];
    const queueArchiveItem = (el, ratio, probeSrc) => {
        archiveItems.push({ el, ratio, probeSrc });
    };
    const probeImageRatio = (src) => new Promise((resolve) => {
        const probe = new Image();
        probe.onload = () => resolve(probe.naturalWidth > 0 ? probe.naturalHeight / probe.naturalWidth : null);
        probe.onerror = () => resolve(null);
        probe.src = src;
    });
    const resolveArchiveWeight = ({ ratio, probeSrc }) => {
        const parts = (ratio || '').split('/').map((n) => parseFloat(n));
        if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) {
            return Promise.resolve(parts[1] / parts[0]);
        }
        if (!probeSrc) return Promise.resolve(9 / 16);
        return probeImageRatio(probeSrc).then((r) => (r ? r : 9 / 16));
    };

    const createThumbMedia = (thumb) => {
        if (archiveMediaType(thumb) === 'image') {
            const img = document.createElement('img');
            img.src = thumb.src;
            img.alt = '';
            img.loading = 'lazy';
            img.decoding = 'async';
            img.draggable = false;
            return img;
        }
        const video = document.createElement('video');
        video.setAttribute('data-src', thumb.src);
        const poster = thumb.poster || null;
        if (poster) video.setAttribute('poster', poster);
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = 'none';
        video.setAttribute('playsinline', '');
        video.setAttribute('webkit-playsinline', '');
        return video;
    };

    const appendArchiveStudy = (videoData, studyIndex) => {
        const videoSrc = videoData.src;
        const tooltipText = videoData.tooltip || 'More Motion';
        const isImage = archiveMediaType(videoData) === 'image';

        const videoContainer = document.createElement('div');
        videoContainer.className = 'motion-video-item';
        if (isImage) {
            videoContainer.dataset.archiveStudyIndex = String(studyIndex);
        } else {
            videoContainer.dataset.videoSrc = videoSrc;
        }
        videoContainer.dataset.tooltip = tooltipText;
        videoContainer.setAttribute('role', 'button');
        videoContainer.setAttribute('aria-label', `Open ${tooltipText}`);
        videoContainer.tabIndex = 0;
        if (videoData.ratio) videoContainer.style.aspectRatio = videoData.ratio;
        if (videoData.tooltipSubtitle) {
            videoContainer.dataset.tooltipSubtitle = videoData.tooltipSubtitle;
        }

        const media = createThumbMedia(videoData);
        videoContainer.appendChild(media);
        queueArchiveItem(videoContainer, videoData.ratio, isImage ? videoSrc : videoData.poster);
        syncArchiveItemRatio(videoContainer);
        if (media.tagName === 'VIDEO') {
            bindArchivePreviewInteraction(media, { heavy: true });
        }
    };

    archiveStudies.forEach((videoData, studyIndex) => {
        if (videoData.featured) appendArchiveStudy(videoData, studyIndex);
    });

    archiveProjects.forEach((project) => {
        project.thumbs.forEach((thumb) => {
            const item = document.createElement('div');
            item.className = 'motion-video-item';
            item.dataset.archiveProject = project.id;
            item.dataset.tooltip = project.title;
            item.dataset.tooltipSubtitle = project.description;
            item.setAttribute('role', 'button');
            item.setAttribute('aria-label', `Open ${project.title}`);
            item.tabIndex = 0;
            if (thumb.ratio) item.style.aspectRatio = thumb.ratio;

            const media = createThumbMedia(thumb);
            if (archiveMediaType(thumb) !== 'image' && thumb.heavy) media.dataset.heavy = 'true';
            item.appendChild(media);
            queueArchiveItem(item, thumb.ratio, archiveMediaType(thumb) === 'image' ? thumb.src : thumb.poster);
            syncArchiveItemRatio(item);
            if (media.tagName === 'VIDEO') {
                bindArchivePreviewInteraction(media, { heavy: !!thumb.heavy });
            }
        });
    });

    archiveExternal.forEach((entry) => {
        entry.thumbs.forEach((thumb) => {
            const link = document.createElement('a');
            link.className = 'motion-video-item';
            link.href = entry.href;
            link.target = '_blank';
            link.rel = 'noopener';
            link.dataset.tooltip = entry.title;
            link.dataset.tooltipSubtitle = entry.description;
            link.setAttribute('aria-label', `Open ${entry.title} on Vimeo`);
            if (thumb.ratio) link.style.aspectRatio = thumb.ratio;

            const media = createThumbMedia(thumb);
            link.appendChild(media);
            queueArchiveItem(link, thumb.ratio, archiveMediaType(thumb) === 'image' ? thumb.src : thumb.poster);
            syncArchiveItemRatio(link);
            if (media.tagName === 'VIDEO') {
                bindArchivePreviewInteraction(media, {});
            }
        });
    });

    archiveStudies.forEach((videoData, studyIndex) => {
        if (!videoData.featured) appendArchiveStudy(videoData, studyIndex);
    });

    Promise.all(archiveItems.map((item) =>
        resolveArchiveWeight(item).then((weight) => ({ el: item.el, weight }))
    )).then((weightedItems) => {
        const columnHeights = [0, 0, 0];
        weightedItems.forEach(({ el, weight }) => {
            const target = columnHeights.indexOf(Math.min(...columnHeights));
            columnHeights[target] += weight;
            columns[target].appendChild(el);
        });
        columns.forEach((column) => gallery.appendChild(column));
    });

    gallery.addEventListener('mouseover', (e) => {
        const item = e.target.closest('.motion-video-item');
        if (!item || !gallery.contains(item)) return;
        renderMotionTooltip(item);
        motionArchiveTooltip.style.opacity = '1';
        motionArchiveTooltip.style.left = `${e.clientX + 5}px`;
        motionArchiveTooltip.style.top = `${e.clientY + 5}px`;
    });

    gallery.addEventListener('mousemove', (e) => {
        if (motionArchiveTooltip.style.opacity !== '1') return;
        motionArchiveTooltip.style.left = `${e.clientX + 5}px`;
        motionArchiveTooltip.style.top = `${e.clientY + 5}px`;
    });

    gallery.addEventListener('mouseleave', () => {
        motionArchiveTooltip.style.opacity = '0';
    });

    gallery.addEventListener('click', (e) => {
        const item = e.target.closest('.motion-video-item');
        if (!item) return;
        if (item.dataset.archiveProject) {
            openArchiveMediaViewer(item.dataset.archiveProject);
            return;
        }
        if (item.dataset.archiveStudyIndex !== undefined) {
            openArchiveStudyViewer(Number(item.dataset.archiveStudyIndex));
            return;
        }
        if (item.dataset.videoSrc) {
            openVideoZoom(item.dataset.videoSrc);
        }
    });

    gallery.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const item = e.target.closest('.motion-video-item');
        if (!item) return;
        if (item.dataset.archiveProject) {
            e.preventDefault();
            openArchiveMediaViewer(item.dataset.archiveProject);
            return;
        }
        if (item.dataset.archiveStudyIndex !== undefined) {
            e.preventDefault();
            openArchiveStudyViewer(Number(item.dataset.archiveStudyIndex));
            return;
        }
        if (item.dataset.videoSrc) {
            e.preventDefault();
            openVideoZoom(item.dataset.videoSrc);
        }
    });
}

let currentVideoIndex = 0;
let videoZoomArray = [];

function initVideoZoom() {
    const modal = document.getElementById('videoZoomModal');
    const closeBtn = document.getElementById('videoZoomClose');
    const video = document.getElementById('zoomedVideo');
    if (!modal || !closeBtn || !video) return;

    const closeModal = () => {
        modal.style.display = 'none';
        modal.classList.remove('active');
        video.pause();
        video.currentTime = 0;
        document.removeEventListener('keydown', handleVideoKeydown);
    };

    closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('.video-zoom-container') === null) {
            closeModal();
        }
    });
}

function handleVideoKeydown(e) {
    if (e.key === 'ArrowLeft') {
        navigateVideo(-1);
    } else if (e.key === 'ArrowRight') {
        navigateVideo(1);
    } else if (e.key === 'Escape') {
        const modal = document.getElementById('videoZoomModal');
        const video = document.getElementById('zoomedVideo');
        modal.style.display = 'none';
        modal.classList.remove('active');
        video.pause();
        video.currentTime = 0;
        document.removeEventListener('keydown', handleVideoKeydown);
    }
}

function navigateVideo(direction) {
    if (videoZoomArray.length === 0) return;

    currentVideoIndex = (currentVideoIndex + direction + videoZoomArray.length) % videoZoomArray.length;
    const video = document.getElementById('zoomedVideo');
    const videoFile = videoZoomArray[currentVideoIndex].src;

    video.src = videoFile;
    video.load();
    video.addEventListener('loadedmetadata', () => {
        video.play();
    }, { once: true });
}

function openVideoZoom(videoSrc) {
    const modal = document.getElementById('videoZoomModal');
    const video = document.getElementById('zoomedVideo');

    videoZoomArray = archiveStudies;
    currentVideoIndex = archiveStudies.findIndex(v => v.src === videoSrc);

    if (currentVideoIndex === -1) {
        currentVideoIndex = 0;
    }

    video.src = videoSrc;
    video.load();
    modal.style.display = 'flex';
    modal.classList.add('active');

    document.addEventListener('keydown', handleVideoKeydown);

    video.addEventListener('loadedmetadata', () => {
        video.play();
    }, { once: true });
}

let archiveViewerProject = null;
let archiveViewerIndex = 0;
let archiveViewerBound = false;

const archiveViewerAccents = [
    'var(--accent-sky)',
    'var(--accent-green)',
    'var(--accent-yellow)',
    'var(--accent-orange)',
];

function archiveViewerAccent() {
    const index = archiveProjects.findIndex((p) => p === archiveViewerProject);
    return archiveViewerAccents[(index < 0 ? 0 : index) % archiveViewerAccents.length];
}

function archiveMediaLabel(item, index) {
    return item.label || item.caption || `View ${index + 1}`;
}

function bindArchiveMediaViewer() {
    if (archiveViewerBound) return;
    const modal = document.getElementById('archiveMediaModal');
    if (!modal) return;
    archiveViewerBound = true;

    document.getElementById('archiveMediaClose')?.addEventListener('click', closeArchiveMediaViewer);
    document.getElementById('archiveMediaPrev')?.addEventListener('click', () => navigateArchiveMedia(-1));
    document.getElementById('archiveMediaNext')?.addEventListener('click', () => navigateArchiveMedia(1));

    modal.addEventListener('click', (e) => {
        if (e.target.closest('#zoomedImage, #zoomedIllustrationVideo, .image-zoom-nav, .image-zoom-close, .image-zoom-frames, .image-zoom-tab')) {
            return;
        }
        closeArchiveMediaViewer();
    });
}

function openArchiveMediaViewer(projectOrId) {
    const project = typeof projectOrId === 'string'
        ? archiveProjects.find((p) => p.id === projectOrId)
        : projectOrId;
    if (!project || !project.media || !project.media.length) return;
    bindArchiveMediaViewer();

    archiveViewerProject = project;
    archiveViewerIndex = 0;

    const modal = document.getElementById('archiveMediaModal');
    modal.style.setProperty('--nav-color', archiveViewerAccent());
    modal.style.display = 'flex';
    modal.classList.add('active');
    modal.removeAttribute('aria-hidden');
    document.body.style.overflow = 'hidden';

    refreshArchiveViewer();
    document.addEventListener('keydown', handleArchiveViewerKeydown);
}

function openArchiveStudyViewer(studyIndex) {
    const study = archiveStudies[studyIndex];
    if (!study) return;
    openArchiveMediaViewer({
        title: study.tooltip || 'Archive',
        media: [{
            type: archiveMediaType(study),
            src: study.src,
            poster: study.poster || null,
            label: study.tooltip || 'View 1',
            caption: study.tooltipSubtitle || '',
        }],
    });
}

function closeArchiveMediaViewer() {
    const modal = document.getElementById('archiveMediaModal');
    if (!modal) return;

    const video = document.getElementById('zoomedIllustrationVideo');
    video?.pause();
    video?.removeAttribute('src');
    video?.load();
    const img = document.getElementById('zoomedImage');
    img?.removeAttribute('src');

    modal.style.display = 'none';
    modal.classList.remove('active', 'is-loading', 'has-frames');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', handleArchiveViewerKeydown);
    archiveViewerProject = null;
}

function handleArchiveViewerKeydown(e) {
    if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateArchiveMedia(-1);
    } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateArchiveMedia(1);
    } else if (e.key === 'Escape') {
        e.preventDefault();
        closeArchiveMediaViewer();
    }
}

function navigateArchiveMedia(direction) {
    if (!archiveViewerProject) return;
    selectArchiveMedia(archiveViewerIndex + direction);
}

function selectArchiveMedia(index) {
    if (!archiveViewerProject) return;
    const total = archiveViewerProject.media.length;
    archiveViewerIndex = ((index % total) + total) % total;
    refreshArchiveViewer();
}

function renderArchiveViewerTabs() {
    const wrap = document.getElementById('archiveZoomFrameTabs');
    const titleEl = document.getElementById('archiveZoomTitle');
    if (!titleEl || !archiveViewerProject) return;

    if (wrap) {
        wrap.hidden = true;
        wrap.replaceChildren();
    }

    const item = archiveViewerProject.media[archiveViewerIndex];
    titleEl.textContent = (item && (item.label || item.caption)) || archiveViewerProject.title;
}

function renderArchiveViewerFrames() {
    const strip = document.getElementById('archiveZoomFrames');
    const modal = document.getElementById('archiveMediaModal');
    if (!strip || !modal || !archiveViewerProject) return;

    const media = archiveViewerProject.media;
    const hasFrames = media.length > 1;
    modal.classList.toggle('has-frames', hasFrames);
    strip.hidden = !hasFrames;
    strip.replaceChildren();
    if (!hasFrames) return;
    strip.setAttribute('aria-label', `${archiveViewerProject.title} media`);

    media.forEach((entry, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'image-zoom-frame';
        if (index === archiveViewerIndex) button.classList.add('is-active');
        button.setAttribute('aria-label', archiveMediaLabel(entry, index));
        button.setAttribute('aria-pressed', index === archiveViewerIndex ? 'true' : 'false');

        if (archiveMediaType(entry) === 'video') {
            const thumb = document.createElement('video');
            thumb.muted = true;
            thumb.playsInline = true;
            thumb.preload = 'none';
            const poster = entry.poster || null;
            if (poster) {
                thumb.setAttribute('poster', poster);
            } else {
                thumb.preload = 'metadata';
                thumb.src = entry.src;
            }
            button.appendChild(thumb);
        } else {
            const thumb = document.createElement('img');
            thumb.src = entry.thumb || entry.src;
            thumb.alt = '';
            thumb.loading = 'lazy';
            thumb.draggable = false;
            button.appendChild(thumb);
        }

        button.addEventListener('click', (event) => {
            event.stopPropagation();
            selectArchiveMedia(index);
        });
        strip.appendChild(button);
    });
}

function refreshArchiveViewer() {
    const project = archiveViewerProject;
    if (!project) return;

    const item = project.media[archiveViewerIndex];
    const modal = document.getElementById('archiveMediaModal');
    const img = document.getElementById('zoomedImage');
    const video = document.getElementById('zoomedIllustrationVideo');
    if (!modal || !img || !video) return;

    renderArchiveViewerTabs();
    renderArchiveViewerFrames();

    modal.classList.add('is-loading');
    const markReady = () => modal.classList.remove('is-loading');

    video.pause();
    video.removeAttribute('src');
    video.removeAttribute('controls');
    video.load();
    img.removeAttribute('src');

    if (archiveMediaType(item) === 'video') {
        img.hidden = true;
        video.hidden = false;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        if (item.controls) {
            video.setAttribute('controls', '');
        } else {
            video.removeAttribute('controls');
        }
        video.addEventListener('loadeddata', markReady, { once: true });
        video.addEventListener('error', markReady, { once: true });
        video.src = item.src;
        video.load();
        video.play().catch(() => {});
    } else {
        video.hidden = true;
        img.hidden = false;
        img.alt = item.caption || project.title;
        img.addEventListener('load', markReady, { once: true });
        img.addEventListener('error', markReady, { once: true });
        img.src = item.src;
        if (img.complete && img.naturalWidth > 0) markReady();
    }
}
