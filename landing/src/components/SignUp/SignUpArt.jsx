// Right panel: Question → Research → Insight. Decorative (aria-hidden); simplified on mobile via CSS.
const DOT_PATTERN = '00101100011111100111111001111100';

export default function SignUpArt({ statement = 'Better questions. Smarter decisions.' }) {
  return (
    <aside className="nsu-su-right" aria-hidden="true">
      <div className="nsu-art">
        <div className="nsu-g nsu-g-orange" />
        <div className="nsu-g nsu-g-magenta" />
        <div className="nsu-g nsu-g-ring" />
        <div className="nsu-g nsu-g-purple" />
        <div className="nsu-g nsu-g-lav" />
        <div className="nsu-g nsu-g-tri" />

        <svg className="nsu-flow" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M30 32 C 60 30, 80 34, 72 48 S 40 62, 44 74" vectorEffect="non-scaling-stroke" />
        </svg>

        <div className="nsu-card nsu-c-q">
          <div className="nsu-step"><b>1</b>QUESTION</div>
          <h5>Which matters most when choosing a brand?</h5>
          <div className="nsu-opt"><i />Price</div>
          <div className="nsu-opt nsu-on"><i />Quality &amp; trust</div>
          <div className="nsu-opt"><i />Sustainability</div>
        </div>

        <div className="nsu-card nsu-c-r">
          <div className="nsu-step"><b>2</b>RESEARCH<span className="nsu-live">Live</span></div>
          <div className="nsu-globe">
            <div className="nsu-dots">
              {[...DOT_PATTERN].map((d, i) => (
                <i key={i} className={d === '1' ? (i % 3 ? 'nsu-f' : 'nsu-m') : undefined} />
              ))}
            </div>
          </div>
          <small>Collecting responses from verified panelists</small>
        </div>

        <div className="nsu-card nsu-c-i">
          <div className="nsu-step"><b>3</b>INSIGHT</div>
          <h5>Quality leads the decision across segments.</h5>
          <div className="nsu-bars">
            <div>Quality<span><i style={{ width: '78%', background: '#FF6812' }} /></span></div>
            <div>Price<span><i style={{ width: '54%', background: '#D80576' }} /></span></div>
            <div>Values<span><i style={{ width: '38%', background: '#A381E8' }} /></span></div>
          </div>
        </div>
      </div>
      <div className="nsu-statement"><h3>{statement}</h3></div>
    </aside>
  );
}
