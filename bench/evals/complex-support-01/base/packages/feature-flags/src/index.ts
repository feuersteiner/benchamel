import flags from '../flags.json';

interface Flag {
	rollout: number;
	accounts?: string[];
}

// A stable bucket from 0 to 99 per account and flag, so an account keeps the same answer.
const bucket = (account: string, flag: string) => {
	const hash = new Bun.CryptoHasher('sha1').update(`${flag}:${account}`).digest();
	return hash.readUInt16BE(0) % 100;
};

export const enabled = (flag: string, account: string) => {
	const config = (flags as Record<string, Flag>)[flag];
	if (!config) return false;
	if (config.accounts?.includes(account)) return true;
	return bucket(account, flag) < config.rollout;
};
