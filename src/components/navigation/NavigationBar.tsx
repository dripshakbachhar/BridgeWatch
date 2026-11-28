import React from 'react';
import { PLATFORM_SECTIONS, type PlatformSection } from '../../types/navigation';

interface NavigationBarProps {
  activeSection: PlatformSection;
  onSelectSection: (section: PlatformSection) => void;
}

export default function NavigationBar({
  activeSection,
  onSelectSection
}: NavigationBarProps) {
  const sections = Object.values(PLATFORM_SECTIONS);

  return (
    <nav className="platform-nav" aria-label="Platform Modules Navigation">
      <div className="nav-items-container" role="tablist">
        {sections.map((section) => {
          const isActive = activeSection === section.id;
          const isPlanned = section.status === 'planned';

          return (
            <button
              type="button"
              key={section.id}
              role="tab"
              aria-selected={isActive}
              aria-current={isActive ? 'page' : undefined}
              className={`nav-tab ${isActive ? 'nav-tab-active' : ''} ${
                isPlanned ? 'nav-tab-planned' : 'nav-tab-available'
              }`}
              onClick={() => onSelectSection(section.id)}
            >
              <span className="nav-tab-label">{section.label}</span>
              {section.status === 'active-prototype' && (
                <span className="nav-status-dot status-dot-active" title="Active prototype" />
              )}
              {section.status === 'external-feed' && (
                <span className="nav-status-dot status-dot-live" title="External live data" />
              )}
              {section.status === 'research-suite' && (
                <span className="nav-status-dot status-dot-research" title="Research suite" />
              )}
              {isPlanned && (
                <span className="nav-planned-badge">Planned</span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
