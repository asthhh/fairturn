# Fair Turn

What your turn in a savings circle is worth, how to even it out, and how to tell a circle from a pyramid.

In a savings circle, friends pay into one pot and take turns receiving it. It has hundreds of names: tanda, susu, chit fund, stokvel, and in Kazakhstan kassa. Everyone pays the same, but the person who goes last waits longest while prices rise.

Open `index.html` through any web server. No build step, no account, no server code.

## What it shows

**Our circle.** Ten people pay 50,000 tenge a month. At Kazakhstan's 9.2% inflation, the first turn gains about 16,000 tenge and the last loses about 15,700, in today's money. Fair Turn offers two repairs:

- *Pay by turn.* Early turns pay a little more, late turns a little less: from 51,700 down to 48,400. The pot stays at 500,000 and every turn ends level.
- *Two circles, the second reversed.* Equal payments, and the gap falls from about 31,700 to about 2,200.

**If the guess about inflation is wrong.** Pay by turn is set for 9.2%. If prices rise at 18% instead, the largest loss is about 13,400 tenge. With equal payments it would be about 28,300. If prices rise much slower than expected, equal payments are the fairer choice.

**Reminders.** One button saves all payment dates as a calendar file (`.ics`), with a reminder the day before.

It also shows the hole left if someone takes the pot and stops paying, the deposit that would cover it, and prints an agreement with dates to sign.

**Circle or pyramid?** In early 2020 Kazakhstan's regulator [warned about a WhatsApp game](https://fergana.agency/news/115189/) called "Kotel" or "Black Kassa": pay 14,300 tenge, bring two people, leave with 114,000. It borrowed the name of an honest custom. The check uses one rule: money paid out can only come from money paid in. One winner needs the payments of 8 players, so at most 12 in 100 can be paid.

## The maths

Let `i` be the rate per period, `v = 1/(1+i)`, `n` the number of people, and `A = v + v² + … + vⁿ`.

- Value of turn `k` with equal payments `c`: `n·c·vᵏ − c·A`
- Fair payment for turn `k`: `P·vᵏ / A`, where `P` is the pot

The fair payments add up to exactly `P`, because the powers of `v` add up to `A`. So the pot never changes and no money has to come from outside. Rounding uses the largest remainder method, so the total stays exact.

- Share of players a scheme can ever pay: at most `money paid in / money promised`

## Tests

`npm test` needs Node 20 or newer and no packages. It checks the formulas against a payment-by-payment ledger, fair payments and rounding for circles of 2 to 30 people, the pyramid bound against a simulated game, and that all three languages carry the same messages.

## Limits

- It assumes one steady rate. Real prices jump.
- A person who needs money early may value the first turn far more than inflation suggests.
- An offer that adds up can still be a fraud. This is arithmetic, not a legal ruling or financial advice.
- The Kazakh text needs review by a native editor.

## Sources

Inflation (9.2%, November 2026) and base rate (15.75%, 4 December 2026): [National Bank of Kazakhstan](https://nationalbank.kz/ru/news/press-relizy/20925).

## Related work

Apps such as Money Fellows in Egypt run circles and charge a fee that depends on the turn. Fair Turn takes no money and holds no money: it is a calculator for circles that people already run themselves.

## Licence

MIT. The Onest font is under the SIL Open Font License (`assets/fonts/OFL.txt`).
