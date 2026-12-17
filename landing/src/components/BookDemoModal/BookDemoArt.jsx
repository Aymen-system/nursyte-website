// Decorative right-hand panel: Bauhaus-style geometric shapes + two floating research UI cards.
// Purely decorative (aria-hidden). Hidden/simplified on mobile via CSS.
export default function BookDemoArt() {
  return (
    <div className="nds-right" aria-hidden="true">
      <div className="nds-art">
        <div className="nds-g-orange" />
        <div className="nds-g-lav" />
        <div className="nds-g-magenta" />
        <div className="nds-g-ring" />
        <div className="nds-g-tri" />
        <div className="nds-g-purple" />

        <div className="nds-card nds-q">
          <div className="hd">
            <span style={{ whiteSpace: 'nowrap' }}>QUESTION 03</span>
            <span className="dots"><i className="on" /><i className="on" /><i className="on" /><i /></span>
          </div>
          <b>Which matters most when choosing a brand?</b>
          <div className="nds-opts">
            <div className="nds-opt"><i />Price</div>
            <div className="nds-opt on"><i />Quality &amp; trust</div>
            <div className="nds-opt"><i />Sustainability</div>
          </div>
        </div>

        <div className="nds-card nds-viz">
          <div className="hd"><span>RESPONSES BY SEGMENT</span></div>
          <div className="nds-seg">
            {[[5, 3, 2, 1.5], [3, 4, 2.5, 1], [4, 2, 3.5, 1.5]].map((row, r) => (
              <div key={r}>
                {'ABC'[r]}
                <span className="bar">
                  {row.map((f, i) => <i key={i} className={'abcd'[i]} style={{ flex: f }} />)}
                </span>
              </div>
            ))}
          </div>
          <div className="nds-leg">
            <span><i style={{ background: '#FF6812' }} />Quality</span>
            <span><i style={{ background: '#D80576' }} />Price</span>
            <span><i style={{ background: '#A381E8' }} />Values</span>
          </div>
        </div>
      </div>
      <div className="nds-statement">
        <h4>Better research starts with better questions.</h4>
        <p>Explore a smarter way to turn questions into actionable insights.</p>
      </div>
    </div>
  );
}
