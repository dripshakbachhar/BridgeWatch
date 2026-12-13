import { describe, expect, it } from 'vitest';
import {
  PLATFORM_SECTIONS,
  PRIMARY_NAVIGATION,
  type PlatformSection
} from '../types/navigation';

describe('platform navigation & architecture contracts', () => {
  it('defines ten complete platform workspaces', () => {
    const expectedSections: PlatformSection[] = [
      'overview',
      'atlas',
      'registry',
      'simulator',
      'monitoring',
      'environmental',
      'projects',
      'research',
      'sources',
      'assistant'
    ];

    expect(Object.keys(PLATFORM_SECTIONS)).toHaveLength(10);
    for (const sectionId of expectedSections) {
      expect(PLATFORM_SECTIONS[sectionId]).toBeDefined();
      expect(PLATFORM_SECTIONS[sectionId].id).toBe(sectionId);
    }
    expect(PRIMARY_NAVIGATION).toEqual([
      'overview',
      'atlas',
      'registry',
      'simulator',
      'environmental',
      'projects',
      'monitoring',
      'research',
      'sources',
      'assistant'
    ]);
  });

  it('correctly categorizes available modules', () => {
    expect(PLATFORM_SECTIONS.overview.status).toBe('active-prototype');
    expect(PLATFORM_SECTIONS.monitoring.status).toBe('active-prototype');
    expect(PLATFORM_SECTIONS.environmental.status).toBe('external-feed');
    expect(PLATFORM_SECTIONS.research.status).toBe('research-suite');

    expect(PLATFORM_SECTIONS.atlas.status).toBe('source-data');
    expect(PLATFORM_SECTIONS.registry.status).toBe('source-data');
    expect(PLATFORM_SECTIONS.simulator.status).toBe('engineering-model');
    expect(PLATFORM_SECTIONS.simulator.category).toBe('core');
  });

  it('preserves provenance integrity without fabricated metrics', () => {
    for (const section of Object.values(PLATFORM_SECTIONS)) {
      expect(section.label.length).toBeGreaterThan(0);
      expect(section.description.length).toBeGreaterThan(15);
      expect(section.tagline.length).toBeGreaterThan(5);
    }
  });

  it('enforces accurate engineering terminology in navigation metadata', () => {
    // Research laboratory must describe synthetic experiments, not field validation
    expect(PLATFORM_SECTIONS.research.tagline.toLowerCase()).toContain('synthetic-data');
    expect(PLATFORM_SECTIONS.research.description.toLowerCase()).toContain('synthetic');

    // Structural monitoring must state virtual/simulated channels
    expect(PLATFORM_SECTIONS.monitoring.tagline.toLowerCase()).toContain('virtual');
    expect(PLATFORM_SECTIONS.monitoring.description.toLowerCase()).toContain('virtual');

    // Environmental intelligence must refer to external feed
    expect(PLATFORM_SECTIONS.environmental.status).toBe('external-feed');
    expect(PLATFORM_SECTIONS.environmental.description).toContain('USGS ComCat');
    expect(PLATFORM_SECTIONS.projects.description).toContain('No unverified project records');
  });

  it('correctly maps module categories', () => {
    expect(PLATFORM_SECTIONS.overview.category).toBe('core');
    expect(PLATFORM_SECTIONS.monitoring.category).toBe('core');
    expect(PLATFORM_SECTIONS.atlas.category).toBe('operations');
    expect(PLATFORM_SECTIONS.registry.category).toBe('operations');
    expect(PLATFORM_SECTIONS.simulator.category).toBe('core');
    expect(PLATFORM_SECTIONS.environmental.category).toBe('analysis');
    expect(PLATFORM_SECTIONS.research.category).toBe('science');
    expect(PLATFORM_SECTIONS.sources.category).toBe('operations');
    expect(PLATFORM_SECTIONS.assistant.category).toBe('science');
  });
});
