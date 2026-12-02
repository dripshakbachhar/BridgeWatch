import { PLATFORM_SECTIONS, PRIMARY_NAVIGATION, type PlatformSection } from '../../types/navigation';

interface NavigationBarProps {
  activeSection: PlatformSection;
  onSelectSection: (section: PlatformSection) => void;
}

export default function NavigationBar({
  activeSection,
  onSelectSection
}: NavigationBarProps) {
  return (
    <nav className="platform-nav" aria-label="Platform navigation">
      <div className="nav-section-label">Core workspaces</div>
      <div className="nav-items-container">
        {PRIMARY_NAVIGATION.map((sectionId, index) => {
          const section = PLATFORM_SECTIONS[sectionId];
          const isActive = activeSection === section.id;

          return (
            <button
              type="button"
              key={section.id}
              aria-current={isActive ? 'page' : undefined}
              className={`nav-tab ${isActive ? 'nav-tab-active' : ''}`}
              onClick={() => onSelectSection(section.id)}
            >
              <span className="nav-tab-index" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="nav-tab-copy">
                <span className="nav-tab-label">{section.label}</span>
                <span className="nav-tab-status">{section.statusLabel}</span>
              </span>
              {isActive && <span className="nav-active-indicator" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <div className="nav-secondary">
        <div className="nav-section-label">Research console</div>
        <button
          type="button"
          className={`nav-tab nav-tab-secondary ${activeSection === 'monitoring' ? 'nav-tab-active' : ''}`}
          aria-current={activeSection === 'monitoring' ? 'page' : undefined}
          onClick={() => onSelectSection('monitoring')}
        >
          <span className="nav-tab-index" aria-hidden="true">SHM</span>
          <span className="nav-tab-copy">
            <span className="nav-tab-label">Virtual monitoring</span>
            <span className="nav-tab-status">Synthetic telemetry</span>
          </span>
          {activeSection === 'monitoring' && (
            <span className="nav-active-indicator" aria-hidden="true" />
          )}
        </button>
      </div>

      <p className="nav-integrity-note">
        Source-listed records and live events are separate from synthetic SHM and illustrative
        models.
      </p>
    </nav>
  );
}
