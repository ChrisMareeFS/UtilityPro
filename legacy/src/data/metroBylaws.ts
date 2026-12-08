// Municipal bylaw and policy knowledge base for South Africa's eight metros.
// Used to give the AI Municipal Official metro-specific rules at its fingertips.
// Summaries are drafted from each metro's published bylaws/policies and the national
// framework. They are guidance, not legal advice — the assistant must always tell
// subscribers to confirm the current gazetted wording with their municipality.

export interface MetroBylaws {
  code: string;
  municipality: string;
  province: string;
  keyBylaws: string[];
  creditControl: string;
  waterAndSanitation: string;
  electricity: string;
  propertyRates: string;
  meteringAndBilling: string;
  disputes: string;
}

export const nationalLegalFramework = `National framework that applies to every South African metro:
- Local Government: Municipal Systems Act 32 of 2000 — s95 (customer care: accurate accounts, accessible query mechanisms), s96-99 (duty to collect and adopt a credit control and debt collection bylaw/policy), s102 (a municipality may consolidate accounts and apply payments, BUT may not take credit-control action on an amount that is genuinely in dispute).
- Local Government: Municipal Property Rates Act 6 of 2004 (MPRA) — general valuation rolls, supplementary valuations, objections (against a valuation roll entry) and appeals to a Valuation Appeal Board, impermissible rates, R15 000 statutory residential reduction, rebates set by each council's rates policy.
- Municipal Finance Management Act 56 of 2003 — tariffs must be approved by council with the annual budget and gazetted before they take effect (normally 1 July).
- Water Services Act 108 of 1997 — water may not be disconnected in a way that leaves a household without the basic supply where the person proves inability to pay; procedural fairness and notice are required.
- Electricity Regulation Act 4 of 2006 and the NRS 047/048 standards — supply quality, metering accuracy and reconnection standards; tariffs must fall within the NERSA-approved increase.
- Promotion of Administrative Justice Act 3 of 2000 — disconnection, estimated billing corrections and back-billing are administrative actions: the customer is entitled to notice and reasons.
- Prescription Act 68 of 1969 — municipal service debt generally prescribes after three years unless interrupted (acknowledgement of debt, payment, or summons); rates debt prescribes after 30 years.
- Consumer practice across metros: back-billing after a faulty or unread meter is normally limited (commonly to 24 months, and to 3 years at the outside) — always ask the metro to justify the period.
- METER REPLACEMENT FAULT (very common, always check for it): when a faulty meter is replaced, the new meter starts at zero (or a low opening reading), but the municipality's billing system is often not updated with the swap. Two typical errors result: (1) the system treats the old meter's rollover to zero as consumption and bills the customer the difference between the last reading and 000000 — thousands of kL/kWh the customer never used; (2) the system keeps estimating on the old meter number, or bills a huge catch-up when the new meter's first actual reading is captured. The customer is NOT liable for consumption caused by a meter change or rollover that the municipality failed to reconcile. Advise the subscriber to: (a) compare the meter number on the statement with the meter number physically on the property — a changed number proves a swap; (b) request the meter replacement record / job card, the final reading certificate of the old meter and the opening reading of the new meter from the municipality's metering department; (c) lodge a written dispute under the metro's credit control bylaw and s102 of the Systems Act, asking for the account to be recalculated from the old meter's final reading to the new meter's opening reading, and for credit-control action on the disputed amount to be suspended; (d) attach photos of the new meter showing its number and reading, plus any municipal job card or SMS reference. The correction should be backdated to the replacement date, and any interest or disconnection threat on the disputed portion should be reversed.`;

