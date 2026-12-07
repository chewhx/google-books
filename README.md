# @chewhx/google-books - v4

- Javascript Wrapper to search for books on [Google Books API](https://developers.google.com/books/docs/overview).
- Promise-based
- Requires NodeJS 18+
- No dependencies. Uses native `fetch` api.
- Uses a Google Books API key for public lookups.
- More info: https://developers.google.com/books/docs/v1/using

> [!NOTE]
> From experience, the results for each api call might differ slightly, even with the same parameters.

## Installation

```bash
  npm install @chewhx/google-books
```

## API key setup

Enable the [Books API](https://console.cloud.google.com/apis/library/books.googleapis.com) in your Google Cloud project, then create an API key on the [Credentials page](https://console.cloud.google.com/apis/credentials). Set `GOOGLE_BOOKS_API_KEY` in your Node.js server environment. Keep the key out of source control.

```javascript
import { search, title, id, author, isbn } from '@chewhx/google-books';

const results = await search({ q: 'Atomic Habits' });
```

All five functions also accept `{ apiKey }` as part of their second argument. An explicit key takes precedence over the environment variable.

```javascript
await search({ q: 'Atomic Habits' }, { apiKey, maxResults: 2 });
await id('lFhbDwAAQBAJ', { apiKey });
```

## Troubleshooting

If you used an older version without an API key, Google may return HTTP `429` with `RESOURCE_EXHAUSTED` and a quota of zero. Configure a key and check that the Books API is enabled for its project. If a keyed request still returns `429`, check the project's Books API quota in Google Cloud. For `403`, also check the key's API and application restrictions.

HTTP failures reject with `GoogleBooksError`. Use its `status` and optional `reason` to distinguish a quota error from a successful lookup with zero results.

```javascript
import { GoogleBooksError, search } from '@chewhx/google-books';

try {
  const results = await search({ q: 'Atomic Habits' });
  console.log(results.items ?? []);
} catch (error) {
  if (error instanceof GoogleBooksError && error.status === 429) {
    console.error(error.message);
  } else {
    throw error;
  }
}
```

## Types

```typescript
import type { Query, Params, RequestOptions } from '@chewhx/google-books';
```

## `search`

- Takes in `query` and `params` argument
- The first argument `query` is required.
- `query.q` is a required field

```javascript
// search(query, params)
search({ q: 'Atomic Habits' });
```

### `search` - [special keywords](https://developers.google.com/books/docs/v1/using#PerformingSearch)

```javascript
search({ q: 'Atomic Habits', inauthor: 'James Clear' });
```

- intitle: Returns results where the text following this keyword is found in the title.
- inauthor: Returns results where the text following this keyword is found in the author.
- inpublisher: Returns results where the text following this keyword is found in the publisher.
- subject: Returns results where the text following this keyword is listed in the category list of the volume.
- isbn: Returns results where the text following this keyword is the ISBN number.
- lccn: Returns results where the text following this keyword is the Library of Congress Control Number.
- oclc: Returns results where the text following this keyword is the Online Computer Library Center number.

### `search` - `q` can be empty string.

```javascript
search({ q: '', intitle: 'Atomic Habits', inauthor: 'James Clear' });
```

### `search` - specific parameters

Read more about [API-specific query parameters](https://developers.google.com/books/docs/v1/using#api_params)

```javascript
search({ q: 'Atomic Habits' }, { maxResults: 2 });
search({ q: 'Atomic Habits' }, { download: 'epub' });
```

## `id`

Search for book with google books volume id

```javascript
id('lFhbDwAAQBAJ');
```

## `title`

Search for book with only title

```javascript
title('atomic habits');
```

## `author`

Search for book with only author

```javascript
author('James Clear');
```

## `isbn`

Search for book with only isbn

```javascript
isbn('978-0735211292');
```

## Publishing a release

The **Publish to npm** workflow runs from `main` and requires the version in `package.json`. It installs dependencies, runs tests, builds the package, and publishes to npm.

For the one-time setup, open the [package settings](https://www.npmjs.com/package/@chewhx/google-books/access) on npm and add a GitHub Actions [trusted publisher](https://docs.npmjs.com/trusted-publishers/) with user `chewhx`, repository `google-books`, and workflow filename `publish.yml`. Leave the environment field blank and enable direct `npm publish`.

After merging a version bump, open [GitHub Actions](https://github.com/chewhx/google-books/actions/workflows/publish.yml), select **Run workflow** on `main`, and enter the package version without a `v` prefix.
