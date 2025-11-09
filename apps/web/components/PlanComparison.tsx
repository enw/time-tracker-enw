import clsx from 'clsx';

interface Plan {
  id: string;
  name: string;
  priceMonthly: number | null;
  billingCycle: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
}

interface PlanComparisonProps {
  plans: Plan[];
}

export function PlanComparison({ plans }: PlanComparisonProps) {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {plans.map((plan) => (
        <div
          key={plan.id}
          className={clsx(
            'card flex flex-col gap-4 border border-transparent transition',
            plan.highlighted ? 'shadow-lg border-primary' : 'border-neutral-200',
          )}
        >
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-neutral-500 uppercase tracking-wide">
              {plan.name}
            </span>
            <div className="flex items-baseline gap-2">
              {plan.priceMonthly !== null ? (
                <>
                  <span className="text-[40px] leading-[48px] font-semibold text-neutral-900">
                    ${plan.priceMonthly}
                  </span>
                  <span className="text-sm text-neutral-500">{plan.billingCycle}</span>
                </>
              ) : (
                <span className="text-lg font-semibold text-neutral-900">{plan.billingCycle}</span>
              )}
            </div>
          </div>
          <ul className="flex flex-col gap-2 text-sm text-neutral-700">
            {plan.features.map((feature) => (
              <li key={feature} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <button
            className={clsx(
              'mt-auto rounded-pill px-4 py-2 text-sm font-semibold transition',
              plan.highlighted
                ? 'bg-primary text-white shadow-card hover:brightness-110'
                : 'border border-neutral-200 text-neutral-700 hover:border-neutral-500',
            )}
          >
            {plan.cta}
          </button>
        </div>
      ))}
    </div>
  );
}


