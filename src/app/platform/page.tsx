import type { Metadata } from 'next';
import App from '@/App';
import './platform.css';

export const metadata: Metadata = {
  title: 'Live Engineering Platform',
  description:
    'Interactive BridgeWatch engineering workbench: Nepal SRN Bridge Intelligence map, 1,706 bridge records, 3D Euler–Bernoulli beam simulator, 8-channel synthetic SHM monitoring, EXP-01–07 research laboratory, and USGS seismicity context.',
};

export default function PlatformPage() {
  return (
    <div className="bw-platform-scope">
      <App />
    </div>
  );
}
