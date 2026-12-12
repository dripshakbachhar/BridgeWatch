import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { SITE_CONFIG, VERIFIED_PLATFORM_METRICS } from '../data/site';
import { PROJECTS, getProjectBySlug } from '../data/projects';
import { ARTICLES, getArticleBySlug } from '../data/articles';
import { BRIDGEWATCH_CASE_STUDY } from '../data/caseStudy';
import { CAPABILITIES } from '../data/capabilities';

const PUBLIC_DIR = path.resolve(__dirname, '../../public');

describe('BridgeWatch website brand and data integrity', () => {
  it('uses BridgeWatch exclusively without Mara & Co. references', () => {
    const serialized = JSON.stringify({
      SITE_CONFIG,
      VERIFIED_PLATFORM_METRICS,
      PROJECTS,
      ARTICLES,
      BRIDGEWATCH_CASE_STUDY,
      CAPABILITIES,
    }).toLowerCase();

    expect(SITE_CONFIG.brandName).toBe('BridgeWatch');
    expect(serialized).not.toContain('mara');
  });

  it('defines all seven top-level routes cleanly', () => {
    expect(SITE_CONFIG.navigation.map((item) => item.href)).toEqual([
      '/',
      '/work',
      '/bridgewatch',
      '/capabilities',
      '/research',
      '/about',
      '/contact',
    ]);
  });

  it('preserves verified BridgeWatch SRN, channel, and experiment counts', () => {
    const srnAccepted = BRIDGEWATCH_CASE_STUDY.srnStats.find(
      (s) => s.label === 'Accepted Source Records'
    );
    const srnCoords = BRIDGEWATCH_CASE_STUDY.srnStats.find(
      (s) => s.label === 'Source-Reported Coordinates'
    );
    expect(srnAccepted?.value).toBe('1,706');
    expect(srnCoords?.value).toBe('1,693');
    expect(BRIDGEWATCH_CASE_STUDY.telemetryChannels).toHaveLength(8);
    expect(BRIDGEWATCH_CASE_STUDY.experiments).toHaveLength(7);
  });

  it('references existing local image assets for all projects and articles', () => {
    for (const project of PROJECTS) {
      expect(getProjectBySlug(project.slug)).toBeDefined();
      for (const visual of project.visualDocumentation) {
        const assetPath = path.join(PUBLIC_DIR, visual.src.replace(/^\//, ''));
        expect(fs.existsSync(assetPath)).toBe(true);
      }
    }

    for (const article of ARTICLES) {
      expect(getArticleBySlug(article.slug)).toBeDefined();
      const assetPath = path.join(PUBLIC_DIR, article.coverImage.src.replace(/^\//, ''));
      expect(fs.existsSync(assetPath)).toBe(true);
    }
  });

  it('distinguishes live platform from research concepts in portfolio data', () => {
    const liveProjects = PROJECTS.filter((p) => p.status === 'Live Research Platform');
    const conceptProjects = PROJECTS.filter((p) => p.status === 'Research Concept');
    expect(liveProjects).toHaveLength(1);
    expect(liveProjects[0].slug).toBe('bridgewatch-platform');
    expect(conceptProjects.length).toBeGreaterThan(0);
  });
});
