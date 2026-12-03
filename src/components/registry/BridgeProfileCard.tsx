import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { getBridgePhotos } from '../../data/bridgePhotos';
import { getBridgeDataCompleteness } from '../../registry/completeness';
import type { BridgeInventoryRecord } from '../../registry/types';
import AssistantPanel from '../assistant/AssistantPanel';
import { bridgeEvidence } from '../../ai/evidence';

interface BridgeProfileCardProps {
  record: BridgeInventoryRecord;
  onLaunchSimulator: () => void;
}

function formatNumber(value: number | null | undefined, digits = 2): string {
  return value === null || value === undefined ? 'Not recorded in source' : `${value.toFixed(digits)}`;
}

function LicensedPhoto({
  photo,
}: {
  photo: ReturnType<typeof getBridgePhotos>[number];
}) {
  const [unavailable, setUnavailable] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isExpanded && !dialog.open) dialog.showModal();
    if (!isExpanded && dialog.open) dialog.close();
  }, [isExpanded]);

  return (
    <figure className="bridge-photo-card">
      {unavailable ? (
        <div className="bridge-photo-unavailable" role="status">
          Photo unavailable from Wikimedia Commons.
        </div>
      ) : (
        <button
          type="button"
          className="bridge-photo-trigger"
          onClick={() => setIsExpanded(true)}
          aria-label={`View full image: ${photo.title}`}
        >
          <img
            src={photo.imageUrl}
            alt={`${photo.title}. ${photo.description}`}
            loading="lazy"
            onError={() => {
              setUnavailable(true);
              setIsExpanded(false);
            }}
          />
        </button>
      )}
      <figcaption>
        <strong>{photo.title}</strong>
        <span>{photo.description}</span>
        <span>
          Photo by {photo.creator} · {photo.dateTaken} ·{' '}
          <a href={photo.licenseUrl} target="_blank" rel="noreferrer">
            {photo.license}
          </a>
        </span>
        <a href={photo.commonsUrl} target="_blank" rel="noreferrer">
          View source on Wikimedia Commons
        </a>
      </figcaption>
      {isExpanded && !unavailable && (
        <dialog
          ref={dialogRef}
          className="bridge-photo-dialog"
          aria-label={`Full image: ${photo.title}`}
          onClose={() => setIsExpanded(false)}
        >
          <div className="bridge-photo-dialog-content">
            <button
              type="button"
              className="map-control-button"
              onClick={() => setIsExpanded(false)}
              autoFocus
            >
              Close image
            </button>
            <img src={photo.imageUrl} alt={`${photo.title}. ${photo.description}`} />
            <p>{photo.title} · Photo by {photo.creator} · {photo.license}</p>
            <a href={photo.commonsUrl} target="_blank" rel="noreferrer">
              View source and full attribution
            </a>
          </div>
        </dialog>
      )}
    </figure>
  );
}

type ProfileTab = 'overview' | 'attributes' | 'evidence' | 'analysis' | 'monitoring' | 'events';

const PROFILE_TABS: Array<{ id: ProfileTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'attributes', label: 'Source attributes' },
  { id: 'evidence', label: 'Evidence & photos' },
  { id: 'analysis', label: 'Analysis' },
  { id: 'monitoring', label: 'Monitoring' },
  { id: 'events', label: 'Events & history' },
];

