export default function StartCards({ onOpenInterest }) {
  return (
    <section id="start" style={{ paddingTop: '20px', scrollMarginTop: '72px' }}>
      <div className="st-wrap">
        <div className="st-shead st-rv">
          <span className="st-num">START HERE</span>
          <div>
            <h2>
              Not sure yet? <span className="st-serif">Test your guts.</span>
            </h2>
          </div>
        </div>
        <div className="st-start">
          <div className="st-sc t st-rv">
            <span className="st-num" style={{ color: '#c8efe9' }}>
              FREE · ONLINE
            </span>
            <h3>Business simulation</h3>
            <p>Real business scenarios in Marketing, HR, Finance and Operations. Score 80% and unlock a live project.</p>
            <div className="steps">
              <span>Sign up with OTP</span>
              <span>3 simulations</span>
              <span>20 days</span>
              <span>80% = live project</span>
            </div>
            <button
              type="button"
              className="st-btn"
              onClick={() => onOpenInterest('simulation')}
            >
              Start free simulation →
            </button>
          </div>
          <div className="st-sc st-rv">
            <span className="st-num">FOR STUDIO ADMISSION</span>
            <h3>Entrance test</h3>
            <p>
              No textbook questions. It checks how you think about real business situations. Your seat is earned, not
              bought.
            </p>
            <div className="steps">
              <span>Online</span>
              <span>Business sense</span>
              <span>Logic</span>
              <span>AI tools</span>
            </div>
            <button
              type="button"
              className="st-btn pri"
              onClick={() => onOpenInterest('entrance_test')}
            >
              Register for the test →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
