import { PlanComparison } from '../../../components/PlanComparison';

const plans = [
  {
    id: 'personal',
    name: 'Personal',
    priceMonthly: 0,
    billingCycle: 'Forever free',
    features: [
      'Quicktrack shortcut',
      'Automatic context suggestions (5 / week)',
      'Daily focus goals',
      'Calendar overlay (coming soon)',
    ],
    cta: 'Start free',
  },
  {
    id: 'personalPro',
    name: 'Personal Pro',
    priceMonthly: 9,
    billingCycle: 'Per month • billed annually',
    features: [
      'Unlimited automatic context',
      'CSV & Notion exports',
      'Priority integrations',
      'Budget previews (coming soon)',
    ],
    cta: 'Upgrade to Pro',
    highlighted: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    priceMonthly: null,
    billingCycle: 'Custom pricing',
    features: [
      'Tailored onboarding & training',
      'Team analytics dashboards',
      'Dedicated success manager',
      'Security review support',
    ],
    cta: 'Talk with us',
  },
];

export default function PricingPage() {

  return (
    <div className="flex flex-col gap-8">
      <section className="card flex flex-col gap-3">
        <h1 className="text-3xl font-semibold text-neutral-900">Choose your rhythm</h1>
        <p className="text-neutral-500">
          Stay on the free plan forever or upgrade when you want unlimited automatic context,
          exports, and early access to budgets.
        </p>
      </section>

      <PlanComparison plans={plans} />

      <section className="card flex flex-col gap-4">
        <h2 className="section-heading">Frequently asked</h2>
        <div className="space-y-4 text-sm text-neutral-600">
          <div>
            <p className="font-semibold text-neutral-900">Can I use auto-context on the free plan?</p>
            <p className="mt-1">
              Yes—free users get five suggestions per week to keep the habit going. Upgrade for
              unlimited capture and faster sync.
            </p>
          </div>
          <div>
            <p className="font-semibold text-neutral-900">What&apos;s coming next?</p>
            <p className="mt-1">
              Personal Pro subscribers get beta access to budgets, AI summaries, and invoicing.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}


