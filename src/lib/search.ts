import { Schema$Volume2 } from '../types/Resource';
import { Params } from '../types/Params';
import { Query } from '../types/Query';
import { request, RequestOptions } from './request';

/**
 * Perform a volumes search on Google Books API.
 */
export async function search(
	{ q, ...fields }: Query,
	{ apiKey, ...params }: Params & RequestOptions = {}
): Promise<Schema$Volume2> {
	const terms = [q];
	const fieldNames = [
		'intitle',
		'inauthor',
		'inpublisher',
		'subject',
		'isbn',
		'lccn',
		'oclc',
	] as const;

	for (const name of fieldNames) {
		const value = fields[name];
		if (value) {
			terms.push(`${name}:${value}`);
		}
	}

	const searchParams = new URLSearchParams({
		q: terms.filter(Boolean).join(' '),
	});
	for (const [name, value] of Object.entries(params)) {
		if (value !== undefined) {
			searchParams.set(name, String(value));
		}
	}

	return request<Schema$Volume2>('volumes', { apiKey }, searchParams);
}
