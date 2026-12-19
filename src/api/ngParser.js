import { isLevel2Room } from '../data/floorplanData.js';

const IIIF_BASE = 'https://data.ng.ac.uk/iiif/3';
const NG_URI_BASE = 'https://data.ng.ac.uk';

/**
 * Build a IIIF Image API v3 URL for a National Gallery image PID.
 * Public Cantaloupe endpoint enforces maxAllowedSize: 800.
 * @param {string | null} imagePid
 * @param {number} maxSize
 * @returns {string | null}
 */
export function buildIiifUrl(imagePid, maxSize = 600) {
  if (!imagePid) return null;
  const clamped = Math.min(maxSize, 800);
  return `${IIIF_BASE}/${encodeURIComponent(imagePid)}/full/!${clamped},${clamped}/0/default.jpg`;
}

/**
 * Unwrap a field that Elasticsearch returns as a 1-element array (e.g. creation, measurements).
 */
function firstEntry(value) {
  if (Array.isArray(value)) return value[0] || null;
  return value && typeof value === 'object' ? value : null;
}

/**
 * Extract the best IIIF-ready image PID from $.multimedia[] (documented at $.multimedia[0].@admin.uid).
 * Prefers image entries with a processed pyramid TIFF (@processed.zoom) required by Cantaloupe IIIF,
 * falling back to the first image-typed entry, then multimedia[0].
 */
function extractImagePid(source) {
  const media = Array.isArray(source.multimedia) ? source.multimedia : [];
  if (media.length === 0) return null;

  const isImageItem = (item) =>
    Boolean(
      item &&
        item['@admin']?.uid &&
        (item['@type'] === 'image' || item['@datatype']?.actual === 'image')
    );

  // Prefer image entries that have a zoom pyramid TIFF served by IIIF
  const iiifReady = media.find((item) => isImageItem(item) && item['@processed']?.zoom);
  if (iiifReady) {
    return iiifReady['@admin'].uid;
  }

  const firstImage = media.find(isImageItem);
  if (firstImage) {
    return firstImage['@admin'].uid;
  }

  // Fallback to $.multimedia[0].@admin.uid only if not explicitly video/audio
  const fallback = media[0];
  const fallbackType = fallback?.['@type'] || fallback?.['@datatype']?.actual;
  if (fallback?.['@admin']?.uid && fallbackType !== 'video' && fallbackType !== 'audio') {
    return fallback['@admin'].uid;
  }

  return null;
}

/**
 * Extract object title (card title from $.summary.title, full title from $.title[]).
 */
function extractTitles(source) {
  const titles = Array.isArray(source.title) ? source.title : [];
  const fullEntry = titles.find((t) => t?.type === 'full title' && t?.value);
  const shortEntry = titles.find((t) => t?.type === 'short title' && t?.value);
  const summaryTitle = source.summary?.title;

  const shortTitle = summaryTitle || shortEntry?.value || fullEntry?.value || 'Untitled Artwork';
  const fullTitle = fullEntry?.value || summaryTitle || shortEntry?.value || 'Untitled Artwork';

  return { shortTitle, fullTitle };
}

/**
 * Extract artist / maker attribution from $.creation[0].attribution[], falling back
 * to non-historical $.creation[0].maker[] entries.
 */
function extractArtist(creation) {
  const attributions = Array.isArray(creation?.attribution)
    ? creation.attribution
    : [];

  const plainAttr = attributions.find((a) => a?.type === 'attribution' && a?.value)?.value;
  const datedAttr = attributions.find((a) => a?.type === 'attribution with dates' && a?.value)?.value;

  if (plainAttr) {
    return {
      artist: plainAttr,
      artistWithDates: datedAttr || plainAttr,
    };
  }

  const makers = Array.isArray(creation?.maker) ? creation.maker : [];
  const currentMakers = makers.filter((m) => m?.['@link']?.historical !== true);
  const pool = currentMakers.length > 0 ? currentMakers : makers;

  const names = [...new Set(pool.map((m) => m?.summary?.title).filter(Boolean))];
  const fallbackName = names.length > 0 ? names.join(', ') : 'Unknown Artist';

  return {
    artist: fallbackName,
    artistWithDates: datedAttr || fallbackName,
  };
}

/**
 * Extract inventory / object number (e.g. NG35) from $.identifier[].
 */
function extractInventoryNumber(source) {
  const identifiers = Array.isArray(source.identifier) ? source.identifier : [];
  const primary = identifiers.find(
    (id) => id?.type === 'object number' || id?.primary === true
  );
  if (primary?.value) return primary.value;

  const display = identifiers.find((id) => id?.type === 'display number');
  if (display?.value) return display.value;

  return '—';
}

/**
 * Extract dimensions display string from $.measurements[] (preferring Overall).
 */
function extractDimensions(source) {
  const list = Array.isArray(source.measurements)
    ? source.measurements
    : source.measurements
    ? [source.measurements]
    : [];

  const overall = list.find(
    (m) => m?.type?.toLowerCase() === 'overall' && m?.display
  );
  if (overall?.display) return overall.display;

  const firstWithDisplay = list.find((m) => m?.display);
  return firstWithDisplay?.display || null;
}

