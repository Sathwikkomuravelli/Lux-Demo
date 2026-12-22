export const CONTRACT = Object.freeze({
  number: 'CON-2048-ACM',
  accountName: 'Northstar Analytics',
  accountNumber: 'ACCT-100024',
  termYears: 3,
  currency: 'USD',
  currentYearCommitment: 1_200_000,
  totalCommitment: 3_600_000,
  consumedToDate: 528_240,
  consumptionPercent: 44.02,
  remainingSpend: 671_760,
  forecastPercent: 60,
  forecastSpend: 720_000,
  forecastRemaining: 480_000,
  projectedOverages: 0,
  periodStart: '2026-04-01T00:00:00Z',
  periodEnd: '2027-03-31T23:59:59Z',
  updatedAt: '2026-12-18T11:47:00Z'
});

export const PRODUCTS = Object.freeze([
  {
    code: 'PROD21095',
    name: 'Additional 1TB Capacity - Shared Environment',
    pricingGroup: 'Cloud Infrastructure',
    meterType: '-',
    unitPrice: 250
  },
  {
    code: 'PROD03431',
    name: 'Additional Application Penetration Test',
    pricingGroup: 'Cloud Infrastructure',
    meterType: '-',
    unitPrice: 2000
  }
]);

export const ACCOUNT_DATA = Object.freeze({
  contractYear: 1,
  assistsUsed: 1_128_590,
  remainingAssists: 12_556_341,
  instances: Object.freeze([
    {
      name: 'itsmnow',
      assistUsage: 1_040_683,
      consumption: 461_498
    },
    {
      name: 'csmnow',
      assistUsage: 87_907,
      consumption: 66_742
    }
  ])
});

export const SUBSCRIPTIONS = Object.freeze([
  {product: PRODUCTS[0], status: 'active'},
  {product: PRODUCTS[1], status: 'active'}
]);
