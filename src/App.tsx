import React, { useMemo, useState } from 'react';
import TopHeader from './components/navigation/TopHeader';
import NavigationBar from './components/navigation/NavigationBar';
import OverviewView from './components/views/OverviewView';
import StructuralMonitoringView from './components/views/StructuralMonitoringView';
import EnvironmentalView from './components/views/EnvironmentalView';
import ResearchLabView from './components/views/ResearchLabView';
import ModulePlaceholder from './components/common/ModulePlaceholder';
import { PLATFORM_SECTIONS, type PlatformSection } from './types/navigation';
import { runSimulation } from './app/simulation';
import { components, sensors } from './engineering/sensorConfig';
import type { Scenario } from './engineering/types';
import './styles.css';

export default function App() {
  const [activeSection, setActiveSection] = useState<PlatformSection>('overview');
  const [scenario, setScenario] = useState<Scenario>('structural-anomaly');
  const [selectedSensorId, setSelectedSensorId] = useState(sensors[0].id);
  const [selectedComponentId, setSelectedComponentId] = useState(sensors[0].componentId);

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

      case 'research':
        return <ResearchLabView />;

      default:
        return (
          <ModulePlaceholder
            section={PLATFORM_SECTIONS[activeSection]}
            onNavigateToOverview={() => setActiveSection('overview')}
            onNavigateToSection={setActiveSection}
          />
        );
    }
  }

  return (
    <main className="app-shell">
      <TopHeader activeSectionTitle={PLATFORM_SECTIONS[activeSection].label} />

      <NavigationBar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
      />

      <div
        className="platform-content-container"
        role="tabpanel"
        id={`panel-${activeSection}`}
        aria-labelledby={`tab-${activeSection}`}
        tabIndex={0}
      >
        {renderActiveView()}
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
            Candidate national bridge registers and hydrological data feeds follow the integration governance
            defined in <code>docs/NEPAL-DATA-SOURCES.md</code>.
          </p>
        </div>
      </footer>
    </main>
  );
}
