import Icon from '../Icon';

/** data-tl: what each part does and when. Read by lib/timeline.ts. */
export default function AgentScene() {
  return (
    <div className="wd2 s0">
      <div className="npw">
        <div className="np" data-tl="d 16 92"><s className="pd" />Agent is working</div>
        <div className="np" data-tl="f 92 110"><Icon name="check" size={12} stroke={2.2} />Order question solved</div>
      </div>
      <div className="cm">
        <div className="cs">
          <div className="ab" style={{ left: 0, top: 28, width: 320, height: 52 }}>
            <div className="gc msg">
              <span className="av2">C</span>
              <div className="tl2"><span className="wp">My order 4821 hasn’t arrived yet.</span></div>
            </div>
          </div>
          <div className="ab" style={{ left: 110, top: 96, width: 350, height: 112 }}>
            <div className="gl stc" data-tl="r 14 110">
              <div className="sp" data-tl="u 18 110">
                <span className="ic">
                  <span data-tl="f 0 27"><i className="spin" /></span>
                  <span data-tl="p 27 110"><Icon name="check" size={14} stroke={2.4} /></span>
                </span>
                Found order 4821
              </div>
              <div className="sp" data-tl="u 27 110">
                <span className="ic">
                  <span data-tl="f 0 36"><i className="spin" /></span>
                  <span data-tl="p 36 110"><Icon name="check" size={14} stroke={2.4} /></span>
                </span>
                Checked with the courier
              </div>
              <div className="sp" data-tl="u 36 110">
                <span className="ic">
                  <span data-tl="f 0 45"><i className="spin" /></span>
                  <span data-tl="p 45 110"><Icon name="check" size={14} stroke={2.4} /></span>
                </span>
                Wrote the reply
              </div>
            </div>
          </div>
          <div className="ab" style={{ left: 120, top: 224, width: 340, height: 64 }}>
            <div className="gl rep" data-tl="r 48 110">
              <span className="av2 ai">A</span>
              <div>
                <div className="tl2"><span className="wp" data-tl="wipe 50 13">Hi Maya, it arrives tomorrow.</span></div>
                <div className="tl2"><span className="wp" data-tl="wipe 63 13">Your delivery fee is on us.</span></div>
              </div>
            </div>
          </div>
          <div className="ab" style={{ left: 0, top: 312, width: 460, height: 64 }}>
            <div className="apw">
              <div className="ap" data-tl="u 76 92">
                <span className="apt"><em>Needs you</em>Refund Maya’s $12 delivery fee?</span>
                <span className="apb"><u>Reject</u><u className="pri" data-tl="press 87">Approve</u></span>
              </div>
              <div className="ap" data-tl="u 92 110">
                <span className="apt"><em className="ok">Done</em>Fee refunded. Reply sent.</span>
                <span className="apb"><u>Undo</u></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
