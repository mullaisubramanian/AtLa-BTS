import Receipts from './Receipts';

export default function CareerHero({ onSelectTrack }) {
  return (
    <section className="st-hero">
      <div className="st-wrap st-hgrid">
        <div>
          <span className="st-kick st-rv">AtLa Career Studio · Guts to Dream</span>
          <h1 className="st-rv">
            Nobody&apos;s hiring your <span className="st-serif">marksheet.</span>
          </h1>
          <p className="st-lead st-rv">
            They hire people who can already do the work. At AtLa Career Studio you build that skill on real business
            problems, in months, not years.
          </p>
          <div className="st-cta st-rv">
            <button type="button" className="st-btn pri" onClick={() => onSelectTrack('exec')}>
              <span className="st-arrow">I&apos;m working</span>
            </button>
            <button type="button" className="st-btn sec" onClick={() => onSelectTrack('fresh')}>
              <span className="st-arrow">I need a job</span>
            </button>
          </div>
        </div>
        <Receipts />
      </div>
    </section>
  );
}
