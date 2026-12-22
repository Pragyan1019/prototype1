import Icon from '../Icon';

/** data-tl: what each part does and when. Read by lib/timeline.ts. */
export default function DataScene() {
  return (
    <div className="wd2 s2">
      <div className="npw">
        <div className="np" data-tl="d 24 82"><s className="pd" />Cleaning data</div>
        <div className="np" data-tl="f 82 110"><Icon name="check" size={12} stroke={2.2} />One clean source</div>
      </div>
      <div className="cm">
        <div className="cs">
          <div className="ab" style={{ left: 0, top: 14, width: 272, height: 252 }}>
            <div className="gl sht">
              <div className="fnr">
                <b>budget_final_FINAL.xlsx</b>
                <span className="tgw">
                  <span data-tl="f 0 49"><i className="tg w">3 errors</i></span>
                  <span data-tl="f 49 110"><i className="tg g">Clean</i></span>
                </span>
              </div>
              <div className="grd">
                <span className="cl hd">Month</span>
                <span className="cl hd">Revenue</span>
                <span className="cl hd">Cost</span>
                <span className="cl">Jan</span>
                <span className="cl">$42k</span>
                <span className="cl">$18k</span>
                <span className="cl">Feb</span>
                <span className="cl"><span className="bad" data-tl="f 0 32">#N/A</span><span data-tl="f 32 110">$45k</span></span>
                <span className="cl">$19k</span>
                <span className="cl">Mar</span>
                <span className="cl">$51k</span>
                <span className="cl"><span className="bad" data-tl="f 0 37">(blank)</span><span data-tl="f 37 110">$21k</span></span>
                <span className="cl">Apr</span>
                <span className="cl">$48k</span>
                <span className="cl">$20k</span>
                <span className="cl">May</span>
                <span className="cl"><span className="bad" data-tl="f 0 46">dup</span><span data-tl="f 46 110">$56k</span></span>
                <span className="cl">$22k</span>
              </div>
              <i className="scan" data-tl="move 24 24 0 560 0 2320" />
            </div>
          </div>
          <svg className="ln" viewBox="0 0 460 430" width="460" height="430" aria-hidden="true">
            <path d="M272 132 L318 132" fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="1.4" strokeDasharray="3 5" />
          </svg>
          <i className="pk" data-tl="move 53 5 2720 1320 3140 1320" />
          <i className="pk" data-tl="move 56 5 2720 1320 3140 1320" />
          <i className="pk" data-tl="move 60 5 2720 1320 3140 1320" />
          <div className="ab" style={{ left: 320, top: 40, width: 140, height: 176 }}>
            <div className="gl met">
              <p className="sh2">Rows clean</p>
              <div className="big"><span className="cnt" data-tl="count 56 16" />%</div>
              <svg viewBox="0 0 110 44" aria-hidden="true">
                <path pathLength="1" d="M2 38 C20 34 28 20 44 24 S70 8 82 14 S100 6 108 4" fill="none" stroke="#5677e1" strokeWidth="3" strokeLinecap="round" strokeDasharray="1" data-tl="draw 64 16" />
              </svg>
            </div>
          </div>
          <div className="ab" style={{ left: 0, top: 300, width: 460, height: 58 }}><div className="gl rf3" data-tl="u 82 110"><s className="pd g" />Fresh numbers at 6 every morning</div></div>
        </div>
      </div>
    </div>
  );
}
