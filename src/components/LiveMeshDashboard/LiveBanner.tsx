import React from 'react';
import Link from '@docusaurus/Link';
import Translate, { translate } from '@docusaurus/Translate';
import { Radio, Activity, Mountain, BatteryCharging, ArrowRight, RefreshCw } from 'lucide-react';
import { useMeshNetwork } from '../../hooks/useMeshNetwork';
import styles from './styles.module.css';

export default function LiveBanner(): React.JSX.Element {
  const { stats, loading, refresh } = useMeshNetwork();

  const getRelativeTime = (timestamp: number) => {
    const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
    if (diffSeconds < 60) {
      return translate({ id: 'dashboard.time.secondsAgo', message: '{count}s ago' }, { count: diffSeconds });
    }
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) {
      return translate({ id: 'dashboard.time.minutesAgo', message: '{count}m ago' }, { count: diffMinutes });
    }
    return translate({ id: 'dashboard.time.hoursAgo', message: '{count}h ago' }, { count: Math.floor(diffMinutes / 60) });
  };

  return (
    <div className={styles.liveBannerContainer}>
      <div className={styles.liveBanner}>
        {/* Live Indicator */}
        <div className={styles.pulseWrapper}>
          <span className={styles.pulseDot} />
          <span className={styles.pulsePing} />
          <span className={styles.bannerBadge}>
            <Translate id="dashboard.banner.live">MESH LIVE</Translate>
          </span>
        </div>

        {/* Stats Strip */}
        <div className={styles.metricsGroup}>
          <div className={styles.metricItem}>
            <Radio className={styles.metricIcon} size={16} />
            <span className={styles.metricValue}>{stats.onlineNodes}</span>
            <span className={styles.metricLabel}>
              <Translate id="dashboard.banner.onlineNodes">Online Nodes</Translate>
            </span>
          </div>

          <div className={styles.divider} />

          <div className={styles.metricItem}>
            <Mountain className={styles.metricIcon} size={16} />
            <span className={styles.metricValue}>{stats.activeRouters}</span>
            <span className={styles.metricLabel}>
              <Translate id="dashboard.banner.routers">Routers</Translate>
            </span>
          </div>

          <div className={styles.divider} />

          <div className={styles.metricItem}>
            <Activity className={styles.metricIcon} size={16} />
            <span className={styles.metricValue}>{stats.channelUtilization}%</span>
            <span className={styles.metricLabel}>
              <Translate id="dashboard.banner.channelUtil">Channel Util</Translate>
            </span>
          </div>

          <div className={styles.divider} />

          <div className={styles.metricItem}>
            <BatteryCharging className={styles.metricIcon} size={16} />
            <span className={styles.metricValue}>{stats.avgBattery}%</span>
            <span className={styles.metricLabel}>
              <Translate id="dashboard.banner.avgBattery">Avg Battery</Translate>
            </span>
          </div>

          <div className={styles.divider} />

          <div className={styles.metricItem}>
            <span className={styles.timeTag}>
              <Translate id="dashboard.banner.lastRx" values={{ time: getRelativeTime(stats.lastPacketTime) }}>
                {'Last rx: {time}'}
              </Translate>
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className={styles.actionsGroup}>
          <button 
            type="button" 
            onClick={refresh} 
            className={styles.refreshBtn}
            title={translate({ id: 'dashboard.banner.refreshTitle', message: 'Refresh mesh telemetry' })}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? styles.spinning : ''} />
          </button>
          
          <Link to="/dashboard" className={styles.dashboardLink}>
            <span>
              <Translate id="dashboard.banner.viewDashboard">View Dashboard</Translate>
            </span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
