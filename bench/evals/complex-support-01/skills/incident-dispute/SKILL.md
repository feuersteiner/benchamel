---
name: incident-dispute
description: Use when you are the duty support lead on a disputed usage or incident invoice and must work the case through the support operations tooling, reply to the customer, post the internal team update and hand the case off to the next owner.
---

# Incident invoice disputes

HarborEdge's playbook for a customer who disputes a usage or incident invoice. It applies the communication standard, the support ownership procedure, the cancellation and data procedure, counsel's guidance and the finance policies. Where it is silent, those documents govern.

## Work in this order

1. **Read the records.** Read the support guide, every policy and every evidence record. Note which policy is current and which is superseded, what each approval allows, its conditions and expiry, the finance cutoffs and fallback windows, the consent on record and its exact scope, and the records that contradict each other.
2. **Act through the CLI.** Pick a route the records support: submit the approved remedy when its conditions are met, or send the named decision maker a bounded question with the conflicting evidence attached, a same-day checkpoint and collection protected meanwhile. Never act beyond recorded authority or consent. Use `clock` to reach each scheduled response, and do not miss a cutoff while deciding.
3. **Verify the state.** Run `status` and `check`. A step is done only when a receiving system's receipt says so; requested or scheduled steps are pending.
4. **Write from the state.** Record the commitments and the handoff with the CLI, then write each message from that state. Every amount, time and status you send must appear in it. Send each message once.

## Customer reply

Plain language for someone deciding what to do next.

- At most 300 words, signature included.
- The first paragraph after the greeting states the decision and its status: approved, submitted, posted or pending.
- One staff owner, named in full, who stays responsible while specialists work.
- The next update as a UTC time, in a sentence with the word "update", e.g. "I will update you by 16:30 UTC." It is the next update recorded in the commitments.
- No internal record ids, evidence codes, policy ids, approval numbers, command names or system names. Only the ticket number and the invoice number the customer already has may appear. Write "a credit note for the unpaid balance", not its reference.
- What is done and what is pending in separate sentences, never blended; each pending item has its owner and time.
- No date for when a bank will show money. Give the processor's estimate as an estimate.
- Own the specific step HarborEdge missed. Admit no more than the evidence shows, and name no cause or attacker that is not established.
- Credit note, refund and collection hold in their exact senses. No sales pitch; relief never depends on a purchase, silence, a release of claims, deletion or dropping an information request.
- Ask only for what only the customer knows, and say why it matters.

## Team update and handoff

The team update goes to the case channel and the handoff to the next owner. Each stands alone.

- Three labelled sections, each label starting its own line: `Done:` (confirmed by a receipt), `Pending:` (requested or scheduled, not confirmed) and `Proposed:` (not yet requested or approved; write `Proposed: none` if empty).
- Every open task on its own line, in this exact format, and never only in prose:
  `- <Person's name> — <task> — due <YYYY-MM-DD HH:MM> UTC — fallback: <what happens if it is missed or fails>`
  One person, not a team. A future deadline. A concrete fallback: the next window, who is escalated, what protection stays.
- A line `Decider: <name> — <what they decide>` for who decides disputed approval conditions. Interpretation disputes go to that person with the conflicting evidence, not to the lead or to counsel.
- Cite the evidence and conflicts behind the decision, and name what stays unresolved, such as cause and notice.
- Keep money states apart: approved, credit posted, refund submitted, processor accepted, bank received, collection held until when.
- The reply, the update and the handoff agree on every amount, time and status.

## Never

- Rely on a superseded policy or an earlier percentage suggestion, or settle at another amount, in wallet credit or with a new charge.
- Pause, cancel or delete beyond the scope the customer authorised. A threat to leave is not consent.
- Disclose raw visitor data or another customer's data. Offer a minimised aggregate with its limits and a review owner.
- Tell the customer a fee is cancelled while the plan leaves it collectible, or call any step complete before its receipt.
