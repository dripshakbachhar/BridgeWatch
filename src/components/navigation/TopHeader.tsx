import GlobalBridgeSearch from './GlobalBridgeSearch';

interface TopHeaderProps {
  activeSectionTitle?: string;
  onSelectBridge: (sourceRecordId: string) => void;
}

export default function TopHeader({
  activeSectionTitle,
  onSelectBridge
}: TopHeaderProps) {
  return (
    <header className="topbar">
      <div className="brand-lockup">
        <img
          className="brand-mark"
          src="/bridgewatch-mark.png"
          alt=""
          width="56"
          height="56"
        />
        <div>
          <div className="eyebrow">NEPAL BRIDGE INTELLIGENCE</div>
          <h1>BridgeWatch</h1>
          <p className="subtitle">
            Source-backed bridge context, transparent evidence, and reproducible engineering
            research.
          </p>
        </div>
      </div>

      <div className="topbar-status-group">
        <GlobalBridgeSearch onSelectRecord={onSelectBridge} />
        <div className="status-badge-container">
          <span className="platform-phase-pill">ENGINEERING PLATFORM</span>
          <span className="provenance-pill provenance-pill-external">
            SRN: HISTORICAL · UNVERIFIED
          <span className="platform-phase-pill">NEPAL BRIDGE MVP</span>
          <span className="provenance-pill provenance-pill-external">
            SRN: SOURCE-LISTED
          </span>
          <span className="provenance-pill provenance-pill-synthetic">
            SHM: SYNTHETIC SIMULATION
          </span>
          <span className="provenance-pill provenance-pill-model">
            BEAM: ILLUSTRATIVE MODEL
          </span>
          <span className="provenance-pill provenance-pill-external">
            SEISMICITY: USGS FEED
          </span>
        </div>
        {activeSectionTitle && (
          <div className="active-section-breadcrumb">
            Active view: <strong>{activeSectionTitle}</strong>
          </div>
        )}
      </div>
    </header>
  );
}
