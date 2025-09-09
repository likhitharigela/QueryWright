// pages/analytics.tsx
import { AppsByStatusChart, JobsPerCompanyChart, CgpaDistributionChart } from '../components/AnalyticsCharts';

export default function AnalyticsPage() {
  return (
    <div style={{ padding: 24, fontFamily: 'Inter, Arial, sans-serif' }}>
      <h1>Placement Analytics</h1>
      <p style={{ color: '#666' }}>Quick charts to visualise key metrics.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
        <div style={{ background: '#fff', padding: 12, borderRadius: 8 }}>
          <AppsByStatusChart />
        </div>

        <div style={{ background: '#fff', padding: 12, borderRadius: 8 }}>
          <JobsPerCompanyChart />
        </div>

        <div style={{ gridColumn: '1 / -1', background: '#fff', padding: 12, borderRadius: 8 }}>
          <CgpaDistributionChart />
        </div>
      </div>
    </div>
  );
}
