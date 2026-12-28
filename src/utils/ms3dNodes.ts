import * as THREE from 'three';
import type { LessonNode3D } from '../data/academy3d';

type VisualBrand =
  | 'microsoft'
  | 'teams'
  | 'windows'
  | 'sharepoint'
  | 'copilot'
  | 'azure'
  | 'entra'
  | 'defender'
  | 'exchange'
  | 'intune'
  | 'sql'
  | 'sentinel'
  | 'fabric'
  | 'onedrive'
  | 'keyvault'
  | 'github'
  | 'firewall';

export function infer3DBrand(text = ''): VisualBrand {
  const t = text.toLowerCase();
  if (t.includes('teams')) return 'teams';
  if (t.includes('copilot') || t.includes('openai') || t.includes('ai ')) return 'copilot';
  if (t.includes('sharepoint')) return 'sharepoint';
  if (t.includes('onedrive')) return 'onedrive';
  if (t.includes('windows') || t.includes('avd') || t.includes('cloud pc') || t.includes('physical') || t.includes('dc')) return 'windows';
  if (t.includes('entra') || t.includes('identity') || t.includes('token') || t.includes('ca ') || t.includes('saas') || t.includes('m365') || t.includes('microsoft 365')) return 'microsoft';
  if (t.includes('defender') || t.includes('purview') || t.includes('security')) return 'defender';
  if (t.includes('sentinel') || t.includes('kql') || t.includes('siem')) return 'sentinel';
  if (t.includes('exchange') || t.includes('mail') || t.includes('outlook')) return 'exchange';
  if (t.includes('intune') || t.includes('autopilot')) return 'intune';
  if (t.includes('fabric') || t.includes('onelake') || t.includes('power bi')) return 'fabric';
  if (t.includes('key vault') || t.includes('keyvault')) return 'keyvault';
  if (t.includes('sql') || t.includes('cosmos') || t.includes('storage') || t.includes('lakehouse') || t.includes('database')) return 'sql';
  if (t.includes('firewall') || t.includes('nsg') || t.includes('bastion') || t.includes('gateway')) return 'firewall';
  if (t.includes('github')) return 'github';
  return 'azure';
}