/**
 * Extract current gallery room / display status from $.location.current.
 */
function extractLocation(source) {
  const locationObj = firstEntry(source.location) || source.location;
  const current = locationObj?.current;
  const title = current?.summary?.title || null;
  const available = current?.['@admin']?.available;
  const floor = typeof current?.floor === 'number' ? current.floor : null;
  const route = Array.isArray(current?.route) ? current.route[0]?.value || null : null;

  if (!title) {
    return {
      room: 'Location unavailable',
      onDisplay: false,
      floor: null,
      route: null,
    };
  }

  const isNotOnDisplay =
    available === false || title.toLowerCase().includes('not on display');
  const onDisplay = !isNotOnDisplay;
  const onLevel2 = onDisplay && isLevel2Room(title);

  return {
    room: title,
    onDisplay,
    onLevel2,
    visitorFloor: onLevel2 ? 'Level 2' : onDisplay ? 'Level 0' : null,
    floor,
    route,
  };
}

/**
 * Format medium and primary support from $.material[].
 */
function extractMedium(source) {
  const materials = Array.isArray(source.material) ? source.material : [];
  const mediums = [];
  const supports = [];

  for (const item of materials) {
    const label = item?.summary?.title;
    if (!label) continue;
    const roles = Array.isArray(item?.['@link']?.role)
      ? item['@link'].role.map((r) => (r?.value || '').toLowerCase())
      : [];

    if (roles.some((r) => r.includes('support'))) {
      supports.push(label);
    } else if (roles.some((r) => r.includes('medium'))) {
      mediums.push(label);
    } else {
      mediums.push(label);
    }
  }

  const uniqueMediums = [...new Set(mediums)];
  const uniqueSupports = [...new Set(supports)];

  if (uniqueMediums.length && uniqueSupports.length) {
    const joined = `${uniqueMediums.join(', ')} on ${uniqueSupports.join(', ')}`;
    return joined.charAt(0).toUpperCase() + joined.slice(1);
  }
  if (uniqueMediums.length) {
    const joined = uniqueMediums.join(', ');
    return joined.charAt(0).toUpperCase() + joined.slice(1);
  }
  if (uniqueSupports.length) {
    const joined = uniqueSupports.join(', ');
    return joined.charAt(0).toUpperCase() + joined.slice(1);
  }
  return null;
}

/**
 * Extract curatorial description (plain text, preferring short text).
 */
function extractDescription(source) {
  const descriptions = Array.isArray(source.description) ? source.description : [];
  const shortText = descriptions.find((d) => d?.type === 'short text' && d?.value)?.value;
  if (shortText) return shortText.trim();

  const longText = descriptions.find((d) => d?.type === 'long text' && d?.value)?.value;
  if (longText) {
    const paragraphs = longText.trim().split(/\n\s*\n/);
    return paragraphs.slice(0, 2).join('\n\n');
  }

  const anyText = descriptions.find((d) => d?.value)?.value;
  return anyText ? anyText.trim() : null;
}

/**
 * Parse an Elasticsearch hit from data.ng.ac.uk/es/public/_search into a clean Artwork model.
 */
export function parseArtworkHit(hit) {
  const source = hit?._source || {};
  const creation = firstEntry(source.creation);
  const accession = firstEntry(source.accession);

  const uid = source['@admin']?.uid || hit?._id || '';
  const { shortTitle, fullTitle } = extractTitles(source);
  const { artist, artistWithDates } = extractArtist(creation);
  const inventoryNumber = extractInventoryNumber(source);
  const dateCreated = creation?.date?.[0]?.value || 'Date unknown';
  const location = extractLocation(source);
  const imagePid = extractImagePid(source);

  const classifications = Array.isArray(source.classification) ? source.classification : [];
  const school = classifications.find((c) => c?.type === 'school')?.value || null;
  const objectType = classifications.find((c) => c?.type === 'classification')?.value || null;

  const places = Array.isArray(creation?.place)
    ? [...new Set(creation.place.map((p) => p?.summary?.title).filter(Boolean))]
    : [];

  const accessionYear = accession?.date?.[0]?.from || null;

  return {
    uid,
    uri: uid ? `${NG_URI_BASE}/${encodeURIComponent(uid)}` : NG_URI_BASE,
    title: shortTitle,
    fullTitle,
    artist,
    artistWithDates,
    dateCreated,
    inventoryNumber,
    room: location.room,
    onDisplay: location.onDisplay,
    onLevel2: location.onLevel2,
    visitorFloor: location.visitorFloor,
    floor: location.floor,
    route: location.route,
    imagePid,
    thumbnailUrl: buildIiifUrl(imagePid, 600),
    largeImageUrl: buildIiifUrl(imagePid, 800),
    dimensions: extractDimensions(source),
    medium: extractMedium(source),
    school,
    objectType,
    place: places.length ? places.join(', ') : null,
    accessionYear,
    description: extractDescription(source),
  };
}
