import { Schema$Volume2 } from '../types/Resource';
import { RequestOptions } from './request';
import { search } from './search';

/**
 *  Perform an author search on Google Books API
 */
export function author(
	author: string,
	options?: RequestOptions
): Promise<Schema$Volume2> {
	return search({ q: `inauthor:${author}` }, options);
}
