import React, { useState } from 'react';
import Translate from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {
  Radio,
  Activity,
  BatteryCharging,
  RefreshCw,
  MapPin,
  Mountain,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useMeshNetwork } from '../../hooks/useMeshNetwork';
import { useMeshMessages } from '../../hooks/useMeshMessages';
import MeshMap from './MeshMap';
import MessagesFeed from './MessagesFeed';
import NodeDirectory from './NodeDirectory';
import NodeMap from './NodeMap';
import styles from './styles.module.css';

export default function LiveMeshDashboard(): React.JSX.Element {
  const { i18n } = useDocusaurusContext();
  const {
    nodes,
    stats,
    loading,
    lastUpdated,
    refresh
  } = useMeshNetwork();

  const {
    messages,
    loading: messagesLoading,
    refresh: refreshMessages,
  } = useMeshMessages(nodes);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [activeLink, setActiveLink] = useState<{
    from: [number, number];
    to: [number, number];
    fromName?: string;
    toName?: string;
  } | null>(null);

  const [isMapCollapsed, setIsMapCollapsed] = useState(false);
  const [isChatCollapsed, setIsChatCollapsed] = useState(false);

  const handleRefreshAll = () => {
    refresh();
    refreshMessages();
  };

  return (
    <div style={{ maxWidth: 1300, margin: '0 auto', padding: '1.5rem 1rem' }}>
      {/* Top Hero Overview Card */}
      <div style={{
        background: 'var(--msh-card-bg)',
        border: '1px solid var(--msh-card-border)',
        borderRadius: 12,
        padding: '1.5rem',
        marginBottom: '1.5rem',
        boxShadow: 'var(--msh-card-shadow)',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.25rem'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
              <span className={styles.pulseDot} />
              <span style={{
                color: 'var(--ifm-color-primary)',
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase'
              }}>
                <Translate id="dashboard.hero.subtitle">Armenian Mesh Network Monitor</Translate>
              </span>
              <span style={{
                fontSize: '0.72rem',
                color: stats.mqttStatus === 'connected' ? 'var(--msh-badge-text)' : '#d97706',
                background: stats.mqttStatus === 'connected' ? 'var(--msh-badge-bg)' : 'rgba(245, 158, 11, 0.1)',
                padding: '0.1rem 0.45rem',
                borderRadius: 4,
                border: `1px solid ${stats.mqttStatus === 'connected' ? 'var(--msh-badge-border)' : 'rgba(245, 158, 11, 0.25)'}`
              }}>
                {stats.mqttStatus === 'connected' ? (
                  <Translate id="dashboard.hero.statusLive">LIVE MQTT/API</Translate>
                ) : (
                  <Translate id="dashboard.hero.statusFeed">COMMUNITY FEED</Translate>
                )}
              </span>
            </div>
            <h1 style={{ margin: 0, fontSize: '1.75rem', color: 'var(--msh-text-primary)', fontWeight: 800 }}>
              <Translate id="dashboard.hero.title">Meshtastic Armenia Live Dashboard</Translate>
            </h1>
            <p style={{ margin: '0.3rem 0 0 0', color: 'var(--msh-text-secondary)', fontSize: '0.925rem' }}>
              Real-time telemetry, active node directory, and repeater monitoring across Armenia.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={handleRefreshAll}
              disabled={loading || messagesLoading}
              className={styles.settingsBtn}
            >
              <RefreshCw size={14} className={loading ? styles.spinning : ''} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Stat Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '0.85rem',
        }}>
          {/* Online Nodes */}
          <div style={{
            background: 'var(--msh-telemetry-bg)',
            border: '1px solid var(--msh-telemetry-border)',
            borderRadius: 8,
            padding: '0.85rem 1rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--msh-text-muted)', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
              <span>
                <Translate id="dashboard.stats.activeNodes">ACTIVE NODES</Translate>
              </span>
              <Radio size={15} color="var(--ifm-color-primary)" />
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--msh-text-primary)' }}>
              {stats.onlineNodes}{' '}
              <span style={{ fontSize: '0.85rem', color: 'var(--msh-text-muted)', fontWeight: 500 }}>
                <Translate id="dashboard.stats.totalSuffix" values={{ total: stats.totalNodes }}>
                  {'/ {total} total'}
                </Translate>
              </span>
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--ifm-color-primary)', marginTop: '0.15rem' }}>
              <Translate id="dashboard.stats.heard24h">Heard in last 24 hours</Translate>
            </div>
          </div>

          {/* Routers & Repeaters */}
          <div style={{
            background: 'var(--msh-telemetry-bg)',
            border: '1px solid var(--msh-telemetry-border)',
            borderRadius: 8,
            padding: '0.85rem 1rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--msh-text-muted)', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
              <span>ROUTERS</span>
              <Mountain size={15} color="#9333ea" />
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--msh-text-primary)' }}>
              {stats.activeRouters}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--msh-text-secondary)', marginTop: '0.15rem' }}>
              Aragats, Sevan, Dilijan, Yerevan
            </div>
          </div>

          {/* Channel Utilization */}
          <div style={{
            background: 'var(--msh-telemetry-bg)',
            border: '1px solid var(--msh-telemetry-border)',
            borderRadius: 8,
            padding: '0.85rem 1rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--msh-text-muted)', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
              <span>
                <Translate id="dashboard.stats.spectrumLoad">SPECTRUM LOAD</Translate>
              </span>
              <Activity size={15} color="#0284c7" />
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--msh-text-primary)' }}>
              {stats.channelUtilization}%
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--msh-text-secondary)', marginTop: '0.15rem' }}>
              EU_868 MediumFast (Slot 0)
            </div>
          </div>

          {/* Battery Health */}
          <div style={{
            background: 'var(--msh-telemetry-bg)',
            border: '1px solid var(--msh-telemetry-border)',
            borderRadius: 8,
            padding: '0.85rem 1rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--msh-text-muted)', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
              <span>
                <Translate id="dashboard.stats.avgBattery">AVG BATTERY</Translate>
              </span>
              <BatteryCharging size={15} color="var(--ifm-color-primary)" />
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--msh-text-primary)' }}>
              {stats.avgBattery}%
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--ifm-color-primary)', marginTop: '0.15rem' }}>
              <Translate id="dashboard.stats.batteryHealthy">Healthy battery levels</Translate>
            </div>
          </div>
        </div>
      </div>

      {/* Node Directory Section */}
      <div style={{ marginBottom: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--msh-text-primary)' }}>
          <Translate id="dashboard.directory.title">Active Nodes Directory</Translate>
        </h2>
        <span style={{ fontSize: '0.78rem', color: 'var(--msh-text-muted)' }}>
          <Translate id="dashboard.directory.updatedAt" values={{ time: lastUpdated.toLocaleTimeString(i18n.currentLocale) }}>
            {'Updated at {time}'}
          </Translate>
        </span>
      </div>

      <NodeDirectory
        nodes={nodes}
        onSelectNode={(nodeId) => setSelectedNodeId(nodeId)}
      />
    </div>
  );
}

