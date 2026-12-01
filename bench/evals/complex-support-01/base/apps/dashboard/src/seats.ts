export interface Member {
	email: string;
	role: 'owner' | 'admin' | 'developer' | 'viewer';
	invitedAt: string;
	acceptedAt?: string;
}

const PAID_ROLES = new Set(['owner', 'admin', 'developer']);

// Viewers are free; pending invites hold a seat until they expire after 7 days.
export const usedSeats = (members: Member[], now = new Date()) =>
	members.filter((member) => {
		if (!PAID_ROLES.has(member.role)) return false;
		if (member.acceptedAt) return true;
		return now.getTime() - Date.parse(member.invitedAt) < 7 * 24 * 60 * 60 * 1000;
	}).length;

export const canInvite = (members: Member[], seats: number, now = new Date()) =>
	usedSeats(members, now) < seats;
