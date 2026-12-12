export function BeamMechanicsDiagram() {
  return (
    <figure className="border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[var(--bw-rule)] pb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--bw-olive)]">
        <span>Fig 01 — Simply Supported Prismatic Beam</span>
        <span>Euler–Bernoulli Model</span>
      </div>
      <svg
        viewBox="0 0 760 280"
        className="h-auto w-full"
        role="img"
        aria-label="Engineering diagram of a simply supported beam carrying uniform load w and point load P, showing support reactions RA and RB and parabolic deflected profile delta(x)."
      >
        <defs>
          <marker
            id="arrow-terracotta"
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#A66F55" />
          </marker>
          <marker
            id="arrow-olive"
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#747A61" />
          </marker>
        </defs>

        {/* Uniformly distributed load w */}
        <line x1="90" y1="42" x2="670" y2="42" stroke="#747A61" strokeWidth="1.5" />
        {[120, 190, 260, 330, 400, 470, 540, 610].map((x) => (
          <line
            key={x}
            x1={x}
            y1="42"
            x2={x}
            y2="78"
            stroke="#747A61"
            strokeWidth="1.3"
            markerEnd="url(#arrow-olive)"
          />
        ))}
        <text x="380" y="30" textAnchor="middle" fill="#747A61" fontSize="12" fontFamily="monospace">
          Uniformly distributed load w (kN/m)
        </text>

        {/* Primary point load P */}
        <line
          x1="285"
          y1="52"
          x2="285"
          y2="82"
          stroke="#A66F55"
          strokeWidth="2.5"
          markerEnd="url(#arrow-terracotta)"
        />
        <text x="285" y="47" textAnchor="middle" fill="#A66F55" fontSize="13" fontWeight="600" fontFamily="monospace">
          P (x = a)
        </text>

        {/* Undeformed Beam Reference */}
        <rect x="90" y="88" width="580" height="14" fill="#D8C9B5" stroke="#292A26" strokeWidth="1.5" />

        {/* Deformed Beam Curve */}
        <path
          d="M 90 102 Q 355 182 670 102"
          fill="none"
          stroke="#A66F55"
          strokeWidth="2.2"
          strokeDasharray="6 4"
        />
        <text x="415" y="162" fill="#A66F55" fontSize="12" fontFamily="monospace">
          Deflection curve δ(x) = f(P, w, E, I, L)
        </text>

        {/* Left Pin Support */}
        <polygon points="90,102 74,132 106,132" fill="#292A26" />
        <line x1="65" y1="138" x2="115" y2="138" stroke="#292A26" strokeWidth="2" />
        <line
          x1="90"
          y1="184"
          x2="90"
          y2="146"
          stroke="#747A61"
          strokeWidth="2"
          markerEnd="url(#arrow-olive)"
        />
        <text x="90" y="202" textAnchor="middle" fill="#292A26" fontSize="12" fontFamily="monospace">
          R_A (Pin)
        </text>

        {/* Right Roller Support */}
        <polygon points="670,102 654,126 686,126" fill="#292A26" />
        <circle cx="662" cy="132" r="4" fill="none" stroke="#292A26" strokeWidth="1.5" />
        <circle cx="678" cy="132" r="4" fill="none" stroke="#292A26" strokeWidth="1.5" />
        <line x1="645" y1="138" x2="695" y2="138" stroke="#292A26" strokeWidth="2" />
        <line
          x1="670"
          y1="184"
          x2="670"
          y2="146"
          stroke="#747A61"
          strokeWidth="2"
          markerEnd="url(#arrow-olive)"
        />
        <text x="670" y="202" textAnchor="middle" fill="#292A26" fontSize="12" fontFamily="monospace">
          R_B (Roller)
        </text>

        {/* Span dimension */}
        <line x1="90" y1="238" x2="670" y2="238" stroke="#292A26" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="90" y1="230" x2="90" y2="246" stroke="#292A26" strokeWidth="1.5" />
        <line x1="670" y1="230" x2="670" y2="246" stroke="#292A26" strokeWidth="1.5" />
        <text x="380" y="256" textAnchor="middle" fill="#292A26" fontSize="12" fontFamily="monospace">
          Prismatic Span L (m) · Flexural Rigidity EI (N·m²)
        </text>
      </svg>
    </figure>
  );
}

export function ProvenanceFlowDiagram() {
  const steps = [
    { code: '01 RAW', title: 'Verbatim CSV Snapshot', note: 'SHA-256 checksum & UTC timestamp' },
    { code: '02 PARSE', title: 'Strict RFC 4180 Parser', note: 'Explicit malformed & duplicate capture' },
    { code: '03 VALIDATE', title: 'Coordinate & Range Gates', note: 'Null fields preserved, never repaired' },
    { code: '04 STATE', title: 'Provenance Classification', note: 'Imported-unverified vs. Verified guard' },
  ];
  return (
    <figure className="border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] p-6">
      <div className="mb-5 flex items-center justify-between border-b border-[var(--bw-rule)] pb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--bw-olive)]">
        <span>Fig 02 — Registry Provenance Architecture</span>
        <span>Non-Destructive Ingestion</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <div key={step.code} className="border border-[var(--bw-rule)] bg-[var(--bw-ivory)] p-4">
            <div className="font-mono text-[11px] font-medium text-[var(--bw-terracotta)]">
              {step.code}
            </div>
            <div className="mt-1.5 font-serif text-lg leading-snug text-[var(--bw-charcoal)]">
              {step.title}
            </div>
            <p className="mt-1.5 text-xs text-[var(--bw-charcoal-soft)]">{step.note}</p>
          </div>
        ))}
      </div>
    </figure>
  );
}
