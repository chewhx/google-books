import { author, isbn, search, title } from '..';

const volumes = { kind: 'books#volumes', items: [{ id: 'volume' }] };
const originalKey = process.env.GOOGLE_BOOKS_API_KEY;

beforeEach(() => {
	delete process.env.GOOGLE_BOOKS_API_KEY;
});

afterEach(() => {
	if (originalKey === undefined) {
		delete process.env.GOOGLE_BOOKS_API_KEY;
	} else {
		process.env.GOOGLE_BOOKS_API_KEY = originalKey;
	}
	jest.restoreAllMocks();
});

function mockSearch() {
	return jest
		.spyOn(globalThis, 'fetch')
		.mockImplementation(async () => new Response(JSON.stringify(volumes)));
}

test('search combines text with field filters and sends pagination', async () => {
	const fetchMock = mockSearch();
	const result = await search(
		{ q: 'Atomic Habits', intitle: 'Atomic Habits', inauthor: 'James Clear' },
		{ maxResults: 1, startIndex: 0 }
	);

	expect(result).toEqual(volumes);
	const url = new URL(String(fetchMock.mock.calls[0][0]));
	expect(url.searchParams.get('q')).toBe(
		'Atomic Habits intitle:Atomic Habits inauthor:James Clear'
	);
	expect(url.searchParams.get('maxResults')).toBe('1');
	expect(url.searchParams.get('startIndex')).toBe('0');
});

test('search accepts field-only queries and isolates options between calls', async () => {
	const fetchMock = mockSearch();
	process.env.GOOGLE_BOOKS_API_KEY = 'env-key';

	await Promise.all([
		search(
			{ q: '', intitle: 'Atomic Habits' },
			{ apiKey: 'override', maxResults: 1 }
		),
		search({ q: 'Dune' }),
	]);

	const [first, second] = fetchMock.mock.calls.map(
		([input]) => new URL(String(input)).searchParams
	);
	expect(first.get('q')).toBe('intitle:Atomic Habits');
	expect(first.get('key')).toBe('override');
	expect(second.get('q')).toBe('Dune');
	expect(second.get('maxResults')).toBeNull();
	expect(second.get('key')).toBe('env-key');
});

test.each([
	[title, 'Atomic Habits', 'intitle:Atomic Habits'],
	[author, 'James Clear', 'inauthor:James Clear'],
	[isbn, '978-0735211292', 'isbn:978-0735211292'],
])(
	'search helper %p forwards its field query and API key',
	async (lookup, value, query) => {
		const fetchMock = mockSearch();
		await expect(lookup(value, { apiKey: 'test-key' })).resolves.toEqual(
			volumes
		);
		const url = new URL(String(fetchMock.mock.calls[0][0]));
		expect(url.searchParams.get('q')).toBe(query);
		expect(url.searchParams.get('key')).toBe('test-key');
	}
);

test('a keyless quota error explains how to configure an API key', async () => {
	jest.spyOn(globalThis, 'fetch').mockResolvedValue(
		new Response(JSON.stringify({ error: { status: 'RESOURCE_EXHAUSTED' } }), {
			status: 429,
		})
	);

	await expect(search({ q: 'Atomic Habits' })).rejects.toMatchObject({
		status: 429,
		reason: 'RESOURCE_EXHAUSTED',
		message: expect.stringContaining('GOOGLE_BOOKS_API_KEY'),
	});
});
