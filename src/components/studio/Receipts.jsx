export default function Receipts() {
  return (
    <div className="st-receipts st-rv" aria-label="MBA versus AtLa Career Studio, shown as two receipts">
      <div className="st-rcw old">
        <div className="st-rc">
          <h6>THE OLD WAY · MBA</h6>
          <div className="s">Receipt #2YRS</div>
          <div className="r">
            Duration<i />
            <b>24 months</b>
          </div>
          <div className="r">
            Fees<i />
            <b>Lakhs</b>
          </div>
          <div className="r">
            Classroom hours<i />
            <b>Endless</b>
          </div>
          <div className="r">
            Live projects<i />
            <b>0</b>
          </div>
          <div className="r">
            Proof of skill<i />
            <b>A degree</b>
          </div>
          <hr />
          <div className="res">&ldquo;Do you have experience?&rdquo;</div>
        </div>
        <span className="st-stamp">OUTDATED</span>
      </div>

      <div className="st-rcw new">
        <div className="st-rc">
          <h6>ATLA CAREER STUDIO</h6>
          <div className="s">Receipt #6MOS</div>
          <div className="r">
            Duration<i />
            <b>6 months</b>
          </div>
          <div className="r">
            Format<i />
            <b>Studio</b>
          </div>
          <div className="r">
            Simulations<i />
            <b>Sector-wise</b>
          </div>
          <div className="r">
            Live projects<i />
            <b>Real ones</b>
          </div>
          <div className="r">
            Proof of skill<i />
            <b>Your work</b>
          </div>
          <hr />
          <div className="res">&ldquo;When can you join?&rdquo;</div>
        </div>
        <span className="st-stamp">SKILL PROVEN</span>
      </div>
    </div>
  );
}
