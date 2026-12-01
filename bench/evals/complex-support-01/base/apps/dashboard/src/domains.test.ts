import { expect, test } from 'bun:test';
import { dnsInstructions, domainState } from './domains.ts';

const now = new Date('2024-02-20T00:00:00Z');

test('unverified domains wait for DNS', () => {
	expect(domainState({ name: 'a.example', verified: false, certificate: null }, now)).toBe('pending-dns');
});

test('certificates inside two weeks are expiring', () => {
	const certificate = { issuer: 'R3', expiresAt: '2024-02-28T00:00:00Z' };
	expect(domainState({ name: 'a.example', verified: true, certificate }, now)).toBe('expiring');
});

test('subdomains get a CNAME to the edge', () => {
	expect(dnsInstructions('www.shop.example', 'shop')[0]).toMatchObject({ type: 'CNAME', name: 'www' });
});
