import { parseArtworkHit } from './ngParser.js';

const API_ENDPOINT = '/api/ng';

// Curated inventory numbers for the initial gallery landing view (all currently on display on Level 2)
const CURATED_HIGHLIGHTS = [
  'NG3863', // Vincent van Gogh — Sunflowers (Room 43)
  'NG4452', // Titian — The Vendramin Family (Room 10)
  'NG221',  // Rembrandt — Self Portrait at the Age of 63 (Room 22)
  'NG524',  // J.M.W. Turner — The Fighting Temeraire (Room 40)
  'NG1314', // Hans Holbein the Younger — The Ambassadors (Room 4)
  'NG172',  // Caravaggio — The Supper at Emmaus (Room 32)
  'NG2057', // Diego Velázquez — The Rokeby Venus (Room 19)
  'NG3908', // Georges Seurat — Bathers at Asnières (Room 44)
  'NG1383', // Johannes Vermeer — A Young Woman standing at a Virginal (Room 25)
  'NG1093', // Leonardo da Vinci — The Virgin of the Rocks (Room 51)
  'NG1171', // Raphael — The Ansidei Madonna (Room 61)
  'NG6480', // Raphael — Saint John the Baptist Preaching (Room 61)
];

// Non-direct attribution qualifiers excluded when searching an artist's name
// (unless the user explicitly includes one of these terms in their query)
const INDIRECT_ATTRIBUTION_QUALIFIERS = [
  'follower of',
  'after',
  'workshop of',
  'studio of',
  'circle of',
  'imitator of',
  'style of',
  'copy after',
  'manner of',
];

// Exclude heavy bibliography/transcript fields while preserving full creation, measurements,
// location, multimedia, material, identifier, classification, and plain-text descriptions.
const SOURCE_FILTER = {
  excludes: [
    'bibliography',
    'note',
    'provenance',
    'exhibition',
    'archive',
    'description.formatted',
  ],
};

// Base filter applied to every query: collection objects currently on display in the gallery
function buildOnDisplayBool(extra = {}) {
  return {
    filter: [
      { term: { '@datatype.base': 'object' } },
      { exists: { field: 'location.current.summary.title' } },
      ...(extra.filter || []),
    ],
    must_not: [
      { term: { 'location.current.@admin.available': false } },
      { match_phrase: { 'location.current.summary.title': 'Not on display' } },
      ...(extra.must_not || []),
    ],
    ...(extra.must ? { must: extra.must } : {}),
    ...(extra.should ? { should: extra.should } : {}),
    ...(extra.minimum_should_match !== undefined
      ? { minimum_should_match: extra.minimum_should_match }
      : {}),
  };
}

/**
 * Execute a raw Elasticsearch query via the local Vite proxy (/api/ng).
 */
async function postQuery(payload, signal) {
  const response = await fetch(API_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    throw new Error(`National Gallery API responded with HTTP ${response.status}`);
  }

  return response.json();
}

/**
 * Build a strict artist-attribution query matching only paintings by the searched artist.
 */
function buildArtistPayload(trimmed, { from, size }) {
  const lower = trimmed.toLowerCase();
  const userAskedForIndirect = INDIRECT_ATTRIBUTION_QUALIFIERS.some((q) =>
    lower.includes(q)
  );

  const mustNot = userAskedForIndirect
    ? []
    : INDIRECT_ATTRIBUTION_QUALIFIERS.map((qualifier) => ({
        match_phrase: { 'creation.attribution.value': qualifier },
      }));

  return {
    from,
    size,
    _source: SOURCE_FILTER,
    query: {
      bool: buildOnDisplayBool({
        must: [
          {
            match: {
              'creation.attribution.value': {
                query: trimmed,
                operator: 'and',
              },
            },
          },
        ],
        should: [
          {
            match_phrase: {
              'creation.attribution.value': {
                query: trimmed,
                boost: 5,
              },
            },
          },
        ],
        must_not: mustNot,
      }),
    },
  };
}

/**
 * Build an inventory-number lookup payload (on display only).
 */
function buildInventoryPayload(compactUpper, { from, size }) {
  return {
    from,
    size,
    _source: SOURCE_FILTER,
    query: {
      bool: buildOnDisplayBool({
        must: [
          {
            match_phrase: {
              'identifier.value': compactUpper,
            },
          },
        ],
      }),
    },
  };
}

/**
 * Build a title/inventory fallback payload (on display only, excluding descriptions
 * so non-matching artworks mentioning a name in essays are never mixed in).
 */
function buildTitlePayload(trimmed, { from, size }) {
  const compactUpper = trimmed.replace(/\s+/g, '').toUpperCase();

  return {
    from,
    size,
    _source: SOURCE_FILTER,
    query: {
      bool: buildOnDisplayBool({
        should: [
          {
            match_phrase: {
              'identifier.value': {
                query: compactUpper,
                boost: 20,
              },
            },
          },
          {
            match_phrase: {
              'summary.title': {
                query: trimmed,
                boost: 10,
              },
            },
          },
          {
            multi_match: {
              query: trimmed,
              type: 'best_fields',
              operator: 'and',
              fields: [
                'summary.title^6',
                'title.value^4',
                'identifier.value^8',
              ],
            },
          },
        ],
        minimum_should_match: 1,
      }),
    },
  };
}

