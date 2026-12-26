import { BUSINESS_TIMELINE } from '../../data/studio';

export default function BusinessTimeline() {
  return (
    <section id="b-how" className="st-tlsec" style={{ scrollMarginTop: '72px' }}>
      <div className="st-wrap">
        <div className="st-tl-head st-rv">
          <span className="st-num">HOW IT WORKS</span>
          <h2>
            Four steps. <span className="st-serif">One partner.</span>
          </h2>
        </div>
        <ol className="st-tl st-rv" id="tl">
          {BUSINESS_TIMELINE.map((step) => (
            <li key={step.num}>
              <span className="dot">{step.num}</span>
              <span className="when">{step.when}</span>
              <h4>{step.title}</h4>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
