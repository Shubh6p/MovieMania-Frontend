export default function SocialIcons() {
  return (
    <div className="social-icon-section">
      <h3>Follow Us On</h3>
      <div className="social-icon-bar">
        <a
          href="https://www.instagram.com/ab_html"
          target="_blank"
          rel="noreferrer"
          className="icon instagram"
          aria-label="Instagram"
        >
          <i className="fab fa-instagram"></i>
        </a>
        <a
          href="https://t.me/MovieMania_Html"
          target="_blank"
          rel="noreferrer"
          className="icon telegram"
          aria-label="Telegram"
        >
          <i className="fab fa-telegram-plane"></i>
        </a>
        <a href="#" className="icon facebook" aria-label="Facebook">
          <i className="fab fa-facebook-f"></i>
        </a>
        <a href="#" className="icon youtube" aria-label="YouTube">
          <i className="fab fa-youtube"></i>
        </a>
      </div>
    </div>
  );
}
