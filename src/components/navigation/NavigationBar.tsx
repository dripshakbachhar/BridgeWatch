import React, { useRef, useEffect } from 'react';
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
  const tabRefs = useRef<Map<PlatformSection, HTMLButtonElement>>(new Map());

  // Focus the active tab button when activeSection changes via external click/action
  useEffect(() => {
    const el = tabRefs.current.get(activeSection);
    if (el && document.activeElement && el.parentElement?.contains(document.activeElement)) {
      el.focus();
    }
  }, [activeSection]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const currentIndex = sections.findIndex((s) => s.id === activeSection);
    if (currentIndex === -1) return;

    let targetIndex = -1;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault();
        targetIndex = (currentIndex + 1) % sections.length;
        break;

      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault();
        targetIndex = (currentIndex - 1 + sections.length) % sections.length;
        break;

      case 'Home':
        event.preventDefault();
        targetIndex = 0;
        break;

      case 'End':
        event.preventDefault();
        targetIndex = sections.length - 1;
        break;

      default:
        return;
    }

    if (targetIndex !== -1) {
      const nextSection = sections[targetIndex];
      onSelectSection(nextSection.id);
      const nextEl = tabRefs.current.get(nextSection.id);
      nextEl?.focus();
    }
  }

  return (
    <nav className="platform-nav" aria-label="Platform navigation">
      <div
        className="nav-items-container"
        role="tablist"
        aria-label="Platform views"
        onKeyDown={handleKeyDown}
      >
        {sections.map((section) => {
          const isActive = activeSection === section.id;
          const isPlanned = section.status === 'planned';

          return (
            <button
              type="button"
              key={section.id}
              id={`tab-${section.id}`}
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${section.id}`}
              tabIndex={isActive ? 0 : -1}
              ref={(el) => {
                if (el) {
                  tabRefs.current.set(section.id, el);
                } else {
                  tabRefs.current.delete(section.id);
                }
              }}
              className={`nav-tab ${isActive ? 'nav-tab-active' : ''} ${
                isPlanned ? 'nav-tab-planned' : 'nav-tab-available'
              }`}
              onClick={() => onSelectSection(section.id)}
            >
              <span className="nav-tab-label">{section.label}</span>
              {section.status === 'active-prototype' && (
                <span
                  className="nav-status-dot status-dot-active"
                  title="Active synthetic prototype"
                  aria-label="Active synthetic prototype"
                />
              )}
              {section.status === 'source-data' && (
                <span
                  className="nav-status-dot status-dot-source"
                  title="Source data; not independently field-verified"
                  aria-label="Source data, not independently field-verified"
                />
              )}
              {section.status === 'engineering-model' && (
                <span
                  className="nav-status-dot status-dot-model"
                  title="Illustrative analytical model"
                  aria-label="Illustrative analytical model"
                />
              )}
              {section.status === 'external-feed' && (
                <span
                  className="nav-status-dot status-dot-live"
                  title="External live feed"
                  aria-label="External live feed"
                />
              )}
              {section.status === 'research-suite' && (
                <span
                  className="nav-status-dot status-dot-research"
                  title="Research suite"
                  aria-label="Research suite"
                />
              )}
              {isPlanned && (
                <span className="nav-planned-badge" aria-label="Planned module">
                  Planned
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
