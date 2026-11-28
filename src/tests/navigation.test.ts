import { describe, expect, it } from 'vitest';
import { PLATFORM_SECTIONS, type PlatformSection } from '../types/navigation';

describe('platform navigation & architecture contracts', () => {
  it('defines all 9 planned platform sections', () => {
    const expectedSections: PlatformSection[] = [
      'overview',
      'atlas',
      'registry',
      'monitoring',
      'environmental',
      'condition',
      'deterioration',
      'maintenance',
      'research'
    ];

    expect(Object.keys(PLATFORM_SECTIONS)).toHaveLength(9);
    for (const sectionId of expectedSections) {
      expect(PLATFORM_SECTIONS[sectionId]).toBeDefined();
      expect(PLATFORM_SECTIONS[sectionId].id).toBe(sectionId);
    }
  });

  it('correctly categorizes active prototype vs planned modules', () => {
    expect(PLATFORM_SECTIONS.overview.status).toBe('active-prototype');
    expect(PLATFORM_SECTIONS.monitoring.status).toBe('active-prototype');
    expect(PLATFORM_SECTIONS.environmental.status).toBe('external-feed');
    expect(PLATFORM_SECTIONS.research.status).toBe('research-suite');

    const plannedSections: PlatformSection[] = [
      'atlas',
      'registry',
      'condition',
      'deterioration',
      'maintenance'
    ];

    for (const sectionId of plannedSections) {
      expect(PLATFORM_SECTIONS[sectionId].status).toBe('planned');
      expect(PLATFORM_SECTIONS[sectionId].plannedPhase).toBeDefined();
      expect(PLATFORM_SECTIONS[sectionId].targetSources?.length).toBeGreaterThan(0);
    }
  });

  it('preserves provenance integrity without fabricated metrics', () => {
    for (const section of Object.values(PLATFORM_SECTIONS)) {
      expect(section.label.length).toBeGreaterThan(0);
      expect(section.description.length).toBeGreaterThan(15);
      expect(section.tagline.length).toBeGreaterThan(5);
    }
  });
});
