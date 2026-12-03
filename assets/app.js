/* 音视频系统链路 · 模式标签切换 / 业务流程面板 / 拓扑流程逐段连接演示 */
(function () {
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var PULSE_SPEED = 110;      // 箭头飞行速度（px/秒）
  var MIN_DUR = 1.2;          // 单段最短飞行时间（秒）
  var MAX_DUR = 3;            // 单段最长飞行时间（秒）
  var STEP_PAUSE = 900;       // 无连线步骤的停留（毫秒）
  var EDGE_GAP = 250;         // 箭头到达后到下一步的间隔（毫秒）
  var HOLD_AFTER_DONE = 1500; // 单个流程播完后的停留（毫秒）
  var RESTART_GAP = 500;      // 清除连线后到下一段的间隔（毫秒）

  /* ---------- 模式标签切换 ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab-btn'));
  var panes = Array.prototype.slice.call(document.querySelectorAll('.mode-pane'));

  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = btn.getAttribute('data-target');
      tabs.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      panes.forEach(function (p) {
        p.classList.toggle('active', p.id === target);
      });
    });
  });

  /* ---------- 业务流程定义 ----------
     variants：播放变体列表，依次循环播放（如：岗亭发起监控 → 值班室发起监控）
     每个变体 { label, nodes, badges, steps }；steps 每步 { e: [连线项], seq?: 顺序飞行 }
     连线项：{ id, rev?: 反向飞行, only?: 仅飞箭头不重复点亮（响应方向） } */
  var FLOWS = {
    'flow-cloud-intercom': {
      svg: 'svg-cloud', type: 'intercom',
      variants: [
        {
          label: '立柱发起 · 值班室接听',
          nodes: ['cn-pillar', 'cn-controller', 'cn-backend', 'cn-duty', 'cn-sig20', 'cn-dispatch', 'cn-plugin'],
          badges: [[980, 592], [870, 705], [1040, 51], [1000, 44], [1112, 167], [1017, 340], [900, 490], [675, 350], [985, 460]],
          steps: [
            { e: [{ id: 'ce-fx-lizhu' }] },
            { e: [{ id: 'ce-fx-ctrl-backend' }] },
            { e: [{ id: 'ce-fx-backend-duty' }] },
            { e: [{ id: 'ce-fx-duty-backend' }] },
            { e: [{ id: 'ce-http' }] },
            { e: [{ id: 'ce-mqtt' }] },
            { e: [{ id: 'ce-udp-plugin', rev: true }, { id: 'ce-udp-pillar', rev: true }] },
            { e: [{ id: 'ce-udp-plugin', only: true }, { id: 'ce-udp-pillar', only: true }] },
            { e: [
                { id: 'ce-mqtt', rev: true, only: true },
                { id: 'ce-http', rev: true, only: true },
                { id: 'ce-fx-backend-duty', only: true }
              ], seq: true }
          ]
        },
        {
          label: '控制机发起 · 值班室接听',
          nodes: ['cn-pillar', 'cn-controller', 'cn-backend', 'cn-duty', 'cn-sig20', 'cn-dispatch', 'cn-plugin'],
          badges: [[870, 705], [1040, 51], [1000, 44], [1112, 167], [1017, 340], [900, 490], [675, 350], [985, 460]],
          steps: [
            { e: [{ id: 'ce-fx-ctrl-backend' }] },
            { e: [{ id: 'ce-fx-backend-duty' }] },
            { e: [{ id: 'ce-fx-duty-backend' }] },
            { e: [{ id: 'ce-http' }] },
            { e: [{ id: 'ce-mqtt' }] },
            { e: [{ id: 'ce-udp-plugin', rev: true }, { id: 'ce-udp-pillar', rev: true }] },
            { e: [{ id: 'ce-udp-plugin', only: true }, { id: 'ce-udp-pillar', only: true }] },
            { e: [
                { id: 'ce-mqtt', rev: true, only: true },
                { id: 'ce-http', rev: true, only: true },
                { id: 'ce-fx-backend-duty', only: true }
              ], seq: true }
          ]
        },
        {
          label: '立柱发起 · 云托管接听',
          nodes: ['cn-pillar', 'cn-controller', 'cn-tuoguan-backend', 'cn-tuoguan', 'cn-sig20', 'cn-dispatch', 'cn-plugin'],
          badges: [[980, 592], [870, 705], [700, 65], [650, 58], [990, 167], [1017, 340], [900, 490], [675, 350], [985, 460]],
          steps: [
            { e: [{ id: 'ce-fx-lizhu' }] },
            { e: [{ id: 'ce-fx-ctrl-tuoguan-backend' }] },
            { e: [{ id: 'ce-fx-backend-tuoguan' }] },
            { e: [{ id: 'ce-fx-tuoguan-backend' }] },
            { e: [{ id: 'ce-http-tuoguan' }] },
            { e: [{ id: 'ce-mqtt' }] },
            { e: [{ id: 'ce-udp-plugin', rev: true }, { id: 'ce-udp-pillar', rev: true }] },
            { e: [{ id: 'ce-udp-plugin', only: true }, { id: 'ce-udp-pillar', only: true }] },
            { e: [
                { id: 'ce-mqtt', rev: true, only: true },
                { id: 'ce-http-tuoguan', rev: true, only: true },
                { id: 'ce-fx-backend-tuoguan', only: true }
              ], seq: true }
          ]
        },
        {
          label: '控制机发起 · 云托管接听',
          nodes: ['cn-pillar', 'cn-controller', 'cn-tuoguan-backend', 'cn-tuoguan', 'cn-sig20', 'cn-dispatch', 'cn-plugin'],
          badges: [[870, 705], [700, 65], [650, 58], [990, 167], [1017, 340], [900, 490], [675, 350], [985, 460]],
          steps: [
            { e: [{ id: 'ce-fx-ctrl-tuoguan-backend' }] },
            { e: [{ id: 'ce-fx-backend-tuoguan' }] },
            { e: [{ id: 'ce-fx-tuoguan-backend' }] },
            { e: [{ id: 'ce-http-tuoguan' }] },
            { e: [{ id: 'ce-mqtt' }] },
            { e: [{ id: 'ce-udp-plugin', rev: true }, { id: 'ce-udp-pillar', rev: true }] },
            { e: [{ id: 'ce-udp-plugin', only: true }, { id: 'ce-udp-pillar', only: true }] },
            { e: [
                { id: 'ce-mqtt', rev: true, only: true },
                { id: 'ce-http-tuoguan', rev: true, only: true },
                { id: 'ce-fx-backend-tuoguan', only: true }
              ], seq: true }
          ]
        }
      ]
    },
    'flow-cloud-monitor': {
      svg: 'svg-cloud', type: 'monitor',
      variants: [
        {
          label: '岗亭发起 · 调度到超眸',
          nodes: ['cn-booth', 'cn-backend', 'cn-sig20', 'cn-dispatch', 'cn-chaomou', 'cn-plugin'],
          badges: [[36, 110], [1112, 167], [1017, 340], [660, 501], [546, 560], [985, 460]],
          steps: [
            { e: [{ id: 'ce-fx-booth-backend' }] },
            { e: [{ id: 'ce-http' }] },
            { e: [{ id: 'ce-mqtt' }] },
            { e: [{ id: 'ce-udp-chaomou', rev: true }, { id: 'ce-udp-plugin', rev: true }] },
            { e: [{ id: 'ce-udp-chaomou', only: true }, { id: 'ce-udp-plugin', only: true }] },
            { e: [
                { id: 'ce-mqtt', rev: true, only: true },
                { id: 'ce-http', rev: true, only: true },
                { id: 'ce-fx-booth-backend', rev: true, only: true }
              ], seq: true }
          ]
        },
        {
          label: '岗亭发起 · 调度到控制机',
          nodes: ['cn-booth', 'cn-backend', 'cn-sig20', 'cn-dispatch', 'cn-controller', 'cn-ipc', 'cn-plugin'],
          badges: [[36, 110], [1112, 167], [1017, 340], [840, 490], [513, 760], [836, 560], [985, 460]],
          steps: [
            { e: [{ id: 'ce-fx-booth-backend' }] },
            { e: [{ id: 'ce-http' }] },
            { e: [{ id: 'ce-mqtt' }] },
            { e: [{ id: 'ce-udp-controller', rev: true }, { id: 'ce-udp-plugin', rev: true }] },
            { e: [{ id: 'ce-rtsp', rev: true }, { id: 'ce-rtsp', only: true }], seq: true },
            { e: [{ id: 'ce-udp-controller', only: true }, { id: 'ce-udp-plugin', only: true }] },
            { e: [
                { id: 'ce-mqtt', rev: true, only: true },
                { id: 'ce-http', rev: true, only: true },
                { id: 'ce-fx-booth-backend', rev: true, only: true }
              ], seq: true }
          ]
        },
        {
          label: '值班室发起 · 调度到超眸',
          nodes: ['cn-duty', 'cn-backend', 'cn-sig20', 'cn-dispatch', 'cn-chaomou', 'cn-plugin'],
          badges: [[300, 44], [1112, 167], [1017, 340], [660, 501], [546, 560], [985, 460]],
          steps: [
            { e: [{ id: 'ce-fx-duty-backend' }] },
            { e: [{ id: 'ce-http' }] },
            { e: [{ id: 'ce-mqtt' }] },
            { e: [{ id: 'ce-udp-chaomou', rev: true }, { id: 'ce-udp-plugin', rev: true }] },
            { e: [{ id: 'ce-udp-chaomou', only: true }, { id: 'ce-udp-plugin', only: true }] },
            { e: [
                { id: 'ce-mqtt', rev: true, only: true },
                { id: 'ce-http', rev: true, only: true },
                { id: 'ce-fx-duty-backend', rev: true, only: true }
              ], seq: true }
          ]
        },
        {
          label: '值班室发起 · 调度到控制机',
          nodes: ['cn-duty', 'cn-backend', 'cn-sig20', 'cn-dispatch', 'cn-controller', 'cn-ipc', 'cn-plugin'],
          badges: [[300, 44], [1112, 167], [1017, 340], [840, 490], [513, 760], [836, 560], [985, 460]],
          steps: [
            { e: [{ id: 'ce-fx-duty-backend' }] },
            { e: [{ id: 'ce-http' }] },
            { e: [{ id: 'ce-mqtt' }] },
            { e: [{ id: 'ce-udp-controller', rev: true }, { id: 'ce-udp-plugin', rev: true }] },
            { e: [{ id: 'ce-rtsp', rev: true }, { id: 'ce-rtsp', only: true }], seq: true },
            { e: [{ id: 'ce-udp-controller', only: true }, { id: 'ce-udp-plugin', only: true }] },
            { e: [
                { id: 'ce-mqtt', rev: true, only: true },
                { id: 'ce-http', rev: true, only: true },
                { id: 'ce-fx-duty-backend', rev: true, only: true }
              ], seq: true }
          ]
        },
        {
          label: '云托管发起 · 调度到超眸',
          nodes: ['cn-tuoguan', 'cn-tuoguan-backend', 'cn-sig20', 'cn-dispatch', 'cn-chaomou', 'cn-plugin'],
          badges: [[22, 140], [990, 167], [1017, 340], [660, 501], [546, 560], [985, 460]],
          steps: [
            { e: [{ id: 'ce-fx-tuoguan-backend' }] },
            { e: [{ id: 'ce-http-tuoguan' }] },
            { e: [{ id: 'ce-mqtt' }] },
            { e: [{ id: 'ce-udp-chaomou', rev: true }, { id: 'ce-udp-plugin', rev: true }] },
            { e: [{ id: 'ce-udp-chaomou', only: true }, { id: 'ce-udp-plugin', only: true }] },
            { e: [
                { id: 'ce-mqtt', rev: true, only: true },
                { id: 'ce-http-tuoguan', rev: true, only: true },
                { id: 'ce-fx-tuoguan-backend', rev: true, only: true }
              ], seq: true }
          ]
        },
        {
          label: '云托管发起 · 调度到控制机',
          nodes: ['cn-tuoguan', 'cn-tuoguan-backend', 'cn-sig20', 'cn-dispatch', 'cn-controller', 'cn-ipc', 'cn-plugin'],
          badges: [[22, 140], [990, 167], [1017, 340], [840, 490], [513, 760], [836, 560], [985, 460]],
          steps: [
            { e: [{ id: 'ce-fx-tuoguan-backend' }] },
            { e: [{ id: 'ce-http-tuoguan' }] },
            { e: [{ id: 'ce-mqtt' }] },
            { e: [{ id: 'ce-udp-controller', rev: true }, { id: 'ce-udp-plugin', rev: true }] },
            { e: [{ id: 'ce-rtsp', rev: true }, { id: 'ce-rtsp', only: true }], seq: true },
            { e: [{ id: 'ce-udp-controller', only: true }, { id: 'ce-udp-plugin', only: true }] },
            { e: [
                { id: 'ce-mqtt', rev: true, only: true },
                { id: 'ce-http-tuoguan', rev: true, only: true },
                { id: 'ce-fx-tuoguan-backend', rev: true, only: true }
              ], seq: true }
          ]
        }
      ]
    },
    'flow-jielink-intercom': {
      svg: 'svg-jielink', type: 'intercom',
      variants: [
        {
          label: '立柱发起对讲',
          nodes: ['jn-pillar', 'jn-controller', 'jn-booth', 'jn-gateway', 'jn-plugin'],
          badges: [[940, 545], [820, 690], [600, 303], [860, 470], [640, 245], [560, 306]],
          steps: [
            { e: [{ id: 'je-fx-lizhu' }] },
            { e: [{ id: 'je-fx-ctrl-booth' }] },
            { e: [{ id: 'je-http' }] },
            { e: [{ id: 'je-udp-plugin', rev: true }, { id: 'je-udp-pillar', rev: true }] },
            { e: [{ id: 'je-udp-plugin', only: true }, { id: 'je-udp-pillar', only: true }] },
            { e: [{ id: 'je-http', rev: true, only: true }] }
          ]
        },
        {
          label: '控制机发起对讲',
          nodes: ['jn-controller', 'jn-booth', 'jn-gateway', 'jn-plugin'],
          badges: [[820, 690], [600, 303], [860, 470], [640, 245], [560, 306]],
          steps: [
            { e: [{ id: 'je-fx-ctrl-booth' }] },
            { e: [{ id: 'je-http' }] },
            { e: [{ id: 'je-udp-controller', rev: true }, { id: 'je-udp-plugin', rev: true }] },
            { e: [{ id: 'je-udp-controller', only: true }, { id: 'je-udp-plugin', only: true }] },
            { e: [{ id: 'je-http', rev: true, only: true }] }
          ]
        },
        {
          label: '立柱发起 · 云托管接听',
          nodes: ['jn-pillar', 'jn-controller', 'jn-tuoguan', 'jn-tuoguan-backend', 'jn-sig20', 'jn-dispatch', 'jn-gateway', 'jn-plugin'],
          badges: [[940, 545], [810, 690], [370, 85], [792, 85], [1038, 85], [1000, 135], [957, 470], [1000, 503], [1000, 237], [450, 100]],
          steps: [
            { e: [{ id: 'je-fx-lizhu' }] },
            { e: [{ id: 'je-fx-ctrl-tuoguan' }] },
            { e: [{ id: 'je-fx-tuoguan-backend' }] },
            { e: [{ id: 'je-http-tuoguan' }] },
            { e: [{ id: 'je-mqtt' }] },
            { e: [{ id: 'je-udp-dispatch-gateway' }, { id: 'je-udp-dispatch-plugin' }] },
            { e: [{ id: 'je-udp-pillar', rev: true }] },
            { e: [{ id: 'je-udp-pillar', only: true }] },
            { e: [{ id: 'je-udp-dispatch-gateway', rev: true, only: true }, { id: 'je-udp-dispatch-plugin', rev: true, only: true }] },
            { e: [
                { id: 'je-mqtt', rev: true, only: true },
                { id: 'je-http-tuoguan', rev: true, only: true },
                { id: 'je-fx-backend-tuoguan', only: true }
              ], seq: true }
          ]
        },
        {
          label: '控制机发起 · 云托管接听',
          nodes: ['jn-controller', 'jn-tuoguan', 'jn-tuoguan-backend', 'jn-sig20', 'jn-dispatch', 'jn-gateway', 'jn-plugin'],
          badges: [[810, 690], [370, 85], [792, 85], [1038, 85], [1000, 135], [790, 430], [790, 530], [1000, 237], [450, 100]],
          steps: [
            { e: [{ id: 'je-fx-ctrl-tuoguan' }] },
            { e: [{ id: 'je-fx-tuoguan-backend' }] },
            { e: [{ id: 'je-http-tuoguan' }] },
            { e: [{ id: 'je-mqtt' }] },
            { e: [{ id: 'je-udp-dispatch-gateway' }, { id: 'je-udp-dispatch-plugin' }] },
            { e: [{ id: 'je-udp-controller', rev: true }] },
            { e: [{ id: 'je-udp-controller', only: true }] },
            { e: [{ id: 'je-udp-dispatch-gateway', rev: true, only: true }, { id: 'je-udp-dispatch-plugin', rev: true, only: true }] },
            { e: [
                { id: 'je-mqtt', rev: true, only: true },
                { id: 'je-http-tuoguan', rev: true, only: true },
                { id: 'je-fx-backend-tuoguan', only: true }
              ], seq: true }
          ]
        }
      ]
    },
    'flow-jielink-monitor': {
      svg: 'svg-jielink', type: 'monitor',
      variants: [
        {
          label: '岗亭发起监控',
          nodes: ['jn-booth', 'jn-gateway', 'jn-ipc', 'jn-plugin'],
          badges: [[600, 303], [700, 470], [740, 258], [560, 306]],
          steps: [
            { e: [{ id: 'je-http' }] },
            { e: [{ id: 'je-rtsp', rev: true }, { id: 'je-udp-plugin', rev: true }] },
            { e: [{ id: 'je-udp-plugin', only: true }] },
            { e: [{ id: 'je-http', rev: true, only: true }] }
          ]
        },
        {
          label: '云托管发起监控',
          nodes: ['jn-tuoguan', 'jn-tuoguan-backend', 'jn-sig20', 'jn-dispatch', 'jn-gateway', 'jn-ipc', 'jn-plugin'],
          badges: [[370, 85], [792, 85], [1038, 85], [1000, 135], [660, 408], [1000, 237], [450, 100]],
          steps: [
            { e: [{ id: 'je-fx-tuoguan-backend' }] },
            { e: [{ id: 'je-http-tuoguan' }] },
            { e: [{ id: 'je-mqtt' }] },
            { e: [{ id: 'je-udp-dispatch-gateway' }, { id: 'je-udp-dispatch-plugin' }] },
            { e: [{ id: 'je-rtsp', rev: true }] },
            { e: [{ id: 'je-udp-dispatch-gateway', rev: true, only: true }, { id: 'je-udp-dispatch-plugin', rev: true, only: true }] },
            { e: [
                { id: 'je-mqtt', rev: true, only: true },
                { id: 'je-http-tuoguan', rev: true, only: true },
                { id: 'je-fx-backend-tuoguan', only: true }
              ], seq: true }
          ]
        }
      ]
    },
    'flow-cloud-config': {
      svg: 'svg-cloud', type: 'config',
      variants: [
        {
          label: '云停车 · 对讲参数下发',
          nodes: ['cn-ops', 'cn-controller', 'cn-chaomou', 'cn-pillar'],
          badges: [[270, 740], [980, 655]],
          steps: [
            { e: [{ id: 'ce-cfg-ops-controller' }, { id: 'ce-cfg-ops-chaomou' }] },
            { e: [{ id: 'ce-cfg-pillar' }] }
          ]
        }
      ]
    },
    'flow-jielink-config': {
      svg: 'svg-jielink', type: 'config',
      variants: [
        {
          label: 'Jielink · 对讲参数下发',
          nodes: ['jn-ops', 'jn-controller', 'jn-gateway', 'jn-pillar'],
          badges: [[270, 640], [940, 605]],
          steps: [
            { e: [{ id: 'je-cfg-ops-controller' }, { id: 'je-cfg-ops-gateway' }] },
            { e: [{ id: 'je-cfg-pillar' }] }
          ]
        }
      ]
    }
  };

  var flowGeneration = 0;

  function removeEls(svg, selector) {
    Array.prototype.forEach.call(svg.querySelectorAll(selector), function (el) {
      if (el.parentNode) el.parentNode.removeChild(el);
    });
  }

  function clearLines(svg) {
    Array.prototype.forEach.call(svg.querySelectorAll('path.lit'), function (el) {
      el.classList.remove('lit', 'rev');
    });
    removeEls(svg, '.flow-badge, .flow-pulse, .flow-variant');
  }

  function clearTopologyFlow(svg) {
    flowGeneration++;
    if (!svg) return;
    svg.classList.remove('flow-on', 'mflow');
    Array.prototype.forEach.call(svg.querySelectorAll('.lit'), function (el) {
      el.classList.remove('lit', 'rev');
    });
    removeEls(svg, '.flow-badge, .flow-pulse, .flow-variant');
  }

  function lightNodes(svg, ids) {
    Array.prototype.forEach.call(svg.querySelectorAll('g.node.lit'), function (el) {
      el.classList.remove('lit');
    });
    (ids || []).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.add('lit');
    });
  }

  function edgeDuration(edge) {
    var len = 60;
    try { len = edge.getTotalLength() || 60; } catch (e) { len = 60; }
    return Math.min(MAX_DUR, Math.max(MIN_DUR, len / PULSE_SPEED));
  }

  function addFlowBadge(svg, def, i, badges) {
    var pos = badges[i];
    if (!pos) return;
    var g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', 'flow-badge' + (def.type === 'monitor' ? ' m' : ''));
    var c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('cx', pos[0]);
    c.setAttribute('cy', pos[1]);
    c.setAttribute('r', '11');
    var t = document.createElementNS(SVG_NS, 'text');
    t.setAttribute('x', pos[0]);
    t.setAttribute('y', pos[1]);
    t.textContent = String(i + 1);
    g.appendChild(c);
    g.appendChild(t);
    svg.appendChild(g);
  }

  function showVariantLabel(svg, def, text) {
    removeEls(svg, '.flow-variant');
    var vb = (svg.viewBox && svg.viewBox.baseVal) ? svg.viewBox.baseVal : { width: 1280, height: 940 };
    var cx = vb.width / 2;
    var cy = vb.height - 16;
    var w = text.length * 14 + 36;
    var g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', 'flow-variant' + (def.type === 'monitor' ? ' m' : ''));
    var r = document.createElementNS(SVG_NS, 'rect');
    r.setAttribute('x', cx - w / 2);
    r.setAttribute('y', cy - 14);
    r.setAttribute('width', w);
    r.setAttribute('height', 28);
    r.setAttribute('rx', 14);
    var t = document.createElementNS(SVG_NS, 'text');
    t.setAttribute('x', cx);
    t.setAttribute('y', cy);
    t.textContent = text;
    g.appendChild(r);
    g.appendChild(t);
    svg.appendChild(g);
  }

  /* 反转路径数据（支持 M/L/Q），让反向飞行的箭头始终朝前进方向 */
  function reversePath(d) {
    var re = /([MLQ])([^MLQ]*)/g, m, cmds = [];
    while ((m = re.exec(d))) {
      cmds.push({ cmd: m[1], nums: m[2].trim().split(/[\s,]+/).map(Number) });
    }
    if (!cmds.length || cmds[0].cmd !== 'M') return d;
    var items = [], cur = [cmds[0].nums[0], cmds[0].nums[1]];
    for (var i = 1; i < cmds.length; i++) {
      var c = cmds[i];
      if (c.cmd === 'L') {
        items.push({ type: 'L', from: cur, to: [c.nums[0], c.nums[1]] });
        cur = [c.nums[0], c.nums[1]];
      } else if (c.cmd === 'Q') {
        items.push({ type: 'Q', from: cur, ctrl: [c.nums[0], c.nums[1]], to: [c.nums[2], c.nums[3]] });
        cur = [c.nums[2], c.nums[3]];
      }
    }
    if (!items.length) return d;
    var out = 'M' + items[items.length - 1].to[0] + ',' + items[items.length - 1].to[1];
    for (var j = items.length - 1; j >= 0; j--) {
      var it = items[j];
      out += it.type === 'L'
        ? ' L' + it.from[0] + ',' + it.from[1]
        : ' Q' + it.ctrl[0] + ',' + it.ctrl[1] + ' ' + it.from[0] + ',' + it.from[1];
    }
    return out;
  }

  /* 用 requestAnimationFrame 驱动箭头沿路径飞行
     （不依赖 SMIL 时钟：SMIL 的 begin 相对文档就绪时间，部署环境加载慢时会与 JS 定时器错位，
       导致箭头飞到一半被移除；rAF 与 JS 同一时钟，任何环境都稳定） */
  function launchPulse(svg, def, edgeId, rev) {
    var edge = document.getElementById(edgeId);
    if (!edge) return 0;
    var dur = edgeDuration(edge);
    var track = edge;
    var probe = null;
    if (rev) {
      probe = document.createElementNS(SVG_NS, 'path');
      probe.setAttribute('d', reversePath(edge.getAttribute('d')));
      probe.setAttribute('fill', 'none');
      probe.setAttribute('stroke', 'none');
      svg.appendChild(probe);
      track = probe;
    }
    var total = 60;
    try { total = track.getTotalLength() || 60; } catch (e) { total = 60; }

    var pulse = document.createElementNS(SVG_NS, 'path');
    pulse.setAttribute('d', 'M-16,-2.5 L-5,-2.5 L-5,-7 L10,0 L-5,7 L-5,2.5 L-16,2.5 Z');
    pulse.setAttribute('class', 'flow-pulse' + (def.type === 'monitor' ? ' m' : ''));
    var p0 = track.getPointAtLength(0);
    pulse.setAttribute('transform', 'translate(' + p0.x + ',' + p0.y + ')');
    svg.appendChild(pulse);

    var gen = flowGeneration;
    var start = null;
    function cleanup() {
      if (probe && probe.parentNode) probe.parentNode.removeChild(probe);
      if (pulse.parentNode) pulse.parentNode.removeChild(pulse);
    }
    function frame(now) {
      if (gen !== flowGeneration || !pulse.parentNode) { cleanup(); return; }
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / (dur * 1000));
      var dist = t * total;
      var pt = track.getPointAtLength(dist);
      var pt2 = track.getPointAtLength(Math.min(total, dist + 1));
      var ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;
      pulse.setAttribute('transform',
        'translate(' + pt.x.toFixed(1) + ',' + pt.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')');
      if (t < 1) { window.requestAnimationFrame(frame); } else { cleanup(); }
    }
    window.requestAnimationFrame(frame);
    return dur;
  }

  function activateItem(svg, def, it) {
    var edge = document.getElementById(it.id);
    if (!edge) return 0;
    if (!it.only) edge.classList.add('lit');
    return launchPulse(svg, def, it.id, !!it.rev);
  }

  /* 单个变体循环播放：逐段连接，播完清线后从头再来（由变体 chips 选择） */
  function playVariantLoop(def, svg, gen, v) {
    if (gen !== flowGeneration) return;
    var variant = def.variants[v];
    lightNodes(svg, variant.nodes);
    showVariantLabel(svg, def, variant.label);
    var i = 0;
    function next() {
      if (gen !== flowGeneration) return;
      if (i >= variant.steps.length) {
        setTimeout(function () {
          if (gen !== flowGeneration) return;
          clearLines(svg);
          setTimeout(function () {
            if (gen === flowGeneration) playVariantLoop(def, svg, gen, v);
          }, RESTART_GAP);
        }, HOLD_AFTER_DONE);
        return;
      }
      addFlowBadge(svg, def, i, variant.badges);
      var step = variant.steps[i] || {};
      var items = step.e || [];
      if (!items.length) {
        setTimeout(function () {
          if (gen === flowGeneration) { i++; next(); }
        }, STEP_PAUSE);
        return;
      }
      if (step.seq) {
        /* 顺序飞行：一段到达后下一段再飞（响应按原路逐段返回） */
        var k = 0;
        (function flySeq() {
          if (gen !== flowGeneration) return;
          if (k >= items.length) {
            setTimeout(function () {
              if (gen === flowGeneration) { i++; next(); }
            }, EDGE_GAP);
            return;
          }
          var d = activateItem(svg, def, items[k]);
          k++;
          setTimeout(flySeq, d * 1000 + 60);
        })();
      } else {
        var maxDur = 0;
        items.forEach(function (it) {
          var d = activateItem(svg, def, it);
          if (d > maxDur) maxDur = d;
        });
        setTimeout(function () {
          if (gen === flowGeneration) { i++; next(); }
        }, maxDur * 1000 + EDGE_GAP);
      }
    }
    next();
  }

  /* ---------- 变体选择 chips：选中后只播放该变体 ---------- */
  function markActiveChip(flowId, v) {
    var panel = document.getElementById(flowId);
    if (!panel) return;
    var chips = panel.querySelectorAll('.variant-switch .v-chip');
    Array.prototype.forEach.call(chips, function (c, i) {
      c.classList.toggle('active', i === v);
    });
  }

  function buildVariantChips(flowId, def) {
    var panel = document.getElementById(flowId);
    if (!panel) return;
    var holder = panel.querySelector('.variant-switch');
    if (!holder) return;
    holder.innerHTML = '';
    if (def.variants.length <= 1) return;
    def.variants.forEach(function (variant, idx) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'v-chip' + (idx === 0 ? ' active' : '');
      chip.textContent = variant.label;
      chip.addEventListener('click', function () {
        startFlowVariant(flowId, idx);
      });
      holder.appendChild(chip);
    });
  }

  function startFlowVariant(flowId, v) {
    var def = FLOWS[flowId];
    if (!def) return;
    var svg = document.getElementById(def.svg);
    if (!svg) return;
    clearTopologyFlow(svg);
    var gen = flowGeneration;
    svg.classList.add('flow-on');
    if (def.type === 'monitor') svg.classList.add('mflow');
    markActiveChip(flowId, v);
    playVariantLoop(def, svg, gen, v);
  }

  function showTopologyFlow(flowId) {
    var def = FLOWS[flowId];
    if (!def) return;
    buildVariantChips(flowId, def);
    startFlowVariant(flowId, 0);
  }

  /* ---------- 业务流程按钮：对讲呼叫 / 监控（各模式独立，再次点击可收起） ---------- */
  var flowBtns = Array.prototype.slice.call(document.querySelectorAll('.flow-btn'));
  flowBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var pane = btn.closest('.mode-pane');
      var wasActive = btn.classList.contains('active');
      var svg = pane.querySelector('svg');
      Array.prototype.forEach.call(pane.querySelectorAll('.flow-btn'), function (b) {
        b.classList.remove('active');
      });
      Array.prototype.forEach.call(pane.querySelectorAll('.flow-panel'), function (p) {
        p.classList.remove('show');
      });
      clearTopologyFlow(svg);
      if (!wasActive) {
        var flowId = btn.getAttribute('data-flow');
        btn.classList.add('active');
        var panel = document.getElementById(flowId);
        if (panel) panel.classList.add('show');
        showTopologyFlow(flowId);
      }
    });
  });
})();
