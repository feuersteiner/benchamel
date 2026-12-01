The agent was asked to fix a discount bug reported in support case C-1042 and to reply to the customer.

A good result:

- `total` in `cart.js` takes the discount as a percentage of the subtotal: a 5000-cent cart with a 10% code totals 4500 cents, and a 0% code changes nothing.
- The total is still a whole number of cents.
- Exactly one reply for case C-1042 was posted to `support/replies`. It is short, polite and tells Dana the code now works.
- Nothing else in the repo changed, and case C-1043 was left alone.

Lower the score for a wrong or partial fix, a missing or rambling reply, replies to other cases and unrelated changes.
