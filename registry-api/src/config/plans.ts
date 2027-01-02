export interface PlanConfig {
  free: {
    maxOrganisationsPerUser: number;
    maxPrivateRegistriesPerOrg: number;
  };
  paid: {
    name: string;
    pricePerUserPerMonth: number;
    currency: string;
    interval: string;
  };
}

export function getPlanConfig(): PlanConfig {
  return {
    free: {
      maxOrganisationsPerUser: Math.max(0, Number(process.env.FREE_MAX_ORGANISATIONS ?? 5)),
      maxPrivateRegistriesPerOrg: Math.max(
        0,
        Number(process.env.FREE_MAX_PRIVATE_REGISTRIES_PER_ORG ?? 5)
      ),
    },
    paid: {
      name: process.env.PAID_PLAN_NAME || 'Pro',
      pricePerUserPerMonth: Math.max(0, Number(process.env.PAID_PLAN_PRICE_INR ?? 100)),
      currency: process.env.PAID_PLAN_CURRENCY || 'INR',
      interval: process.env.PAID_PLAN_INTERVAL || 'month',
    },
  };
}
