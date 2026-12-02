import { MAC_HELPER_URL } from './TopNav';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div className="footer-top">
          <a className="brand footer-brand" href="#top" aria-label="Traversal, back to top">
            <img
              className="brand-icon"
              src="../../assets/icon.png"
              width={28}
              height={28}
              alt=""
            />
            <span>Traversal</span>
          </a>

          <nav className="footer-links" aria-label="Footer">
            <a href={MAC_HELPER_URL}>Mac helper</a>
            <a href="https://nicky-byte.github.io/traversal-support/">Help</a>
            <a href="https://nicky-byte.github.io/traversal-support/privacy.html">Privacy</a>
            <a href="https://nicky-byte.github.io/traversal-support/terms.html">Terms</a>
            <a href="mailto:hushuhashaeboss@gmail.com">Contact</a>
          </nav>
        </div>

        <p className="footer-legal">
          &copy; 2026 Traversal. Mac, iPhone, and iPad are trademarks of Apple Inc.
        </p>
      </div>
    </footer>
  );
}
