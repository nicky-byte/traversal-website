import { MAC_HELPER_URL } from './TopNav';

export function SetupSection() {
  return (
    <section className="chapter chapter-paper" id="setup">
      <div className="wrap">
        <div className="section-head">
          <h2 className="display-lg">Pair with one PIN, no account needed.</h2>
          <p className="section-sub">
            Your devices connect directly with end-to-end encryption and automatic reconnect, with
            no cloud servers sitting in the middle.
          </p>
        </div>

        <ol className="setup-rail">
          <li className="setup-step">
            <span className="step-num" aria-hidden="true">
              1
            </span>
            <div className="step-copy">
              <h3>Install the free Mac helper</h3>
              <p>
                Download <a href={MAC_HELPER_URL}>Traversal Host</a> on any Mac running macOS 14
                Sonoma or later.
              </p>
            </div>
          </li>

          <li className="setup-step">
            <span className="step-num" aria-hidden="true">
              2
            </span>
            <div className="step-copy">
              <h3>Enter the one-time PIN</h3>
              <p>
                Pick your Mac on iPhone or iPad and enter the code shown on your Mac screen.
              </p>
            </div>
          </li>

          <li className="setup-step">
            <span className="step-num" aria-hidden="true">
              3
            </span>
            <div className="step-copy">
              <h3>Connect at home or away</h3>
              <p>
                Works right away on home Wi-Fi, or from anywhere with free{' '}
                <a href="https://tailscale.com" rel="noopener">
                  Tailscale
                </a>{' '}
                and no router setup.
              </p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
