import './Testimonials.css';

const testimonials = [
  {
    quote:
      'Nursyte transformed how we conduct market research. What used to take weeks now takes days. The AI-powered insights are incredibly accurate and actionable.',
    name: 'Sarah Johnson',
    role: 'Research Director, TechVentures Inc.',
    initials: 'SJ',
    tone: 'orange',
  },
  {
    quote:
      "The platform is intuitive and powerful. We've launched over 50 studies in the past year and the quality of responses has been consistently excellent.",
    name: 'Michael Chen',
    role: 'Product Manager, InnovateCo',
    initials: 'MC',
    tone: 'magenta',
  },
  {
    quote:
      'Real-time analytics and the global reach have been game-changers for us. We can now make data-driven decisions faster than ever before.',
    name: 'Emily Rodriguez',
    role: 'Marketing Lead, GrowthLabs',
    initials: 'ER',
    tone: 'purple',
  },
];

const stats = [
  { value: '2,000+', label: 'Active Users' },
  { value: '30,000+', label: 'Studies Launched' },
  { value: '500k+', label: 'Responses Collected' },
  { value: '95%', label: 'Customer Satisfaction' },
];

export default function Testimonials() {
  return (
    <section className="testimonials" id="resources">
      <h2 className="section-heading">Trusted by Researchers Worldwide</h2>
      <p className="section-lead testimonials__lead">
        See what our customers are saying about their experience with Nursyte.
      </p>

      <ul className="testimonials__grid">
        {testimonials.map((t) => (
          <li key={t.name} className="testimonial">
            <div className="testimonial__stars" aria-label="Rated 5 out of 5">
              {Array.from({ length: 5 }, (_, i) => (
                <img key={i} src="/assets/star.svg" alt="" width={20} height={20} />
              ))}
            </div>
            <blockquote className="testimonial__quote">"{t.quote}"</blockquote>
            <footer className="testimonial__author">
              <span className={`testimonial__avatar testimonial__avatar--${t.tone}`} aria-hidden>
                {t.initials}
              </span>
              <span>
                <span className="testimonial__name">{t.name}</span>
                <span className="testimonial__role">{t.role}</span>
              </span>
            </footer>
          </li>
        ))}
      </ul>

      <dl className="stats">
        {stats.map((s) => (
          <div key={s.label} className="stats__item">
            <dt className="stats__label">{s.label}</dt>
            <dd className="stats__value">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
