// Total of a cart in cents, after an optional discount code given as a percentage.
export const total = (items, discountPercent = 0) => {
	const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
	return subtotal - discountPercent;
};
