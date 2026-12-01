export interface Domain {
	name: string;
	verified: boolean;
	certificate: { issuer: string; expiresAt: string } | null;
}

export type DomainState = 'pending-dns' | 'issuing' | 'active' | 'expiring';

const DAY = 24 * 60 * 60 * 1000;

// What the domains table shows for one row.
export const domainState = (domain: Domain, now = new Date()): DomainState => {
	if (!domain.verified) return 'pending-dns';
	if (!domain.certificate) return 'issuing';
	const left = Date.parse(domain.certificate.expiresAt) - now.getTime();
	return left < 14 * DAY ? 'expiring' : 'active';
};

// Apex domains need A records; subdomains a CNAME to the site's edge hostname.
export const dnsInstructions = (domain: string, site: string) =>
	domain.split('.').length === 2
		? [{ type: 'A', name: '@', value: '198.51.100.7' }]
		: [{ type: 'CNAME', name: domain.split('.')[0], value: `${site}.edge.harboredge.example` }];
