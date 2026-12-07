# Google Books for Node.js

[`@chewhx/google-books`](https://www.npmjs.com/package/@chewhx/google-books) is a small JavaScript and TypeScript client for the [Google Books API](https://developers.google.com/books/docs/v1/using). Search by text, title, author, or ISBN, or fetch a volume by its Google Books ID. It runs on Node.js 18+ using native `fetch` and has zero runtime dependencies.

[Setup](#setup) · [API reference](#api-reference) · [Examples](#examples) · [Errors and troubleshooting](#errors-and-troubleshooting) · [Maintenance and license](#maintenance-and-license)

## Setup

Install the package.

```sh
npm install @chewhx/google-books
```

Enable the [Books API](https://console.cloud.google.com/apis/library/books.googleapis.com) in your Google Cloud project, create an API key under [Credentials](https://console.cloud.google.com/apis/credentials), and set `GOOGLE_BOOKS_API_KEY` in the environment that runs your app. Keep the key on your server and out of source control.

```js
import { search } from '@chewhx/google-books';

const { items = [] } = await search({ q: 'Atomic Habits' }, { maxResults: 5 });

for (const book of items) {
  console.log(book.id, book.volumeInfo?.title);
}
```

Every method also accepts an explicit `apiKey` in its second argument. A nonblank explicit key takes precedence over the environment variable.

```js
const results = await search({ q: 'Atomic Habits' }, {
  apiKey: process.env.BOOK_LOOKUP_KEY,
  maxResults: 5,
});
```

In CommonJS, load the same exports with `require('@chewhx/google-books')`.

## API reference

All methods return promises. The search methods return Google's list response, with matching volumes in `items` when present. `id()` returns a single Google Books volume. Fields such as `volumeInfo.authors` and `volumeInfo.imageLinks` depend on the volume and can be absent. [Google Books volume fields](https://developers.google.com/books/docs/v1/reference/volumes)

| Method | Use | Result |
| --- | --- | --- |
| `search(query, options?)` | Combine free text, field filters, and search options. | Volume list |
| `title(bookTitle, options?)` | Search the title field. | Volume list |
| `author(authorName, options?)` | Search the author field. | Volume list |
| `isbn(isbnNumber, options?)` | Look up an ISBN. Pass it as a string. | Volume list |
| `id(volumeId, options?)` | Fetch a volume by the `id` returned by Google Books. | Single volume |

### Search query

`q` is required. Use `q: ''` with at least one field filter when you only want to search specific fields.

| Field | Matches |
| --- | --- |
| `q` | Free-text search terms |
| `intitle` | Title |
| `inauthor` | Author |
| `inpublisher` | Publisher |
| `subject` | Subject category |
| `isbn` | ISBN |
| `lccn` | Library of Congress Control Number |
| `oclc` | OCLC control number |

### Options

`apiKey` is available on all methods. The remaining options below belong to `search()`. Use `search()` when you need to paginate or filter a title, author, or ISBN lookup. [Google Books search parameters](https://developers.google.com/books/docs/v1/reference/volumes/list)

| Option | Values or behavior |
| --- | --- |
| `apiKey` | API key for this call. Defaults to `GOOGLE_BOOKS_API_KEY`. |
| `maxResults` | Maximum results per request, from `0` to `40`. |
| `startIndex` | Zero-based offset of the first result. |
| `orderBy` | `relevance` or `newest`. |
| `langRestrict` | Language code such as `en`. |
| `printType` | `all`, `books`, or `magazines`. |
| `filter` | `partial`, `full`, `free-ebooks`, `paid-ebooks`, or `ebooks`. |
| `projection` | `lite` for fewer fields or `full` for the full response. |
| `download` | `epub` to restrict search results to volumes with EPUB. |

The package includes TypeScript declarations and exports `Query`, `Params`, and `RequestOptions`. The type for the second argument to `search()` is `Params & RequestOptions`.

## Examples

### Search by title and author

```js
import { search } from '@chewhx/google-books';

const results = await search(
  { q: '', intitle: 'Atomic Habits', inauthor: 'James Clear' },
  { printType: 'books', langRestrict: 'en', maxResults: 10 }
);
```

### Page through results

```js
import { search } from '@chewhx/google-books';

const query = { q: 'history of Singapore' };
const firstPage = await search(query, { maxResults: 10, startIndex: 0 });
const secondPage = await search(query, { maxResults: 10, startIndex: 10 });
```

### Find an edition by ISBN and fetch its details

```js
import { id, isbn } from '@chewhx/google-books';

const { items = [] } = await isbn('9780735211292');
const volumeId = items[0]?.id;

if (volumeId) {
  const volume = await id(volumeId);
  console.log(volume.volumeInfo?.title);
}
```

## Errors and troubleshooting

HTTP errors from Google reject with `GoogleBooksError`. Read its numeric `status` and its `reason`, which may be undefined. A successful search with zero matches may omit `items`. Network failures from `fetch` propagate separately.

| Symptom | What to check |
| --- | --- |
| `429` with a daily quota of zero | Check that you supplied a key and enabled the Books API in that key's Google Cloud project. |
| `429` with a valid key | Check the Google Cloud project's Books API quota. |
| `403` | Check that the Books API is enabled and the key's API and application restrictions permit the request. |
| `404` from `id()` | Pass a Google Books volume ID, such as the `id` from a search result. |

```js
import { GoogleBooksError, search } from '@chewhx/google-books';

try {
  const { items = [] } = await search({ q: 'Atomic Habits' });
  console.log(items);
} catch (error) {
  if (error instanceof GoogleBooksError) {
    console.error(error.status, error.reason, error.message);
  } else {
    throw error;
  }
}
```

## Maintenance and license

Chew Han Xiang maintains this project with AI assistance. Some code, tests, and documentation are drafted or updated with AI tools. Report bugs and request changes through [GitHub Issues](https://github.com/chewhx/google-books/issues).

This project is open source under the [MIT License](LICENSE).
