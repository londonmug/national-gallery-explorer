# National Gallery Public API Schema (`data.ng.ac.uk`)

Verified against live responses from `POST https://data.ng.ac.uk/es/public/_search` (Elasticsearch index `public`).

## Important Index Note

The `public` index contains multiple record types (including CALM `archive` records and TMS `object` records). Artwork queries **must** filter on:

```json
{ "term": { "@datatype.base": "object" } }
```

This restricts results to collection objects (3,766 records at time of inspection), rather than archival letters and documents.

---

## Verified Field Paths (within `hits.hits[i]._source`)

| Concept | Primary JSON Path | Fallback / Notes | Sample Value |
| --- | --- | --- | --- |
| **Object PID / URI** | `$.@admin.uid` | Also at `hits.hits[i]._id` and `$.identifier[?(@.type=="PID")].value`. Persistent URI: `https://data.ng.ac.uk/{uid}` | `"0GE6-0001-0000-0000"` |
| **Object Title** | `$.summary.title` | `$.title` array contains `{ "type": "full title", "value": "..." }` and optionally `"short title"`. Prefer `full title` in detail views, `summary.title` in cards. | `"Sunflowers"` / `"Kitchen Scene with Christ in the House of Martha and Mary"` |
| **Artist / Maker Name** | `$.creation[0].attribution[?(@.type=="attribution")].value` | Note that `$.creation` is a JSON array. `$.creation[0].attribution` also includes `"type": "attribution with dates"` (e.g. `"Titian (active about 1506, died 1576)"`). **Caution:** `$.creation[0].maker[]` may contain repeated/historical entries (`@link.historical: true`), so prefer `creation[0].attribution` and fall back to non-historical `$.creation[0].maker[?(@.@link.historical==false)].summary.title`. | `"Vincent van Gogh"`, `"Titian or workshop of Titian"` |
| **Date Created** | `$.creation[0].date[0].value` | Also provides structured `from` and `to` year strings (`$.creation[0].date[0].from`, `$.creation[0].date[0].to`). | `"1888"`, `"1520-3"`, `"probably 1618"` |
| **Inventory Number** | `$.identifier[?(@.type=="object number")].value` | Flagged with `"primary": true`. Also echoed at `$.identifier[?(@.type=="display number")].value`. | `"NG35"`, `"NG3863"`, `"NG1375"` |
| **Current Location / Room** | `$.location.current.summary.title` | Present in the public index. When on display, gives room name (e.g. `"Room 43"`, with optional `$.location.current.floor` and `$.location.current.route[0].value`). When off display, returns `"Not on display"` with `$.location.current.@admin.available: false`. | `"Room 43"`, `"Not on display"` |
| **Image PID** | `$.multimedia[0].@admin.uid` | Confirmed. Because `$.multimedia[]` can also contain videos (`@type: "video"`) or images without a Cantaloupe pyramid TIFF, prefer the first image entry with `@processed.zoom` (falling back to the first `@type == "image"` item). Some loan records omit `multimedia`. | `"06QG-0009-0000-0000"`, `"0M1F-000B-0000-0000"` |

---

## Additional Useful Metadata Fields

- **Dimensions**: `$.measurements[0].display` (array; prefer entry where `type == "Overall"`, e.g. `"92.1 × 73 cm"`)
- **Medium & Support**: `$.material[]` — entries with `summary.title` and `@link.role[0].value` (e.g. `"oil"` as `"medium"`, `"canvas"` as `"primary support"`)
- **Classification & School**: `$.classification[]` — `{ "type": "classification", "value": "Picture" }` and `{ "type": "school", "value": "Spanish" }`
- **Place of Production**: `$.creation[0].place[].summary.title` (e.g. `"Italy"`, `"Venice"`)
- **Curatorial Descriptions**: `$.description[]` — `{ "type": "short text" | "long text", "value": "..." }` (plain text) and `formatted` (HTML)
- **Accession Year**: `$.accession.date[0].from` (e.g. `"1924"`)

---

## IIIF Image API v3 & Persistent URIs

The National Gallery's public IIIF Image API v3 service (`Cantaloupe`) publishes `info.json` with `"maxAllowedSize": 800` (requests exceeding 800px return HTTP 400).

- **Thumbnail (Gallery Grid)**:
  `https://data.ng.ac.uk/iiif/3/{image_pid}/full/!600,600/0/default.jpg`
- **Large Detail Image (Modal)**:
  `https://data.ng.ac.uk/iiif/3/{image_pid}/full/!800,800/0/default.jpg`
- **Object Persistent URI**:
  `https://data.ng.ac.uk/{object_uid}` (HTTP 302 redirects to the National Gallery object data page)
