// components/AnalyticsCharts.tsx
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

export function AppsByStatusChart() {
  const [data, setData] = useState<{ status: string; count: number }[] | null>(null);
  useEffect(() => {
    fetch('/api/stats/applications-by-status').then(r => r.json()).then(setData).catch(console.error);
  }, []);
  if (!data) return <div>Loading Applications by status…</div>;

  return (
    <Plot
      data={[
        { x: data.map(d => d.status), y: data.map(d => d.count), type: 'bar', marker: { color: 'rgb(55,83,109)' } },
      ]}
      layout={{ title: 'Applications by Status', margin: { t: 40, l: 40, r: 20 } }}
      style={{ width: '100%', height: '320px' }}
      useResizeHandler
    />
  );
}

export function JobsPerCompanyChart() {
  const [data, setData] = useState<{ company: string; count: number }[] | null>(null);
  useEffect(() => {
    fetch('/api/stats/jobs-per-company').then(r => r.json()).then(setData).catch(console.error);
  }, []);
  if (!data) return <div>Loading Jobs per company…</div>;

  return (
    <Plot
      data={[
        { x: data.map(d => d.company), y: data.map(d => d.count), type: 'bar', marker: { color: 'rgb(26,118,255)' } },
      ]}
      layout={{ title: 'Jobs per Company', margin: { t: 40, l: 40, r: 20 } }}
      style={{ width: '100%', height: '320px' }}
      useResizeHandler
    />
  );
}

export function CgpaDistributionChart() {
  const [cgpas, setCgpas] = useState<number[] | null>(null);
  useEffect(() => {
    fetch('/api/stats/cgpa-distribution').then(r => r.json()).then(j => setCgpas(j.cgpas || [])).catch(console.error);
  }, []);
  if (!cgpas) return <div>Loading CGPA distribution…</div>;

  return (
    <Plot
      data={[
        {
          x: cgpas,
          type: 'histogram',
          nbinsx: 8,
        },
      ]}
      layout={{ title: 'CGPA Distribution', margin: { t: 40, l: 40, r: 20 } }}
      style={{ width: '100%', height: '320px' }}
      useResizeHandler
    />
  );
}
