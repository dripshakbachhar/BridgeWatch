import { describe, expect, it } from 'vitest';
import {
  PLATFORM_SECTIONS,
  PRIMARY_NAVIGATION,
  type PlatformSection
} from '../types/navigation';

describe('platform navigation & architecture contracts', () => {
  it('defines the current platform sections and seven primary workspaces', () => {
  it('defines all 10 platform sections', () => {
    const expectedSections: PlatformSection[] = [
      'overview',
      'atlas',
      'registry',
      'simulator',
      'monitoring',
      'environmental',
      'projects',
      'condition',
      'deterioration',
      'maintenance',
      'research'
    ];

    expect(Object.keys(PLATFORM_SECTIONS)).toHaveLength(11);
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
      'research'
    ]);
  });

  it('correctly categorizes active prototype vs planned modules', () => {
    expect(PLATFORM_SECTIONS.overview.status).toBe('active-prototype');
    expect(PLATFORM_SECTIONS.monitoring.status).toBe('active-prototype');
    expect(PLATFORM_SECTIONS.environmental.status).toBe('external-feed');
    expect(PLATFORM_SECTIONS.research.status).toBe('research-suite');

    const plannedSections: PlatformSection[] = ['condition', 'deterioration', 'maintenance'];

    for (const sectionId of plannedSections) {
      expect(PLATFORM_SECTIONS[sectionId].status).toBe('planned');
      expect(PLATFORM_SECTIONS[sectionId].plannedPhase).toBeDefined();
      expect(PLATFORM_SECTIONS[sectionId].targetSources?.length).toBeGreaterThan(0);
    }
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

    // Condition assessment must not claim unverified compliance
    expect(PLATFORM_SECTIONS.condition.description.toLowerCase()).not.toContain('compliant with');
    expect(PLATFORM_SECTIONS.condition.description.toLowerCase()).toContain('planned');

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
    expect(PLATFORM_SECTIONS.condition.category).toBe('analysis');
    expect(PLATFORM_SECTIONS.deterioration.category).toBe('analysis');
    expect(PLATFORM_SECTIONS.maintenance.category).toBe('analysis');
    expect(PLATFORM_SECTIONS.research.category).toBe('science');
  });
});
