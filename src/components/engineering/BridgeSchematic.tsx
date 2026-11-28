import React from 'react';

interface BridgeSchematicProps {
  highestComponentId: string;
  selectedComponentId: string;
  onSelectComponent: (componentId: string) => void;
}

interface PierProps {
  id: string;
  label: string;
  highestComponentId: string;
  selectedComponentId: string;
  onSelectComponent: (componentId: string) => void;
}

function Pier({
  id,
  label,
  highestComponentId,
  selectedComponentId,
  onSelectComponent
}: PierProps) {
  const isHighest = highestComponentId === id;
  const isSelected = selectedComponentId === id;

  return (
    <button
      type="button"
      className={`bridge-pier ${
        isHighest ? 'highest' : ''
      } ${isSelected ? 'selected' : ''}`}
      onClick={() => onSelectComponent(id)}
      aria-label={`Select ${id} ${label}`}
      aria-pressed={isSelected}
    >
      <span className="pier-label">{label}</span>
      <span className="sensor-node sensor-node-upper" />
      <span className="sensor-node sensor-node-lower" />
    </button>
  );
}

export default function BridgeSchematic({
  highestComponentId,
  selectedComponentId,
  onSelectComponent
}: BridgeSchematicProps) {
  const isDeckSelected = selectedComponentId === 'DECK-01';
  const isDeckHighest = highestComponentId === 'DECK-01';

  const isBeam1Selected = selectedComponentId === 'BEAM-01';
  const isBeam1Highest = highestComponentId === 'BEAM-01';

  const isBeam2Selected = selectedComponentId === 'BEAM-02';
  const isBeam2Highest = highestComponentId === 'BEAM-02';

  const isFoundSelected = selectedComponentId === 'FOUND-01';
  const isFoundHighest = highestComponentId === 'FOUND-01';

  return (
    <div
      className="bridge-model"
      aria-label="Interactive simplified bridge structure model"
    >
      <div className="bridge-status">
        <span className="bridge-status-dot" />
        <span>SYNTHETIC TOPOLOGY MODEL</span>
      </div>

      <div className="bridge-structure">
        <button
          type="button"
          className={`bridge-deck ${isDeckHighest ? 'highest' : ''} ${
            isDeckSelected ? 'selected' : ''
          }`}
          onClick={() => onSelectComponent('DECK-01')}
          aria-label="Select DECK-01 Main Deck"
          aria-pressed={isDeckSelected}
        >
          <span className="deck-label">MAIN DECK</span>
        </button>

        <button
          type="button"
          className={`bridge-beam bridge-beam-left ${
            isBeam1Highest ? 'highest' : ''
          } ${isBeam1Selected ? 'selected' : ''}`}
          onClick={() => onSelectComponent('BEAM-01')}
          aria-label="Select BEAM-01 Left Beam"
          aria-pressed={isBeam1Selected}
        />

        <button
          type="button"
          className={`bridge-beam bridge-beam-center ${
            isBeam2Highest ? 'highest' : ''
          } ${isBeam2Selected ? 'selected' : ''}`}
          onClick={() => onSelectComponent('BEAM-02')}
          aria-label="Select BEAM-02 Center Beam"
          aria-pressed={isBeam2Selected}
        />

        <button
          type="button"
          className={`bridge-beam bridge-beam-right ${
            isBeam2Highest ? 'highest' : ''
          } ${isBeam2Selected ? 'selected' : ''}`}
          onClick={() => onSelectComponent('BEAM-02')}
          aria-label="Select BEAM-02 Right Beam Span"
          aria-pressed={isBeam2Selected}
        />

        <div className="bridge-piers" role="group" aria-label="Bridge piers">
          <Pier
            id="PIER-01"
            label="P1"
            highestComponentId={highestComponentId}
            selectedComponentId={selectedComponentId}
            onSelectComponent={onSelectComponent}
          />

          <Pier
            id="PIER-02"
            label="P2"
            highestComponentId={highestComponentId}
            selectedComponentId={selectedComponentId}
            onSelectComponent={onSelectComponent}
          />

          <Pier
            id="PIER-03"
            label="P3"
            highestComponentId={highestComponentId}
            selectedComponentId={selectedComponentId}
            onSelectComponent={onSelectComponent}
          />
        </div>

        <button
          type="button"
          className={`bridge-foundations ${
            isFoundHighest ? 'highest' : ''
          } ${isFoundSelected ? 'selected' : ''}`}
          onClick={() => onSelectComponent('FOUND-01')}
          aria-label="Select FOUND-01 Foundation"
          aria-pressed={isFoundSelected}
        >
          <span />
          <span />
          <span />
        </button>

        <div className="bridge-ground" />
      </div>

      <div className="bridge-legend">
        <span>
          <i className="legend-component" />
          structural component
        </span>

        <span>
          <i className="legend-sensor" />
          virtual channel node
        </span>

        <span>
          <i className="legend-selected" />
          selected
        </span>
      </div>
    </div>
  );
}
