import Icon from '../Icon';

/** data-tl: what each part does and when. Read by lib/timeline.ts. */
export default function AppScene() {
  return (
    <div className="wd2 s1">
      <div className="npw"><div className="np" data-tl="d 87 110"><Icon name="check" size={12} stroke={2.2} />Your app is live</div></div>
      <div className="cm">
        <div className="cs">
          <div className="ab" style={{ left: 0, top: 0, width: 290, height: 284 }}>
            <div className="gl br">
              <div className="bbar"><i /><i /><i /><span className="url">yourstore.app/orders</span></div>
              <div className="bbody">
                <div className="sk" data-tl="f 4 30">
                  <i className="sh1" />
                  <div className="skr"><i /><i /></div>
                  <i className="shl" />
                  <i className="shl" />
                  <i className="shl" />
                </div>
                <div className="rl" data-tl="f 30 110">
                  <b className="rt">Today</b>
                  <div className="skr">
                    <div className="stt" data-tl="u 32 110"><b>128</b><span>orders</span></div>
                    <div className="stt" data-tl="u 34 110"><b>96%</b><span>on time</span></div>
                  </div>
                  <div className="rw" data-tl="u 36 110">Order 1043<i className="tg k">Packed</i></div>
                  <div className="rw" data-tl="u 38 110">Order 1042<i className="tg n">On the way</i></div>
                  <div className="rw" data-tl="u 41 110">Order 1041<i className="tg g">Delivered</i></div>
                </div>
              </div>
            </div>
          </div>
          <div className="ab" style={{ left: 312, top: 40, width: 148, height: 232 }}>
            <div className="gl ph2" style={{ borderRadius: 26 }}>
              <i className="nt2" />
              <b>Orders</b>
              <div className="mr" data-tl="u 46 110">#1043<i className="tg n">New</i></div>
              <div className="mr">#1042<i className="tg k">Packed</i></div>
              <div className="mr">#1041<i className="tg g">Done</i></div>
            </div>
          </div>
          <div className="ab" style={{ left: 0, top: 302, width: 460, height: 104 }}>
            <div className="gl dpl">
              <div className="dr">
                <span>Web</span>
                <span className="trk2"><i data-tl="grow 56 16 10" /></span>
                <span className="tgw">
                  <span data-tl="f 0 73"><i className="tg k">Building</i></span>
                  <span data-tl="f 73 110"><i className="tg g">Live</i></span>
                </span>
              </div>
              <div className="dr">
                <span>iOS</span>
                <span className="trk2"><i data-tl="grow 62 16 10" /></span>
                <span className="tgw">
                  <span data-tl="f 0 79"><i className="tg k">Building</i></span>
                  <span data-tl="f 79 110"><i className="tg g">Live</i></span>
                </span>
              </div>
              <div className="dr">
                <span>Android</span>
                <span className="trk2"><i data-tl="grow 68 16 10" /></span>
                <span className="tgw">
                  <span data-tl="f 0 85"><i className="tg k">Building</i></span>
                  <span data-tl="f 85 110"><i className="tg g">Live</i></span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
