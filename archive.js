/*
 * Archive content — everything rendered on archive.html (the Archive page).
 *
 * To add work:
 *   - Drop media files under Archive/ (studies/, projects/<name>/, posters/).
 *   - Append an entry to archiveProjects, archiveExternal, or archiveStudies below.
 *
 * Paths are relative to the site root. Fields:
 *   src     media path (video or image)
 *   poster  still image shown before a video loads (Archive/posters/)
 *   label   short tab name in the viewer (defaults to caption, then "View N")
 *   caption description shown in tooltips/viewer
 *   type    optional override — 'video' or 'image' (normally inferred from
 *           the file extension; only set for extensionless/ambiguous URLs)
 *   heavy   don't autoplay on touch devices (large files)
 *   controls show native controls in the viewer instead of muted autoplay
 *   thumb   smaller derivative used for grid cells and the viewer's frame
 *           strip (full `src` still opens in the viewer)
 *   ratio   media aspect ratio as 'w / h' (e.g. '9 / 16') — set this for any
 *           non-16:9 media so the cell renders at the right shape immediately
 *           instead of snapping once the video loads
 */

const archivePoster = (name) => `Archive/posters/${name}`;

// Media kind is inferred from the file extension; set `type` only for
// exceptions (e.g. an extensionless URL). Images: png/jpg/gif/webp/avif/svg.
const archiveImageExts = /\.(png|jpe?g|gif|webp|avif|svg|bmp)([?#].*)?$/i;
function archiveMediaType(entry) {
    if (entry?.type) return entry.type;
    return archiveImageExts.test(entry?.src || '') ? 'image' : 'video';
}

// Projects with multiple assets. Clicking a thumb opens the tabbed viewer,
// which is built from the project's `media` list.
const archiveProjects = [
    {
        id: 'bounce-museum',
        title: 'bounce museum of rubber',
        description: 'An identity for a museum full of elasticity.',
        thumbs: [
            { src: 'Archive/projects/bounce-museum/BounceThumbnail.mp4', poster: archivePoster('BounceThumbnail.jpg'), ratio: '5 / 4' },
        ],
        media: [
            { src: 'Archive/projects/bounce-museum/BounceThumbnail2.mp4', label: 'Thumbnail Alt', caption: 'Alternate thumbnail cut.' },
            { src: 'Archive/projects/bounce-museum/bouncemuseum.mp4', label: 'Intro', caption: 'Intro motion emphasizing elasticity.' },
            { src: 'Archive/projects/bounce-museum/bounce-Signage.mp4', label: 'Signage', caption: 'Signage design applications for the museum.' },
            { src: 'Archive/projects/bounce-museum/Stationery.mp4', label: 'Stationery', caption: 'Stationery design system for administrative use.' },
            { src: 'Archive/projects/bounce-museum/Bounce-Merch.mp4', label: 'Merch', caption: 'Merchandise design for the gift store.' },
        ],
    },
    {
        id: 'american-dream-series',
        title: 'American Dream Series: Part 0',
        description: 'A pilot episode exploring what the American Dream is.',
        thumbs: [
            { src: 'Archive/projects/american-dream/American Dream Series Part 0.mp4#t=2', poster: archivePoster('American-Dream-Series-Part-0.jpg'), heavy: true },
        ],
        media: [
            { src: 'Archive/projects/american-dream/American Dream Series Part 0.mp4', poster: archivePoster('American-Dream-Series-Part-0.jpg'), label: 'Film', caption: 'Pilot episode featuring my mother.', controls: true },
            { src: 'Archive/projects/american-dream/DS3UNIT17_05.jpg', thumb: 'Archive/thumbs/ds3unit17_05-thumb.jpg', label: 'Stills 1', caption: 'Stills.' },
            { src: 'Archive/projects/american-dream/DS3UNIT17_06.jpg', thumb: 'Archive/thumbs/ds3unit17_06-thumb.jpg', label: 'Stills 2', caption: 'Stills.' },
        ],
    },
    {
        id: 'mohawk-rebrand',
        title: 'Mohawk Rebrand Explorations',
        description: 'Identity explorations for Mohawk.',
        thumbs: [
            { src: 'Archive/projects/mohawk-rebrand/Billboard_1.png', thumb: 'Archive/thumbs/billboard_1-thumb.png', ratio: '4 / 3' },
        ],
        media: [
            { src: 'Archive/projects/mohawk-rebrand/Billboard_1.png', thumb: 'Archive/thumbs/billboard_1-thumb.png', label: 'Billboard 1' },
            { src: 'Archive/projects/mohawk-rebrand/Billboard_2.png', thumb: 'Archive/thumbs/billboard_2-thumb.png', label: 'Billboard 2' },
            { src: 'Archive/projects/mohawk-rebrand/MohawkStory_1.png', thumb: 'Archive/thumbs/mohawkstory_1-thumb.png', label: 'Mohawk Story 1' },
            { src: 'Archive/projects/mohawk-rebrand/MohawkStory_2.png', label: 'Mohawk Story 2' },
            { src: 'Archive/projects/mohawk-rebrand/Mohawk_IDHolder.png', thumb: 'Archive/thumbs/mohawk_idholder-thumb.png', label: 'ID Holder' },
            { src: 'Archive/projects/mohawk-rebrand/PaperReam_Packaging.png', thumb: 'Archive/thumbs/paperream_packaging-thumb.png', label: 'Paper Ream Packaging' },
            { src: 'Archive/projects/mohawk-rebrand/Website_Layout.png', thumb: 'Archive/thumbs/website_layout-thumb.png', label: 'Website Layout' },
        ],
    },
    {
        id: 'garden-sigils',
        title: 'Garden Sigils',
        description: 'Sigil studies in three color treatments.',
        thumbs: [
            { src: 'Archive/studies/garden sigils_Thorn.PNG', thumb: 'Archive/thumbs/garden sigils_thorn-thumb.png', ratio: '2388 / 1444' },
        ],
        media: [
            { src: 'Archive/studies/garden sigils_Thorn.PNG', thumb: 'Archive/thumbs/garden sigils_thorn-thumb.png', label: 'Thorn', caption: 'Thorn color treatment.' },
            { src: 'Archive/studies/garden sigils_Petal.PNG', thumb: 'Archive/thumbs/garden sigils_petal-thumb.png', label: 'Petal', caption: 'Petal color treatment.' },
            { src: 'Archive/studies/garden sigils_BW.PNG', thumb: 'Archive/thumbs/garden sigils_bw-thumb.png', label: 'BW', caption: 'Black and white treatment.' },
        ],
    },
];

// Thumbnails that link out to external sites (e.g. Vimeo).
const archiveExternal = [
    {
        title: 'superstition superstition superstition',
        description: 'Film about systems and growing up.',
        href: 'https://vimeo.com/1147527349',
        thumbs: [
            { src: 'Archive/projects/superstition/Mini Clips.mp4', poster: archivePoster('Mini-Clips.jpg') },
        ],
    },
];

// Motion studies — single-asset clips that open in the video zoom viewer.
const archiveStudies = [
    { src: 'Archive/Clayletter_Knight.MP4', poster: archivePoster('Clayletter_Knight.jpg'), tooltip: 'Clayletter Knight', featured: true },
    { src: 'Archive/keyvisualmotion_andteam.MP4', poster: archivePoster('keyvisualmotion_andteam.jpg'), tooltip: 'Key Visual Motion', featured: true },
    { src: 'Archive/runningalong.MP4', poster: archivePoster('runningalong.jpg'), tooltip: 'Running Along', featured: true },
    { src: 'Archive/swordfight.MP4', poster: archivePoster('swordfight.jpg'), tooltip: 'Sword Fight', featured: true },
    { src: 'Archive/watchingfromthewindow.MP4', poster: archivePoster('watchingfromthewindow.jpg'), ratio: '4 / 3', tooltip: 'Watching From The Window', featured: true },
    { src: 'Archive/studies/LexingtonLegends-Loading-Mascot.gif', ratio: '1 / 1', tooltip: 'Lexington Legends Loading Mascot' },
    { src: 'Archive/studies/Birt and Wirm.jpg', thumb: 'Archive/thumbs/birt and wirm-thumb.jpg', ratio: '2550 / 3300', tooltip: 'Birt and Wirm' },
    { src: 'Archive/studies/MYCELIUM_TITLECARD.mp4', poster: archivePoster('MYCELIUM_TITLECARD.jpg'), tooltip: 'Mycelium Title Card', tooltipSubtitle: 'Film title for MYCELIUM, by Veronica Egas.' },
    { src: 'Archive/studies/BrownUniversity_HaloHaloweenCollabwithNadineMacapagal.mp4', poster: archivePoster('BrownUniversity_HaloHaloweenCollabwithNadineMacapagal.jpg'), ratio: '1040 / 1908', tooltip: 'Brown University Halloween Collab' },
    { src: 'Archive/studies/The_Stonecreature.jpg', thumb: 'Archive/thumbs/the_stonecreature-thumb.jpg', ratio: '3000 / 2400', tooltip: 'Stone Creature' },
    { src: 'Archive/studies/CHASINGSUNSETS.mp4', poster: archivePoster('CHASINGSUNSETS.jpg'), tooltip: 'Chasing Sunsets', tooltipSubtitle: 'Film title card for Chasing Sunsets, by Veronica Egas.' },
    { src: 'Archive/studies/LOGO1-FULL.mp4', poster: archivePoster('LOGO1-FULL.jpg'), tooltip: 'Cortis Fan Motion' },
    { src: 'Archive/studies/The-Arrival_vector illustration.png', ratio: '1500 / 1200', tooltip: 'The Arrival' },
    { src: 'Archive/studies/LOGO2-FULL.mp4', poster: archivePoster('LOGO2-FULL.jpg'), tooltip: 'Cortis Fan Motion' },
    { src: 'Archive/studies/Whats at the core.mp4', poster: archivePoster('Whats-at-the-core.jpg'), tooltip: 'Whats At The Core' },
    { src: 'Archive/studies/Use_Your_Clues.jpg', thumb: 'Archive/thumbs/use_your_clues-thumb.jpg', ratio: '3000 / 2400', tooltip: 'Use Your Clues' },
    { src: 'Archive/studies/Comp 2.mp4', poster: archivePoster('Comp-2.jpg'), tooltip: 'Bracketfly' },
    { src: 'Archive/studies/Comp 3.mp4', poster: archivePoster('Comp-3.jpg'), tooltip: 'Face To Face' },
    { src: 'Archive/studies/achat.mp4', poster: archivePoster('achat.jpg'), ratio: '960 / 540', tooltip: 'A Chat' },
    { src: 'Archive/studies/RAFAELMEDIODIA_FORMINMOTION.mp4', poster: archivePoster('RAFAELMEDIODIA_FORMINMOTION.jpg'), tooltip: 'Graphic Design Show' },
    { src: 'Archive/studies/2nd Ad.mp4', poster: archivePoster('2nd-Ad.jpg'), tooltip: 'Jazz TV Ad' },
    { src: 'Archive/studies/The Wizard Is That Way.jpg', thumb: 'Archive/thumbs/the wizard is that way-thumb.jpg', ratio: '3000 / 2400', tooltip: 'The Wizard Is That Way' },
    { src: 'Archive/studies/Bubbles (2).mp4', poster: archivePoster('Bubbles-2.jpg'), ratio: '996 / 616', tooltip: 'Particles' },
    { src: 'Archive/studies/RAFAELMEDIODIA_ASSIGNMENT4_COLORLIGHTSHADOW.mp4', poster: archivePoster('RAFAELMEDIODIA_ASSIGNMENT4_COLORLIGHTSHADOW.jpg'), ratio: '9 / 16', tooltip: 'RISD Museum Show' },
    { src: 'Archive/studies/WaitingROom.png', thumb: 'Archive/thumbs/waitingroom-thumb.png', ratio: '1452 / 1122', tooltip: 'Waiting Room' },
    { src: 'Archive/studies/Chemistry.mp4', poster: archivePoster('Chemistry.jpg'), ratio: '1 / 1', tooltip: 'Movement Exploration' },
    { src: 'Archive/studies/MagicalMischief.mp4', poster: archivePoster('MagicalMischief.jpg'), tooltip: 'Magical Mischief' },
    { src: 'Archive/studies/Doggy Graduation.PNG', thumb: 'Archive/thumbs/doggy graduation-thumb.png', ratio: '2550 / 3300', tooltip: 'Doggy Graduation' },
    { src: 'Archive/studies/fuzzyworms.mp4', poster: archivePoster('fuzzyworms.jpg'), tooltip: 'Fuzzy Worms' },
    { src: 'Archive/studies/CavalryAnimation_Lines.mp4', poster: archivePoster('CavalryAnimation_Lines.jpg'), ratio: '1 / 1', tooltip: 'Cavalry Animation: Lines' },
    { src: 'Archive/studies/newstar!studio.mp4', poster: archivePoster('newstar-studio.jpg'), tooltip: 'New Star Studio' },
    { src: 'Archive/studies/theyrefloatingaround.mp4', poster: archivePoster('theyrefloatingaround.jpg'), ratio: '960 / 540', tooltip: "They're Floating Around" },
    { src: 'Archive/studies/StudioRafael.mp4', poster: archivePoster('StudioRafael.jpg'), tooltip: 'Studio Rafael' },
    { src: 'Archive/studies/EXPIRATIONDATE-POST-GREEN.mp4', poster: archivePoster('EXPIRATIONDATE-POST-GREEN.jpg'), ratio: '1 / 1', tooltip: 'Expiration Date' },
    { src: 'Archive/studies/DingDongProductions.mp4', poster: archivePoster('DingDongProductions.jpg'), tooltip: 'Ding Dong Productions' },
    { src: 'Archive/studies/City_Monster.jpg', thumb: 'Archive/thumbs/city_monster-thumb.jpg', ratio: '3000 / 2400', tooltip: 'City Monster' },
    { src: 'Archive/studies/Masscard_ProductOverview.mp4', poster: archivePoster('Masscard_ProductOverview.jpg'), tooltip: 'Masscard Product Overview' },
    { src: 'Archive/studies/CavalryAnimation_Stars.mp4', poster: archivePoster('CavalryAnimation_Stars.jpg'), ratio: '1 / 1', tooltip: 'Cavalry Animation: Stars' },
    { src: 'Archive/studies/cutitout.mp4', poster: archivePoster('cutitout.jpg'), tooltip: 'Cut It Out' },
    { src: 'Archive/studies/jellyfish.png', thumb: 'Archive/thumbs/jellyfish-thumb.png', tooltip: 'Jellyfish' },
];
