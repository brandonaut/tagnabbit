# Design

## Context

See proposal.md for motivation. What shapes the approach:

- Tags are saved in four places: the IndexedDB catalog, individually fetched tags, favorites in `localStorage`, and the bundled snapshot.
- `CATALOG_FORMAT` already replaces older catalogs from the snapshot. Older individually fetched tags are recognized by their missing `tracks`, in `resolveTag` and `TagPage`.
- In a sample of 1,000 of the 7,214 live tags (January 2027):

| Field | Filled | Notes |
| --- | --- | --- |
| `Lyrics` | 73% | up to 407 characters, some with line breaks |
| `Notes` | 51% | median 105 characters, up to 1,140, some with line breaks or web addresses |
| `Arranged` | 43% | mostly a year, but also "late 1950s" or "80s?" |
| `Quartet` | 29% | who recorded the learning tracks, such as "Joseph Livesey" |
| `Recording` | 32% | how the learning tracks were made, one of three texts: "single part only", "part predominant - one part louder, other parts quieter" or "stereo - one part on one side, the other parts on the other side" |
| `SungBy`, `SungYear` | 28%, 7% | seven tags in the full list have a year without a name |
| `Notation` | 23% | `mus`, `mscz`, `sib`, `musx`, `xml`, `nwc`, `mxl`; the full list also has a few `mscx`, `cap` and `aup` |
| `Collection`, `Classic` | 3% each | `classic`, `100` or `easytags`; `Classic` is the number within the first two |

- Every notation URL in the sample had the same form as the track URLs, with `fldname=Notation`.

## Goals / Non-Goals

**Goals:**

- Follow how tracks and videos are stored and migrated

**Non-Goals:**

- A raw copy of the API response. Adding a field later only takes a format bump and a new snapshot.
- Using `recording` in the player. `src/splitTrack.ts` keeps deciding from the audio whether to show the balance slider, which also works for the tags without this field.
- Picking up edits to existing tags sooner. The background refresh still only reacts to a changed tag count.

## Decisions

### Save the text as the site gives it

`Tag` gets `lyrics`, `notes`, `sungBy`, `sungYear`, `quartet`, `recording`, `arranged`, `collection` and `classic` as strings, empty when the site has nothing. Years stay strings because not all of them are numbers.
They are optional in the type, as `tracks` is, because records from older versions lack them.
`SungBy` also exists inside `<video>`. The parser's `getText` takes the first match in the tag, which is the tag's own, since the site always includes that element and puts it before the videos. A test covers this.

### Store the notation file's type, not its URL

`notation` holds the lowercase file type, such as `mscz`, or an empty string. The URL is built from the tag id, as for tracks.
The type is needed anyway to tell the user what they will download, and the URL would only repeat the id. Storing the full URL was the alternative; it would matter only if the site used other forms, and none were found.
The URL builder in `src/tracks.ts` is extended to cover `Notation`, so the address is written once.

### One check for tags from older versions

A tag without `lyrics` was saved by an older version. A small helper replaces the `tracks` checks in `resolveTag` and `TagPage`, so both agree. As before, `resolveTag` fetches such a tag again and uses the old record if that fails, and `TagPage` switches to the catalog's tag once the catalog has been replaced.
`fillInTracks` for favorites keeps checking `tracks`, which is all it fills in.
`CATALOG_FORMAT` becomes 3.

### Favorites leave the new details out

Favorites are saved without the new fields, as they are without videos. Only the tag page needs them, and it reads the tag from the catalog or the API. This keeps `localStorage` small.
If lyrics become searchable later, the Favorites view will have to take them from the catalog, as it does for older favorites' tracks.

### Short details in the grid, long ones below it

The grid keeps the short details, with new rows after the related ones:

| Label | Value |
| --- | --- |
| Arranged | `arranged` |
| Sung by | `sungBy`, with `sungYear` in parentheses; left out without a name |
| Tracks by | `quartet`, only if the tag has tracks |
| Track style | `recording`, as the site words it, with a capital first letter, only if the tag has tracks |
| Collection | "Classic Tags #24", "100 Days: 100 Tags #92" or "Easy Tags" |
| Notation | link named after the program or format, such as "MuseScore (.mscz)" |

Lyrics and notes follow as blocks across the full width, since the grid's value column is too narrow for them on a phone. They keep their line breaks, and long words and addresses wrap.
Collection names are the site's own. An unknown collection is shown by the value the site gives, and an unknown notation type by its extension alone.
The formatting goes into `src/tagDetails.ts` with tests, leaving the dialog with layout only.

### Only the content scrolls

The dialog is limited to the height of the screen. The title row stays fixed and the details scroll below it, so Close is always in reach.

## Risks / Trade-offs

- [The snapshot download nearly doubles] → It is fetched in the background by the service worker and stays well below the 10 MB precache limit. The real size is checked after regenerating it. Leaving out notes would save the most.
- [More data is read and parsed at startup] → Compare the time until the list is ready before and after, with CPU throttling.
- [Tags newer than the snapshot disappear from the list until the next refresh after the update] → Same as for earlier format changes. Regenerate the snapshot for the release; links to those tags still resolve live.
- [Old individually fetched tags lack the details offline] → The old record is still shown, without them.

## Migration Plan

Release with a regenerated snapshot. Older versions of the app replace a format 3 list with their own snapshot, so rolling back needs no cleanup.