export default function BridgeProfileCard({
  record,
  onLaunchSimulator,
}: BridgeProfileCardProps) {
  const photos = getBridgePhotos(record.sourceRecordId);
  const coordinate = record.coordinate;
  const completeness = getBridgeDataCompleteness(record);
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentIndex: number): void {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % PROFILE_TABS.length;
    if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + PROFILE_TABS.length) % PROFILE_TABS.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = PROFILE_TABS.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const nextTab = PROFILE_TABS[nextIndex];
    setActiveTab(nextTab.id);
    document.getElementById(`bridge-tab-${nextTab.id}`)?.focus();
  }

  return (
    <article className="bridge-profile-card" aria-labelledby="bridge-profile-title">
      <div className="bridge-profile-heading">
        <div>
          <div className="eyebrow">SOURCE RECORD PROFILE</div>
          <h2 id="bridge-profile-title">{record.name}</h2>
          <span className="bridge-source-id">DoR / SRN source ID: {record.sourceRecordId}</span>
        </div>
        <span
          className={`bridge-verification-badge ${
            record.status === 'incomplete' ? 'is-incomplete' : ''
          }`}
        >
          {record.status === 'incomplete' ? 'INCOMPLETE' : 'SOURCE-LISTED · UNVERIFIED'}
        </span>
      </div>

      <p className="bridge-verification-note">
        This entry is reported by the Open Data Nepal SRN dataset and has not been independently
        field-verified. Province, where shown, is inferred from the source district.
      </p>

      <nav className="bridge-profile-tabs" aria-label="Bridge workspace sections" role="tablist">
        {PROFILE_TABS.map((tab, index) => (
          <button
            key={tab.id}
            id={`bridge-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls="bridge-profile-tab-panel"
            tabIndex={activeTab === tab.id ? 0 : -1}
            onClick={() => setActiveTab(tab.id)}
            onKeyDown={(event) => handleTabKeyDown(event, index)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <section
        className="bridge-profile-tab-panel"
        id="bridge-profile-tab-panel"
        role="tabpanel"
        aria-labelledby={`bridge-tab-${activeTab}`}
        tabIndex={0}
      >
        {activeTab === 'overview' && (
          <>
            <div className="bridge-completeness-card">
              <div>
                <span className="eyebrow">SOURCE-FIELD COMPLETENESS</span>
                <strong>{completeness.reportedCount} of {completeness.totalCount} fields reported</strong>
              </div>
              <span>{completeness.percentage}%</span>
              <p>
                Coverage of the listed inventory fields only. This is not a condition, safety,
                inspection, or structural adequacy score.
              </p>
              <progress
                max={completeness.totalCount}
                value={completeness.reportedCount}
                aria-label={`${completeness.reportedCount} of ${completeness.totalCount} source fields reported`}
              />
            </div>
            <div className="bridge-profile-facts">
              <div>
                <span>Source-reported coordinates</span>
                <strong>
                  {coordinate
                    ? `${coordinate.latitude.toFixed(5)}° N, ${coordinate.longitude.toFixed(5)}° E`
                    : 'Unavailable in source'}
                </strong>
                {coordinate && <small>{coordinate.crs} · accuracy not documented</small>}
              </div>
              <div>
                <span>District</span>
                <strong>{record.admin.district ?? 'Not recorded'}</strong>
              </div>
              <div>
                <span>Bridge type</span>
                <strong>{record.structuralType === 'Unknown' ? 'Not recorded' : record.structuralType}</strong>
              </div>
              <div>
                <span>Length</span>
                <strong>
                  {record.lengthM === null ? 'Not recorded' : `${formatNumber(record.lengthM)} m`}
                </strong>
              </div>
            </div>
          </>
        )}

        {activeTab === 'attributes' && (
          <div className="bridge-profile-facts">
            {completeness.fields.map((field) => (
              <div key={field.label}>
                <span>{field.label}</span>
                <strong>{field.value}</strong>
                <small>{field.reported ? 'Reported by source' : 'Not recorded in source'}</small>
              </div>
            ))}
            <div>
              <span>Province</span>
              <strong>{record.admin.province ?? 'Not mapped'}</strong>
              {record.admin.province && <small>Inferred from source district</small>}
            </div>
            <div>
              <span>Chainage</span>
              <strong>{record.chainageKm === undefined ? 'Not recorded' : `${record.chainageKm} km`}</strong>
            </div>
            <div>
              <span>Source updated</span>
              <strong>
                {record.provenance.sourceUpdatedDate
                  ? new Date(record.provenance.sourceUpdatedDate).toLocaleDateString()
                  : 'Date not recorded'}
              </strong>
            </div>
          </div>
        )}

        {activeTab === 'evidence' && (
          <section className="bridge-photo-section" aria-labelledby="bridge-photo-heading">
            <div className="bridge-photo-heading">
              <div>
                <div className="eyebrow">IMAGE PROVENANCE</div>
                <h3 id="bridge-photo-heading">Bridge photographs</h3>
              </div>
              {photos.length > 0 && <span className="small-tag">{photos.length} licensed Commons images</span>}
            </div>
            {photos.length > 0 ? (
              <div className="bridge-photo-grid">
                {photos.map((photo) => <LicensedPhoto key={photo.commonsUrl} photo={photo} />)}
              </div>
            ) : (
              <div className="bridge-no-photo">
                <strong>No verified photo association available</strong>
                <p>
                  The preserved SRN inventory has no photographs. BridgeWatch only displays images
                  with a documented match to this exact bridge record and a reusable license; it will
                  not substitute a generic bridge image.
                </p>
              </div>
            )}
          </section>
        )}

        {activeTab === 'analysis' && (
          <div className="bridge-workspace-notice">
            <div className="eyebrow">ILLUSTRATIVE MODEL ONLY</div>
            <h3>Explore a simply supported beam scenario</h3>
            <p>
              The SRN record does not provide verified section properties or material data.
              Simulator parameters are user-supplied examples and are not calibrated to this bridge.
            </p>
            <button type="button" className="btn-primary bridge-simulate-button" onClick={onLaunchSimulator}>
              Open illustrative beam simulator
            </button>
          </div>
        )}

        {activeTab === 'monitoring' && (
          <div className="bridge-workspace-notice">
            <div className="eyebrow">SENSOR DATA AVAILABILITY</div>
            <h3>No bridge-linked monitoring data</h3>
            <p>
              This record has no commissioned sensor assignment or bridge-specific live readings.
              Demonstration channels elsewhere in BridgeWatch are synthetic and are not attributed
              to this asset.
            </p>
          </div>
        )}

        {activeTab === 'events' && (
          <div className="bridge-workspace-notice">
            <div className="eyebrow">INSPECTION & EVENT HISTORY</div>
            <h3>No bridge-specific history is available</h3>
            <p>
              No inspection, maintenance, rehabilitation, closure, or damage-event dataset is
              integrated for this record. Regional hazard information is not a confirmed event
              affecting this bridge and is not shown as bridge history.
            </p>
          </div>
        )}
      </section>

      <div className="bridge-profile-provenance">
        <span>Dataset: {record.provenance.sourceName}</span>
        <span>License: {record.provenance.license}</span>
        <a href={record.provenance.sourceUrl} target="_blank" rel="noreferrer">
          Open source dataset
        </a>
      </div>

      <button type="button" className="btn-primary bridge-simulate-button" onClick={onLaunchSimulator}>
        Open illustrative beam simulator
      </button>
      <p className="bridge-simulator-caveat">
        The simulator is not calibrated to this bridge; source dimensions and material properties
        are insufficient for a bridge-specific structural assessment.
      </p>
      <AssistantPanel
        mode="bridge-profile"
        evidence={bridgeEvidence(record)}
        title="Ask about this source record"
      />
    </article>
  );
}
