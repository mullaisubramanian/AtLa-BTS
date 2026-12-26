import ProblemForm from './ProblemForm';

export default function BusinessHero({ area, onAreaChange, companyInputRef }) {
  return (
    <section className="st-bhero">
      <div className="st-wrap st-bgrid">
        <div>
          <span className="st-kick i st-rv">AtLa Business Studio · for businesses</span>
          <h1 className="st-rv">
            Post the problem. <span className="st-serif">We bring the team.</span>
          </h1>
          <p className="st-lead st-rv">
            Sales stuck, marketing not working, AI you haven&apos;t started, manual work everywhere. Your team is small.
            Tell us the problem: AtLa assembles the team and solves it for you, as your partner.
          </p>
          <ul className="st-bpts st-rv">
            <li>A team assembled for your exact problem</li>
            <li>One partner, one contract, one point of contact</li>
            <li>AtLa is accountable for the result</li>
          </ul>
        </div>
        <ProblemForm area={area} onAreaChange={onAreaChange} companyInputRef={companyInputRef} />
      </div>
    </section>
  );
}
