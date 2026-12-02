const projectSources = [
  {
    name: 'Department of Roads',
    detail:
      'Official department portal with notices and published project information. No structured project feed is connected here.',
    href: 'https://dor.gov.np/',
    status: 'Official source · manual review required',
  },
  {
    name: 'BIPAD Portal',
    detail:
      'Public disaster-information portal. Project milestones and bridge closures are not imported as a verified feed.',
    href: 'https://bipadportal.gov.np/realtime/',
    status: 'Public portal · no verified project API',
  },
  {
    name: 'Department of Hydrology and Meteorology',
    detail:
      'Official data access is request-based. Hazard observations are not project progress records.',
    href: 'https://www.dhm.gov.np/request-data',
    status: 'Permission-gated data',
  },
];

export default function ProjectsView() {
  return (
    <div className="projects-view">
      <section className="panel projects-hero" aria-labelledby="projects-title">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">INFRASTRUCTURE PROGRAMME INTELLIGENCE</div>
            <h2 id="projects-title">Projects & delivery watch</h2>
          </div>
          <span className="small-tag project-status-unavailable">
            No verified project feed
          </span>
        </div>
        <p>
          BridgeWatch does not currently have an authoritative, machine-readable project
          register with verified bridge identifiers, status, dates, budgets, or evidence.
          No project entries are fabricated or inferred from map imagery and news headlines.
        </p>
        <div className="project-empty-state" role="status">
          <strong>Project records are not yet integrated</strong>
          <span>
            Until access, reuse terms, stable project IDs, and update cadence are confirmed,
            this workspace links to source portals instead of presenting unverified project
            status.
          </span>
        </div>
      </section>

      <section className="panel" aria-labelledby="project-sources-title">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">SOURCE ACCESS & GOVERNANCE</div>
            <h2 id="project-sources-title">Review official sources</h2>
          </div>
          <span className="small-tag">External links · not ingested</span>
        </div>
        <div className="project-source-list">
          {projectSources.map((source) => (
            <article className="project-source-card" key={source.name}>
              <div>
                <span className="project-source-status">{source.status}</span>
                <h3>{source.name}</h3>
                <p>{source.detail}</p>
              </div>
              <a href={source.href} target="_blank" rel="noreferrer">
                Open source <span aria-hidden="true">↗</span>
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="panel project-integration-gate">
        <h2>Before a project appears here</h2>
        <ul>
          <li>Confirm the responsible publisher and project’s official identifier.</li>
          <li>Document access, attribution, redistribution and retention terms.</li>
          <li>Preserve the source update time and link every status to evidence.</li>
          <li>Show unknown or stale fields explicitly; never estimate completion.</li>
        </ul>
      </section>
    </div>
  );
}
