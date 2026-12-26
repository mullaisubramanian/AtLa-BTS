import { useState } from 'react';
import { BUSINESS_PROBLEMS } from '../../data/studio';

export default function ProblemPicker({ onPickProblem }) {
  const [selectedKey, setSelectedKey] = useState(BUSINESS_PROBLEMS[0].key);
  const current = BUSINESS_PROBLEMS.find((p) => p.key === selectedKey) || BUSINESS_PROBLEMS[0];

  return (
    <div className="st-prob" style={{ marginTop: '90px' }}>
      <div className="st-rv">
        <h3>What&apos;s broken?</h3>
        <p>Pick one. See the team AtLa puts on it and what you get at the end.</p>
        <div className="st-plist" id="plist">
          {BUSINESS_PROBLEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={item.key === selectedKey ? 'on' : undefined}
              onClick={() => setSelectedKey(item.key)}
            >
              {item.t}
            </button>
          ))}
        </div>
      </div>

      <div className="st-rv">
        <div className="st-pout" id="pout" aria-live="polite" key={current.key}>
          <span className="lbl">The problem</span>
          <h4>{current.t}</h4>
          <span className="lbl">AtLa team assembled</span>
          <div className="st-team">
            {current.team.map((role, i) => (
              <span key={role} style={{ animationDelay: `${i * 0.08}s` }}>
                <i />
                {role}
              </span>
            ))}
            <span style={{ animationDelay: `${current.team.length * 0.08}s` }}>
              <i style={{ background: '#f2c46b' }} />
              Experienced project lead
            </span>
          </div>
          <span className="lbl">What you get</span>
          <ul className="st-deliv">
            {current.d.map((item, i) => (
              <li key={item} style={{ animationDelay: `${0.2 + i * 0.08}s` }}>
                {item}
              </li>
            ))}
          </ul>
          <button type="button" className="st-btn" onClick={() => onPickProblem(current.a)}>
            Post this problem →
          </button>
        </div>
      </div>
    </div>
  );
}
