import React, { useEffect, useRef } from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
import Translate, { translate } from '@docusaurus/Translate';
import type { MeshNode } from '../../types/mesh';

interface NodeMapProps {
  nodes: MeshNode[];
}

interface NodeGroup {
  key: string;
  lat: number;
  lon: number;
  nodes: MeshNode[];
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function LeafletMap({ nodes }: NodeMapProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const layerGroupRef = useRef<any>(null);

  const validNodes = nodes.filter(
    (n) =>
      typeof n.latitude === 'number' &&
      typeof n.longitude === 'number' &&
      !isNaN(n.latitude) &&
      !isNaN(n.longitude) &&
      (n.latitude !== 0 || n.longitude !== 0)
  );

  useEffect(() => {
    if (!containerRef.current) return;
    const L = require('leaflet');
    require('leaflet/dist/leaflet.css');

    if (!mapRef.current) {
      const map = L.map(containerRef.current, {
        center: [40.1792, 44.4991],
        zoom: 8,
        scrollWheelZoom: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map);

      mapRef.current = map;
      layerGroupRef.current = L.layerGroup().addTo(map);
    }

    const layerGroup = layerGroupRef.current;
    layerGroup.clearLayers();

    const groupsMap = new Map<string, NodeGroup>();
    for (const node of validNodes) {
      const lat = node.latitude as number;
      const lon = node.longitude as number;
      const key = `${lat.toFixed(4)},${lon.toFixed(4)}`;
      const existing = groupsMap.get(key);
      if (existing) {
        existing.nodes.push(node);
      } else {
        groupsMap.set(key, { key, lat, lon, nodes: [node] });
      }
    }

    const onlineLabel = translate({ id: 'dashboard.map.online', message: 'Online' });
    const offlineLabel = translate({ id: 'dashboard.map.offline', message: 'Offline' });

    for (const group of groupsMap.values()) {
      const count = group.nodes.length;
      const hasOnline = group.nodes.some((n) => n.isOnline);
      const hasRouter = group.nodes.some((n) => n.role === 'ROUTER');
      const bg = hasRouter ? '#9333ea' : hasOnline ? '#059669' : '#64748b';

      const icon = L.divIcon({
        className: '',
        html:
          count > 1
            ? `<div style="width:26px;height:26px;border-radius:50%;background:${bg};color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid #fff;">${count}</div>`
            : `<div style="width:14px;height:14px;border-radius:50%;background:${bg};border:2px solid #fff;"></div>`,
        iconSize: count > 1 ? [26, 26] : [14, 14],
        iconAnchor: count > 1 ? [13, 13] : [7, 7],
      });

      const marker = L.marker([group.lat, group.lon], { icon });

      if (count === 1) {
        const n = group.nodes[0];
        const statusText = n.isOnline ? onlineLabel : offlineLabel;
        const statusColor = n.isOnline ? '#059669' : '#64748b';
        marker.bindPopup(
          `<div style="min-width:160px;font-family:sans-serif;font-size:13px;">
            <div style="font-weight:700;margin-bottom:2px;">${escapeHtml(n.shortName || '')} ${escapeHtml(n.longName || '')}</div>
            <div style="color:#64748b;font-size:12px;">${escapeHtml(n.role)} &middot; ${escapeHtml(n.id)}</div>
            <div style="color:${statusColor};font-size:12px;font-weight:600;margin-top:4px;">${escapeHtml(statusText)}</div>
          </div>`
        );
      } else {
        const header = translate(
          { id: 'dashboard.map.nodesAtPoint', message: '{count} nodes at this point' },
          { count }
        );
        const itemsHtml = group.nodes
          .map((n) => {
            const statusText = n.isOnline ? onlineLabel : offlineLabel;
            const statusColor = n.isOnline ? '#059669' : '#64748b';
            return `<div style="padding:6px 0;border-top:1px solid #e2e8f0;">
              <div style="font-weight:700;">${escapeHtml(n.shortName || '')} ${escapeHtml(n.longName || '')}</div>
              <div style="display:flex;justify-content:space-between;font-size:12px;color:#64748b;margin-top:2px;">
                <span>${escapeHtml(n.role)} &middot; ${escapeHtml(n.id)}</span>
                <span style="color:${statusColor};font-weight:600;">${escapeHtml(statusText)}</span>
              </div>
            </div>`;
          })
          .join('');

        marker.bindPopup(
          `<div style="min-width:210px;max-height:220px;overflow-y:auto;font-family:sans-serif;font-size:13px;">
            <div style="font-weight:700;margin-bottom:6px;">${escapeHtml(header)}</div>
            ${itemsHtml}
          </div>`
        );
      }

      marker.addTo(layerGroup);
    }
  }, [validNodes]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <div style={{ marginBottom: '0.6rem', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--msh-text-primary)' }}>
          <Translate id="dashboard.map.title">Node Map</Translate>
        </h2>
        <span style={{ fontSize: '0.78rem', color: 'var(--msh-text-muted)' }}>
          <Translate id="dashboard.map.nodesOnMap" values={{ count: validNodes.length }}>
            {'{count} nodes on map'}
          </Translate>
        </span>
      </div>
      <div
        ref={containerRef}
        style={{
          height: 380,
          width: '100%',
          borderRadius: 12,
          border: '1px solid var(--msh-card-border)',
          overflow: 'hidden',
          zIndex: 0,
        }}
      />
    </div>
  );
}

export default function NodeMap({ nodes }: NodeMapProps): React.JSX.Element {
  return <BrowserOnly>{() => <LeafletMap nodes={nodes} />}</BrowserOnly>;
}

