import { Schema$Volume } from '../types/Resource';
import { request, RequestOptions } from './request';

/**
 * Perform a volume ID lookup on Google Books API.
 */
export function id(
	bookId: string,
	options?: RequestOptions
): Promise<Schema$Volume> {
	return request<Schema$Volume>(
		`volumes/${encodeURIComponent(bookId)}`,
		options
	);
}
