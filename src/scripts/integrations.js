/**
 * VIKRAM.DEV — Enterprise Integrations & Autonomous Workflow Synaptic Hub
 * 
 * Organic Bilateral Synaptic Tree (Left Ingestion -> Center Synapse Core -> Right Destinations)
 * - Dynamic SVG cubic Bézier curves computed from actual node anchors
 * - Traveling neon laser pulses
 * - Interactive node hover with path illumination & port flare
 * - Multi-stage test packet simulation burst
 */

import { gsap } from 'gsap';

export function initIntegrations() {
  const section = document.getElementById('integrations');
  if (!section) return;

  const canvasWrap = section.querySelector('#synaptic-canvas-wrap');
  const svgLayer = section.querySelector('#synaptic-svg-layer');
  const pathsGroup = section.querySelector('#synaptic-paths-group');
  const particlesGroup = section.querySelector('#synaptic-particles-group');
  const coreBox = section.querySelector('#synapse-core-box');
  const testBtn = section.querySelector('#integration-test-btn');
  const statusTicker = section.querySelector('#integration-status-text');

  if (!canvasWrap || !svgLayer || !pathsGroup) return;

  // Connection definitions: [id, fromElId, toElId, fromPortSide, toPortSide, group]
  const connections = [
    // Left Wing (Ingestion & Triggers)
    { id: 'path-figma-wp', from: 'node-figma', to: 'node-wordpress', fromSide: 'right', toSide: 'left', group: 'left' },
    { id: 'path-wp-core', from: 'node-wordpress', to: 'port-left-top', fromSide: 'right', toSide: 'center', group: 'left' },
    { id: 'path-stripe-woo', from: 'node-stripe', to: 'node-woocommerce', fromSide: 'right', toSide: 'left', group: 'left' },
    { id: 'path-woo-core', from: 'node-woocommerce', to: 'port-left-mid', fromSide: 'right', toSide: 'center', group: 'left' },
    { id: 'path-mysql-webhooks', from: 'node-mysql', to: 'node-webhooks', fromSide: 'right', toSide: 'left', group: 'left' },
    { id: 'path-webhooks-core', from: 'node-webhooks', to: 'port-left-bottom', fromSide: 'right', toSide: 'center', group: 'left' },

    // Right Wing (Destinations & Automations)
    { id: 'path-core-openai', from: 'port-right-top', to: 'node-openai', fromSide: 'center', toSide: 'left', group: 'right' },
    { id: 'path-openai-mcp', from: 'node-openai', to: 'node-mcp', fromSide: 'right', toSide: 'left', group: 'right' },
    { id: 'path-core-make', from: 'port-right-mid', to: 'node-make', fromSide: 'center', toSide: 'left', group: 'right' },
    { id: 'path-make-zapier', from: 'node-make', to: 'node-zapier', fromSide: 'right', toSide: 'left', group: 'right' },
    { id: 'path-core-salesforce', from: 'port-right-bottom', to: 'node-salesforce', fromSide: 'center', toSide: 'left', group: 'right' },
    { id: 'path-salesforce-slack', from: 'node-salesforce', to: 'node-slack', fromSide: 'right', toSide: 'left', group: 'right' },
  ];

  // Helper: Get anchor coordinates relative to canvas
  function getAnchorPos(elementId, side) {
    const el = document.getElementById(elementId);
    if (!el) return { x: 0, y: 0 };

    const canvasRect = canvasWrap.getBoundingClientRect();
    const squircle = el.classList.contains('port-dot') ? el : el.querySelector('.node-squircle') || el;
    const rect = squircle.getBoundingClientRect();

    let x = rect.left + rect.width / 2 - canvasRect.left;
    let y = rect.top + rect.height / 2 - canvasRect.top;

    if (side === 'left') {
      x = rect.left - canvasRect.left;
    } else if (side === 'right') {
      x = rect.right - canvasRect.left;
    }

    return { x, y };
  }

  // Draw or update SVG paths
  function updatePaths() {
    pathsGroup.innerHTML = '';
    if (particlesGroup) particlesGroup.innerHTML = '';

    connections.forEach((conn) => {
      const p1 = getAnchorPos(conn.from, conn.fromSide);
      const p2 = getAnchorPos(conn.to, conn.toSide);

      // Smooth horizontal cubic Bézier curve
      const dx = (p2.x - p1.x) * 0.55;
      const d = `M ${p1.x} ${p1.y} C ${p1.x + dx} ${p1.y}, ${p2.x - dx} ${p2.y}, ${p2.x} ${p2.y}`;

      // Base background wire
      const baseWire = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      baseWire.setAttribute('d', d);
      baseWire.setAttribute('id', conn.id);
      baseWire.setAttribute('class', 'synaptic-wire-base');
      pathsGroup.appendChild(baseWire);

      // Traveling neon pulse wire
      const pulseWire = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      pulseWire.setAttribute('d', d);
      pulseWire.setAttribute('id', `${conn.id}-pulse`);
      pulseWire.setAttribute('class', `synaptic-wire-pulse ${conn.group === 'left' ? 'pulse-wire-left' : 'pulse-wire-right'}`);
      pathsGroup.appendChild(pulseWire);
    });
  }

  // Initial draw & resize listeners
  updatePaths();
  window.addEventListener('resize', updatePaths, { passive: true });

  if (window.ResizeObserver) {
    const ro = new ResizeObserver(() => {
      requestAnimationFrame(updatePaths);
    });
    ro.observe(canvasWrap);
  }

  // Node Diagnostics Directory for Interactive Hover
  const nodeDiagnostics = {
    'node-figma': {
      paths: ['path-figma-wp', 'path-wp-core'],
      port: 'port-left-top',
      type: 'source',
      title: 'FIGMA DESIGN TOKENS',
      desc: 'Syncing color variables, tokens & theme states to WordPress CSS'
    },
    'node-wordpress': {
      paths: ['path-wp-core'],
      port: 'port-left-top',
      type: 'source',
      title: 'WORDPRESS CORE ARCHITECTURE',
      desc: 'Custom REST API endpoints, hooks, filters & custom post queries'
    },
    'node-stripe': {
      paths: ['path-stripe-woo', 'path-woo-core'],
      port: 'port-left-mid',
      type: 'source',
      title: 'STRIPE & SQUARE PAYMENTS',
      desc: '3D Secure webhook ingestion & automated billing capture'
    },
    'node-woocommerce': {
      paths: ['path-woo-core'],
      port: 'port-left-mid',
      type: 'source',
      title: 'WOOCOMMERCE ENGINE',
      desc: 'High-throughput order processing, inventory sync & checkout events'
    },
    'node-mysql': {
      paths: ['path-mysql-webhooks', 'path-webhooks-core'],
      port: 'port-left-bottom',
      type: 'source',
      title: 'MYSQL INNODB DATABASE',
      desc: 'Optimized schema queries, relational post meta & database listeners'
    },
    'node-webhooks': {
      paths: ['path-webhooks-core'],
      port: 'port-left-bottom',
      type: 'source',
      title: 'CUSTOM REST WEBHOOKS',
      desc: 'Fault-tolerant JSON telemetry intake with signature verification'
    },
    'node-openai': {
      paths: ['path-core-openai'],
      port: 'port-right-top',
      type: 'dest',
      title: 'OPENAI & CLAUDE LLM REASONING',
      desc: 'Autonomous prompt orchestration, schema parsing & decision routing'
    },
    'node-mcp': {
      paths: ['path-core-openai', 'path-openai-mcp'],
      port: 'port-right-top',
      type: 'dest',
      title: 'MODEL CONTEXT PROTOCOL (MCP)',
      desc: 'Self-hosted agentic tool servers executing production commands'
    },
    'node-make': {
      paths: ['path-core-make'],
      port: 'port-right-mid',
      type: 'dest',
      title: 'MAKE.COM & N8N SCENARIOS',
      desc: 'Multi-branch conditional logic, routers & enterprise error fallbacks'
    },
    'node-zapier': {
      paths: ['path-core-make', 'path-make-zapier'],
      port: 'port-right-mid',
      type: 'dest',
      title: 'ZAPIER & PABBLY CONNECT',
      desc: 'Zero-code multi-app trigger relays & instant webhook distribution'
    },
    'node-salesforce': {
      paths: ['path-core-salesforce'],
      port: 'port-right-bottom',
      type: 'dest',
      title: 'SALESFORCE & HUBSPOT CRM',
      desc: 'Two-way customer lifecycle sync, deal progression & lead capture'
    },
    'node-slack': {
      paths: ['path-core-salesforce', 'path-salesforce-slack'],
      port: 'port-right-bottom',
      type: 'dest',
      title: 'SLACK & LIVE OPS ALERTS',
      desc: 'Instant operational telemetry, transaction logs & incident notices'
    }
  };

  // Wire hover states
  const allNodes = section.querySelectorAll('.synaptic-node');
  allNodes.forEach((node) => {
    const id = node.id;
    const diag = nodeDiagnostics[id];
    if (!diag) return;

    node.addEventListener('mouseenter', () => {
      // Highlight paths
      diag.paths.forEach((pathId) => {
        const wire = document.getElementById(pathId);
        if (wire) {
          wire.classList.add(diag.type === 'source' ? 'synaptic-wire-source-active' : 'synaptic-wire-active');
        }
      });

      // Highlight core port
      const portEl = document.getElementById(diag.port);
      if (portEl) portEl.classList.add('is-active');

      // Update ticker
      if (statusTicker) {
        statusTicker.innerHTML = `<span class="status-highlight">${diag.title}:</span> ${diag.desc} (<span class="status-speed">&lt; 24ms</span>)`;
      }
    });

    node.addEventListener('mouseleave', () => {
      diag.paths.forEach((pathId) => {
        const wire = document.getElementById(pathId);
        if (wire) {
          wire.classList.remove('synaptic-wire-source-active', 'synaptic-wire-active');
        }
      });

      const portEl = document.getElementById(diag.port);
      if (portEl) portEl.classList.remove('is-active');

      resetStatus();
    });
  });

  function resetStatus() {
    if (statusTicker) {
      statusTicker.innerHTML = `<span class="pulse-dot-green"></span> <span><strong>SYNAPSE NOMINAL:</strong> 12 Endpoints Connected • 99.99% Reliability • &lt; 28ms Latency</span>`;
    }
  }

  // Interactive Test Packet Simulation
  if (testBtn) {
    testBtn.addEventListener('click', (e) => {
      e.preventDefault();
      fireTestBurst();
    });
  }

  if (coreBox) {
    coreBox.addEventListener('click', () => {
      fireTestBurst();
    });
  }

  let isFiring = false;
  function fireTestBurst() {
    if (isFiring) return;
    isFiring = true;

    if (window.soundEngine && typeof window.soundEngine.playClick === 'function') {
      window.soundEngine.playClick();
    }

    if (coreBox) coreBox.classList.add('is-firing');

    if (statusTicker) {
      statusTicker.innerHTML = `<span class="status-firing">BROADCASTING SYNAPTIC TEST PACKET:</span> Pinging all 12 connected endpoints simultaneously...`;
    }

    // Energize all wire paths
    const allWires = section.querySelectorAll('.synaptic-wire-base');
    const allPorts = section.querySelectorAll('.port-dot');
    allWires.forEach(w => w.classList.add('synaptic-wire-active'));
    allPorts.forEach(p => p.classList.add('is-active'));

    const tl = gsap.timeline({
      onComplete: () => {
        if (coreBox) coreBox.classList.remove('is-firing');
        allWires.forEach(w => w.classList.remove('synaptic-wire-active', 'synaptic-wire-source-active'));
        allPorts.forEach(p => p.classList.remove('is-active'));

        if (statusTicker) {
          statusTicker.innerHTML = `<span class="status-success">✓ ALL 12 ENDPOINTS CONFIRMED:</span> Payload executed with 0 dropped events (28ms roundtrip)`;
        }

        setTimeout(() => {
          resetStatus();
          isFiring = false;
        }, 3200);
      }
    });

    // Staggered node squircle pulse animation
    tl.to('.synaptic-node .node-squircle', {
      borderColor: '#00F0FF',
      boxShadow: '0 0 28px rgba(0, 240, 255, 0.55)',
      duration: 0.35,
      stagger: 0.05,
      yoyo: true,
      repeat: 1,
      ease: 'power2.out'
    });
  }
}
