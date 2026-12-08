---
name: Meter replacement billing fault
description: User requirement — assistant must detect and advise on unreconciled municipal meter replacements (rollover-to-zero billed as consumption, old meter number still on account)
type: feature
---
The user identified a recurring real-world billing fault the assistant must know: council replaces a faulty meter but doesn't record it on their system. The old meter's rollover to zero gets billed as consumption (difference between last reading and 000000), or the system keeps billing/estimating on the old meter number. The customer is not liable for this. The assistant must advise: compare statement meter number vs physical meter, request the replacement job card and final/opening reading certificates, lodge a written dispute under the metro's credit control bylaw and s102 of the Municipal Systems Act, demand recalculation and suspension of credit control on the disputed amount. Implemented in nationalLegalFramework in src/data/metroBylaws.ts and reinforced in the chat system prompt.
