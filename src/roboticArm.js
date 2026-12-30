/**
 * Lazy-loaded Interactive 6-DOF Robotic Arm Isometric Kinematic Visualizer.
 * Illustrative model only — does not connect to or control physical hardware.
 */
export function mountRoboticArmSimulator(container) {
  if (!container) return () => {};

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const defaults = {
    j1: 25,
    j2: -22,
    j3: 48,
    j4: -20,
    j5: 15,
    j6: 60,
    view: 38
  };

  const state = { ...defaults, demo: false };
  let rafId = null;
  let t = 0;
  let isVisible = true;
  const logicalW = 520;
  const logicalH = 320;

  container.innerHTML = `
    <div class="arm-sim-wrap">
      <div class="arm-sim-header">
        <span class="arm-sim-badge">ILLUSTRATIVE 6-DOF KINEMATIC MODEL · NO PHYSICAL HARDWARE LINK</span>
        <div class="arm-sim-btn-group">
          <button type="button" class="arm-ctrl-btn" data-arm-action="demo" aria-pressed="false">${reducedMotion ? 'Static Mode' : 'Demo Sweep'}</button>
          <button type="button" class="arm-ctrl-btn" data-arm-action="reset">Reset</button>
        </div>
      </div>

      <div class="arm-sim-stage">
        <canvas class="arm-canvas" width="520" height="320" aria-label="Interactive 6-DOF robotic arm isometric visualization"></canvas>
        <div class="arm-readout" aria-live="polite"></div>
      </div>

      <div class="arm-sliders-grid">
        <label class="arm-slider-row"><span>J1 Base Yaw</span><input type="range" min="-150" max="150" value="${state.j1}" data-joint="j1" /><output>${state.j1}°</output></label>
        <label class="arm-slider-row"><span>J2 Shoulder</span><input type="range" min="-60" max="60" value="${state.j2}" data-joint="j2" /><output>${state.j2}°</output></label>
        <label class="arm-slider-row"><span>J3 Elbow</span><input type="range" min="-90" max="90" value="${state.j3}" data-joint="j3" /><output>${state.j3}°</output></label>
        <label class="arm-slider-row"><span>J4 Wrist Pitch</span><input type="range" min="-90" max="90" value="${state.j4}" data-joint="j4" /><output>${state.j4}°</output></label>
        <label class="arm-slider-row"><span>J5 Wrist Roll</span><input type="range" min="-180" max="180" value="${state.j5}" data-joint="j5" /><output>${state.j5}°</output></label>
        <label class="arm-slider-row"><span>J6 Gripper</span><input type="range" min="0" max="100" value="${state.j6}" data-joint="j6" /><output>${state.j6}%</output></label>
        <label class="arm-slider-row arm-slider-wide"><span>Camera Orbit</span><input type="range" min="-180" max="180" value="${state.view}" data-joint="view" /><output>${state.view}°</output></label>
      </div>
    </div>
  `;

  const canvas = container.querySelector('.arm-canvas');
  const ctx = canvas.getContext('2d');
  const readout = container.querySelector('.arm-readout');
  const demoBtn = container.querySelector('[data-arm-action="demo"]');
  const resetBtn = container.querySelector('[data-arm-action="reset"]');
  const sliders = [...container.querySelectorAll('input[data-joint]')];

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();

  function deg(d) {
    return (d * Math.PI) / 180;
  }

  function project(p) {
    const camYaw = deg(state.view);
    const pitch = deg(24);
    const x1 = p.x * Math.cos(camYaw) - p.z * Math.sin(camYaw);
    const z1 = p.x * Math.sin(camYaw) + p.z * Math.cos(camYaw);
    const y2 = p.y * Math.cos(pitch) - z1 * Math.sin(pitch);
    const scale = 1.05;
    return {
      sx: logicalW / 2 + x1 * scale,
      sy: logicalH * 0.78 - y2 * scale
    };
  }

  function computeJoints() {
    const baseYaw = deg(state.j1);
    const l1 = 42;
    const l2 = 92;
    const l3 = 78;
    const l4 = 42;

    const p0 = { x: 0, y: 0, z: 0 };
    const p1 = { x: 0, y: l1, z: 0 };

    const a2 = deg(90 + state.j2);
    const r2 = l2 * Math.cos(a2);
    const p2 = {
      x: r2 * Math.cos(baseYaw),
      y: p1.y + l2 * Math.sin(a2),
      z: r2 * Math.sin(baseYaw)
    };

    const a3 = deg(90 + state.j2 + state.j3);
    const r3 = l3 * Math.cos(a3);
    const p3 = {
      x: p2.x + r3 * Math.cos(baseYaw),
      y: p2.y + l3 * Math.sin(a3),
      z: p2.z + r3 * Math.sin(baseYaw)
    };

    const a4 = deg(90 + state.j2 + state.j3 + state.j4);
    const r4 = l4 * Math.cos(a4);
    const p4 = {
      x: p3.x + r4 * Math.cos(baseYaw),
      y: p3.y + l4 * Math.sin(a4),
      z: p3.z + r4 * Math.sin(baseYaw)
    };

    return [p0, p1, p2, p3, p4];
  }

  function draw() {
    ctx.clearRect(0, 0, logicalW, logicalH);

    // Subtle isometric reference grid
    ctx.strokeStyle = '#dfe3e8';
    ctx.lineWidth = 1;
    for (let g = -120; g <= 120; g += 40) {
      const a = project({ x: g, y: 0, z: -120 });
      const b = project({ x: g, y: 0, z: 120 });
      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.lineTo(b.sx, b.sy);
      ctx.stroke();

      const c = project({ x: -120, y: 0, z: g });
      const d = project({ x: 120, y: 0, z: g });
      ctx.beginPath();
      ctx.moveTo(c.sx, c.sy);
      ctx.lineTo(d.sx, d.sy);
      ctx.stroke();
    }

    const pts = computeJoints();
    const sPts = pts.map(project);

    // Base pedestal
    ctx.fillStyle = '#151719';
    ctx.beginPath();
    ctx.ellipse(sPts[0].sx, sPts[0].sy, 26, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Links
    const widths = [12, 10, 8, 6];
    for (let i = 0; i < sPts.length - 1; i++) {
      ctx.strokeStyle = i === 1 ? '#3155df' : '#151719';
      ctx.lineWidth = widths[i];
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sPts[i].sx, sPts[i].sy);
      ctx.lineTo(sPts[i + 1].sx, sPts[i + 1].sy);
      ctx.stroke();
    }

    // Joints & labels
    const labels = ['J1', 'J2', 'J3', 'J4/J5', 'J6'];
    sPts.forEach((pt, idx) => {
      ctx.fillStyle = idx === 4 ? '#3155df' : '#ffffff';
      ctx.strokeStyle = '#151719';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pt.sx, pt.sy, idx === 4 ? 5 : 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#4a4f57';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText(labels[idx], pt.sx + 9, pt.sy - 6);
    });

    // Illustrative gripper jaws at J6
    const tip = sPts[4];
    const spread = 4 + (state.j6 / 100) * 12;
    const rollAngle = deg(state.j5) * 0.25;
    const dx = Math.cos(rollAngle) * spread;
    const dy = Math.sin(rollAngle) * spread;
    ctx.strokeStyle = '#3155df';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tip.sx - dx, tip.sy - dy);
    ctx.lineTo(tip.sx - dx - 6, tip.sy - dy - 10);
    ctx.moveTo(tip.sx + dx, tip.sy + dy);
    ctx.lineTo(tip.sx + dx + 6, tip.sy + dy - 10);
    ctx.stroke();

    if (readout) {
      readout.textContent = `PCA9685 Frame (Illustrative): J1:${state.j1}° J2:${state.j2}° J3:${state.j3}° J4:${state.j4}° J5:${state.j5}° J6:${state.j6}%`;
    }
  }

  function syncSliders() {
    sliders.forEach((input) => {
      const k = input.dataset.joint;
      input.value = String(state[k]);
      const out = input.nextElementSibling;
      if (out) out.textContent = k === 'j6' ? `${state[k]}%` : `${state[k]}°`;
    });
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function tick() {
    if (!state.demo || reducedMotion || !isVisible || document.hidden) {
      rafId = null;
      return;
    }
    t += 0.025;
    state.j1 = Math.round(Math.sin(t) * 65);
    state.j2 = Math.round(Math.cos(t * 0.8) * 28);
    state.j3 = Math.round(35 + Math.sin(t * 1.2) * 30);
    state.j6 = Math.round(50 + Math.sin(t * 2) * 40);
    syncSliders();
    draw();
    rafId = requestAnimationFrame(tick);
  }

  const visObserver =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            isVisible = entries[0]?.isIntersecting ?? true;
            if (isVisible && state.demo && !rafId && !reducedMotion && !document.hidden) {
              rafId = requestAnimationFrame(tick);
            } else if (!isVisible) {
              stopLoop();
            }
          },
          { threshold: 0.1 }
        )
      : null;
  if (visObserver) visObserver.observe(container);

  const onVisChange = () => {
    if (document.hidden) {
      stopLoop();
    } else if (isVisible && state.demo && !rafId && !reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }
  };
  document.addEventListener('visibilitychange', onVisChange);

  sliders.forEach((input) => {
    input.addEventListener('input', () => {
      state.demo = false;
      if (demoBtn) demoBtn.setAttribute('aria-pressed', 'false');
      state[input.dataset.joint] = parseInt(input.value, 10);
      syncSliders();
      draw();
    });
  });

  if (demoBtn) {
    if (reducedMotion) {
      demoBtn.disabled = true;
    } else {
      demoBtn.addEventListener('click', () => {
        state.demo = !state.demo;
        demoBtn.setAttribute('aria-pressed', String(state.demo));
        if (state.demo && !rafId) {
          rafId = requestAnimationFrame(tick);
        }
      });
    }
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.demo = false;
      if (demoBtn) demoBtn.setAttribute('aria-pressed', 'false');
      Object.assign(state, defaults);
      syncSliders();
      draw();
    });
  }

  draw();

  return () => {
    state.demo = false;
    stopLoop();
    visObserver?.disconnect();
    document.removeEventListener('visibilitychange', onVisChange);
  };
}
