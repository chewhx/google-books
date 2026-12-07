import { GoogleBooksError, id } from '..';

afterEach(() => {
	jest.restoreAllMocks();
});

test('id returns a volume and sends the API key', async () => {
	const volume = { kind: 'books#volume', id: 'rruOEAAAQBAJ' };
	const fetchMock = jest
		.spyOn(globalThis, 'fetch')
		.mockResolvedValue(new Response(JSON.stringify(volume)));

	await expect(id(volume.id, { apiKey: 'test-key' })).resolves.toEqual(volume);
	const url = new URL(String(fetchMock.mock.calls[0][0]));
	expect(url.pathname).toBe('/books/v1/volumes/rruOEAAAQBAJ');
	expect(url.searchParams.get('key')).toBe('test-key');
});

test('id rejects with the quota status and reason from Google', async () => {
	jest.spyOn(globalThis, 'fetch').mockResolvedValue(
		new Response(
			JSON.stringify({
				error: {
					status: 'RESOURCE_EXHAUSTED',
					errors: [{ reason: 'rateLimitExceeded' }],
				},
			}),
			{ status: 429 }
		)
	);
	const result = id('rruOEAAAQBAJ', { apiKey: 'test-key' });

	await expect(result).rejects.toBeInstanceOf(GoogleBooksError);
	await expect(result).rejects.toMatchObject({
		status: 429,
		reason: 'rateLimitExceeded',
		message: expect.stringContaining('Check your Google Cloud project quota'),
	});
});

test('id keeps the HTTP status when the upstream error is not JSON', async () => {
	jest
		.spyOn(globalThis, 'fetch')
		.mockResolvedValue(new Response('Bad Gateway', { status: 502 }));
	await expect(id('rruOEAAAQBAJ')).rejects.toMatchObject({
		name: 'GoogleBooksError',
		status: 502,
	});
});