export const metroBylaws: MetroBylaws[] = [
  {
    code: "city-of-johannesburg",
    municipality: "City of Johannesburg",
    province: "Gauteng",
    keyBylaws: [
      "Credit Control and Debt Collection By-laws (and annual Credit Control & Debt Collection Policy)",
      "Water Services By-laws",
      "Standard Electricity Supply By-laws (City Power)",
      "Rates Policy in terms of the MPRA",
      "Customer Care and Revenue Management Policy",
    ],
    creditControl: "Accounts are payable by the due date on the statement. Johannesburg issues a final demand/pre-termination notice before restricting or disconnecting services, and charges interest on arrears plus reconnection fees. Payment arrangements are available; indigent households registered on the Expanded Social Package receive free basic water and electricity and rates relief. Section 102 consolidation is used, so a single unpaid service can trigger action against the whole account — raise a formal dispute to stop that.",
    waterAndSanitation: "Johannesburg Water supplies under the Water Services By-laws. Free basic water applies to registered indigent/ESP households. The owner is responsible for the pipework after the meter; sanitation is charged as a percentage of metered water for residential customers. Leak relief is discretionary and normally requires a plumber's report plus proof of repair, lodged shortly after the leak is found.",
    electricity: "City Power supplies under the Standard Electricity Supply By-laws. Prepaid and conventional residential tariffs include a service/network charge on conventional supplies; tampering carries a tamper fine and disconnection. Illegal reconnection is an offence. Meter and supply faults must be reported to City Power; NRS 047 service standards apply to restoration times.",
    propertyRates: "Rates are levied on the municipal valuation less the residential exclusion in the Rates Policy (R200 000 for 2026/27) with a 25% owner-occupied style rebate, pensioner rebates on a sliding scale, and further relief for indigent owners. Objections to a valuation must be lodged in the advertised objection window; an incorrect category (e.g. business instead of residential) is a common and correctable error.",
    meteringAndBilling: "Read cycles vary between 28 and 33 days — always check the reading period before comparing months. Estimated readings appear as 'E' or 'estimate'; request an actual reading and a corrected account. Interim/supplementary valuations can produce backdated rates lines.",
    disputes: "Lodge a written query at a Customer Service Centre or via the City's online query system and keep the reference number. While a genuine dispute is recorded, credit-control action on the disputed amount should be suspended. Escalate unresolved matters to the City's Ombudsman, then the Public Protector or a court.",
  },
  {
    code: "city-of-cape-town",
    municipality: "City of Cape Town",
    province: "Western Cape",
    keyBylaws: [
      "Credit Control and Debt Collection By-law",
      "Water By-law",
      "Electricity Supply By-law",
      "Property Rates By-law and annual Rates Policy",
      "Customer Care Policy",
    ],
    creditControl: "Cape Town sends a final demand before restricting water flow or disconnecting electricity, and can install a water management device on a defaulting residential property. Arrangements to pay arrears over time are available, and indigent/rates-relief customers qualify on an income test. Reconnection and administration fees apply once action is taken.",
    waterAndSanitation: "Water is billed on a stepped tariff, with sanitation charged on a percentage of metered water (capped for residential). Registered indigent households receive free basic water and sanitation. The City's leak policy allows a discretionary partial credit where a hidden leak on the owner's side is repaired promptly and supported by a plumber's invoice. Water restrictions and any tariff level in force can materially change the step price.",
    electricity: "Cape Town distributes electricity in most of the metro (Eskom supplies some areas — check the account). Domestic and Home User/Lifeline tariffs differ: Lifeline is for low consumption and low-value properties, and consistently high usage can move a customer off it. Conventional supplies carry a daily service charge; prepaid Home User customers pay an energy-only rate with the service charge recovered in the tariff.",
    propertyRates: "The 2025 general valuation roll (GV2025) applies. Cape Town bills rates DAILY: (valuation - R15 000 statutory reduction) x 0.0070100 ÷ 365 x days in the period, less an 'Additional rebate credit' on a further R605 000 of value at the same daily rate — so the monthly amount varies with the number of days (28–33). Further pensioner/indigent rebates apply on an income test. Objections must be lodged on the prescribed form inside the published objection period; thereafter only a supplementary process or appeal is possible.",
    meteringAndBilling: "Statements show the meter reading date and the number of days billed. Cape Town flags estimates clearly and allows customer-submitted readings. Watch for a 'water management device' daily allocation, which changes how supply is limited rather than how it is billed.",
    disputes: "Log the query with the City's Customer Contact Centre or via e-Services and obtain a case number. The City's policy requires payment of the undisputed portion while the dispute is investigated. Escalation: subcouncil manager, then the City Ombudsman, then the Western Cape MEC for Local Government or a court.",
  },
  {
    code: "city-of-tshwane",
    municipality: "City of Tshwane",
    province: "Gauteng",
    keyBylaws: [
      "Credit Control and Debt Collection By-laws",
      "Water Supply By-laws",
      "Electricity Supply By-laws",
      "Rates Policy in terms of the MPRA",
      "Customer Care, Credit Control and Debt Collection Policy",
    ],
    creditControl: "Tshwane applies pre-termination notices and consolidated billing: unpaid rates or water can lead to electricity disconnection under section 102. Interest accrues on arrears, and reconnection fees are charged. Indigent registration provides free basic services and rates relief, and must be renewed annually.",
    waterAndSanitation: "Most of Tshwane is supplied with Rand Water bulk supply through the City's Water Supply By-laws, on a stepped residential tariff with a separate basic/availability charge on some categories. Sanitation is charged per the tariff schedule linked to water use or fixture count. Leak credits are discretionary and require proof of repair.",
    electricity: "Tshwane distributes in most suburbs while Eskom supplies parts of the metro. Single-phase and three-phase domestic supplies carry different fixed/service charges — the fixed charge only applies once the correct connection size is identified on the account. Tampering and bridged meters carry penalties and immediate disconnection.",
    propertyRates: "For 2026/27 residential rates are levied at 1.2306c/R with a combined R250 000 reduction (R15 000 statutory impermissible value plus a R235 000 valuation rebate). Pensioner, disability and indigent rebates apply on income thresholds. Category and valuation errors are objected to through the valuation roll process.",
    meteringAndBilling: "Reading periods commonly swing between 28 and 33 days; a long cycle pushes consumption into a higher step and inflates the bill. Tshwane has a history of long estimate runs — insist on an actual reading and a recalculation across the estimated period rather than a single catch-up charge.",
    disputes: "Lodge the dispute in writing at a customer care walk-in centre or by email and keep the reference. Pay the undisputed portion to protect the supply. Escalate to the Group Head: Customer Relations Management, then the Gauteng CoGTA or a court.",
  },
  {
    code: "city-of-ekurhuleni",
    municipality: "City of Ekurhuleni",
    province: "Gauteng",
    keyBylaws: [
      "Credit Control and Debt Collection By-law",
      "Water Supply and Sanitation By-law",
      "Electricity Supply By-law",
      "Rates Policy in terms of the MPRA",
    ],
    creditControl: "Ekurhuleni issues a final demand before disconnection and levies interest, notice and reconnection fees. Indigent (social package) registration gives free basic water and electricity, sanitation and refuse relief, plus a rates rebate. Payment arrangements normally require a deposit and a signed acknowledgement of debt, which restarts prescription — advise caution before signing for very old debt.",
    waterAndSanitation: "Stepped residential water tariff with free basic water for registered indigents. Sanitation is charged as a percentage of water consumed or by fixture count depending on the category. The owner is liable for leaks after the meter; a leak rebate requires a plumber's report and prompt repair.",
    electricity: "Ekurhuleni distributes in most of the metro with Eskom supplying certain areas. Residential conventional supplies carry a fixed network/service charge scaled to the connection size; prepaid customers buy at a stepped energy rate. Tamper penalties and audit disconnections are common — always check whether a 'tamper' charge was properly notified.",
    propertyRates: "Residential rates for 2026/27 are 1.169c/R with a R150 000 market-value reduction, plus pensioner and disability sliding-scale rebates on income. Valuation objections follow the MPRA roll process.",
    meteringAndBilling: "Check the reading dates: Ekurhuleni statements show previous and current readings and the reading type. Estimated months followed by a large 'actual' catch-up should be spread back across the estimate period.",
    disputes: "Register the query at a customer care centre or the call centre, obtain a reference, and put the dispute in writing. Unresolved queries escalate to the Regional Customer Care Manager, then the City Ombudsman or Gauteng CoGTA.",
  },
  {
    code: "ethekwini",
    municipality: "eThekwini Metropolitan Municipality",
    province: "KwaZulu-Natal",
    keyBylaws: [
      "Credit Control and Debt Collection By-law",
      "Water and Sanitation By-laws",
      "Electricity Supply By-law",
      "Rates Policy in terms of the MPRA",
    ],
    creditControl: "eThekwini issues a final notice before restricting water or disconnecting electricity and charges interest plus reconnection fees. Indigent and pensioner relief is available on application. The municipality uses flow limiters/water restrictors for arrear water accounts rather than full disconnection of basic supply.",
    waterAndSanitation: "Free basic water applies to qualifying low-value/indigent households, often through a semi-pressure roof tank supply. Sanitation is billed per the tariff schedule linked to water use. eThekwini has a published leak-allowance process: report the leak, repair it, and submit the plumber's invoice within the stated period for a discretionary credit.",
    electricity: "eThekwini Electricity supplies most of the metro. Domestic tariffs distinguish between prepaid and conventional, with a monthly service charge on conventional supplies. NRS 047/048 standards govern restoration and supply quality; tampering is an offence with a penalty and disconnection.",
    propertyRates: "Residential rates for 2026/27 are 1.0261c/R with the first R120 000 of value exempt and properties valued up to R350 000 fully exempt, plus a 25% owner-occupied style rebate and pensioner relief on income thresholds. Valuation objections follow the MPRA roll timetable.",
    meteringAndBilling: "Statements show meter numbers, reading dates and the reading type. Watch for sanitation calculated on an inflated water reading, and for refuse charges levied per bin/service rather than per property.",
    disputes: "Log the query at a Sizakala customer care centre or by email and keep the reference number. Pay the undisputed amount. Escalate to the Head: Revenue, then the municipal ombudsman/Public Protector.",
  },
  {
    code: "nelson-mandela-bay",
    municipality: "Nelson Mandela Bay Metropolitan Municipality",
    province: "Eastern Cape",
    keyBylaws: [
      "Credit Control and Debt Collection By-law",
      "Water Supply By-law",
      "Electricity Supply By-law",
      "Rates Policy in terms of the MPRA",
    ],
    creditControl: "Final demand precedes disconnection; interest, notice fees and reconnection fees apply. Indigent registration gives free basic services and rates relief. Debt-relief/incentive write-off schemes are periodically approved by council — always ask whether one is currently open.",
    waterAndSanitation: "Stepped residential water tariff with a basic charge on certain categories, and sanitation linked to the water tariff or fixture count. The metro operates under recurring drought restrictions, so restriction tariffs and consumption limits may apply. Leak relief is discretionary on proof of repair.",
    electricity: "The metro distributes electricity in most areas, with Eskom in some. Conventional domestic supplies carry a fixed monthly charge tied to the circuit breaker size; prepaid is energy-only at a stepped rate. Tamper penalties and audit disconnections apply.",
    propertyRates: "Residential rates for 2026/27 are 1.0469c/R with the R15 000 statutory exemption and a 20% owner-occupied style rebate, plus pensioner and indigent rebates. Objections are lodged against the valuation roll in the advertised period.",
    meteringAndBilling: "Confirm the number of days billed and whether the reading was actual or estimated; long estimate runs followed by a catch-up charge should be recalculated over the affected months.",
    disputes: "Submit a written query at a customer care office with supporting readings and photos, keep the reference, and pay the undisputed portion. Escalate to the Directorate: Budget and Treasury, then the Eastern Cape CoGTA or the Public Protector.",
  },
  {
    code: "buffalo-city",
    municipality: "Buffalo City Metropolitan Municipality",
    province: "Eastern Cape",
    keyBylaws: [
      "Credit Control and Debt Collection By-law",
      "Water Services By-law",
      "Electricity Supply By-law",
      "Rates Policy in terms of the MPRA",
    ],
    creditControl: "Buffalo City issues a final demand before disconnection, levies interest on arrears and charges reconnection fees. Indigent households registered on the municipal register receive free basic water, electricity, sanitation and refuse, plus rates relief. Payment arrangements require a deposit and signed acknowledgement of debt.",
    waterAndSanitation: "Stepped residential water tariff with free basic water for registered indigents; sanitation is charged per the tariff schedule. Owners are liable for leaks beyond the meter, with discretionary leak relief on proof of repair.",
    electricity: "The metro distributes in East London, King William's Town and surrounds, with Eskom in other areas. Conventional supplies carry a monthly basic charge; prepaid is an energy-only stepped tariff. Tampering carries penalties and disconnection.",
    propertyRates: "Residential rates for 2026/27 are 0.73022c/R (assessment rates increased 2.00% from 1 July 2026) with the R15 000 statutory exemption and a 20% owner-occupied style rebate, plus pensioner and indigent relief. Valuation objections follow the MPRA roll process.",
    meteringAndBilling: "Check reading dates and whether the reading is actual or estimated. Refuse and sanitation are fixed monthly charges for most residential properties, so they should not swing month to month.",
    disputes: "Lodge the dispute in writing at a customer care centre, keep the reference, pay the undisputed portion, and escalate to the Chief Financial Officer's revenue office, then Eastern Cape CoGTA or the Public Protector.",
  },
  {
    code: "mangaung",
    municipality: "Mangaung Metropolitan Municipality",
    province: "Free State",
    keyBylaws: [
      "Credit Control and Debt Collection By-law",
      "Water Supply By-law",
      "Electricity Supply By-law",
      "Rates Policy in terms of the MPRA",
    ],
    creditControl: "Final demand precedes restriction or disconnection; interest, notice and reconnection fees apply, and accounts are consolidated under section 102. Indigent registration provides free basic services and rates relief and must be renewed. Council periodically approves debt-incentive schemes writing off interest on settlement.",
    waterAndSanitation: "Stepped residential water tariff with free basic water for registered indigents; sanitation is charged on the tariff schedule (fixture/erf based for many residential properties). Owners carry liability for leaks after the meter, with discretionary relief on proof of repair.",
    electricity: "Centlec (SOC) Ltd distributes electricity for Mangaung — billing queries about electricity often have to go to Centlec rather than the metro's revenue office. Conventional supplies carry a basic charge tied to connection size; prepaid is a stepped energy tariff. Tamper penalties apply.",
    propertyRates: "Residential rates for 2026/27 are 1.02068c/R (a 5% reduction effective 1 July 2026) with a R180 000 exemption — properties valued at or below R180 000 pay no rates — plus a 25% owner-occupied style rebate and pensioner/indigent relief. Objections follow the MPRA valuation roll timetable.",
    meteringAndBilling: "Verify the reading dates and reading type, and confirm whether an electricity line came from Centlec or the metro. Long estimate runs should be recalculated across the affected months.",
    disputes: "Lodge written queries with the metro's revenue office (and Centlec for electricity), keep the reference, and pay the undisputed portion. Escalate to the CFO's office, then Free State CoGTA or the Public Protector.",
  },
];

export function getMetroBylaws(code: string | null | undefined): MetroBylaws | undefined {
  if (!code) return undefined;
  const needle = code.trim().toLowerCase();
  return metroBylaws.find(
    (entry) => entry.code === needle || entry.municipality.toLowerCase() === needle,
  );
}

export function formatBylawBriefing(entry: MetroBylaws): string {
  return `Bylaw and policy briefing for ${entry.municipality} (${entry.province}):
- Key instruments: ${entry.keyBylaws.join("; ")}.
- Credit control and disconnection: ${entry.creditControl}
- Water and sanitation: ${entry.waterAndSanitation}
- Electricity: ${entry.electricity}
- Property rates: ${entry.propertyRates}
- Metering and billing: ${entry.meteringAndBilling}
- Queries, disputes and escalation: ${entry.disputes}`;
}

// Short index so the assistant knows which other metros it can speak to.
export function bylawCoverageIndex(): string {
  return `Bylaw coverage available in this app: ${metroBylaws.map((entry) => entry.municipality).join(", ")}.`;
}
