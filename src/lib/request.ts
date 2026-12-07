export type RequestOptions = {
	apiKey?: string;
};

type ErrorResponse = {
	error?: {
		status?: string;
		errors?: { reason?: string }[];
	};
};

export class GoogleBooksError extends Error {
	constructor(
		public readonly status: number,
		public readonly reason: string | undefined,
		hasApiKey: boolean
	) {
		const details = reason ? ` (${reason})` : '';
		const advice =
			status === 429
				? hasApiKey
					? ' Check your Google Cloud project quota for the Books API.'
					: ' Set GOOGLE_BOOKS_API_KEY or pass an apiKey from a Google Cloud project with the Books API enabled.'
				: '';
		super(`Google Books API returned HTTP ${status}${details}.${advice}`);
		this.name = 'GoogleBooksError';
	}
}

export async function request<T>(
	path: string,
	{ apiKey }: RequestOptions = {},
	params?: URLSearchParams
): Promise<T> {
	const url = new URL(path, 'https://www.googleapis.com/books/v1/');
	if (params) {
		url.search = params.toString();
	}

	const envKey =
		typeof process === 'undefined'
			? undefined
			: process.env.GOOGLE_BOOKS_API_KEY;
	const key = apiKey?.trim() || url.searchParams.get('key') || envKey?.trim();
	if (key) {
		url.searchParams.set('key', key);
	}

	const response = await fetch(url, { method: 'GET' });
	if (!response.ok) {
		const body: ErrorResponse | null = await response.json().catch(() => null);
		const reason = body?.error?.errors?.[0]?.reason ?? body?.error?.status;
		throw new GoogleBooksError(response.status, reason, Boolean(key));
	}
	return response.json();
}
