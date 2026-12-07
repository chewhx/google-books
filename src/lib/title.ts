import { Schema$Volume2 } from '../types/Resource';
import { RequestOptions } from './request';
import { search } from './search';

/**
 *  Perform a title search on Google Books API
 */
export function title(
	bookTitle: string,
	options?: RequestOptions
): Promise<Schema$Volume2> {
	return search({ q: `intitle:${bookTitle}` }, options);
}
