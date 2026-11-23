import "./Splash.css";

export function Splash() {
  return (
    <div className="splash-border">
      <div className="splash-window">
        <div className="scanlines" />

        <div className="splash-content">
          <div className="gif-frame">
            <img src="/Rebecca.gif" alt="Rebecca" className="splash-gif" />
          </div>

          <div className="splash-info">
            <div className="splash-header">
              <span className="type-line sys-text">SYS//</span>
              <span className="type-line city-text">NIGHT_CITY_AUDIO</span>
            </div>
            <h1 className="splash-title" data-text="MEL">
              MEL
            </h1>
            <p className="splash-subtitle">MUSIC PLAYER</p>

            <div className="loading-track">
              <div className="loading-bar" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