/**
 * Search on-display National Gallery artworks via the local Vite proxy (/api/ng).
 *
 * Strategy:
 * 1. Empty query -> curated on-display highlights.
 * 2. Inventory number (e.g. NG3863, L995) -> strict inventory match (on display).
 * 3. Artist name check -> strict match on creation.attribution.value (on display).
 *    If any paintings match the artist name, return ONLY paintings by that artist.
 * 4. Otherwise -> match on artwork title / inventory number (on display).
 */
export async function searchArtworks({
  query = '',
  from = 0,
  size = 24,
  matchMode = null,
  signal,
} = {}) {
  const trimmed = (query || '').trim();

  // 1. Curated on-display highlights
  if (!trimmed) {
    const payload = {
      from: 0,
      size: CURATED_HIGHLIGHTS.length,
      _source: SOURCE_FILTER,
      query: {
        bool: buildOnDisplayBool({
          should: CURATED_HIGHLIGHTS.map((inv) => ({
            match_phrase: { 'identifier.value': inv },
          })),
          minimum_should_match: 1,
        }),
      },
    };

    const data = await postQuery(payload, signal);
    const hits = Array.isArray(data?.hits?.hits) ? data.hits.hits : [];
    const artworks = hits
      .map(parseArtworkHit)
      .filter((art) => art.onDisplay);

    const orderMap = new Map(CURATED_HIGHLIGHTS.map((id, idx) => [id, idx]));
    artworks.sort((a, b) => {
      const ia = orderMap.has(a.inventoryNumber) ? orderMap.get(a.inventoryNumber) : 999;
      const ib = orderMap.has(b.inventoryNumber) ? orderMap.get(b.inventoryNumber) : 999;
      return ia - ib;
    });

    return {
      artworks,
      total: artworks.length,
      totalRelation: 'eq',
      isCurated: true,
      matchMode: 'curated',
    };
  }

  // 2. Inventory number query (e.g. NG3863, NG 4452, L995)
  const compactUpper = trimmed.replace(/\s+/g, '').toUpperCase();
  const looksLikeInventory = /^(NG|L|X)\d+/i.test(compactUpper);

  if (looksLikeInventory || matchMode === 'inventory') {
    const data = await postQuery(buildInventoryPayload(compactUpper, { from, size }), signal);
    const hits = Array.isArray(data?.hits?.hits) ? data.hits.hits : [];
    const artworks = hits.map(parseArtworkHit).filter((art) => art.onDisplay);
    return {
      artworks,
      total: data?.hits?.total?.value ?? artworks.length,
      totalRelation: data?.hits?.total?.relation ?? 'eq',
      isCurated: false,
      matchMode: 'inventory',
    };
  }

  // 3. Artist-name query first (when paginating, honor previous matchMode)
  if (matchMode !== 'title') {
    const artistData = await postQuery(buildArtistPayload(trimmed, { from, size }), signal);
    const artistHits = Array.isArray(artistData?.hits?.hits) ? artistData.hits.hits : [];
    const artistTotal = artistData?.hits?.total?.value ?? artistHits.length;

    if (artistTotal > 0 || matchMode === 'artist') {
      const artworks = artistHits.map(parseArtworkHit).filter((art) => art.onDisplay);
      return {
        artworks,
        total: artistTotal,
        totalRelation: artistData?.hits?.total?.relation ?? 'eq',
        isCurated: false,
        matchMode: 'artist',
      };
    }
  }

  // 4. Title / inventory fallback when the query doesn't match an artist name
  const titleData = await postQuery(buildTitlePayload(trimmed, { from, size }), signal);
  const titleHits = Array.isArray(titleData?.hits?.hits) ? titleData.hits.hits : [];
  const artworks = titleHits.map(parseArtworkHit).filter((art) => art.onDisplay);

  return {
    artworks,
    total: titleData?.hits?.total?.value ?? artworks.length,
    totalRelation: titleData?.hits?.total?.relation ?? 'eq',
    isCurated: false,
    matchMode: 'title',
  };
}

/**
 * Fetch all on-display paintings currently hanging in a specific gallery room (e.g. "Room 43").
 */
export async function getArtworksByRoom(roomName, { signal } = {}) {
  const payload = {
    from: 0,
    size: 80,
    _source: SOURCE_FILTER,
    query: {
      bool: buildOnDisplayBool({
        filter: [
          {
            term: {
              'location.current.summary.title.keyword': roomName,
            },
          },
        ],
      }),
    },
  };

  const data = await postQuery(payload, signal);
  const hits = Array.isArray(data?.hits?.hits) ? data.hits.hits : [];
  const artworks = hits
    .map(parseArtworkHit)
    .filter((art) => art.onDisplay)
    .sort((a, b) => a.title.localeCompare(b.title));

  return {
    roomName,
    artworks,
    total: data?.hits?.total?.value ?? artworks.length,
  };
}