export function createProductBadgeTexture(brand: VisualBrand, subtitle = ''): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Soft glossy Clay Tile rounded square backing
  const r = 46;
  ctx.clearRect(0, 0, 256, 256);
  ctx.save();
  ctx.shadowColor = 'rgba(6, 78, 59, 0.25)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;

  const bgGrad = ctx.createLinearGradient(0, 0, 256, 256);
  bgGrad.addColorStop(0, '#ffffff');
  bgGrad.addColorStop(1, '#f0fdf8');
  ctx.fillStyle = bgGrad;
  ctx.beginPath();
  ctx.roundRect(14, 14, 228, 228, r);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(16, 185, 129, 0.28)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(14, 14, 228, 228, r);
  ctx.stroke();

  // Draw Crisp Recognizable Product Emblem in Center
  ctx.save();
  if (brand === 'microsoft') {
    const s = 54;
    const gap = 10;
    const ox = 128 - s - gap / 2;
    const oy = 114 - s - gap / 2;
    const colors = [
      [0, 0, '#F25022'],
      [1, 0, '#7FBA00'],
      [0, 1, '#00A4EF'],
      [1, 1, '#FFB900'],
    ] as const;
    colors.forEach(([cx, cy, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(ox + cx * (s + gap), oy + cy * (s + gap), s, s, 8);
      ctx.fill();
    });
  } else if (brand === 'windows') {
    const s = 54;
    const gap = 8;
    const ox = 128 - s - gap / 2;
    const oy = 114 - s - gap / 2;
    const shades = ['#38BDF8', '#0EA5E9', '#0284C7', '#0369A1'];
    [0, 1].forEach((cy) =>
      [0, 1].forEach((cx) => {
        ctx.fillStyle = shades[cy * 2 + cx];
        ctx.beginPath();
        ctx.roundRect(ox + cx * (s + gap), oy + cy * (s + gap), s, s, 9);
        ctx.fill();
      })
    );
  } else if (brand === 'teams') {
    ctx.fillStyle = '#6264A7';
    ctx.beginPath();
    ctx.arc(166, 86, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(142, 110, 48, 56, 16);
    ctx.fill();
    ctx.fillStyle = '#4F46E5';
    ctx.beginPath();
    ctx.roundRect(62, 76, 94, 94, 22);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(88, 102, 42, 12);
    ctx.fillRect(103, 102, 12, 46);
  } else if (brand === 'sharepoint') {
    ctx.fillStyle = '#0D9488';
    ctx.beginPath();
    ctx.arc(136, 92, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14B8A6';
    ctx.beginPath();
    ctx.arc(168, 134, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2DD4BF';
    ctx.beginPath();
    ctx.arc(124, 158, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F766E';
    ctx.beginPath();
    ctx.roundRect(58, 86, 76, 76, 16);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 46px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('S', 96, 126);
  } else if (brand === 'copilot') {
    const g1 = ctx.createLinearGradient(60, 60, 140, 175);
    g1.addColorStop(0, '#38BDF8');
    g1.addColorStop(1, '#10B981');
    ctx.fillStyle = g1;
    ctx.beginPath();
    ctx.roundRect(62, 66, 68, 108, 34);
    ctx.fill();
    const g2 = ctx.createLinearGradient(115, 66, 195, 175);
    g2.addColorStop(0, '#8B5CF6');
    g2.addColorStop(1, '#EC4899');
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.roundRect(124, 68, 68, 108, 34);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(98, 118, 11, 0, Math.PI * 2);
    ctx.arc(158, 118, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (brand === 'azure') {
    ctx.fillStyle = '#0EA5E9';
    ctx.beginPath();
    ctx.moveTo(120, 56);
    ctx.lineTo(62, 172);
    ctx.lineTo(106, 172);
    ctx.lineTo(142, 96);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0284C7';
    ctx.beginPath();
    ctx.moveTo(132, 74);
    ctx.lineTo(104, 142);
    ctx.lineTo(160, 142);
    ctx.lineTo(116, 182);
    ctx.lineTo(194, 182);
    ctx.closePath();
    ctx.fill();
  } else if (brand === 'onedrive') {
    ctx.fillStyle = '#0284C7';
    ctx.beginPath();
    ctx.arc(110, 118, 38, 0, Math.PI * 2);
    ctx.arc(154, 126, 32, 0, Math.PI * 2);
    ctx.roundRect(74, 118, 112, 42, 20);
    ctx.fill();
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(138, 134, 30, 0, Math.PI * 2);
    ctx.roundRect(88, 132, 96, 34, 16);
    ctx.fill();
  } else if (brand === 'exchange') {
    ctx.fillStyle = '#0284C7';
    ctx.beginPath();
    ctx.roundRect(66, 74, 124, 96, 18);
    ctx.fill();
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(76, 90);
    ctx.lineTo(128, 130);
    ctx.lineTo(180, 90);
    ctx.stroke();
  } else if (brand === 'defender' || brand === 'sentinel' || brand === 'firewall') {
    ctx.fillStyle = brand === 'firewall' ? '#EA580C' : brand === 'sentinel' ? '#0F172A' : '#0284C7';
    ctx.beginPath();
    ctx.moveTo(128, 56);
    ctx.lineTo(186, 80);
    ctx.lineTo(186, 132);
    ctx.quadraticCurveTo(186, 174, 128, 190);
    ctx.quadraticCurveTo(70, 174, 70, 132);
    ctx.lineTo(70, 80);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(100, 124);
    ctx.lineTo(120, 144);
    ctx.lineTo(158, 102);
    ctx.stroke();
  } else if (brand === 'sql') {
    [154, 124, 94].forEach((cy, idx) => {
      ctx.fillStyle = idx === 2 ? '#38BDF8' : idx === 1 ? '#0EA5E9' : '#0284C7';
      ctx.beginPath();
      ctx.roundRect(74, cy - 12, 108, 28, 14);
      ctx.fill();
    });
  } else {
    // Fabric / Intune / KeyVault / Entra stylized hexagonal jewel
    ctx.fillStyle = brand === 'keyvault' ? '#F59E0B' : brand === 'fabric' ? '#10B981' : '#0EA5E9';
    ctx.beginPath();
    ctx.moveTo(128, 58);
    ctx.lineTo(188, 122);
    ctx.lineTo(128, 184);
    ctx.lineTo(68, 122);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(128, 122, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Crisp pill caption at bottom of the tile
  const caption = (subtitle || brand).toUpperCase().slice(0, 12);
  ctx.fillStyle = '#065F46';
  ctx.font = 'bold 24px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(caption, 128, 214);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds an accurate composite sculpted 3D Microsoft architectural node + branded badge sprite
 * so Academy scenes display real Server Racks, Storage Arrays, Cloud Domes, Security Core Shields,
 * and Optical Gateways rather than bare geometric primitives.
 */
export function buildRealisticMicrosoftNodeGroup(
  node: LessonNode3D,
  options: { isHighlighted: boolean; isFailed: boolean; xray: boolean }
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(...node.position);
  group.userData = { node };

  const primaryCol = new THREE.Color(options.isFailed ? '#f43f5e' : node.color);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: primaryCol,
    roughness: options.xray ? 0.14 : 0.3,
    metalness: 0.18,
    clearcoat: 0.72,
    clearcoatRoughness: 0.18,
    transparent: options.xray,
    opacity: options.xray ? 0.42 : 1,
    emissive: primaryCol,
    emissiveIntensity: options.isHighlighted ? 0.28 : 0.08,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: options.isHighlighted ? 0xfbbf24 : 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.55,
    emissive: options.isHighlighted ? 0xf59e0b : 0x000000,
    emissiveIntensity: options.isHighlighted ? 0.35 : 0,
  });

  const ledMat = new THREE.MeshBasicMaterial({
    color: options.isFailed ? 0xfb7185 : 0x34d399,
  });

  if (node.shape === 'box') {
    // Sculpted 3D Server / Workstation Blade Rack
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.76, 0.88), bodyMat);
    chassis.userData = { node };
    group.add(chassis);

    [-0.18, 0.02, 0.22].forEach((yOffset) => {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.92), trimMat);
      blade.position.y = yOffset;
      blade.userData = { node };
      group.add(blade);

      const led = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), ledMat);
      led.position.set(0.36, yOffset, 0.46);
      group.add(led);
    });
  } else if (node.shape === 'cylinder') {
    // Stacked 3-Tier Database / VM Cluster Platters
    [-0.28, 0, 0.28].forEach((yPos) => {
      const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.22, 28), bodyMat);
      platter.position.y = yPos;
      platter.userData = { node };
      group.add(platter);

      const sepRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.025, 10, 32), trimMat);
      sepRing.rotation.x = Math.PI / 2;
      sepRing.position.y = yPos + 0.11;
      group.add(sepRing);
    });
  } else if (node.shape === 'octahedron') {
    // Zero-Trust Security Core + Orbital Gimbal Shield
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), bodyMat);
    crystal.userData = { node };
    group.add(crystal);

    const gimbal = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.045, 14, 42), trimMat);
    gimbal.rotation.x = Math.PI / 3;
    gimbal.userData = { node };
    group.add(gimbal);

    const baseDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.12, 24), trimMat);
    baseDisk.position.y = -0.52;
    group.add(baseDisk);
  } else if (node.shape === 'torus') {
    // ExpressRoute / Front Door Optical Router Appliance
    const appliance = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.42, 24), bodyMat);
    appliance.userData = { node };
    group.add(appliance);

    const portal = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.06, 16, 42), trimMat);
    portal.rotation.x = Math.PI / 2.2;
    portal.userData = { node };
    group.add(portal);

    [-0.25, 0.25].forEach((xOff) => {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.44, 10), trimMat);
      ant.position.set(xOff, 0.36, -0.15);
      group.add(ant);
    });
  } else {
    // Sculpted 3D Volumetric Cloud Cluster + Glow Pod
    const cloudMat = new THREE.MeshPhysicalMaterial({
      color: options.isFailed ? 0xfda4af : 0xf0fdfa,
      emissive: primaryCol,
      emissiveIntensity: options.isHighlighted ? 0.35 : 0.18,
      roughness: 0.22,
      clearcoat: 0.85,
      transparent: options.xray,
      opacity: options.xray ? 0.48 : 0.96,
    });
    const puffs: [number, number, number, number][] = [
      [0, 0.1, 0, 0.48],
      [-0.36, -0.02, 0.08, 0.34],
      [0.38, -0.04, -0.06, 0.36],
      [0, 0.3, -0.1, 0.3],
    ];
    puffs.forEach(([x, y, z, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 20), cloudMat);
      puff.position.set(x, y, z);
      puff.userData = { node };
      group.add(puff);
    });
  }

  // Branded 3D Microsoft Product Medallion Sprite above the model
  const brand = infer3DBrand(`${node.label} ${node.subtitle}`);
  const badgeTex = createProductBadgeTexture(brand, node.label.split(' ')[0]);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: badgeTex,
      transparent: true,
      depthTest: false,
    })
  );
  sprite.scale.set(0.68, 0.68, 1);
  sprite.position.set(0, 0.86, 0);
  sprite.userData = { node };
  group.add(sprite);

  return group;
}
