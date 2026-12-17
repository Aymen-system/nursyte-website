import Button from './Button';
import { links } from '../config';
import './Pricing.css';

const plans = [
  {
    id: 'professional',
    name: 'Professional',
    tagline: 'Ideal for teams and growing businesses',
    price: '$',
    period: '/month',
    features: [
      'Up to 1,000 responses/month',
      'Unlimited active studies',
      'Advanced analytics & AI insights',
      'Priority support',
      'Custom branding',
      'API access',
      'Team collaboration',
      'Export to all formats',
    ],
    cta: { label: 'Start Free Trial', href: links.freeTrial, variant: 'primary' as const },
    check: '/assets/check-orange.svg',
    featured: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'For large organizations with specific needs',
    price: 'Custom',
    features: [
      'Unlimited responses',
      'Unlimited studies',
      'White-label solution',
      'Dedicated account manager',
      'Custom integrations',
      'Advanced security',
      'SLA guarantee',
      'Training & onboarding',
    ],
    cta: { label: 'Contact Sales', href: links.contactSales, variant: 'dark' as const },
    check: '/assets/check-pink.svg',
    featured: false,
  },
];

export default function Pricing() {
  return (
    <section className="pricing" id="pricing">
      <h2 className="section-heading">Simple, Transparent Pricing</h2>
      <p className="section-lead">
        Choose the perfect plan for your research needs. All plans include a 14-day free trial.
      </p>

      <div className="pricing__plans">
        {plans.map((plan) => (
          <article key={plan.id} className={`plan ${plan.featured ? 'plan--featured' : ''}`}>
            <header className="plan__header">
              <h3 className="plan__name">{plan.name}</h3>
              <p className="plan__tagline">{plan.tagline}</p>
              <p className="plan__price">
                <span className="plan__amount">{plan.price}</span>
                {plan.period && <span className="plan__period">{plan.period}</span>}
              </p>
            </header>

            <ul className="plan__features">
              {plan.features.map((feature) => (
                <li key={feature}>
                  <span className="plan__check">
                    <img src={plan.check} alt="" />
                  </span>
                  {feature}
                </li>
              ))}
            </ul>

            <Button variant={plan.cta.variant} href={plan.cta.href} className="plan__cta">
              {plan.cta.label}
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}
