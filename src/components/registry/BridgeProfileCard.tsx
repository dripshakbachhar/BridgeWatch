import { useState } from 'react';
import { getBridgePhotos } from '../../data/bridgePhotos';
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

  return (
    <figure className="bridge-photo-card">
      {unavailable ? (
        <div className="bridge-photo-unavailable" role="status">
          Photo unavailable from Wikimedia Commons.
        </div>
      ) : (
        <a href={photo.commonsUrl} target="_blank" rel="noreferrer">
          <img
            src={photo.imageUrl}
            alt={`${photo.title}. ${photo.description}`}
            loading="lazy"
            onError={() => setUnavailable(true)}
          />
        </a>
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
    </figure>
  );
}

export default function BridgeProfileCard({
  record,
  onLaunchSimulator,
}: BridgeProfileCardProps) {
  const photos = getBridgePhotos(record.sourceRecordId);
  const coordinate = record.coordinate;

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
          <span>Province</span>
          <strong>{record.admin.province ?? 'Not mapped from source district'}</strong>
          {record.admin.province && <small>Inferred from district mapping</small>}
        </div>
        <div>
          <span>Bridge type</span>
          <strong>{record.structuralType}</strong>
        </div>
        <div>
          <span>Length</span>
          <strong>
            {record.lengthM === null ? 'Not recorded' : `${formatNumber(record.lengthM)} m`}
          </strong>
        </div>
        <div>
          <span>Span count</span>
          <strong>{record.spanCount ?? 'Not recorded'}</strong>
        </div>
        <div>
          <span>Width / construction year</span>
          <strong>Not available in this SRN source</strong>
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
