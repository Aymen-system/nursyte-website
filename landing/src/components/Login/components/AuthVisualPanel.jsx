// Right panel for Login / Forgot / Reset. Decorative (aria-hidden); simplified on mobile via CSS.
export default function AuthVisualPanel({ statement = 'Your next insight starts here.' }) {
  const arc = 'M10 60 A50 50 0 0 1 110 60';
  return (
    <aside className="nsl-su-right nsl-lg" aria-hidden="true">
      <div className="nsl-art">
        <div className="nsl-g nsl-g-orange" />
        <div className="nsl-g nsl-g-magenta" />
        <div className="nsl-g nsl-g-ring" />
        <div className="nsl-g nsl-g-purple" />
        <div className="nsl-g nsl-g-lav" />
        <div className="nsl-g nsl-g-tri" />

        <div className="nsl-card nsl-c-s">
          <div className="nsl-step">
            <b><svg width="10" height="10" viewBox="0 0 10 10"><rect x="1" y="1" width="3.2" height="3.2" rx=".6" fill="#fff" /><rect x="5.8" y="1" width="3.2" height="3.2" rx=".6" fill="#fff" /><rect x="1" y="5.8" width="3.2" height="3.2" rx=".6" fill="#fff" /><rect x="5.8" y="5.8" width="3.2" height="3.2" rx="1.6" fill="#fff" /></svg></b>
            YOUR STUDIES
          </div>
          <div className="nsl-study"><b>Brand perception</b><span className="nsl-pill nsl-col">Collecting</span><span className="nsl-prog"><i style={{ width: '62%', background: '#FF6812' }} /></span></div>
          <div className="nsl-study"><b>Packaging concept test</b><span className="nsl-pill nsl-rdy">Insights ready</span><span className="nsl-prog"><i style={{ width: '100%', background: '#956CD6' }} /></span></div>
          <div className="nsl-study"><b>Customer journey</b><span className="nsl-pill nsl-dft">Draft</span><span className="nsl-prog"><i style={{ width: '14%', background: '#CFC6BA' }} /></span></div>
        </div>

        <div className="nsl-card nsl-c-d">
          <div className="nsl-step"><b>✓</b>INSIGHT READY</div>
          <h5>Packaging concept test</h5>
          <svg className="nsl-gauge" viewBox="0 0 120 66">
            <path d={arc} stroke="#F4ECE2" pathLength="100" />
            <path className="nsl-seg" d={arc} stroke="#FF6812" pathLength="100" strokeDasharray="44 100" style={{ '--o': 0 }} />
            <path className="nsl-seg" d={arc} stroke="#D80576" pathLength="100" strokeDasharray="29 100" style={{ '--o': -46 }} />
            <path className="nsl-seg" d={arc} stroke="#A381E8" pathLength="100" strokeDasharray="23 100" style={{ '--o': -77 }} />
          </svg>
          <div className="nsl-legend">
            <span><i style={{ background: '#FF6812' }} />Concept A</span>
            <span><i style={{ background: '#D80576' }} />Concept B</span>
            <span><i style={{ background: '#A381E8' }} />Concept C</span>
          </div>
        </div>
      </div>
      <div className="nsl-statement"><h3>{statement}</h3></div>
    </aside>
  );
}
