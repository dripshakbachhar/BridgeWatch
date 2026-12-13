"use client";

import { lazy, Suspense, useMemo, useState } from 'react';
import TopHeader from './components/navigation/TopHeader';
import NavigationBar from './components/navigation/NavigationBar';
import OverviewView from './components/views/OverviewView';
import StructuralMonitoringView from './components/views/StructuralMonitoringView';
import EnvironmentalView from './components/views/EnvironmentalView';
import ResearchLabView from './components/views/ResearchLabView';
import ProjectsView from './components/views/ProjectsView';
import DataSourcesView from './components/views/DataSourcesView';
import AIResearchAssistantView from './components/views/AIResearchAssistantView';
import { PLATFORM_SECTIONS, type PlatformSection } from './types/navigation';
import { runSimulation } from './app/simulation';
import { components, sensors } from './engineering/sensorConfig';

import type { Scenario } from './engineering/types';

const BridgeExplorerView = lazy(() => import('./components/views/BridgeExplorerView'));
const BridgeRegistryView = lazy(() => import('./components/views/BridgeRegistryView'));
const BeamSimulatorView = lazy(() => import('./components/views/BeamSimulatorView'));

export default function App() {
  const [activeSection, setActiveSection] = useState<PlatformSection>('overview');
  const [scenario, setScenario] = useState<Scenario>('structural-anomaly');
  const [selectedSensorId, setSelectedSensorId] = useState(sensors[0].id);
  const [selectedComponentId, setSelectedComponentId] = useState(sensors[0].componentId);
  const [selectedBridgeSourceId, setSelectedBridgeSourceId] = useState('10/H001/075');

  // Preserve core simulation calculation engine
  const result = useMemo(
    () => runSimulation(scenario, { points: 100, seed: 7 }),
    [scenario]
  );

  const highest = result.assessments[0];
  const activeAnomalies = result.analyses.filter(
    (analysis) => analysis.severity !== 'normal'
  );

  const selectedSensor =
    sensors.find((sensor) => sensor.id === selectedSensorId) ?? sensors[0];
  function handleBridgeSelect(sourceRecordId: string): void {
    setSelectedBridgeSourceId(sourceRecordId);
  }

  function handleGlobalBridgeSelect(sourceRecordId: string): void {
    handleBridgeSelect(sourceRecordId);
    setActiveSection('registry');
  }

  function handleComponentSelect(componentId: string) {
    setSelectedComponentId(componentId);
    const componentSensor = sensors.find((s) => s.componentId === componentId);
    if (componentSensor) {
      setSelectedSensorId(componentSensor.id);
    }
  }

  function handleSensorSelect(sensorId: string) {
    const sensor = sensors.find((item) => item.id === sensorId);
    if (!sensor) return;
    setSelectedSensorId(sensorId);
    setSelectedComponentId(sensor.componentId);
  }

  function renderActiveView() {
    switch (activeSection) {
      case 'overview':
        return (
          <OverviewView
            scenario={scenario}
            onScenarioChange={setScenario}
            activeAnomalies={activeAnomalies}
            highestAssessment={highest}
            selectedComponentId={selectedComponentId}
            onSelectComponent={handleComponentSelect}
            onNavigateToSection={setActiveSection}
          />
        );

      case 'monitoring':
        return (
          <StructuralMonitoringView
            scenario={scenario}
            onScenarioChange={setScenario}
            measurements={result.measurements}
            analyses={result.analyses}
            assessments={result.assessments}
            selectedSensor={selectedSensor}
            selectedComponentId={selectedComponentId}
            onSelectComponent={handleComponentSelect}
            onSelectSensor={handleSensorSelect}
          />
        );

      case 'environmental':
        return <EnvironmentalView />;

      case 'projects':
        return <ProjectsView />;

      case 'research':
        return <ResearchLabView />;

      case 'sources':
        return <DataSourcesView />;

      case 'assistant':
        return <AIResearchAssistantView selectedRecordId={selectedBridgeSourceId} />;

      case 'atlas':
        return (
          <BridgeExplorerView
            selectedRecordId={selectedBridgeSourceId}
            onSelectRecord={handleBridgeSelect}
            onLaunchSimulator={() => setActiveSection('simulator')}
          />
        );

      case 'registry':
        return (
          <BridgeRegistryView
            selectedRecordId={selectedBridgeSourceId}
            onSelectRecord={handleBridgeSelect}
            onLaunchSimulator={() => setActiveSection('simulator')}
          />
        );

      case 'simulator':
        return <BeamSimulatorView selectedRecordId={selectedBridgeSourceId} />;

      default:
        return null;
    }
  }

  return (
    <main className="app-shell">
      <TopHeader
        activeSectionTitle={PLATFORM_SECTIONS[activeSection].label}
        onSelectBridge={handleGlobalBridgeSelect}
      />

      <NavigationBar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
      />

      <div
        className="platform-content-container"
        id={`view-${activeSection}`}
        aria-label={`${PLATFORM_SECTIONS[activeSection].label} view`}
        tabIndex={-1}
      >
        <Suspense fallback={<section className="panel" role="status">Loading module…</section>}>
          {renderActiveView()}
        </Suspense>
      </div>

      <footer className="platform-footer">
        <div className="footer-content">
          <p>
            <strong>BridgeWatch Engineering Notice:</strong> The structural monitoring telemetry engine is a
            reproducible synthetic-data research prototype for methodology exploration. Channel thresholds and
            severity scores represent analytical mathematical rules, not regulatory bridge safety limits,
            design criteria, or structural certification verdicts.
          </p>
          <p className="footer-subtext">
            Regional seismicity context is delivered via public API feeds from the USGS ComCat system.
            Source-listed SRN records are historical and unverified; the beam simulator uses illustrative
            user inputs. Neither is evidence of current bridge condition or safety.
          </p>
        </div>
      </footer>
    </main>
  );
}
