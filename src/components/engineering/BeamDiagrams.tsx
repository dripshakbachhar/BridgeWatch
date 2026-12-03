import type { BeamResponse, BeamSample } from '../../engineering/beam';

type BeamDiagramKind = 'shear' | 'moment' | 'deflection';

interface BeamDiagramProps {
  response: BeamResponse;
  kind: BeamDiagramKind;
  inspectionPositionM?: number | null;
}

const diagramConfig: Record<
  BeamDiagramKind,
  { title: string; key: keyof BeamSample; divisor: number; unit: string; color: string }
> = {
  shear: {
    title: 'Shear force',
    key: 'shearForceN',
    divisor: 1000,
    unit: 'kN',
    color: '#58c8bc',
  },
  moment: {
    title: 'Bending moment',
    key: 'bendingMomentNm',
    divisor: 1000,
    unit: 'kN·m',
    color: '#f5b84b',
  },
  deflection: {
    title: 'Vertical deflection',
    key: 'deflectionM',
    divisor: 0.001,
    unit: 'mm downward',
    color: '#a78bfa',
  },
};

export default function BeamDiagram({
  response,
  kind,
  inspectionPositionM = null,
}: BeamDiagramProps) {
  const config = diagramConfig[kind];
  const values = response.samples.map((sample) => Number(sample[config.key]) / config.divisor);
  const maxMagnitude = Math.max(...values.map(Math.abs));
  const left = 48;
  const right = 690;
  const centerY = 108;
  const verticalScale = maxMagnitude === 0 ? 0 : 72 / maxMagnitude;
  const points = response.samples.map((sample) => {
    const x = left + (sample.xM / response.input.spanM) * (right - left);
    const value = Number(sample[config.key]) / config.divisor;
    const direction = kind === 'deflection' ? 1 : -1;
    const y = centerY + direction * value * verticalScale;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
  const path = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point}`).join(' ');
  const maxLabel =
    maxMagnitude === 0
      ? '0'
      : maxMagnitude < 0.01
        ? maxMagnitude.toExponential(2)
        : maxMagnitude.toFixed(2);
  const minLabel = kind === 'deflection' ? '0' : `-${maxLabel}`;

  return (
    <figure className="beam-diagram-card">
      <figcaption>
        <strong>{config.title}</strong>
        <span>{config.unit}</span>
      </figcaption>
      <svg viewBox="0 0 720 230" role="img" aria-label={`${config.title} diagram in ${config.unit}`}>
        <line x1={left} y1={centerY} x2={right} y2={centerY} className="beam-diagram-zero" />
        <line x1={left} y1="22" x2={left} y2="192" className="beam-diagram-axis" />
        <line x1={right} y1="22" x2={right} y2="192" className="beam-diagram-axis" />
        {inspectionPositionM !== null && (
          <line
            x1={left + (inspectionPositionM / response.input.spanM) * (right - left)}
            y1="22"
            x2={left + (inspectionPositionM / response.input.spanM) * (right - left)}
            y2="192"
            className="beam-diagram-inspection"
          />
        )}
        <path d={path} fill="none" stroke={config.color} strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <text x={left} y="18" className="beam-diagram-label">{maxLabel}</text>
        <text x={left} y="210" className="beam-diagram-label">{minLabel}</text>
        <text x={left} y="226" className="beam-diagram-label">0 m</text>
        <text x={right} y="226" textAnchor="end" className="beam-diagram-label">
          {response.input.spanM.toFixed(1)} m
        </text>
        <text x="365" y="226" textAnchor="middle" className="beam-diagram-label">
          Span position
        </text>
      </svg>
    </figure>
  );
}
