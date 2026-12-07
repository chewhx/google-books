import { Schema$Volume2 } from '../types/Resource';
import { RequestOptions } from './request';
import { search } from './search';

/**
 *  Perform an isbn search on Google Books API
 */
export function isbn(
	isbn: string,
	options?: RequestOptions
): Promise<Schema$Volume2> {
	return search({ q: `isbn:${isbn}` }, options);
}
