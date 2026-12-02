import { AppleGlyph } from './HeroShowcase';
import { APP_STORE_URL, MAC_HELPER_URL } from './TopNav';

export function FinaleCta() {
  return (
    <section className="chapter chapter-blue finale" id="cta">
      <div className="wrap finale-inner">
        <div className="finale-lead">
          <img
            className="closing-icon"
            src="../../assets/icon-512.png"
            width={80}
            height={80}
            alt="Traversal app icon"
            decoding="async"
          />
          <h2 className="display-lg finale-title">
            <span className="nowrap">Your desk stays home.</span>
            <br />
            <span className="nowrap">You don&apos;t have to.</span>
          </h2>
        </div>

        <div className="finale-actions">
          <a className="btn-paper" href={APP_STORE_URL}>
            <AppleGlyph />
            <span>Download on the App Store</span>
          </a>
          <a className="link-on-blue" href={MAC_HELPER_URL}>
            Get the Mac helper
          </a>
        </div>
      </div>
    </section>
  );
}
