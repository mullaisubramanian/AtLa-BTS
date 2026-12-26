export default function TrackCards({ onSelectTrack }) {
  return (
    <section style={{ paddingTop: 0 }}>
      <div className="st-wrap">
        <div className="st-shead st-rv" style={{ marginBottom: '34px' }}>
          <span className="st-num">CAREER STUDIO</span>
          <div>
            <h2>
              Two tracks. <span className="st-serif">Pick yours.</span>
            </h2>
          </div>
        </div>
        <div className="st-tracks">
          <button type="button" className="st-trk e st-rv" onClick={() => onSelectTrack('exec')}>
            <div>
              <span className="st-num">TRACK 01</span>
              <h3>Executive Studio</h3>
              <p>
                For working professionals who want to scale up: a promotion, a bigger role, or a better company. Learn
                AI and the current skills of your field, without quitting your job.
              </p>
            </div>
            <span className="go st-arrow">See the Executive road</span>
          </button>
          <button type="button" className="st-trk f st-rv" onClick={() => onSelectTrack('fresh')}>
            <div>
              <span className="st-num">TRACK 02</span>
              <h3>Fresher Studio</h3>
              <p>
                For UG and PG graduates, and anyone who doesn&apos;t want to spend two years and lakhs on an MBA just to
                get a job. Get skilled across a full sector and get hired.
              </p>
            </div>
            <span className="go st-arrow">See the Fresher road</span>
          </button>
        </div>
      </div>
    </section>
  );
}
