/** data-tl: what each part does and when. Read by lib/timeline.ts. */
export default function EngineerScene() {
  return (
    <div className="wd2 s3">
      <div className="cm">
        <div className="cs">
          <div className="ab" style={{ left: 0, top: 6, width: 460, height: 158 }}>
            <div className="tm">
              <div className="gb tb"><i /><i /><i /><b>terminal</b></div>
              <div className="tl"><span className="wp" data-tl="wipe 6 17"><b className="pr1">$</b>{" git push origin checkout"}</span></div>
              <div className="tl"><span className="wp" data-tl="wipe 26 15"><b className="ok1">✓</b>{" approved by your team lead"}</span></div>
              <div className="tl"><span className="wp" data-tl="wipe 44 14"><b className="pr1">$</b>{" deploy to production"}</span></div>
              <i className="car2" />
            </div>
          </div>
          <div className="trk" />
          <div className="trk f" data-tl="grow 46 30 10" />
          <div className="ab" style={{ left: 0, top: 196, width: 103, height: 64 }}>
            <div className="stg">
              <b>Build</b>
              <span className="tgw">
                <span data-tl="f 0 49"><i className="tg k">Waiting</i></span>
                <span data-tl="f 49 110"><i className="tg g">Done</i></span>
              </span>
            </div>
          </div>
          <div className="ab" style={{ left: 119, top: 196, width: 103, height: 64 }}>
            <div className="stg">
              <b>Test</b>
              <span className="tgw">
                <span data-tl="f 0 57"><i className="tg k">Waiting</i></span>
                <span data-tl="f 57 110"><i className="tg g">Done</i></span>
              </span>
            </div>
          </div>
          <div className="ab" style={{ left: 238, top: 196, width: 103, height: 64 }}>
            <div className="stg">
              <b>Review</b>
              <span className="tgw">
                <span data-tl="f 0 65"><i className="tg k">Waiting</i></span>
                <span data-tl="f 65 110"><i className="tg g">Done</i></span>
              </span>
            </div>
          </div>
          <div className="ab" style={{ left: 357, top: 196, width: 103, height: 64 }}>
            <div className="stg">
              <b>Deploy</b>
              <span className="tgw">
                <span data-tl="f 0 73"><i className="tg k">Waiting</i></span>
                <span data-tl="f 73 110"><i className="tg g">Done</i></span>
              </span>
            </div>
          </div>
          <div className="ab" style={{ left: 0, top: 296, width: 460, height: 66 }}>
            <div className="live" data-tl="u 80 110">
              <div className="wrt"><b>First release shipped</b><span>Reviewed by your team, live for customers</span></div>
              <span className="ping" data-tl="p 80 110"><s className="pd g" />Live</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
