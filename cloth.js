/* Bloomed by Niky · la prenda del centro del perchero se mueve como tela real (WebGL).
   El gancho queda fijo en el tubo; desde los hombros hacia abajo la tela gira, se balancea
   y ondula con luz y sombra. Si el equipo no tiene WebGL, se queda la foto normal. */
(function () {
  "use strict";
  var HOOK = 0.11; // parte de arriba de la foto que es el gancho (no se mueve)
  var VS = [
    "attribute vec2 a_uv;",
    "uniform float u_aspect, u_A, u_B, u_P, u_Q, u_t, u_amp, u_cw, u_ch, u_hook;",
    "varying vec2 v_uv; varying float v_light;",
    "void main(){",
    "  float u = a_uv.x, v = a_uv.y;",
    "  float f = smoothstep(u_hook, u_hook + 0.2, v);",
    "  float lag = v * v;",
    "  float th = f * (u_A + (u_B - u_A) * lag);",
    "  float ph = u * 8.0 + u_t * 1.9 + v * 5.0;",
    "  float rip = u_amp * f * v * sin(ph) * 0.035;",
    "  float x = u - 0.5, y = -v * u_aspect;",
    "  float xr = x * cos(th) - rip * sin(th);",
    "  float zr = x * sin(th) + rip * cos(th);",
    "  float sw = f * (u_P + (u_Q - u_P) * v);",
    "  float px = 0.0, py = -u_hook * u_aspect * 0.35;",
    "  float dx = xr - px, dy = y - py;",
    "  float xs = px + dx * cos(sw) - dy * sin(sw);",
    "  float ys = py + dx * sin(sw) + dy * cos(sw);",
    "  float sc = 3.4 / (3.4 - zr);",
    "  gl_Position = vec4(xs * sc / (u_cw * 0.5), 1.0 + 2.0 * ys * sc / u_ch, 0.0, 1.0);",
    "  v_uv = a_uv;",
    "  float shade = 0.84 + 0.16 * cos(th) - 0.22 * sin(th) * sign(x) * smoothstep(0.0, 0.5, abs(x));",
    "  v_light = clamp(shade + cos(ph) * u_amp * f * v * 0.16, 0.45, 1.12);",
    "}"].join("\n");
  var FS = [
    "precision mediump float;",
    "uniform sampler2D u_tex; varying vec2 v_uv; varying float v_light;",
    "void main(){ vec4 c = texture2D(u_tex, v_uv); gl_FragColor = vec4(c.rgb * v_light, c.a); }"].join("\n");

  window.BNCloth = function (host) {
    var cv = document.createElement("canvas"); cv.className = "cloth";
    var gl = cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: true });
    if (!gl) return null;
    function sh(t, src) { var s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return null;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    // malla de 36 x 56
    var NX = 36, NY = 56, uv = [], idx = [];
    for (var j = 0; j <= NY; j++) for (var i = 0; i <= NX; i++) uv.push(i / NX, j / NY);
    for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { var a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    var bu = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bu); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
    var bi = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, "a_uv"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ["u_aspect", "u_A", "u_B", "u_P", "u_Q", "u_t", "u_amp", "u_cw", "u_ch", "u_hook", "u_tex"].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(U.u_tex, 0); gl.uniform1f(U.u_hook, HOOK);
    host.appendChild(cv);

    var CW = 1.7, aspect = 1.2, ready = false, src = null;
    var st = { A: 0, vA: 0, B: 0, vB: 0, P: 0, vP: 0, Q: 0, vQ: 0, tA: 0, tP: 0, amp: 0.3, drag: false };
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function size() {
      var w = cv.clientWidth, h = cv.clientHeight, r = Math.min(2, window.devicePixelRatio || 1);
      if (!w || !h) return;
      if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
      gl.viewport(0, 0, cv.width, cv.height);
    }
    function load(url, done) {
      var im = new Image(); im.crossOrigin = "anonymous";
      im.onload = function () {
        if (src !== url) return;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); } catch (e) { return; }
        aspect = im.naturalHeight / im.naturalWidth;
        cv.style.setProperty("--ar", aspect);
        ready = true; done && done();
      };
      im.src = url;
    }
    var t0 = performance.now(), last = t0;
    function frame(now) {
      var dt = Math.max(0, Math.min(40, now - last)) / 16.67; last = now;
      var t = (now - t0) / 1000;
      // objetivo: en reposo respira suave; arrastrando sigue al dedo
      var idleA = reduce ? 0 : Math.sin(t * 0.55) * 0.035, idleP = reduce ? 0 : Math.sin(t * 0.8 + 1) * 0.006;
      var tA = st.drag ? st.tA : idleA, tP = st.drag ? st.tP : idleP;
      st.vA += ((tA - st.A) * 0.05 - st.vA * 0.13) * dt; st.A += st.vA * dt;
      st.vB += ((st.A - st.B) * 0.035 - st.vB * 0.09) * dt; st.B += st.vB * dt; // la parte de abajo llega tarde
      st.vP += ((tP - st.P) * 0.04 - st.vP * 0.08) * dt; st.P += st.vP * dt;
      st.vQ += ((st.P - st.Q) * 0.03 - st.vQ * 0.07) * dt; st.Q += st.vQ * dt;
      // límites de seguridad (si algo se sale, vuelve a reposo)
      function lim(k, m) { if (!isFinite(st[k]) || Math.abs(st[k]) > m) { st[k] = 0; st["v" + k] = 0; } }
      lim("A", 1.2); lim("B", 1.4); lim("P", 0.3); lim("Q", 0.35);
      var motion = Math.min(1, Math.abs(st.vA) * 14 + Math.abs(st.vP) * 30 + Math.abs(st.A - st.B) * 3);
      st.amp += ((0.22 + motion * 0.9) - st.amp) * 0.06 * dt;
      if (ready && cv.clientWidth) {
        size(); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(U.u_aspect, aspect); gl.uniform1f(U.u_cw, CW); gl.uniform1f(U.u_ch, aspect * 1.18);
        gl.uniform1f(U.u_A, st.A); gl.uniform1f(U.u_B, st.B); gl.uniform1f(U.u_P, st.P); gl.uniform1f(U.u_Q, st.Q);
        gl.uniform1f(U.u_t, reduce ? 0 : t); gl.uniform1f(U.u_amp, st.amp);
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return {
      el: cv,
      show: function (url) {
        if (url === src && ready) { cv.classList.add("on"); return; }
        src = url; ready = false; cv.classList.remove("on");
        load(url, function () { cv.classList.add("on"); st.vP += 0.012; st.vA += 0.02; });
      },
      hide: function () { cv.classList.remove("on"); },
      // dx en px desde donde empezó el arrastre, vx velocidad px/frame
      drag: function (dx, vx) { st.drag = true; st.tA = Math.max(-0.95, Math.min(0.95, dx * 0.006)); st.tP = Math.max(-0.12, Math.min(0.12, -vx * 0.004)); },
      release: function () { st.drag = false; },
      kick: function (dir) { st.vP += 0.02 * dir; st.vA += 0.03 * dir; },
      ready: function () { return ready; }
    };
  };
})();
