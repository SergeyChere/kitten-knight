// Kitten Knight: Chase the Dawn - game source.
// Everything runs inside one closure; three.js (r128) is loaded before this file as the global THREE.
// Build: `npm run build:web` minifies this file into www/index.html (see tools/build.mjs).
(() => {
  const $ = (t) => document.getElementById(t);
  if (!window.THREE) return void ($("err").style.display = "flex");
  const T = THREE,
    cv = $("c");
  let RW = 400,
    RH = 225;
  const PATH = [...Array(49)].map(() => new T.Vector3()),
    PATHU = {
      value: PATH,
    },
    BEND = {
      value: new T.Vector2(),
    };
  function mapT(t, e, n, o) {
    const a = -n,
      i = clamp((a - -40) / 5, 0, 47.999),
      r = Math.floor(i),
      c = PATH[r],
      l = PATH[r + 1],
      d = a - -40 - 5 * r,
      f = c.z + (l.z - c.z) * clamp(d / 5, 0, 1),
      h = (c.z + f) / 2;
    return o.set(c.x - Math.sin(h) * d + Math.cos(f) * t, e, c.y - Math.cos(h) * d - Math.sin(f) * t);
  }
  let R;
  ((T.ShaderChunk.uv_pars_vertex +=
    "\n#ifndef NOTRACK\nuniform vec3 uPath[49];uniform vec2 uBend;\nvec3 trackMap(vec3 w){float s=-w.z;float f=clamp((s+40.)/5.,0.,47.999);int i=int(f);vec3 a=uPath[i],b=uPath[i+1];float ds=s+40.-float(i)*5.;\n float th=mix(a.z,b.z,clamp(ds/5.,0.,1.)),tm=(a.z+th)*.5;return vec3(a.x-sin(tm)*ds+cos(th)*w.x,w.y,a.y-cos(tm)*ds-sin(th)*w.x);}\n#endif\n"),
    (T.ShaderChunk.project_vertex =
      "vec4 mvPosition=vec4(transformed,1.0);\n#ifdef NOTRACK\nmvPosition=modelViewMatrix*mvPosition;\n#else\nmvPosition=viewMatrix*vec4(trackMap((modelMatrix*mvPosition).xyz),1.);mvPosition.y+=uBend.y*mvPosition.z*mvPosition.z;\n#endif\ngl_Position=projectionMatrix*mvPosition;"),
    (T.ShaderLib.sprite.vertexShader = T.ShaderLib.sprite.vertexShader.replace(
      "vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );",
      "#ifdef NOTRACK\nvec4 mvPosition=modelViewMatrix*vec4(0.,0.,0.,1.);\n#else\nvec4 mvPosition=viewMatrix*vec4(trackMap((modelMatrix*vec4(0.,0.,0.,1.)).xyz),1.);mvPosition.y+=uBend.y*mvPosition.z*mvPosition.z;\n#endif",
    )),
    (T.ShaderChunk.uv_pars_vertex += "\n#ifdef BLK\nvarying vec4 vBF;\n#endif\n"),
    (T.ShaderChunk.uv_pars_fragment += "\n#ifdef BLK\nvarying vec4 vBF;\n#endif\n"),
    (T.ShaderChunk.project_vertex =
      "#ifdef BLK\n{vec3 sc=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vec3 q=(position+.5)*sc;vec3 an=abs(normal);\n if(an.x>.5)vBF=vec4(q.z,q.y,sc.z,sc.y);else if(an.y>.5)vBF=vec4(q.x,q.z,sc.x,sc.z);else vBF=vec4(q.x,q.y,sc.x,sc.y);}\n#endif\n" +
      T.ShaderChunk.project_vertex),
    (T.ShaderChunk.map_fragment +=
      "\n#ifdef BLK\nvec2 tc=floor(vBF.xy*24.);float bn=fract(sin(dot(tc,vec2(12.9898,78.233)))*43758.5453);\nvec2 fw=fwidth(vBF.xy);float pxs=max(max(fw.x,fw.y),1e-5);\nfloat nf=clamp(1.6-pxs*24.*1.6,0.,1.);\nfloat bw=min(.028,.12*min(vBF.z,vBF.w)),bd=min(min(vBF.x,vBF.z-vBF.x),min(vBF.y,vBF.w-vBF.y));\nfloat edgeF=(1.-smoothstep(bw-pxs*.5,bw+pxs*.5,bd))*clamp(bw/pxs,0.,1.);\ndiffuseColor.rgb*=(1.+(bn-.5)*.16*nf)*(1.-edgeF*.38);\n#endif\n"),
    (T.ShaderChunk.emissivemap_fragment += "\n#ifdef BLKO\ntotalEmissiveRadiance+=edgeF*vec3(.42,.38,.32);\n#endif\n"),
    (T.Material.prototype.onBeforeCompile = function (t) {
      ((t.uniforms.uPath = PATHU), (t.uniforms.uBend = BEND));
    }));
  try {
    R = new T.WebGLRenderer({
      canvas: cv,
      antialias: !1,
      powerPreference: "high-performance",
    });
  } catch (e) {
    return void ($("err").style.display = "flex");
  }
  (R.setPixelRatio(1), R.setSize(RW, RH, !1));
  const scene = new T.Scene();
  scene.fog = new T.Fog(0, 14, 82);
  const cam = new T.PerspectiveCamera(64, RW / RH, 0.3, 170),
    hemi = new T.HemisphereLight(16777215, 3355443, 0.7);
  scene.add(hemi);
  const sunL = new T.DirectionalLight(16777215, 0.5);
  (sunL.position.set(-3, 7, -8), scene.add(sunL));
  const backL = new T.DirectionalLight(16774374, 0.38);
  (backL.position.set(2, 4, 6), scene.add(backL));
  const rtOpt = {
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
    },
    rt =
      R.capabilities.isWebGL2 && T.WebGLMultisampleRenderTarget
        ? new T.WebGLMultisampleRenderTarget(RW, RH, rtOpt)
        : new T.WebGLRenderTarget(RW, RH, rtOpt);
  rt.samples = 4;
  const maxAniso = R.capabilities.getMaxAnisotropy(),
    mip = (t) => (
      (t.minFilter = T.LinearMipmapLinearFilter),
      (t.generateMipmaps = !0),
      (t.anisotropy = Math.min(8, maxAniso)),
      t
    ),
    pS = new T.Scene(),
    pC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    post = new T.ShaderMaterial({
      uniforms: {
        t: {
          value: rt.texture,
        },
        bs: {
          value: 1,
        },
        res: {
          value: new T.Vector2(RW, RH),
        },
        flash: {
          value: 0,
        },
        fc: {
          value: new T.Color(),
        },
        bl: {
          value: 1,
        },
        dq: {
          value: 1,
        },
      },
      vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader:
        "uniform sampler2D t;uniform vec2 res;uniform float flash,bl,dq,bs;uniform vec3 fc;varying vec2 v;\nfloat B2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}float B4(vec2 a){return B2(.5*a)*.25+B2(a);}\nvoid main(){vec3 c=texture2D(t,v).rgb,b=vec3(0.);\nfor(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)b+=max(texture2D(t,v+vec2(float(i),float(j))*2.6*bs/res).rgb-.7,0.)*(1.-.12*float(i*i+j*j));\nc+=b*.1*bl*vec3(1.,.82,.58);float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.1);c=(c-.5)*1.06+.5;\nc*=mix(vec3(.92,.97,1.06),vec3(1.05,1.,.93),smoothstep(.2,.85,l));vec2 q=v-.5;c*=1.-dot(q,q)*.45;c+=flash*fc;\nc=mix(c,floor(c*11.+(B4(gl_FragCoord.xy)-.5)*.85+.5)/11.,dq);gl_FragColor=vec4(c,1.);}",
    });
  pS.add(new T.Mesh(new T.PlaneGeometry(2, 2), post));
  const CUBE = new T.BoxGeometry(1, 1, 1),
    mC = {},
    M = (t, n = {}) => {
      const o = t + JSON.stringify(n);
      return (
        mC[o] ||
          ((mC[o] = new T.MeshPhongMaterial({
            color: t,
            flatShading: !0,
            shininess: n.sh || 6,
            specular: n.sp ?? 657930,
            emissive: n.em || 0,
            fog: !n.nf,
          })),
          (mC[o].defines = {
            BLK: "",
          })),
        mC[o]
      );
    };
  function box(t, n, o, a, s, i, r, c, l) {
    const d = new T.Mesh(CUBE, "number" == typeof a ? M(a, l) : a);
    return (d.scale.set(t, n, o), d.position.set(s, i, r), c && c.add(d), d);
  }
  const BM = {},
    basic = (t) =>
      BM[t] ||
      (BM[t] = new T.MeshBasicMaterial({
        color: t,
      }));
  function ctex(t, n, o, a = 1) {
    const s = document.createElement("canvas");
    ((s.width = t), (s.height = n), o(s.getContext("2d"), t, n));
    const i = new T.CanvasTexture(s);
    return (
      a && ((i.magFilter = i.minFilter = T.NearestFilter), (i.generateMipmaps = !1)),
      (i.wrapS = i.wrapT = T.RepeatWrapping),
      i
    );
  }
  const rnd = (t, e) => t + Math.random() * (e - t),
    pick = (t) => t[(Math.random() * t.length) | 0],
    clamp = (t, e, n) => Math.max(e, Math.min(n, t)),
    px = (t, e, n, o, a = 1, s = 1) => {
      ((t.fillStyle = e), t.fillRect(n, o, a, s));
    },
    radial = (t, n = 64) => {
      const o = ctex(
        n,
        n,
        (e) => {
          const o = n / 2,
            a = e.createRadialGradient(o, o, 0, o, o, o);
          (t.forEach(([t, e]) => a.addColorStop(t, e)), (e.fillStyle = a), e.fillRect(0, 0, n, n));
        },
        0,
      );
      return ((o.wrapS = o.wrapT = T.ClampToEdgeWrapping), o);
    },
    glowTex = radial([
      [0, "#fff"],
      [0.25, "rgba(255,255,255,.55)"],
      [0.6, "rgba(255,255,255,.14)"],
      [1, "rgba(255,255,255,0)"],
    ]),
    softTex = radial([
      [0, "#fff"],
      [1, "rgba(255,255,255,0)"],
    ]),
    sunTex = radial(
      [
        [0, "#fff"],
        [0.16, "#fff"],
        [0.19, "rgba(255,255,255,.55)"],
        [0.45, "rgba(255,255,255,.16)"],
        [1, "rgba(255,255,255,0)"],
      ],
      128,
    ),
    mistTex = ctex(
      128,
      32,
      (t) => {
        for (let e = 0; e < 30; e++) {
          const e = rnd(10, 118),
            n = rnd(12, 22),
            o = rnd(5, 14),
            a = t.createRadialGradient(e, n, 0, e, n, o);
          (a.addColorStop(0, "rgba(255,255,255,.22)"),
            a.addColorStop(1, "rgba(255,255,255,0)"),
            (t.fillStyle = a),
            t.fillRect(0, 0, 128, 32));
        }
      },
      0,
    ),
    SC = {},
    glowSpr = (t, n = 1, o) =>
      SC[t + "_" + n + o] ||
      (SC[t + "_" + n + o] = new T.SpriteMaterial({
        map: glowTex,
        color: t,
        blending: T.AdditiveBlending,
        depthWrite: !1,
        transparent: !0,
        opacity: n,
        fog: !o,
      })),
    TX = {
      cob(t, e, n, o) {
        px(t, e ? "#000" : o.bg, 0, 0, 64, 64);
        for (let a = 0; a < 4; a++)
          for (let s = -1; s < 5; s++) {
            const i = 16 * s + (a % 2 ? 8 : 0),
              r = 16 * a,
              c = 13 + ((2 * n()) | 0),
              l = pick(o.c);
            if (e)
              (px(t, "#777", i + 2, r + 1, c - 1, 14),
                px(t, "#777", i + 1, r + 2, c + 1, 12),
                px(t, "#8a8a8a", i + 4, r + 3, c - 6, 9));
            else {
              (px(t, l, i + 2, r + 1, c - 1, 14),
                px(t, l, i + 1, r + 2, c + 1, 12),
                px(t, "rgba(255,255,255,.12)", i + 3, r + 2, c - 5, 2),
                px(t, "rgba(0,0,0,.3)", i + 2, r + 13, c - 1, 2));
              for (let e = 0; e < 5; e++)
                px(
                  t,
                  n() < 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.12)",
                  (i + 2 + n() * (c - 2)) | 0,
                  (r + 2 + 11 * n()) | 0,
                );
            }
          }
      },
      road(t, e, n, o) {
        px(t, e ? "#888" : o.bg, 0, 0, 64, 64);
        for (let a = 0; a < 220; a++) {
          const a = n() < 0.2 ? 2 : 1;
          px(t, e ? (n() < 0.5 ? "#aaa" : "#666") : pick(o.c), (64 * n()) | 0, (64 * n()) | 0, a, a);
        }
        for (let a = 0; a < 14; a++) {
          const a = (62 * n()) | 0,
            s = (62 * n()) | 0;
          px(t, e ? "#ccc" : o.c[0], a, s, 3, 2);
        }
      },
      flag(t, e, n, o) {
        px(t, e ? "#000" : o.bg, 0, 0, 64, 64);
        for (let a = 0; a < 4; a++) {
          let s = (a % 2) * 6;
          for (; s < 70;) {
            const i = 10 + ((8 * n()) | 0),
              r = 16 * a,
              c = e ? "#777" : pick(o.c);
            (px(t, c, s + 1, r + 2, i - 2, 13),
              s + i > 64 && px(t, c, s + 1 - 64, r + 2, i - 2, 13),
              e || (px(t, "rgba(255,255,255,.18)", s + 2, r + 2, i - 4, 1), px(t, "rgba(0,0,0,.2)", s + 1, r + 14, i - 2, 1)),
              (s += i));
          }
        }
        if (!e && o.d) for (let e = 0; e < 14; e++) px(t, o.d, (64 * n()) | 0, (64 * n()) | 0, 2, 1);
      },
      ripple(t, e, n, o) {
        px(t, e ? "#888" : o.bg, 0, 0, 64, 64);
        for (let n = 0; n < 64; n += 8)
          for (let a = 0; a < 64; a++) {
            const s = (n + Math.round(2 * Math.sin((a / 64) * Math.PI * 4 + n)) + 64) % 64;
            (px(t, e ? "#555" : o.c[0], a, s), px(t, e ? "#bbb" : o.c[1], a, (s + 63) % 64));
          }
      },
      blot(t, e, n, o) {
        px(t, e ? "#888" : o.bg, 0, 0, 64, 64);
        for (let a = 0; a < 18; a++) {
          const a = (64 * n()) | 0,
            s = (64 * n()) | 0,
            i = (4 + 10 * n()) | 0,
            r = (2 + 5 * n()) | 0;
          (px(t, e ? "#999" : o.c[0], a, s, i, r), px(t, e ? "#999" : o.c[0], a - 64, s, i, r));
        }
        for (let a = 0; a < 50; a++) px(t, e ? "#aaa" : pick(o.c), (64 * n()) | 0, (64 * n()) | 0);
      },
      speck(t, e, n, o) {
        px(t, e ? "#888" : o.bg, 0, 0, 64, 64);
        for (let a = 0; a < 260; a++) px(t, e ? (n() < 0.5 ? "#aaa" : "#666") : pick(o.c), (64 * n()) | 0, (64 * n()) | 0);
        if (!e && o.d) for (let e = 0; e < 30; e++) px(t, o.d, (64 * n()) | 0, (64 * n()) | 0, 2, 1);
      },
    };
  function groundMat(t, n, o, a) {
    const s = (e) => {
      const o = mip(
        ctex(64, 64, (n) => {
          return TX[t.t](n, e, ((o = 11), () => (o = (16807 * o) % 2147483647) / 2147483647), t);
          var o;
        }),
      );
      return (o.repeat.set(n, 5), o);
    };
    return new T.MeshPhongMaterial({
      map: s(0),
      bumpMap: s(1),
      bumpScale: 0.12,
      specular: a || 1118481,
      shininess: o || 6,
      emissive: t.em || 0,
    });
  }
  const L8 = [
    {
      n: "Bridge of Mists",
      hi: 0.72,
      fog: 10268606,
      dusk: 2304824,
      wx: "rain",
      bolt: 1,
      hs: 13227746,
      hg: 3029062,
      sun: 16769720,
      sky: ["#2f3d4c", "#55687a", "#8396a6", "#9cafbe", "190,204,214", "60,74,90", "city", "#8b9eae", "#93a6b5"],
      path: {
        t: "cob",
        bg: "#1c232d",
        c: ["#3a4555", "#414d5e", "#364152", "#465366", "#3d4859"],
      },
      ps: [45, 4478570],
      pr: "bridge",
      gate: ["tower", 5925758, 4082264, 16766346],
      rk: [5924469, 8227481],
      fo: [2762804, 6978188],
      wi: 14084338,
      mist: 14805744,
      mus: 0,
    },
    {
      n: "Golden Dunes",
      hi: 0.5,
      fog: 14070938,
      dusk: 3809840,
      wx: "dust",
      hs: 15917260,
      hg: 4862e3,
      sun: 16773312,
      sky: ["#4a5a98", "#ac8496", "#d8a888", "#d6b49a", "255,220,180", "150,90,110", "dunes", "#c49c84", "#cca88e"],
      path: {
        t: "road",
        bg: "#8c7058",
        c: ["#6e5440", "#a88a6c", "#7c6048"],
      },
      side: {
        t: "ripple",
        bg: "#c9a07a",
        c: ["#b08664", "#dab48e"],
      },
      pr: "desert",
      gate: ["arch", 13144666, 10119740, 16760944],
      rk: [11038274, 13604962],
      fo: [5913128, 15257784],
      wi: 16178350,
      mist: 15980212,
      mus: -3,
    },
    {
      n: "Snowy Forest",
      hi: 0.48,
      fog: 12373216,
      dusk: 1975360,
      wx: "snow",
      hs: 15003391,
      hg: 5924992,
      sun: 16774888,
      sky: ["#4a5e84", "#8aa0bc", "#b4c6da", "#bccce0", "235,242,250", "90,110,140", "pines", "#a6b8cc", "#b2c3d6"],
      path: {
        t: "road",
        bg: "#95a4b8",
        c: ["#7a8aa0", "#b4c2d4", "#8494aa"],
      },
      side: {
        t: "blot",
        bg: "#d6e0ec",
        c: ["#c4d3e6", "#ffffff", "#c4d3e6"],
      },
      ps: [20, 3160132],
      pr: "forest",
      gate: ["ice", 10470624, 7312564, 11069695],
      rk: [6979736, 10138828],
      fo: [6967360, 14207152],
      wi: 12577023,
      mist: 15923196,
      mus: 2,
    },
    {
      n: "Sakura Garden",
      hi: 0.68,
      fog: 15121608,
      dusk: 2890808,
      wx: "petals",
      hs: 16771826,
      hg: 5914712,
      sun: 16772828,
      sky: ["#5c4c88", "#bc88aa", "#e4aabc", "#e6bcc8", "255,230,240", "120,80,120", "hills", "#cc9cb0", "#d6a8ba"],
      path: {
        t: "flag",
        bg: "#3f5a38",
        c: ["#9d949a", "#a89ea4", "#8f8890", "#b2a8ac"],
        d: "#f4b6c8",
      },
      side: {
        t: "speck",
        bg: "#55764a",
        c: ["#689058", "#46653c"],
        d: "#f4b6c8",
      },
      pr: "garden",
      gate: ["torii", 13120556, 1841184, 16756936],
      rk: [6974066, 9079442],
      fo: [2762804, 9067168],
      wi: 16769260,
      mist: 16508654,
      mus: 5,
    },
    {
      n: "Fire Mountains",
      hi: 0.55,
      fog: 8010288,
      dusk: 1707024,
      wx: "embers",
      bolt: 1,
      hs: 16756880,
      hg: 2757652,
      sun: 16751200,
      sky: ["#1e1018", "#4a2028", "#8a3a30", "#7a3a30", "255,140,90", "30,10,14", "volcano", "#5a2a26", "#66302a"],
      path: {
        t: "cob",
        bg: "#e0481a",
        c: ["#2a2224", "#30282a", "#221c1e", "#362a2a"],
        em: 1311744,
      },
      side: {
        t: "speck",
        bg: "#2a2022",
        c: ["#3a2c2c", "#1c1618", "#5a2a1a"],
        d: "#ff7a2a",
      },
      ps: [30, 5583650],
      pr: "volcano",
      gate: ["arch", 3812398, 1840150, 16742970],
      rk: [3812912, 5915712],
      fo: [4856340, 16742970],
      wi: 16756848,
      mist: 16756880,
      mus: -5,
    },
    {
      n: "Crystal Caves",
      hi: 0.5,
      fog: 3814488,
      dusk: 920602,
      wx: "sparks",
      hs: 13156607,
      hg: 1709096,
      sun: 13169919,
      sky: ["#0e0c18", "#1e1a30", "#2e2848", "#3a3458", "150,140,220", "10,8,20", "spikes", "#26203a", "#2e2846"],
      path: {
        t: "flag",
        bg: "#1a1626",
        c: ["#4a4466", "#544e72", "#3e3a58"],
        d: "#7ae8ff",
      },
      side: {
        t: "speck",
        bg: "#24203a",
        c: ["#2e2a48", "#1a1628", "#3a3458"],
        d: "#b080ff",
      },
      ps: [40, 5918880],
      pr: "cave",
      gate: ["crystal", 4867184, 2762304, 10481919],
      rk: [4867174, 6972048],
      fo: [2761792, 11567359],
      wi: 10481919,
      mist: 9076928,
      mus: 3,
    },
    {
      n: "Sky Path",
      hi: 0.46,
      fog: 13624564,
      dusk: 2763344,
      wx: "feathers",
      hs: 16777215,
      hg: 9085120,
      sun: 16775392,
      sky: ["#3a78c8", "#7ab0e4", "#b4d8f0", "#cfe4f4", "255,255,255", "160,190,220", "clouds", "#e8f2fa", "#f4f8fc"],
      path: {
        t: "flag",
        bg: "#b89a58",
        c: ["#dcd8cc", "#cfcabd", "#c4beb0"],
      },
      side: {
        t: "blot",
        bg: "#f4f8fc",
        c: ["#e2ecf6", "#ffffff"],
      },
      sideY: -2.2,
      ps: [30, 6715272],
      pr: "sky",
      gate: ["arch", 15921386, 14067786, 16773280],
      rk: [10134708, 13160668],
      fo: [3820138, 16053492],
      wi: 16777215,
      mist: 16777215,
      mus: 7,
    },
    {
      n: "Pumpkin Thicket",
      hi: 0.6,
      fog: 11565652,
      dusk: 2233386,
      wx: "leaves",
      hs: 16767152,
      hg: 3810336,
      sun: 16756848,
      sky: ["#2a2048", "#6a3a5a", "#b06a50", "#b07a54", "255,200,140", "60,30,50", "trees", "#8a5a40", "#9a6646"],
      path: {
        t: "road",
        bg: "#6a4a32",
        c: ["#c45a1a", "#e08a2a", "#5a3a26", "#8a2a1a"],
      },
      side: {
        t: "speck",
        bg: "#5a3a24",
        c: ["#c45a1a", "#e0902a", "#7a2a14", "#4a3020"],
      },
      pr: "autumn",
      gate: ["arch", 5913126, 3810328, 16752704],
      rk: [5917242, 8022616],
      fo: [2759210, 16747040],
      wi: 16767120,
      mist: 16765088,
      mus: -2,
    },
  ];
  for (const t of L8) ((t.fC = new T.Color(t.fog)), (t.dC = new T.Color(t.dusk)));
  function locAssets(t) {
    t.pm || ((t.pm = groundMat(t.path, 3.7, ...(t.ps || []))), t.side && (t.sm = groundMat(t.side, 13)));
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(120, 24, 12),
    new T.MeshBasicMaterial({
      side: T.BackSide,
      fog: !1,
      depthWrite: !1,
    }),
  );
  ((sky.material.defines = {
    NOTRACK: "",
  }),
    (sky.renderOrder = -2),
    scene.add(sky));
  const sun = new T.Sprite(
    new T.SpriteMaterial({
      map: sunTex,
      fog: !1,
      depthWrite: !1,
      transparent: !0,
    }),
  );
  ((sun.material.defines = {
    NOTRACK: "",
  }),
    sun.scale.set(34, 34, 1),
    (sun.renderOrder = -1),
    scene.add(sun));
  const SEG = 10,
    LANE = 1.6,
    pathGeo = new T.PlaneGeometry(7.4, SEG),
    sideGeo = new T.PlaneGeometry(26, SEG),
    cone6 = new T.ConeGeometry(1, 1, 6),
    cone4 = new T.ConeGeometry(1, 1, 4);
  cone4.rotateY(Math.PI / 4);
  const cone = (t, n, o, a, s, i, r, c = cone6, l) => {
      const d = new T.Mesh(c, "number" == typeof o ? M(o, l) : o);
      return (d.scale.set(t, n, t), d.position.set(a, s, i), r.add(d), d);
    },
    SO = {
      sp: 1712166,
      sh: 20,
    };
  function lamp(t, n, o, a, s, i, r = 2) {
    box(0.15, 0.24, 0.15, basic(i), n, o, a, t);
    const c = new T.Sprite(glowSpr(s));
    (c.position.set(n, o, a),
      c.scale.set(r, r, 1),
      (c.userData.b = r),
      t.add(c),
      t.userData.gl.push(c),
      t.userData.lp.push({
        x: n,
        y: o,
        z: a,
        c: s,
      }));
  }
  const wallMat = (() => {
    const t = (t) => {
      const e = ctex(64, 32, (e) => {
        px(e, t ? "#222" : "#323e4c", 0, 0, 64, 32);
        for (let n = 0; n < 2; n++)
          for (let o = -1; o < 3; o++) {
            const a = 32 * o + (n ? 16 : 0) + 1,
              s = 16 * n + 1;
            (px(e, t ? "#999" : ["#4a5868", "#506070", "#465464", "#54606e"][(2 * n + o + 4) % 4], a, s, 30, 14),
              t || (px(e, "rgba(170,190,205,.25)", a + 1, s, 27, 1), px(e, "rgba(0,0,0,.18)", a, s + 12, 30, 2)));
          }
      });
      return (mip(e), e.repeat.set(5, 1), e);
    };
    return new T.MeshPhongMaterial({
      map: t(0),
      bumpMap: t(1),
      bumpScale: 0.15,
      specular: 2765888,
      shininess: 30,
    });
  })();
  function statue(t, n) {
    const o = [5794172, 7044497, 4741226],
      a = new T.Group();
    ((a.position.x = 4 * n),
      t.add(a),
      box(1.04, 0.16, 1.04, o[1], 0, 1.08, 0, a, SO),
      box(0.86, 1.15, 0.86, o[2], 0, 1.74, 0, a, SO),
      box(0.92, 0.08, 0.92, o[0], 0, 1.44, 0, a, SO),
      box(0.92, 0.08, 0.92, o[0], 0, 2.05, 0, a, SO),
      box(1.04, 0.14, 1.04, o[1], 0, 2.38, 0, a, SO));
    const s = new T.Group();
    ((s.position.y = 2.45),
      (s.rotation.y = 0.35 * n),
      a.add(s),
      box(0.62, 0.22, 0.48, o[0], 0, 0.11, 0, s, SO),
      box(0.5, 0.62, 0.38, o[1], 0, 0.52, 0, s, SO),
      box(0.42, 0.32, 0.34, o[1], 0, 0.96, 0, s, SO),
      box(0.26, 0.28, 0.26, o[1], 0, 1.32, 0, s, SO),
      box(0.3, 0.1, 0.3, o[0], 0, 1.46, 0.02, s, SO));
    for (const t of [-1, 1]) {
      const n = new T.Group();
      (n.position.set(0.18 * t, 1.05, 0.18),
        n.rotation.set(-0.25, 0.35 * t, 0.25 * -t),
        s.add(n),
        box(0.08, 0.55, 0.42, o[1], 0.06 * t, 0.15, 0.1, n, SO),
        box(0.07, 0.75, 0.32, o[0], 0.1 * t, 0.12, 0.32, n, SO),
        box(0.06, 0.6, 0.22, o[2], 0.13 * t, 0, 0.5, n, SO));
    }
    box(0.12, 0.55, 0.12, o[1], 0.45 * -n, 1.3, 0, s, SO).rotation.z = 2.3 * n;
    const i = 3.4 * n;
    (box(0.36, 0.05, 0.05, 2368042, 3.57 * n, 2.02, 0, t),
      cone(0.17, 0.16, 2368042, i, 1.86, 0, t, cone4),
      box(0.2, 0.05, 0.2, 2368042, i, 1.49, 0, t),
      lamp(t, i, 1.64, 0, 16758117, 16766346));
  }
  function tree(t, n, o, a, s, i, r) {
    const c = new T.Group();
    if ((c.position.set(n, 0, o), c.scale.setScalar(a), t.add(c), "pine" == r)) {
      box(0.25, 0.6, 0.25, s, 0, 0.3, 0, c);
      for (let t = 0; t < 3; t++)
        (cone(1 - 0.2 * t, 1.15, i[t % 2], 0, 0.95 + 0.68 * t, 0, c),
          cone(0.55 * (1 - 0.2 * t), 0.5, 15922938, 0, 1.31 + 0.68 * t, 0, c));
    } else {
      ((box(0.3, 1.7, 0.3, s, 0, 0.85, 0, c).rotation.z = rnd(-0.15, 0.15)),
        (box(0.18, 0.8, 0.18, s, 0.35, 1.7, 0, c).rotation.z = -0.7));
      for (let t = 0; t < 6; t++)
        box(
          rnd(0.9, 1.6),
          rnd(0.6, 1),
          rnd(0.9, 1.6),
          M(pick(i), {
            em: i.em || 0,
          }),
          rnd(-0.8, 0.8),
          rnd(1.9, 2.7),
          rnd(-0.7, 0.7),
          c,
        );
    }
    return c;
  }
  const PINK = [16033472, 16303316, 15239848];
  PINK.em = 5909050;
  const FALL = [13785118, 15241258, 12071962, 15773754];
  FALL.em = 3806208;
  const BUILD = {
    bridge(t) {
      for (const e of [-1, 1])
        (box(0.6, 1, SEG, wallMat, 4 * e, 0.5, 0, t),
          box(
            0.78,
            0.12,
            SEG,
            M(6978190, {
              sp: 4214880,
              sh: 50,
            }),
            4 * e,
            1.04,
            0,
            t,
          ),
          box(0.2, 0.12, SEG, 2897218, 3.62 * e, 0.06, 0, t),
          statue(t, e));
    },
    desert(t) {
      const e = 13144666,
        n = 10119740;
      for (const o of [-1, 1]) {
        for (let a = -4; a < 5; a += 2.5)
          box(0.5, 0.28, 0.7, pick([e, n, 11566154]), 3.95 * o, 0.14, a, t).rotation.y = rnd(-0.3, 0.3);
        const a = 4.5 * o;
        (box(0.9, 0.3, 0.9, n, a, 0.15, 0, t),
          box(0.5, 2.3, 0.5, e, a, 1.45, 0, t),
          box(0.72, 0.2, 0.72, e, a, 2.7, 0, t),
          box(0.56, 0.18, 0.56, 4861984, a, 2.9, 0, t),
          box(0.22, 0.3, 0.22, basic(16752704), a, 3.12, 0, t),
          lamp(t, a, 3.2, 0, 16751168, 16769152, 2.4));
        for (let e = 0; e < 2; e++) {
          const e = rnd(1.2, 3);
          box(
            rnd(6, 11),
            e,
            rnd(6, 10),
            pick([13805180, 12884080, 14464140]),
            o * rnd(10, 22),
            0.15 * e,
            rnd(-5, 5),
            t,
          ).rotation.set(rnd(-0.15, 0.15), rnd(0, 3), rnd(-0.15, 0.15));
        }
        if (Math.random() < 0.5) {
          const e = o * rnd(6, 9),
            n = rnd(-4, 4),
            a = 6195788;
          (box(0.3, 1.7, 0.3, a, e, 0.85, n, t),
            box(0.22, 0.6, 0.22, a, e + 0.32, 1.15, n, t),
            box(0.3, 0.16, 0.16, a, e + 0.18, 0.9, n, t),
            box(0.22, 0.5, 0.22, a, e - 0.3, 1.35, n, t),
            box(0.26, 0.16, 0.16, a, e - 0.16, 1.15, n, t));
        }
      }
    },
    forest(t) {
      for (const e of [-1, 1]) {
        box(
          0.9,
          0.42,
          SEG,
          M(15660024, {
            sp: 4478310,
            sh: 20,
          }),
          4.15 * e,
          0.2,
          0,
          t,
        );
        const n = 3.85 * e;
        (box(0.1, 2.1, 0.1, 2764864, n, 1.05, 0, t),
          box(0.4, 0.06, 0.06, 2764864, n - 0.15 * e, 2.1, 0, t),
          box(0.22, 0.05, 0.22, 2764864, n - 0.3 * e, 1.98, 0, t),
          lamp(t, n - 0.3 * e, 1.84, 0, 10475775, 13168895));
        for (let n = 0; n < 3; n++) tree(t, e * rnd(5.2, 15), rnd(-5, 5), rnd(0.8, 1.7), 4863016, [2905158, 2378044], "pine");
      }
    },
    garden(t) {
      for (const e of [-1, 1]) {
        box(0.5, 0.5, SEG, 4086326, 4.05 * e, 0.25, 0, t);
        const n = 3.6 * e,
          o = 9079438;
        (box(0.42, 0.14, 0.42, o, n, 0.07, 0, t, SO),
          box(0.18, 0.6, 0.18, o, n, 0.44, 0, t, SO),
          box(0.44, 0.12, 0.44, o, n, 0.8, 0, t, SO),
          lamp(t, n, 1, 0, 16756848, 16766346, 1.7),
          box(0.58, 0.1, 0.58, o, n, 1.18, 0, t, SO),
          box(0.12, 0.12, 0.12, o, n, 1.3, 0, t, SO));
        for (let n = 0; n < 2; n++) tree(t, e * rnd(5.5, 12), rnd(-4, 4), rnd(0.9, 1.4), 4862008, PINK);
      }
    },
    volcano(t) {
      for (const e of [-1, 1]) {
        box(
          0.7,
          0.45,
          SEG,
          M(2761252, {
            sh: 30,
            sp: 4465186,
          }),
          4.05 * e,
          0.22,
          0,
          t,
        );
        const n = 3.75 * e;
        (box(0.12, 1.5, 0.12, 1709078, n, 0.75, 0, t),
          box(0.5, 0.2, 0.5, 3811878, n, 1.55, 0, t),
          box(0.3, 0.3, 0.3, basic(16738848), n, 1.75, 0, t),
          lamp(t, n, 1.85, 0, 16734752, 16760928, 2.6));
        for (let n = 0; n < 3; n++) {
          const n = rnd(1.5, 6);
          box(rnd(0.8, 1.6), n, rnd(0.8, 1.6), pick([2892838, 3484460, 2367008]), e * rnd(5.5, 16), n / 2, rnd(-5, 5), t, {
            sh: 30,
            sp: 4465186,
          }).rotation.y = rnd(0, 1);
        }
        Math.random() < 0.6 && box(rnd(2, 4), 0.04, rnd(2, 4), basic(16738842), e * rnd(6, 10), 0.03, rnd(-4, 4), t);
      }
    },
    cave(t) {
      for (const e of [-1, 1]) {
        box(0.6, 0.3, SEG, 2762304, 4 * e, 0.15, 0, t);
        const n = (e, n, o, a) => {
          for (let s = 0; s < 4; s++) {
            const s = rnd(0.6, 1.6) * o;
            box(
              0.22 * o,
              s,
              0.22 * o,
              M(a, {
                em: a,
                sh: 80,
                sp: 16777215,
              }),
              e + rnd(-0.3, 0.3) * o,
              s / 2,
              n + rnd(-0.3, 0.3) * o,
              t,
            ).rotation.set(rnd(-0.4, 0.4), rnd(0, 1), rnd(-0.4, 0.4));
          }
        };
        (n(4.2 * e, 0, 1, 3836584), lamp(t, 3.8 * e, 1.2, 0, 6349055, 13170943, 1.6));
        for (let t = 0; t < 3; t++) n(e * rnd(5.5, 12), rnd(-5, 5), rnd(1.5, 3), pick([3836584, 8014512, 4876992]));
        for (let n = 0; n < 2; n++) {
          const n = rnd(2, 5);
          cone(rnd(0.4, 0.9), n, 3024966, e * rnd(5, 14), n / 2, rnd(-5, 5), t);
        }
      }
    },
    sky(t) {
      for (const e of [-1, 1]) {
        box(
          0.16,
          0.14,
          SEG,
          M(14067786, {
            sp: 16772778,
            sh: 60,
          }),
          3.76 * e,
          0.07,
          0,
          t,
        );
        const n = 4.3 * e;
        (box(0.7, 0.2, 0.7, 15131354, n, 0.1, 0, t),
          box(0.45, 2.6, 0.45, 15921386, n, 1.4, 0, t),
          box(0.7, 0.2, 0.7, 14067786, n, 2.8, 0, t, {
            sp: 16772778,
            sh: 60,
          }),
          lamp(t, n, 3.05, 0, 16773280, 16774864, 2.2));
        for (let n = 0; n < 2; n++) {
          const n = e * rnd(8, 18),
            o = rnd(-3, 3),
            a = rnd(-4, 4),
            s = rnd(2, 4);
          (box(s, 0.5, s, 6989898, n, o, a, t),
            box(0.8 * s, 0.8, 0.8 * s, 9071178, n, o - 0.6, a, t),
            box(0.4 * s, 0.8, 0.4 * s, 8018490, n, o - 1.3, a, t),
            Math.random() < 0.6 && (tree(t, n, a, 0.6, 6965808, [8044634, 5939274, 9097322]).position.y = o + 0.25));
        }
      }
    },
    autumn(t) {
      for (const e of [-1, 1]) {
        const n = 5913124;
        for (let o = -4.5; o < 5; o += 1.8) box(0.12, 0.7, 0.12, n, 4.05 * e, 0.35, o, t);
        (box(0.06, 0.08, SEG, n, 4.05 * e, 0.55, 0, t), box(0.06, 0.08, SEG, n, 4.05 * e, 0.3, 0, t));
        const o = 3.55 * e;
        (box(
          0.55,
          0.42,
          0.55,
          M(14708762, {
            sh: 20,
          }),
          o,
          0.21,
          0,
          t,
        ),
          box(0.08, 0.12, 0.08, 3824154, o, 0.48, 0, t),
          (box(0.3, 0.1, 0.02, basic(16765024), o, 0.25, 0 * -e, t).position.z = -0.28),
          lamp(t, o, 0.28, 0, 16751152, 16765024, 1.6));
        for (let n = 0; n < 2; n++) tree(t, e * rnd(5.5, 13), rnd(-4, 4), rnd(1, 1.5), 3810328, FALL);
        Math.random() < 0.5 && box(0.5, 0.36, 0.5, 14182426, e * rnd(5, 7), 0.18, rnd(-4, 4), t);
      }
    },
  };
  function setSeg(t, n) {
    const o = t.userData;
    if (o.li !== n) {
      o.g && t.remove(o.g);
      for (const t in o.c) +t !== n && +t !== o.li && delete o.c[t];
      ((o.g =
        o.c[n] ||
        (o.c[n] = (function (t) {
          const n = L8[t];
          locAssets(n);
          const o = new T.Group();
          o.userData = {
            gl: [],
            lp: [],
          };
          const a = new T.Mesh(pathGeo, n.pm);
          if (((a.rotation.x = -Math.PI / 2), o.add(a), n.sm))
            for (const t of [-1, 1]) {
              const a = new T.Mesh(sideGeo, n.sm);
              ((a.rotation.x = -Math.PI / 2), a.position.set(16.7 * t, n.sideY || -0.01, 0), o.add(a));
            }
          return (BUILD[n.pr](o), o);
        })(n))),
        t.add(o.g),
        (o.li = n));
    }
    o.g.visible = !0;
  }
  const segs = [];
  for (let t = 0; t < 18; t++) {
    const n = new T.Group();
    ((n.position.z = 34 - t * SEG - 5),
      (n.userData = {
        c: {},
        ph: rnd(0, 9),
      }),
      setSeg(n, 0),
      scene.add(n),
      segs.push(n));
  }
  const lights = [];
  for (let t = 0; t < 6; t++) {
    const t = new T.PointLight(16758117, 0, 7.5, 1.8);
    (scene.add(t), lights.push(t));
  }
  const mistMat = new T.MeshBasicMaterial({
      map: mistTex,
      transparent: !0,
      depthWrite: !1,
      opacity: 0.5,
    }),
    mists = [];
  for (let t = 0; t < 12; t++) {
    const n = new T.Mesh(new T.PlaneGeometry(8, 2.2), mistMat);
    (n.position.set((t % 2 ? 1 : -1) * rnd(3.6, 6), rnd(0.5, 1.1), 34 - 6.5 * t), scene.add(n), mists.push(n));
  }
  let gate = null;
  const portalGeo = new T.PlaneGeometry(7.6, 5.8),
    beamGeo = new T.PlaneGeometry(2.4, 90),
    PK = 15039118,
    BLK = 1446683,
    WH = 16052714,
    GOLD = 14065994,
    ARL = 13160923,
    MASK = 1183766,
    AO = {
      sp: 8952234,
      sh: 60,
    },
    GO = {
      sp: 8939042,
      sh: 40,
    },
    MO = {
      sp: 3355460,
      sh: 40,
    },
    ANIMALS = {
      cat: {
        n: "Kitten",
        p: 0,
        fur: 14468770,
        lt: 15457471,
        dk: 10717800,
        mz: 16116956,
        ear: "cat",
        snout: "cat",
        tail: "cat",
        stripes: 1,
        whisk: 1,
        eye: 2906668,
      },
      dog: {
        n: "Puppy",
        p: 40,
        fur: 13144152,
        lt: 15255712,
        dk: 8014376,
        mz: 15917772,
        ear: "flop",
        snout: "dog",
        tail: "dog",
        eye: 5913114,
      },
      hamster: {
        n: "Hamster",
        p: 40,
        fur: 14721104,
        lt: 16179908,
        dk: 12089392,
        mz: 16773856,
        ear: "round",
        snout: "hamster",
        tail: "stub",
        whisk: 1,
        eye: 1710618,
      },
      bunny: {
        n: "Bunny",
        p: 60,
        fur: 15789802,
        lt: 16777215,
        dk: 14209228,
        mz: 16777215,
        ear: "bunny",
        snout: "cat",
        tail: "puff",
        whisk: 1,
        eye: 9058890,
      },
      fox: {
        n: "Fox",
        p: 80,
        fur: 14708778,
        lt: 16180950,
        dk: 3811874,
        mz: 16446184,
        ear: "fox",
        snout: "fox",
        tail: "fox",
        whisk: 1,
        eye: 6965776,
      },
      panda: {
        n: "Panda",
        p: 100,
        fur: 15921902,
        lt: 16777215,
        dk: 1973794,
        mz: 16777215,
        ear: "roundDark",
        snout: "cat",
        tail: "stub",
        patches: 1,
        eye: 1710618,
      },
      elephant: {
        n: "Baby Elephant",
        p: 120,
        fur: 10134708,
        lt: 11844811,
        dk: 8029332,
        mz: 11844811,
        ear: "ele",
        snout: "trunk",
        tail: "thin",
        eye: 1710618,
      },
      giraffe: {
        n: "Giraffe",
        p: 150,
        fur: 15251552,
        lt: 16179888,
        dk: 10115618,
        mz: 16179888,
        ear: "giraffe",
        snout: "long",
        tail: "thin",
        spots: 1,
        neck: 1,
        eye: 3811858,
      },
    },
    CAPES = {
      red: {
        n: "Red Cape",
        p: 0,
        c: [13115434, 10097696, GOLD],
      },
      none: {
        n: "No Cape",
        p: 0,
      },
      sky: {
        n: "Sky Cape",
        p: 20,
        c: [3837672, 2779320, WH],
      },
      forest: {
        n: "Forest Cape",
        p: 30,
        c: [3836474, 2779690, GOLD],
      },
      night: {
        n: "Night Cape",
        p: 40,
        c: [2762802, 1578526, ARL],
      },
      scarf: {
        n: "Hero Scarf",
        p: 60,
        scarf: 1,
        c: [14692394, 11542560, 14692394],
      },
      royal: {
        n: "Royal Cape",
        p: 80,
        c: [6957728, 4856440, GOLD],
        fur: 1,
      },
    },
    OUTFITS = {
      knight: {
        n: "Knight Armor",
        p: 0,
        c: [11121600, 13160923, 6779005, 6964272, GOLD],
        metal: 1,
      },
      explorer: {
        n: "Explorer",
        p: 25,
        c: [9071172, 11044442, 5914664, 3811352, 13148256],
      },
      ninja: {
        n: "Ninja",
        p: 50,
        c: [2368556, 3421246, 1315866, 13115434, 13115434],
      },
      hero: {
        n: "Superhero",
        p: 70,
        c: [2775752, 3830496, 1718922, 14168106, 16764992],
        emb: 1,
      },
      royal: {
        n: "Royal Tunic",
        p: 100,
        c: [15920870, 16777215, 14076072, GOLD, 13115434],
      },
      gold: {
        n: "Golden Armor",
        p: 120,
        c: [14067770, 15779936, 10122272, 6964272, WH],
        metal: 1,
      },
    },
    WEAPONS = {
      sword: {
        n: "Sword",
        p: 0,
      },
      baguette: {
        n: "Baguette",
        p: 30,
      },
      katana: {
        n: "Katana",
        p: 40,
      },
      axe: {
        n: "Battle Axe",
        p: 50,
      },
      hammer: {
        n: "War Hammer",
        p: 60,
      },
      spear: {
        n: "Spear",
        p: 70,
      },
      staff: {
        n: "Magic Staff",
        p: 100,
      },
    },
    WARDROBE = [
      ["a", "Animal", ANIMALS],
      [
        "h",
        "Headgear",
        {
          zorro: {
            n: "Bandit Mask",
            p: 0,
          },
          none: {
            n: "Bare Head",
            p: 0,
          },
          helmet: {
            n: "Knight Helmet",
            p: 30,
          },
          lucha: {
            n: "Wrestling Mask",
            p: 50,
          },
          viking: {
            n: "Viking Helmet",
            p: 60,
          },
          pirate: {
            n: "Pirate Hat",
            p: 70,
          },
          wizard: {
            n: "Wizard Hat",
            p: 90,
          },
          crown: {
            n: "Crown",
            p: 150,
          },
        },
      ],
      ["c", "Cape", CAPES],
      ["o", "Outfit", OUTFITS],
      ["w", "Weapon", WEAPONS],
    ],
    chain = (t, n, o) => {
      const a = [];
      for (let s = 0; s < n; s++) {
        const n = new T.Group();
        (o(n, s), t.add(n), a.push(n), (t = n));
      }
      return a;
    },
    kitten = new T.Group(),
    body = new T.Group();
  (scene.add(kitten), kitten.add(body));
  let legs,
    torso,
    head,
    arms,
    weapon,
    wingK,
    wingKs,
    ribbons = [],
    tailS = [],
    capeS = [],
    trunkS = [];
  const slashM = new T.MeshBasicMaterial({
      color: 16774880,
      transparent: !0,
      opacity: 0,
      side: T.DoubleSide,
      depthWrite: !1,
      blending: T.AdditiveBlending,
    }),
    slash = new T.Mesh(new T.RingGeometry(0.85, 1.3, 18, 1, -Math.PI / 2, Math.PI), slashM);
  ((slash.rotation.y = Math.PI / 2), slash.position.set(0, 0.65, -0.15));
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.42, 12),
    new T.MeshBasicMaterial({
      map: softTex,
      color: 0,
      transparent: !0,
      opacity: 0.55,
      depthWrite: !1,
    }),
  );
  ((shadow.rotation.x = -Math.PI / 2), (shadow.position.y = 0.02), scene.add(shadow));
  const bubble = new T.Mesh(
    new T.SphereGeometry(0.85, 10, 8),
    new T.MeshBasicMaterial({
      color: 8050943,
      transparent: !0,
      opacity: 0.22,
      blending: T.AdditiveBlending,
      depthWrite: !1,
    }),
  );
  function buildHero(t) {
    for (; body.children.length;) body.remove(body.children[0]);
    ((ribbons = []), (tailS = []), (capeS = []), (trunkS = []));
    const n = ANIMALS[t.a] || ANIMALS.cat,
      o = OUTFITS[t.o] || OUTFITS.knight,
      a = o.c,
      s = CAPES[t.c] || CAPES.red,
      i = t.h,
      r = n.fur,
      c = n.lt,
      l = n.dk,
      d = n.mz,
      f = o.metal
        ? AO
        : {
            sh: 12,
          };
    if (
      (body.add(slash),
      (legs = [-1, 1].map((t) => {
        const n = new T.Group();
        return (
          n.position.set(0.12 * t, 0.34, 0),
          box(0.16, 0.24, 0.16, r, 0, -0.12, 0, n),
          box(0.18, 0.08, 0.24, d, 0, -0.3, -0.03, n),
          body.add(n),
          n
        );
      })),
      (torso = new T.Group()),
      (torso.position.y = 0.34),
      body.add(torso),
      box(0.46, 0.42, 0.36, a[0], 0, 0.21, 0, torso, f),
      box(0.3, 0.26, 0.04, a[1], 0, 0.23, -0.19, torso, f),
      o.metal)
    )
      for (const t of [-1, 1]) for (const e of [0, 1]) box(0.03, 0.03, 0.02, a[2], 0.11 * t, 0.14 + 0.18 * e, -0.215, torso);
    (o.emb &&
      (box(0.14, 0.14, 0.02, a[4], 0, 0.25, -0.215, torso, {
        em: 3351040,
      }).rotation.z = 0.785),
      box(0.5, 0.08, 0.4, a[3], 0, 0.02, 0, torso),
      box(0.09, 0.07, 0.02, a[4], 0, 0.02, -0.205, torso, GO));
    for (let t = 0; t < 4; t++) {
      const e = (t / 4) * Math.PI * 2;
      box(0.22, 0.13, 0.05, a[2], 0.24 * Math.sin(e), -0.06, 0.2 * Math.cos(e), torso, f).rotation.y = e;
    }
    (box(0.22, 0.1, 0.05, d, 0, 0.4, -0.16, torso), box(0.5, 0.06, 0.4, a[2], 0, 0.42, 0, torso, f));
    for (const t of [-1, 1])
      (box(0.2, 0.13, 0.3, a[1], 0.28 * t, 0.38, 0, torso, f), box(0.18, 0.07, 0.26, a[2], 0.29 * t, 0.3, 0, torso, f));
    let h = 0.66;
    if (n.neck) {
      box(0.2, 0.62, 0.2, r, 0, 0.72, 0, torso);
      for (const [t, e, n] of [
        [0.1, 0.6, -0.06],
        [-0.1, 0.85, 0.05],
        [0.05, 0.95, -0.1],
        [-0.08, 0.55, 0.1],
      ])
        box(0.06, 0.1, 0.1, l, t, e, n, torso);
      h = 1.12;
    }
    ((head = new T.Group()), (head.position.y = h), torso.add(head));
    const p = "ele" == n.ear || "hamster" == n.snout ? 0.7 : 0.64;
    if ((box(p, 0.5, 0.54, r, 0, 0, 0, head), box(p - 0.08, 0.08, 0.48, c, 0, 0.27, 0, head), n.stripes))
      for (let t = -1; t <= 1; t++)
        (box(0.04, 0.1, 0.02, l, 0.08 * t, 0.19, -0.275, head), box(0.045, 0.12, 0.02, l, 0.11 * t, 0.17, 0.275, head));
    if (n.spots)
      for (const [t, e] of [
        [-0.2, 0.15],
        [0.18, 0.18],
        [0.22, -0.02],
        [-0.24, -0.05],
      ])
        box(0.1, 0.08, 0.02, l, t, e, 0.275, head);
    for (const t of [-1, 1])
      (n.patches && box(0.18, 0.17, 0.02, l, 0.14 * t, 0.03, -0.281, head),
        box(0.13, 0.12, 0.02, WH, 0.14 * t, 0.035, -0.288, head),
        box(0.08, 0.1, 0.02, n.eye, 0.13 * t, 0.03, -0.297, head),
        box(0.04, 0.06, 0.01, BLK, 0.13 * t, 0.03, -0.306, head),
        box(0.03, 0.03, 0.01, WH, 0.11 * t, 0.065, -0.31, head));
    const u = ["cat", "fox", "round", "roundDark", "giraffe"].includes(n.ear),
      m = ["helmet", "wizard", "pirate", "viking"].includes(i) && u;
    for (const t of [-1, 1]) {
      if (
        ("cat" != n.ear ||
          m ||
          (box(0.18, 0.21, 0.12, r, 0.19 * t, 0.34, 0, head),
          box(0.09, 0.13, 0.02, PK, 0.19 * t, 0.32, -0.065, head),
          box(0.05, 0.09, 0.03, d, 0.19 * t, 0.4, -0.07, head)),
        "fox" != n.ear ||
          m ||
          (box(0.2, 0.26, 0.12, r, 0.2 * t, 0.37, 0, head),
          box(0.2, 0.08, 0.12, l, 0.2 * t, 0.48, 0, head),
          box(0.1, 0.16, 0.02, d, 0.2 * t, 0.34, -0.065, head)),
        ("round" != n.ear && "roundDark" != n.ear) ||
          m ||
          (box(0.17, 0.15, 0.1, "round" == n.ear ? r : l, 0.22 * t, 0.3, 0, head),
          "round" == n.ear && box(0.1, 0.09, 0.02, PK, 0.22 * t, 0.3, -0.055, head)),
        "flop" == n.ear && (box(0.14, 0.34, 0.22, l, 0.37 * t, -0.03, 0, head).rotation.z = 0.18 * t),
        "bunny" == n.ear)
      ) {
        const n = new T.Group();
        (n.position.set(0.13 * t, 0.24, 0),
          (n.rotation.z = 0.12 * -t),
          head.add(n),
          box(0.12, 0.44, 0.08, r, 0, 0.22, 0, n),
          box(0.06, 0.34, 0.02, PK, 0, 0.22, -0.045, n));
      }
      if (
        ("ele" == n.ear &&
          (box(0.08, 0.44, 0.38, r, 0.39 * t, 0.02, 0.02, head), box(0.02, 0.32, 0.26, 13146792, 0.43 * t, 0.02, 0.02, head)),
        "giraffe" == n.ear &&
          (m || (box(0.06, 0.18, 0.06, l, 0.1 * t, 0.34, 0, head), box(0.09, 0.07, 0.09, l, 0.1 * t, 0.45, 0, head)),
          (box(0.18, 0.08, 0.08, r, 0.36 * t, 0.18, 0, head).rotation.z = 0.4 * -t)),
        n.whisk)
      )
        for (const e of [0, 1])
          box(0.2, 0.012, 0.012, WH, 0.34 * t, -0.11 - 0.04 * e, -0.28, head).rotation.z = t * (e ? -0.15 : 0.12);
      box(0.1, 0.25, 0.36, "hamster" == n.snout ? d : c, t * (p / 2 + 0.03), -0.09, -0.04, head);
    }
    const g = n.snout;
    if (
      ("cat" == g &&
        (box(0.28, 0.13, 0.04, d, 0, -0.12, -0.275, head),
        box(0.32, 0.09, 0.12, d, 0, -0.26, -0.2, head),
        box(0.075, 0.05, 0.02, PK, 0, -0.065, -0.298, head),
        box(0.11, 0.08, 0.02, 5909045, 0, -0.16, -0.298, head),
        box(0.07, 0.035, 0.01, PK, 0, -0.185, -0.31, head)),
      "dog" == g &&
        (box(0.28, 0.18, 0.16, d, 0, -0.11, -0.32, head),
        box(0.11, 0.08, 0.05, BLK, 0, -0.04, -0.41, head),
        box(0.08, 0.1, 0.03, PK, 0, -0.22, -0.37, head),
        box(0.3, 0.06, 0.12, d, 0, -0.24, -0.24, head)),
      "fox" == g &&
        (box(0.22, 0.14, 0.18, d, 0, -0.12, -0.33, head),
        box(0.08, 0.06, 0.05, BLK, 0, -0.07, -0.43, head),
        box(0.24, 0.08, 0.1, d, 0, -0.22, -0.26, head)),
      "hamster" == g)
    ) {
      for (const t of [-1, 1]) box(0.2, 0.2, 0.2, d, 0.25 * t, -0.13, -0.17, head);
      (box(0.2, 0.11, 0.05, d, 0, -0.12, -0.28, head),
        box(0.07, 0.05, 0.02, PK, 0, -0.07, -0.305, head),
        box(0.07, 0.06, 0.02, WH, 0, -0.19, -0.3, head));
    }
    if ("trunk" == g) {
      box(0.26, 0.14, 0.05, c, 0, -0.1, -0.28, head);
      let t = new T.Group();
      (t.position.set(0, -0.1, -0.3),
        head.add(t),
        (trunkS = chain(t, 4, (t, e) => {
          (t.position.set(0, e ? -0.1 : 0, e ? -0.02 : 0),
            (t.rotation.x = e ? 0.25 : 0.4),
            box(0.14 - 0.015 * e, 0.12, 0.14 - 0.015 * e, 3 == e ? c : r, 0, -0.05, 0, t));
        })),
        box(0.12, 0.06, 0.02, 5909045, 0, -0.2, -0.25, head));
    }
    if ("long" == g) {
      box(0.3, 0.22, 0.24, d, 0, -0.13, -0.32, head);
      for (const t of [-1, 1]) box(0.04, 0.04, 0.02, l, 0.07 * t, -0.08, -0.445, head);
      box(0.16, 0.04, 0.02, 5909045, 0, -0.2, -0.445, head);
    }
    if ("zorro" == i) {
      box(p + 0.03, 0.14, 0.56, MASK, 0, 0.04, 0, head, MO);
      for (const t of [-1, 1]) box(0.16, 0.06, 0.03, MASK, 0.3 * t, 0.1, -0.28, head, MO).rotation.z = 0.35 * -t;
      ribbons = [-1, 1].map((t) => {
        const n = new T.Group();
        return (
          n.position.set(0.07 * t, 0.04, 0.29),
          head.add(n),
          chain(n, 3, (t, e) => {
            ((t.position.z = e ? 0.11 : 0), box(0.07, 0.05, 0.12, MASK, 0, 0, 0.06, t, MO));
          })
        );
      });
    }
    if ("lucha" == i) {
      const t = 16764992,
        n = 14692394;
      (box(p + 0.03, 0.3, 0.57, 2779872, 0, 0.12, 0, head, {
        sh: 40,
        sp: 3359846,
      }),
        box(0.09, 0.04, 0.52, n, 0, 0.285, 0, head));
      for (const e of [-1, 1])
        (box(0.17, 0.025, 0.01, t, 0.14 * e, 0.105, -0.296, head),
          box(0.17, 0.025, 0.01, t, 0.14 * e, -0.035, -0.296, head),
          box(0.025, 0.15, 0.01, t, 0.225 * e, 0.035, -0.296, head),
          box(0.025, 0.15, 0.01, t, 0.055 * e, 0.035, -0.296, head),
          (box(0.03, 0.16, 0.2, n, e * (p / 2 + 0.02), 0.14, -0.04, head).rotation.x = 0.4));
      ribbons = [-1, 1].map((n) => {
        const o = new T.Group();
        return (
          o.position.set(0.05 * n, 0.1, 0.29),
          head.add(o),
          chain(o, 2, (e, n) => {
            ((e.position.z = n ? 0.1 : 0), box(0.04, 0.04, 0.11, t, 0, 0, 0.05, e));
          })
        );
      });
    }
    if ("helmet" == i) {
      (box(p + 0.06, 0.18, 0.6, ARL, 0, 0.3, 0, head, AO), box(p + 0.08, 0.06, 0.62, 9082018, 0, 0.2, 0, head, AO));
      for (const t of [-1, 1]) box(0.06, 0.3, 0.42, ARL, t * (p / 2 + 0.03), 0.03, 0.02, head, AO);
      box(0.05, 0.24, 0.03, ARL, 0, 0.08, -0.31, head, AO);
      const t = new T.Group();
      (t.position.set(0, 0.4, 0.05),
        head.add(t),
        (ribbons = [
          chain(t, 3, (t, e) => {
            (t.position.set(0, e ? 0.04 : 0, e ? 0.1 : 0), (t.rotation.x = -0.4), box(0.08, 0.14, 0.12, 13115434, 0, 0.05, 0, t));
          }),
        ]));
    }
    if ("viking" == i) {
      (box(p + 0.04, 0.2, 0.58, 9079442, 0, 0.28, 0, head, AO),
        box(p + 0.06, 0.06, 0.6, GOLD, 0, 0.19, 0, head, GO),
        box(0.05, 0.2, 0.03, 9079442, 0, 0.08, -0.3, head, AO));
      for (const t of [-1, 1]) {
        const n = new T.Group();
        (n.position.set(0.34 * t, 0.3, 0),
          head.add(n),
          chain(n, 3, (e, n) => {
            (e.position.set(n ? 0.06 * t : 0, n ? 0.1 : 0, 0),
              (e.rotation.z = 0.35 * -t),
              box(0.09 - 0.02 * n, 0.14, 0.09 - 0.02 * n, 15919830, 0, 0.06, 0, e));
          }));
      }
    }
    if ("pirate" == i) {
      (box(0.92, 0.06, 0.6, BLK, 0, 0.3, 0, head), box(0.62, 0.24, 0.46, BLK, 0, 0.44, 0, head));
      for (const t of [-1, 1]) box(0.06, 0.2, 0.6, BLK, 0.45 * t, 0.38, 0, head).rotation.z = 0.5 * t;
      (box(0.64, 0.04, 0.48, GOLD, 0, 0.33, 0, head, GO), box(0.12, 0.12, 0.02, WH, 0, 0.45, -0.24, head));
      for (const t of [-1, 1]) box(0.03, 0.03, 0.01, BLK, 0.03 * t, 0.46, -0.252, head);
    }
    if ("wizard" == i) {
      const t = 5913256;
      (box(0.88, 0.05, 0.8, t, 0, 0.28, 0, head),
        cone(0.32, 0.75, t, 0, 0.68, 0, head),
        box(0.6, 0.06, 0.5, GOLD, 0, 0.33, 0, head, GO));
      for (const [t, e] of [
        [-0.12, 0.5],
        [0.1, 0.65],
        [0, 0.82],
      ])
        box(0.06, 0.06, 0.02, 16769120, t, e, 0.15 * e - 0.2, head, {
          em: 8413184,
        });
    }
    if ("crown" == i) {
      box(0.5, 0.12, 0.44, GOLD, 0, 0.33, 0, head, GO);
      for (const [t, e] of [
        [-0.2, -0.17],
        [0.2, -0.17],
        [-0.2, 0.17],
        [0.2, 0.17],
        [0, -0.2],
      ])
        box(0.08, 0.14, 0.08, GOLD, t, 0.44, e, head, GO);
      box(0.08, 0.07, 0.02, 14692394, 0, 0.33, -0.225, head, {
        em: 4194304,
      });
      for (const t of [-1, 1])
        box(0.06, 0.05, 0.02, 3837672, 0.14 * t, 0.33, -0.225, head, {
          em: 4160,
        });
    }
    const y = new T.Group();
    if (
      (y.position.set(0, 0.04, 0.2),
      torso.add(y),
      "cat" == n.tail &&
        (tailS = chain(y, 5, (t, e) => {
          (t.position.set(0, e ? 0.1 : 0, e ? 0.02 : 0),
            (t.rotation.x = e ? -0.18 : -0.6),
            box(0.13 - 0.008 * e, 0.13, 0.13, e % 2 ? l : r, 0, 0.06, 0, t));
        })),
      "fox" == n.tail &&
        (tailS = chain(y, 4, (t, e) => {
          (t.position.set(0, e ? 0.13 : 0, e ? 0.03 : 0),
            (t.rotation.x = e ? -0.2 : -0.9),
            box(0.18 + 0.02 * e, 0.16, 0.18 + 0.02 * e, 3 == e ? WH : r, 0, 0.07, 0, t));
        })),
      "dog" == n.tail &&
        (tailS = chain(y, 3, (t, e) => {
          (t.position.set(0, e ? 0.09 : 0, 0), (t.rotation.x = e ? 0.2 : -0.5), box(0.08, 0.1, 0.08, r, 0, 0.05, 0, t));
        })),
      "thin" == n.tail &&
        (tailS = chain(y, 4, (t, e) => {
          (t.position.set(0, e ? -0.08 : 0, e ? 0.03 : 0),
            (t.rotation.x = e ? 0.15 : -0.3),
            box(3 == e ? 0.08 : 0.04, 0.09, 3 == e ? 0.08 : 0.04, 3 == e ? l : r, 0, -0.04, 0, t));
        })),
      "stub" == n.tail && box(0.1, 0.08, 0.08, r, 0, 0.02, 0.04, y),
      "puff" == n.tail && box(0.17, 0.17, 0.17, WH, 0, 0.04, 0.06, y),
      s.c)
    ) {
      const [t, n, o] = s.c;
      if (s.scarf) {
        box(0.5, 0.09, 0.42, t, 0, 0.44, 0, torso);
        for (const o of [-1, 1]) {
          const a = new T.Group();
          (a.position.set(0.12 * o, 0.44, 0.2),
            torso.add(a),
            capeS.push(
              chain(a, 6, (e, o) => {
                ((e.position.y = o ? -0.1 : 0), box(0.12, 0.11, 0.03, o % 2 ? n : t, 0, -0.05, 0, e));
              }),
            ));
        }
      } else {
        const a = new T.Group();
        (a.position.set(0, 0.4, 0.2), torso.add(a), box(0.56, 0.07, 0.07, n, 0, 0, 0, a));
        for (const t of [-1, 1]) box(0.08, 0.08, 0.04, GOLD, 0.22 * t, 0, -0.04, a, GO);
        if (s.fur) {
          box(0.6, 0.1, 0.12, WH, 0, 0.03, 0, a);
          for (const t of [-0.2, 0, 0.2]) box(0.03, 0.03, 0.02, BLK, t, 0.04, -0.065, a);
        }
        capeS.push(
          chain(a, 4, (e, a) => {
            ((e.position.y = a ? -0.12 : -0.02),
              box(0.5 + 0.03 * a, 0.125, 0.03, a % 2 || 3 == a ? n : t, 0, -0.06, 0, e, {
                sh: 20,
                sp: 4198416,
              }),
              3 == a && box(0.53 + 0.03 * a, 0.03, 0.035, o, 0, -0.12, 0, e, GO));
          }),
        );
      }
    }
    ((arms = new T.Group()), arms.position.set(0, 0.36, -0.05), torso.add(arms));
    for (const t of [-1, 1]) {
      const n = new T.Vector3(0.25 * t, 0, 0),
        o = new T.Vector3(0.06 * t, -0.18, -0.3),
        s = o.clone().sub(n),
        i = box(0.13, 0.13, s.length(), a[0], 0, 0, 0, arms, f);
      (i.position.copy(n).add(o).multiplyScalar(0.5),
        i.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), s.normalize()),
        box(0.12, 0.11, 0.12, r, 0.06 * t, -0.18, -0.31, arms));
    }
    ((weapon = new T.Group()),
      weapon.position.set(0, -0.18, -0.3),
      arms.add(weapon),
      weapon.rotation.set(-0.2, 0, -0.55),
      (weapon.position.x = 0.05));
    const w = t.w,
      b = 6964272,
      v = {
        sp: 16777215,
        sh: 90,
        em: 2766404,
      };
    if (
      (slashM.color.set("staff" == w ? 8050943 : "baguette" == w ? 16769184 : 16774880),
      ("sword" != w && WEAPONS[w]) ||
        (box(0.05, 0.22, 0.05, b, 0, 0.02, 0, weapon),
        box(0.07, 0.07, 0.07, GOLD, 0, -0.12, 0, weapon, GO),
        box(0.3, 0.05, 0.07, GOLD, 0, 0.15, 0, weapon, GO),
        box(0.07, 0.95, 0.03, 15265522, 0, 0.64, 0, weapon, v),
        box(0.02, 0.72, 0.035, 11187906, 0, 0.56, 0, weapon, v)),
      "katana" == w)
    ) {
      box(0.05, 0.3, 0.05, 1710626, 0, 0.04, 0, weapon);
      for (let t = 0; t < 3; t++) box(0.055, 0.03, 0.055, 13115434, 0, 0.09 * t - 0.05, 0, weapon);
      (box(0.16, 0.03, 0.16, GOLD, 0, 0.2, 0, weapon, GO),
        box(0.045, 1.15, 0.025, 15659766, 0, 0.79, 0, weapon, v),
        (box(0.05, 0.12, 0.03, 15659766, 0.01, 1.4, 0, weapon, v).rotation.z = -0.3));
    }
    if ("baguette" == w) {
      box(0.13, 1.05, 0.13, 14196816, 0, 0.45, 0, weapon, {
        sh: 10,
      });
      for (let t = 0; t < 4; t++) box(0.14, 0.04, 0.06, 15782032, 0, 0.15 + 0.22 * t, -0.04, weapon).rotation.x = 0.5;
    }
    if (
      ("axe" == w &&
        (box(0.06, 1, 0.06, b, 0, 0.42, 0, weapon),
        box(0.36, 0.32, 0.04, ARL, 0.17, 0.82, 0, weapon, v),
        box(0.1, 0.12, 0.05, ARL, -0.08, 0.82, 0, weapon, v),
        box(0.08, 0.08, 0.08, GOLD, 0, 0.95, 0, weapon, GO)),
      "hammer" == w)
    ) {
      (box(0.06, 0.95, 0.06, b, 0, 0.4, 0, weapon), box(0.44, 0.26, 0.26, 8029332, 0, 0.92, 0, weapon, AO));
      for (const t of [-1, 1]) box(0.06, 0.28, 0.28, GOLD, 0.12 * t, 0.92, 0, weapon, GO);
    }
    if (
      ("spear" == w &&
        (box(0.05, 1.45, 0.05, b, 0, 0.55, 0, weapon),
        (box(0.13, 0.13, 0.03, ARL, 0, 1.32, 0, weapon, v).rotation.z = 0.785),
        box(0.05, 0.2, 0.03, ARL, 0, 1.45, 0, weapon, v),
        box(0.09, 0.12, 0.09, 13115434, 0, 1.18, 0, weapon)),
      "staff" == w)
    ) {
      box(0.06, 1.15, 0.06, 6965802, 0, 0.45, 0, weapon);
      for (const t of [-1, 1]) box(0.04, 0.2, 0.04, GOLD, 0.08 * t, 1.08, 0, weapon, GO).rotation.z = 0.4 * -t;
      box(0.18, 0.18, 0.18, basic(10479871), 0, 1.12, 0, weapon);
      const t = new T.Sprite(glowSpr(8050943, 0.8));
      (t.scale.set(0.9, 0.9, 1), (t.position.y = 1.12), weapon.add(t));
    }
    ((wingK = new T.Group()),
      wingK.position.set(0, 0.42, 0.22),
      torso.add(wingK),
      (wingK.visible = !1),
      (wingKs = [-1, 1].map((t) => {
        const n = new T.Group();
        return (
          (n.position.x = 0.18 * t),
          box(0.46, 0.05, 0.22, 16777215, 0.23 * t, 0, 0, n, {
            em: 5592405,
          }),
          box(0.36, 0.045, 0.16, 14740735, 0.55 * t, 0.04, 0.06, n, {
            em: 4473924,
          }),
          wingK.add(n),
          n
        );
      })));
  }
  ((bubble.position.y = 0.62), (bubble.visible = !1), kitten.add(bubble));
  const nfM = (t = {}) => {
      const n = new T.MeshPhongMaterial(
        Object.assign(
          {
            flatShading: !0,
            fog: !1,
            shininess: 30,
            specular: 3160132,
          },
          t,
        ),
      );
      return (
        (n.defines = {
          BLK: "",
          BLKO: "",
        }),
        n
      );
    },
    E = {
      rA: nfM(),
      rB: nfM(),
      fA: nfM({
        shininess: 50,
      }),
      fB: nfM({
        shininess: 50,
      }),
      w: nfM({
        transparent: !0,
        opacity: 0.85,
      }),
      eye: new T.MeshBasicMaterial({
        color: 16730714,
        fog: !1,
      }),
      dk: nfM({
        color: 1710626,
      }),
      yl: nfM({
        color: 14721072,
      }),
      wh: nfM({
        color: 16053492,
      }),
    },
    markGeo = new T.PlaneGeometry(1.2, 1.2);
  markGeo.rotateX(-Math.PI / 2);
  const MK = {};
  for (const [t, n] of [
    ["o", 16742960],
    ["r", 16724040],
    ["p", 12607743],
    ["b", 3191039],
  ])
    MK[t] = new T.MeshBasicMaterial({
      map: softTex,
      color: n,
      transparent: !0,
      opacity: 0.95,
      blending: T.AdditiveBlending,
      depthWrite: !1,
      fog: !1,
    });
  const wings = (t, n, o, a) => {
      const s = [];
      for (const i of [1, -1]) {
        const r = new T.Group();
        ((r.position.x = 0.16 * i),
          box(o, 0.04, a, n, (i * o) / 2, 0, 0, r),
          box(0.9 * o, 0.035, 0.75 * a, n, i * o * 1.4, 0, 0.04, r),
          t.add(r),
          s.push(r));
      }
      t.userData.w = s;
    },
    TY = {
      rock: {
        a: 0,
        b: 0.72,
        w: 3,
        m: "o",
        mk(t) {
          ((box(0.78, 0.5, 0.62, E.rA, 0, 0.25, 0, t).rotation.y = 0.6),
            box(0.46, 0.36, 0.42, E.rB, 0.12, 0.62, 0.05, t).rotation.set(0.2, 1, 0.15),
            box(0.3, 0.22, 0.3, E.rA, -0.36, 0.11, 0.15, t),
            box(0.18, 0.12, 0.18, E.rB, 0.38, 0.06, -0.2, t),
            (box(
              0.36,
              0.07,
              0.3,
              M(5212732, {
                nf: 1,
              }),
              0.1,
              0.82,
              0.05,
              t,
            ).rotation.y = 1),
            box(
              0.14,
              0.06,
              0.12,
              M(6266952, {
                nf: 1,
              }),
              -0.36,
              0.26,
              0.15,
              t,
            ),
            (box(0.035, 0.28, 0.02, E.dk, -0.12, 0.3, 0.33, t).rotation.z = 0.45),
            box(0.1, 0.08, 0.1, E.rB, 0.5, 0.04, 0.2, t));
        },
      },
      crow: {
        a: -0.2,
        b: 0.2,
        y: 0.92,
        cut: 1,
        w: 2,
        m: "r",
        mk(t) {
          (box(0.32, 0.24, 0.48, E.fA, 0, 0, 0, t),
            box(0.24, 0.22, 0.22, E.fB, 0, 0.08, 0.3, t),
            box(0.08, 0.06, 0.16, E.yl, 0, 0.05, 0.48, t));
          for (const e of [-1, 1]) box(0.05, 0.05, 0.02, E.eye, 0.08 * e, 0.12, 0.41, t);
          box(0.26, 0.05, 0.26, E.fA, 0, 0.02, -0.34, t);
          for (const e of [-1, 1])
            ((box(0.1, 0.04, 0.22, E.fB, 0.07 * e, 0.04, -0.44, t).rotation.y = 0.3 * e),
              box(0.03, 0.18, 0.03, E.yl, 0.08 * e, -0.2, 0.05, t),
              box(0.08, 0.02, 0.08, E.yl, 0.08 * e, -0.29, 0.08, t),
              box(0.07, 0.07, 0.02, E.wh, 0.08 * e, 0.12, 0.405, t));
          (box(0.06, 0.08, 0.1, E.fB, 0, 0.22, 0.32, t), wings(t, E.fA, 0.3, 0.34));
        },
      },
      wisp: {
        a: 0,
        b: 1.1,
        cut: 1,
        w: 2,
        m: "r",
        mk(t) {
          (box(0.6, 0.62, 0.5, E.w, 0, 0.6, 0, t),
            box(0.44, 0.2, 0.4, E.w, 0, 1, 0, t),
            box(0.16, 0.24, 0.16, E.w, -0.2, 0.2, 0, t),
            box(0.16, 0.3, 0.16, E.w, 0.05, 0.17, 0.05, t),
            box(0.14, 0.2, 0.14, E.w, 0.22, 0.22, -0.05, t));
          for (const e of [-1, 1]) box(0.1, 0.15, 0.02, E.dk, 0.13 * e, 0.72, 0.26, t);
          box(0.12, 0.07, 0.02, E.dk, 0, 0.52, 0.26, t);
          const n = new T.Sprite(glowSpr(10473727, 0.5, 1));
          (n.scale.set(2, 2, 1), (n.position.y = 0.6), t.add(n));
        },
      },
      bar: {
        a: 0.78,
        b: 1.7,
        w: 1.6,
        m: "b",
        lv: 1,
        nm: "Low Beam",
        tip: "Slide under it: swipe down",
        mk(t) {
          for (const e of [-1, 1]) box(0.16, 1.8, 0.16, E.rA, 0.7 * e, 0.9, 0, t);
          (box(1.7, 0.36, 0.36, E.rB, 0, 1.25, 0, t),
            box(1.5, 0.3, 0.04, E.fB, 0, 0.95, -0.02, t),
            box(0.3, 0.16, 0.05, E.yl, 0, 0.95, -0.05, t));
        },
      },
      spiky: {
        a: 0,
        b: 0.5,
        w: 2,
        m: "o",
        lv: 2,
        nm: "Spiky Hedgehog",
        tip: "Your sword cannot hurt it, jump over",
        mk(t) {
          (box(0.5, 0.3, 0.6, E.fA, 0, 0.17, 0, t),
            box(0.2, 0.16, 0.18, E.fB, 0, 0.16, 0.36, t),
            box(0.06, 0.05, 0.05, E.dk, 0, 0.2, 0.47, t));
          for (const e of [-1, 1])
            (box(0.05, 0.05, 0.02, E.dk, 0.07 * e, 0.25, 0.45, t),
              box(0.1, 0.06, 0.12, E.fB, 0.18 * e, 0.03, 0.2, t),
              box(0.1, 0.06, 0.12, E.fB, 0.18 * e, 0.03, -0.2, t));
          for (let e = 0; e < 14; e++)
            box(0.06, 0.32, 0.06, E.fB, rnd(-0.22, 0.22), 0.38, rnd(-0.28, 0.22), t).rotation.set(
              rnd(-0.7, 0.7),
              0,
              rnd(-0.7, 0.7),
            );
        },
      },
      roller: {
        a: 0,
        b: 0.85,
        w: 1.5,
        m: "o",
        lv: 3,
        nm: "Rolling Boulder",
        tip: "Speeds up when close. Change lanes or jump",
        mk(t) {
          const n = new T.Group();
          ((n.position.y = 0.42),
            t.add(n),
            (t.userData.r = n),
            box(0.8, 0.8, 0.8, E.rA, 0, 0, 0, n),
            (box(0.86, 0.5, 0.5, E.rB, 0, 0, 0, n).rotation.x = 0.78),
            (box(0.5, 0.86, 0.5, E.rB, 0, 0, 0, n).rotation.z = 0.4));
        },
      },
      bat: {
        a: -0.2,
        b: 0.28,
        y: 1.55,
        cut: 1,
        w: 1.5,
        m: "p",
        lv: 4,
        nm: "Bat",
        tip: "Hangs high. Do not jump under it, or slash it",
        mk(t) {
          box(0.26, 0.24, 0.26, E.fA, 0, 0, 0, t);
          for (const e of [-1, 1])
            (box(0.07, 0.14, 0.06, E.fA, 0.09 * e, 0.17, 0, t), box(0.05, 0.05, 0.02, E.eye, 0.06 * e, 0.03, 0.14, t));
          wings(t, E.fB, 0.36, 0.26);
        },
      },
      hopper: {
        a: 0,
        b: 0.6,
        cut: 1,
        w: 1.5,
        m: "r",
        lv: 5,
        nm: "Hopping Slime",
        tip: "Hops between lanes, slash it",
        mk(t) {
          const n = new T.Group();
          (t.add(n), (t.userData.b = n), box(0.62, 0.5, 0.56, E.w, 0, 0.25, 0, n), box(0.4, 0.12, 0.36, E.w, 0, 0.55, 0, n));
          for (const t of [-1, 1])
            (box(0.12, 0.12, 0.02, E.wh, 0.13 * t, 0.33, 0.29, n), box(0.06, 0.07, 0.02, E.dk, 0.13 * t, 0.32, 0.3, n));
        },
      },
      brute: {
        a: 0,
        b: 1.3,
        cut: 1,
        hp: 2,
        w: 1.2,
        m: "r",
        lv: 6,
        nm: "Shield Goblin",
        tip: "Takes two sword hits",
        mk(t) {
          (box(0.6, 0.6, 0.45, E.fA, 0, 0.6, 0, t),
            box(0.44, 0.4, 0.4, E.fA, 0, 1.1, 0, t),
            box(0.64, 0.1, 0.49, E.rB, 0, 0.42, 0, t),
            box(0.12, 0.1, 0.04, E.yl, 0, 0.42, 0.25, t));
          for (const e of [-1, 1])
            (box(0.05, 0.1, 0.04, E.wh, 0.1 * e, 0.96, 0.21, t),
              (box(0.08, 0.18, 0.08, E.wh, 0.16 * e, 1.36, 0, t).rotation.z = 0.4 * -e));
          for (const e of [-1, 1])
            (box(0.18, 0.3, 0.18, E.fA, 0.17 * e, 0.15, 0, t),
              box(0.08, 0.06, 0.02, E.eye, 0.1 * e, 1.14, 0.21, t),
              box(0.1, 0.16, 0.06, E.fA, 0.28 * e, 1.3, 0, t));
          const n = new T.Group();
          (n.position.set(0, 0.7, 0.32),
            t.add(n),
            (t.userData.sh = n),
            box(0.7, 0.8, 0.08, E.fB, 0, 0, 0, n),
            box(0.2, 0.2, 0.04, E.yl, 0, 0, 0.05, n),
            (box(0.1, 0.7, 0.1, E.rB, 0.38, 0.9, 0.1, t).rotation.z = -0.3));
        },
      },
      fence: {
        a: 0,
        b: 1.5,
        hw: 1.25,
        w: 1,
        m: "o",
        lv: 7,
        nm: "Fence",
        tip: "Blocks two lanes, find the gap",
        mk(t) {
          for (let e = 0; e < 6; e++)
            (box(0.18, 1.5, 0.14, E.rA, 0.56 * e - 1.4, 0.75, 0, t),
              (box(0.13, 0.13, 0.14, E.rA, 0.56 * e - 1.4, 1.52, 0, t).rotation.z = 0.785));
          ((box(2.8, 0.1, 0.06, E.rB, 0, 0.75, 0.1, t).rotation.z = 0.42),
            box(3.1, 0.14, 0.1, E.rB, 0, 1.1, 0.08, t),
            box(3.1, 0.14, 0.1, E.rB, 0, 0.4, 0.08, t));
        },
      },
      orb: {
        a: -0.3,
        b: 0.3,
        y: 0.55,
        pk: 1,
        mk(t) {
          t.add(new T.Mesh(orbGeo, basic(16769658)));
          const n = new T.Sprite(glowSpr(16760896, 0.9, 1));
          (n.scale.set(1.3, 1.3, 1), t.add(n));
        },
      },
      fish: {
        a: -0.25,
        b: 0.25,
        y: 0.55,
        pk: 1,
        mk(t) {
          const e = {
            nf: 1,
            em: 6961664,
            sp: 16768392,
            sh: 70,
          };
          (box(0.34, 0.2, 0.08, 15905354, 0, 0, 0, t, e),
            box(0.12, 0.24, 0.06, 12876322, -0.22, 0, 0, t, e),
            box(0.04, 0.04, 0.1, BLK, 0.1, 0.03, 0, t, {
              nf: 1,
            }));
        },
      },
      shot: {
        a: -0.3,
        b: 0.3,
        y: 0.55,
        cut: 1,
        m: "r",
        mk(t) {
          (box(0.42, 0.42, 0.42, E.fB, 0, 0, 0, t).rotation.set(0.6, 0.6, 0), box(0.3, 0.3, 0.3, basic(16769184), 0, 0, 0, t));
          const n = new T.Sprite(glowSpr(16751184, 0.9, 1));
          (n.scale.set(1.8, 1.8, 1), t.add(n));
        },
      },
      magnet: {
        a: -0.35,
        b: 0.35,
        y: 0.7,
        pk: 1,
        mk(t) {
          const n = {
            nf: 1,
            em: 4194304,
          };
          for (const e of [-1, 1])
            (box(0.12, 0.36, 0.12, 14694970, 0.15 * e, 0.04, 0, t, n),
              box(0.13, 0.1, 0.13, 15265522, 0.15 * e, 0.26, 0, t, {
                nf: 1,
                em: 4473924,
              }));
          box(0.42, 0.12, 0.12, 14694970, 0, -0.18, 0, t, n);
          const o = new T.Sprite(glowSpr(16744576, 0.7, 1));
          (o.scale.set(1.3, 1.3, 1), t.add(o));
        },
      },
      shield: {
        a: -0.35,
        b: 0.35,
        y: 0.7,
        pk: 1,
        mk(t) {
          (box(0.38, 0.44, 0.08, 3837672, 0, 0, 0, t, {
            nf: 1,
            em: 1060960,
          }),
            box(0.16, 0.16, 0.04, 16765024, 0, 0.02, 0.05, t, {
              nf: 1,
              em: 6307840,
            }));
          const n = new T.Sprite(glowSpr(8050943, 0.8, 1));
          (n.scale.set(1.4, 1.4, 1), t.add(n));
        },
      },
      wing: {
        a: -0.35,
        b: 0.35,
        y: 0.7,
        pk: 1,
        mk(t) {
          for (const e of [-1, 1])
            box(0.34, 0.08, 0.18, 16777215, 0.2 * e, 0 * e, 0, t, {
              nf: 1,
              em: 6710886,
            }).rotation.z = 0.5 * e;
          box(0.12, 0.12, 0.12, 16769658, 0, -0.05, 0, t, {
            nf: 1,
            em: 8413184,
          });
          const n = new T.Sprite(glowSpr(16777215, 0.7, 1));
          (n.scale.set(1.4, 1.4, 1), t.add(n));
        },
      },
      plat: {
        mk(t) {
          ((t.userData.b = box(1, 1, 1, E.rA, 0, 0.5, 0, t)), (t.userData.c = box(1, 1, 1, E.rB, 0, 1, 0, t)));
          const n = new T.Mesh(markGeo, MK.o);
          ((n.position.y = 0.03), t.add(n), (t.userData.m = n));
        },
      },
      heart: {
        a: -0.3,
        b: 0.3,
        y: 0.7,
        pk: 1,
        mk(t) {
          const n = {
            nf: 1,
            em: 6950944,
          };
          for (const e of [-1, 1]) box(0.18, 0.18, 0.12, 16730730, 0.09 * e, 0.06, 0, t, n);
          box(0.22, 0.2, 0.12, 16730730, 0, -0.06, 0, t, n).rotation.z = 0.78;
          const o = new T.Sprite(glowSpr(16738954, 0.7, 1));
          (o.scale.set(1.2, 1.2, 1), t.add(o));
        },
      },
    },
    orbGeo = new T.OctahedronGeometry(0.17);
  const WALLX = 3.28, // the kitten's paws on a chasm wall (the stone face is at |x| = 3.31)
    WALLY = 1.3, // running height on the wall
    wallMark = new T.PlaneGeometry(1.3, 1.3);
  wallMark.rotateY(-Math.PI / 2);
  // Iron spikes on a chasm wall: hop off the stone to pass them. Built for a wall on +x, turned around for -x.
  TY.wspike = {
    y: WALLY,
    a: -0.35,
    b: 0.35,
    hw: 0.45,
    mk(t) {
      box(0.12, 0.95, 1.15, E.rB, 0.3, 0, 0, t);
      for (const [e, n] of [
        [0.24, -0.3],
        [-0.2, 0],
        [0.24, 0.3],
      ])
        cone(0.13, 0.62, E.dk, 0, e, n, t, cone4).rotation.z = Math.PI / 2;
      const n = new T.Mesh(wallMark, MK.r);
      ((n.position.x = 0.35), t.add(n));
    },
  };
  for (const t in TY) TY[t].pool = [];
  function getFoe(t) {
    const n = TY[t];
    let o = n.pool.pop();
    return (
      o ||
        ((o = new T.Group()),
        n.mk(o),
        n.m &&
          ((t, n, o = 0, a = 1) => {
            const s = new T.Mesh(markGeo, MK[n]);
            ((s.position.y = 0.03 - o), s.scale.set(1.3 * a, 1, 1.6), t.add(s));
          })(o, n.m, n.y || 0, n.hw ? 3 : 1),
        (o.userData.k = t)),
      o.rotation.set(0, 0, 0),
      o.userData.sh && (o.userData.sh.visible = !0),
      o
    );
  }
  const parts = [];
  let pI = 0;
  for (let t = 0; t < 90; t++) {
    const t = new T.Mesh(CUBE, basic(16777215));
    ((t.visible = !1),
      scene.add(t),
      parts.push({
        m: t,
        l: 0,
      }));
  }
  function burst(t, e, n, o, a, s = 4, i = 0.08) {
    for (let r = 0; r < a; r++) {
      const a = parts[pI++ % 90];
      ((a.m.material = basic(o)),
        a.m.position.set(t, e, n),
        (a.m.visible = !0),
        (a.s = i),
        (a.vx = (Math.random() - 0.5) * s),
        (a.vy = Math.random() * s),
        (a.vz = (Math.random() - 0.5) * s),
        (a.l = 0.45 + 0.3 * Math.random()));
    }
  }
  const WX = {
      rain: {
        n: 600,
        vy: [12, 17],
        vx: -1.8,
        len: [0.05, 0.42, -0.04],
        c: 14674674,
        op: 0.42,
        sp: 1,
      },
      dust: {
        n: 320,
        vy: [-0.2, 0.2],
        vx: 9,
        len: [0.32, 0.02, 0],
        c: 16177320,
        op: 0.35,
        low: 1,
      },
      snow: {
        n: 520,
        vy: [1, 2.2],
        vx: 0.4,
        wob: 0.9,
        len: [0.03, 0.05, 0],
        c: 16777215,
        op: 0.9,
      },
      petals: {
        n: 300,
        vy: [0.7, 1.4],
        vx: 1.1,
        wob: 1.2,
        len: [0.07, 0.03, 0.03],
        c: 16758992,
        op: 0.95,
      },
      embers: {
        n: 260,
        vy: [-2.6, -1],
        vx: 0.6,
        wob: 0.8,
        len: [0.03, 0.06, 0],
        c: 16747056,
        op: 1,
      },
      sparks: {
        n: 220,
        vy: [-0.3, 0.3],
        vx: 0.2,
        wob: 0.6,
        len: [0.03, 0.03, 0],
        c: 10481919,
        op: 1,
      },
      feathers: {
        n: 120,
        vy: [0.3, 0.7],
        vx: 1.5,
        wob: 1.5,
        len: [0.1, 0.03, 0.04],
        c: 16777215,
        op: 0.9,
      },
      leaves: {
        n: 260,
        vy: [0.8, 1.6],
        vx: 1.4,
        wob: 1.4,
        len: [0.08, 0.04, 0.03],
        c: 14711338,
        op: 1,
      },
    },
    wP = new Float32Array(3600),
    wVy = new Float32Array(600),
    wVx = new Float32Array(600);
  let wx = WX.rain;
  function seedW(t, e) {
    const n = rnd(-8, 8),
      o = wx.low ? rnd(0.05, 3) : e ? rnd(0, 9) : wx.vy[0] < 0 ? rnd(-0.5, 1) : rnd(7, 10),
      a = rnd(-34, 8),
      s = wx.len;
    (wP.set([n, o, a, n + s[0], o + s[1], a + s[2]], 6 * t),
      (wVy[t] = rnd(wx.vy[0], wx.vy[1])),
      (wVx[t] = wx.vx * rnd(0.7, 1.3)));
  }
  const wG = new T.BufferGeometry();
  wG.setAttribute("position", new T.BufferAttribute(wP, 3));
  const wM = new T.LineBasicMaterial({
      transparent: !0,
    }),
    wL = new T.LineSegments(wG, wM);
  ((wL.frustumCulled = !1), scene.add(wL));
  const ringGeo = new T.RingGeometry(0.03, 0.07, 8);
  ringGeo.rotateX(-Math.PI / 2);
  const spl = [];
  for (let t = 0; t < 40; t++) {
    const t = new T.Mesh(
      ringGeo,
      new T.MeshBasicMaterial({
        color: 15134966,
        transparent: !0,
        opacity: 0,
        depthWrite: !1,
      }),
    );
    ((t.position.y = 0.025),
      scene.add(t),
      spl.push({
        m: t,
        l: 0,
      }));
  }
  let splT = 0,
    splI = 0;
  const LS = {
      get(t, e) {
        try {
          const n = localStorage.getItem("kk5-" + t);
          return n ? JSON.parse(n) : e;
        } catch (t) {
          return e;
        }
      },
      set(t, e) {
        try {
          localStorage.setItem("kk5-" + t, JSON.stringify(e));
        } catch (t) {}
      },
    },
    SET = Object.assign(
      {
        mus: 6,
        sfx: 8,
        q: 1,
        shake: 1,
        curve: 1,
        dith: 0,
        vib: 1,
      },
      LS.get("set7", {}),
    ),
    SAVE = Object.assign(
      {
        fish: 0,
        best: 0,
        up: {},
        ach: {},
        st: {},
        local: [],
        hero: {
          a: "cat",
          h: "zorro",
          c: "red",
          o: "knight",
          w: "sword",
        },
        own: {},
        tips: {},
        bestD: 0,
      },
      LS.get("save", {}),
    ),
    save = () => LS.set("save", SAVE),
    saveSet = () => LS.set("set7", SET),
    st = (t, e = 1) => ((SAVE.st[t] = (SAVE.st[t] || 0) + e), SAVE.st[t]);
  buildHero(SAVE.hero);
  let ac = null,
    mG = null,
    sG = null,
    muted = !1,
    mT = null,
    nn = 0,
    step = 0,
    bar = 0,
    nb = null,
    trans = 0,
    tempo = 0.115;
  function vol() {
    ac && ((mG.gain.value = muted ? 0 : SET.mus / 10), (sG.gain.value = muted ? 0 : SET.sfx / 10));
  }
  function initAudio() {
    if (!ac)
      try {
        ((ac = new (window.AudioContext || window.webkitAudioContext)()),
          (mG = ac.createGain()),
          (sG = ac.createGain()),
          mG.connect(ac.destination),
          sG.connect(ac.destination),
          vol(),
          (nb = ac.createBuffer(1, 2 * ac.sampleRate, ac.sampleRate)));
        const t = nb.getChannelData(0);
        let e = 0;
        for (let n = 0; n < t.length; n++) ((e = (e + 0.02 * (2 * Math.random() - 1)) / 1.02), (t[n] = 3.5 * e));
      } catch (t) {}
  }
  function tone(t, e, n = "square", o = 0.06, a = 0, s, i) {
    if (!ac) return;
    s = s ?? ac.currentTime;
    const r = ac.createOscillator(),
      c = ac.createGain();
    ((r.type = n),
      r.frequency.setValueAtTime(t, s),
      a && r.frequency.exponentialRampToValueAtTime(a, s + e),
      c.gain.setValueAtTime(o, s),
      c.gain.exponentialRampToValueAtTime(8e-4, s + e),
      r.connect(c).connect(i || sG),
      r.start(s),
      r.stop(s + e + 0.02));
  }
  function rumble() {
    if (!ac || !nb) return;
    const t = ac.createBufferSource(),
      e = ac.createGain(),
      n = ac.createBiquadFilter();
    ((t.buffer = nb), (n.type = "lowpass"), (n.frequency.value = 380));
    const o = ac.currentTime;
    (e.gain.setValueAtTime(0, o),
      e.gain.linearRampToValueAtTime(0.5, o + 0.08),
      e.gain.exponentialRampToValueAtTime(0.001, o + 1.9),
      t.connect(n).connect(e).connect(sG),
      t.start(o),
      t.stop(o + 2));
  }
  const mf = (t) => 440 * Math.pow(2, (t + trans - 69) / 12),
    BASS = [45, 45, 52, 45, 41, 41, 48, 41, 43, 43, 50, 43, 40, 40, 47, 40],
    MEL = [
      [69, 0, 72, 76, 74, 0, 72, 0, 71, 0, 74, 79, 76, 0, 0, 0],
      [69, 72, 76, 81, 79, 77, 76, 74, 71, 74, 79, 77, 76, 0, 64, 0],
    ],
    BMEL = [69, 0, 69, 72, 0, 69, 75, 0, 74, 0, 72, 0, 69, 0, 68, 0],
    now = () => (ac ? ac.currentTime : 0),
    seq = (t, e, n = 0.045, o = "square") => t.forEach((t, a) => tone(t, e, o, n, 0, now() + a * e * 0.45)),
    sfx_kill = () => seq([880, 1320], 0.1, 0.04),
    sfx_fish = () => seq([988, 1319], 0.1, 0.04),
    sfx_orb = () => seq([1568, 2093], 0.1, 0.06, "triangle"),
    sfx_heart = () => seq([784, 988, 1175, 1568], 0.12),
    sfx_clink = () => tone(2200, 0.05, "square", 0.03, 1800),
    sfx_pup = () => seq([660, 880, 1100, 1320, 1760], 0.1),
    sfx_shield = () => {
      (tone(300, 0.12, "square", 0.05, 150), tone(1800, 0.06, "square", 0.03));
    },
    sfx_gate = () => seq([523, 659, 784, 1047, 1319], 0.18),
    sfx_ui = () => tone(880, 0.04, "square", 0.025),
    sfx_crow = () => {
      (tone(760, 0.12, "sawtooth", 0.04, 420), tone(640, 0.1, "sawtooth", 0.03, 380, now() + 0.13));
    },
    sfx_ach = () => seq([1047, 1319, 1568, 2093], 0.14, 0.05, "triangle"),
    UPG = [
      {
        id: "day",
        n: "Long Day",
        d: "The sun sets 8% slower",
        c: [15, 30, 50, 80, 120],
      },
      {
        id: "spark",
        n: "Bright Sparks",
        d: "Each spark lifts the sun higher",
        c: [15, 30, 50, 80, 120],
      },
      {
        id: "armor",
        n: "Sturdy Armor",
        d: "+1 heart",
        c: [60, 150],
      },
      {
        id: "mag",
        n: "Lasting Power-ups",
        d: "+2 s to magnet, shield and wings",
        c: [20, 40, 70, 110],
      },
      {
        id: "sword",
        n: "Long Sword",
        d: "Your strike reaches farther",
        c: [30, 60, 100],
      },
      {
        id: "luck",
        n: "Lucky Kitten",
        d: "More power-ups and hearts",
        c: [25, 55, 90],
      },
    ],
    up = (t) => SAVE.up[t] || 0,
    maxHp = () => 3 + up("armor"),
    pupDur = () => 8 + 2 * up("mag"),
    ACH = [
      ["FIRST_GATE", "First Gate", "Pass through a gate"],
      ["WORLD_TOUR", "World Tour", "Reach level 9, all eight lands"],
      ["BOSS_1", "Guardian Slayer", "Defeat a boss"],
      ["BOSS_5", "Bane of Guardians", "Defeat 5 bosses in total"],
      ["FISH_100", "Fish Tycoon", "Collect 100 fish in total"],
      ["ORB_50", "Sun Collector", "Catch 50 sparks in one run"],
      ["KILL_100", "Knight of the Sword", "Defeat 100 foes in total"],
      ["FLAWLESS", "Not a Scratch", "Clear a level without damage"],
      ["LAST_RAY", "On the Last Ray", "Pass a gate when the sun has almost set"],
      ["SCORE_5K", "Five Thousand", "Score 5000 points"],
      ["SCORE_20K", "Bridge Legend", "Score 20000 points"],
      ["HIGHRUN", "High Runner", "Run 150 steps on platforms in one run"],
      ["SHIELD_SAVE", "Shielded", "A shield saved you from a hit"],
      ["SHIELD_BREAKER", "Shield Breaker", "Defeat 10 shield goblins"],
      ["FULL_GEAR", "Fully Geared", "Buy every upgrade"],
      ["WARDROBE", "Fashion Knight", "Own 10 wardrobe items"],
      ["WALL_RUN", "Wall Runner", "Run along a wall over a chasm"],
      ["WALL_10", "Centrifugal Cat", "Complete 10 wall runs in total"],
      ["WALL_PERFECT", "Spark Rider", "Catch every spark on a wall run"],
      ["SECOND_WIND", "Second Wind", "Continue a run with fish"],
      ["PAST_BEST", "Past the Flag", "Run past your best distance"],
    ];
  let toastQ = [],
    toastT = 0;
  function toast(t) {
    toastQ.push(t);
  }
  function unlock(t) {
    if (!SAVE.ach[t]) {
      ((SAVE.ach[t] = Date.now()), save(), toast("🏆 <b>" + ACH.find((e) => e[0] == t)[1] + "</b>"), sfx_ach());
      try {
        window.KK_STEAM && window.KK_STEAM.activate(t);
      } catch (t) {}
    }
  }
  let DB = null,
    USER = null,
    UID = null;
  setTimeout(async function () {
    try {
      if (!window.claude || !claude.use) return;
      ((USER = await claude.use("user")), (DB = await claude.use("db")), USER && (UID = await USER.id()), UID || (DB = null));
    } catch (t) {
      DB = null;
    }
  }, 50);
  let state = "title",
    paused = !1,
    speed = 5,
    sMul = 1,
    dist = 0,
    score = 0,
    rowT = 0,
    shake = 0,
    time = 0,
    boltT = 12,
    flash = 0,
    thAt = -1,
    level = 0,
    cur = -1,
    gateD = 1 / 0,
    lvS = 0,
    lvLen = 600,
    timeLeft = 1,
    timeMax = 1,
    since = 0,
    combo = 0,
    hold = 0,
    dusk = 0,
    hurtT = 0,
    hudT = 0,
    aid = 0,
    boss = null,
    bossDone = !1,
    coinsRun = 0,
    run = {},
    bT = 0;
  const P = {
    lane: 0,
    x: 0,
    y: 0,
    vy: 0,
    gr: !0,
    atk: 0,
    cd: 0,
    inv: 0,
    ph: 0,
    ls: 0,
    hp: 3,
    dj: 0,
    mag: 0,
    shield: 0,
    wing: 0,
    sl: 0,
    wall: 0, // +1 / -1 while running on a chasm wall on that side
    wz: null, // the chasm zone of that wall
    wl: 1, // leap progress onto the wall (1 = pressed to the stone)
    wh: 0, // hop distance away from the wall, and its speed
    wv: 0,
    rz: 0, // roll of the whole kitten (a quarter turn on a wall)
    fall: 0, // falling into a chasm
    jb: 0, // jump pressed a moment before landing
    ct: 0, // coyote time after running off a ledge
  };
  let obs = [];
  const locOf = (t) => t % L8.length,
    isBossLv = (t) => t % 3 == 2,
    BOSSN = [
      "Bridge Gargoyle",
      "Sand Golem",
      "Ice Yeti",
      "Sakura Guardian",
      "Lava Golem",
      "Crystal Colossus",
      "Sky Griffin",
      "Pumpkin King",
    ];
  function setLoc(e) {
    if (cur == e) return;
    const n = L8[e],
      o = L8[cur];
    ((cur = e), locAssets(n));
    const a = L8[(e + L8.length - 2) % L8.length];
    if (a !== n && a !== o && a.pm) {
      for (const t of [a.pm, a.sm]) t && (t.map.dispose(), t.bumpMap.dispose(), t.dispose());
      a.pm = a.sm = null;
    }
    const s = (function (t) {
      const e = t.sky;
      return ctex(
        512,
        256,
        (t, n, o) => {
          const a = t.createLinearGradient(0, 0, 0, o / 2);
          ([e[0], e[1], e[2], e[3]].forEach((t, e) => a.addColorStop([0, 0.45, 0.8, 1][e], t)),
            (t.fillStyle = a),
            t.fillRect(0, 0, n, o / 2),
            px(t, e[3], 0, o / 2, n, o / 2));
          for (let a = 0; a < 40; a++) {
            const a = rnd(0.12 * o, 0.46 * o),
              s = rnd(0, n),
              i = rnd(30, 110),
              r = rnd(2, 5);
            ((t.fillStyle = `rgba(${Math.random() < 0.5 ? e[4] : e[5]},${rnd(0.07, 0.17)})`),
              t.fillRect(s, a, i, r),
              t.fillRect(s - n, a, i, r));
          }
          const s = o / 2 + 1,
            i = (e, o) => {
              ((t.fillStyle = e), t.beginPath(), t.moveTo(0, s));
              for (let e = 0; e <= n; e += 2) t.lineTo(e, s - o(e));
              (t.lineTo(n, s), t.fill());
            },
            r = (e, n, o) => {
              (t.beginPath(), t.moveTo(e - n / 2, s), t.lineTo(e, s - o), t.lineTo(e + n / 2, s), t.fill());
            },
            c = e[6];
          if (
            ([
              [e[7], 1],
              [e[8], 0.6],
            ].forEach(([e, o], a) => {
              if (((t.fillStyle = e), "city" == c)) {
                let a = 0;
                for (; a < n;) {
                  const n = rnd(7, 20),
                    i = rnd(7, 22) * o;
                  (px(t, e, a, s - i, n, i + 2), Math.random() < 0.3 && r(a + n / 2, 5, i + rnd(9, 23)), (a += n + rnd(-2, 3)));
                }
              } else if ("dunes" == c || "hills" == c)
                i(
                  e,
                  (t) =>
                    o *
                      ("dunes" == c ? 13 : 15) *
                      (0.55 + 0.45 * Math.sin((t / n) * Math.PI * ("dunes" == c ? 6 : 4) * (a + 1) + 2 * a)) +
                    3,
                );
              else if ("pines" == c || "trees" == c) {
                let a = 0;
                for (; a < n;) {
                  const n = rnd(10, 20) * o;
                  ("pines" == c
                    ? r(a, 0.45 * n, n)
                    : (t.beginPath(), t.arc(a, s - 0.6 * n, 0.45 * n, 0, 7), t.fill(), px(t, e, a - 1, s - 0.4 * n, 2, 0.4 * n)),
                    (a += rnd(3, 7)));
                }
              } else if ("volcano" == c) {
                if ((i(e, (t) => o * (6 + 4 * Math.sin(t / 30))), !a))
                  for (const n of [120, 380])
                    (r(n, 90, 46), (t.fillStyle = "rgba(255,120,40,.5)"), t.fillRect(n - 4, s - 48, 8, 6), (t.fillStyle = e));
              } else if ("spikes" == c) {
                let e = 0;
                for (; e < n;) (r(e, rnd(4, 10), rnd(6, 24) * o), (e += rnd(3, 8)));
                for (t.beginPath(), t.moveTo(0, 0), e = 0; e <= n; e += rnd(4, 9)) t.lineTo(e, rnd(6, 40) * o);
                (t.lineTo(n, 0), t.fill());
              } else if ("clouds" == c)
                for (let e = 0; e < 60; e++) (t.beginPath(), t.arc(rnd(0, n), s + rnd(-4, 10), rnd(6, 18) * o, 0, 7), t.fill());
            }),
            "city" == c)
          )
            for (let e = 0; e < 40; e++) px(t, `rgba(255,200,120,${rnd(0.15, 0.35)})`, 0 | rnd(0, n), (s - rnd(2, 15)) | 0);
        },
        0,
      );
    })(n);
    ((sky.material.map = s),
      (sky.material.needsUpdate = !0),
      o && o.skyT && o.skyT.dispose(),
      (n.skyT = s),
      hemi.color.set(n.hs),
      hemi.groundColor.set(n.hg),
      sun.material.color.set(n.sun),
      mistMat.color.set(n.mist),
      (function (t) {
        ((wx = WX[t]), wM.color.set(wx.c), (wM.opacity = wx.op));
        for (let t = 0; t < 600; t++) seedW(t, 1);
        wG.setDrawRange(0, 2 * wx.n);
      })(n.wx),
      applyWx(),
      (trans = n.mus),
      post.uniforms.fc.value.set(n.gate[3]).multiplyScalar(0.7),
      (function (t) {
        for (const [e, n, o] of [
          [E.rA, t.rk[0], 0.22],
          [E.rB, t.rk[1], 0.22],
          [E.fA, t.fo[0], 0.25],
          [E.fB, t.fo[1], 0.25],
          [E.w, t.wi, 0.45],
        ])
          (e.color.set(n), e.emissive.set(n).multiplyScalar(o));
      })(n),
      ($("locTxt").textContent = n.n),
      zoneColors(n));
  }
  function banner(e, n, o) {
    (($("bLvl").textContent = e), ($("bName").textContent = n), ($("bTip").textContent = o || ""));
    const a = $("banner");
    (a.classList.remove("show"), a.offsetWidth, a.classList.add("show"));
  }
  function startLevel() {
    var t;
    ((lvS = dist),
      (t = level),
      (lvLen = 560 + 45 * Math.min(t, 10)),
      (gateD = lvS + lvLen),
      (timeMax = 1),
      (timeLeft = Math.min(1, timeLeft + 0.35)),
      (since = 0),
      (bossDone = !1),
      (run.lvHit = 0),
      gate && (scene.remove(gate), (gate = null)));
  }
  function hud() {
    (($("score").firstChild.nodeValue = Math.floor(score)),
      ($("best").textContent = SAVE.best ? "best " + SAVE.best : ""),
      ($("coins").textContent = "🐟 " + SAVE.fish));
    const e = $("hud");
    if (
      ((e.style.visibility = "play" != state || paused ? "hidden" : "visible"),
      e.classList.toggle("boss", !!boss),
      "play" != state)
    )
      return;
    let n = "";
    for (let t = 0; t < maxHp(); t++) n += `<span class="${t < P.hp ? "" : "lost"}">♥</span>`;
    (($("hearts").innerHTML = n),
      ($("timeTxt").innerHTML =
        "☀ " +
        Math.round(100 * Math.max(0, timeLeft)) +
        "% <small>" +
        (hold ? "holding" : "setting") +
        (combo > 2 ? " ✨×" + combo : "") +
        "</small>"),
      ($("timeBar").style.width = 100 * clamp(timeLeft / timeMax, 0, 1) + "%"),
      ($("progBar").style.width = 100 * clamp((dist - lvS) / lvLen, 0, 1) + "%"),
      $("timeBox").classList.toggle("low", timeLeft < 0.25 && !hold),
      $("timeBox").classList.toggle("hold", !!hold),
      $("timeBox").classList.toggle("hurt", hurtT > 0),
      boss && (($("bossName").textContent = boss.name), ($("bossBar").style.width = (boss.hp / boss.max) * 100 + "%")));
    let o = "";
    (P.mag > 0 && (o += "🧲" + Math.ceil(P.mag) + " "),
      P.shield > 0 && (o += "🛡" + Math.ceil(P.shield) + " "),
      P.wing > 0 && (o += "🪽" + Math.ceil(P.wing)),
      ($("pups").textContent = o));
  }
  function drop(t) {
    (scene.remove(t.g), TY[t.k].pool.push(t.g));
  }
  function clearObs(t) {
    for (const e of obs)
      (t && !TY[e.k].pk && "plat" != e.k && burst(e.g.position.x, 0.6, e.g.position.z, 14083566, 4, 3), drop(e));
    obs = [];
  }
  function start() {
    if (!SAVE.seen) return ((SAVE.seen = 1), save(), void panel("story"));
    (initAudio(),
      ac && "suspended" == ac.state && ac.resume(),
      ac &&
        !mT &&
        ((nn = ac.currentTime + 0.05),
        (mT = setInterval(() => {
          for (; nn < ac.currentTime + 0.12;) {
            if ("play" == state && !paused) {
              tone(mf(BASS[step] - (boss ? 1 : 0)), 0.9 * tempo, "square", 0.03, 0, nn, mG);
              const t = boss ? BMEL[step] : MEL[bar % 2][step];
              (t && tone(mf(t), 1.6 * tempo, boss ? "sawtooth" : "triangle", boss ? 0.03 : 0.06, 0, nn, mG),
                timeLeft < 0.2 && step % 4 == 0 && tone(mf(93), 0.05, "square", 0.025, 0, nn, mG));
            }
            ((nn += tempo), (step = (step + 1) % 16), step || bar++);
          }
        }, 25))),
      (function () {
        (clearObs(),
          endBoss(0),
          Object.assign(P, {
            lane: 0,
            x: 0,
            y: 0,
            vy: 0,
            gr: !0,
            atk: 0,
            cd: 0,
            inv: 0,
            hp: maxHp(),
            dj: 0,
            mag: 0,
            shield: 0,
            wing: 0,
            sl: 0,
            wall: 0,
            wz: null,
            wl: 1,
            wh: 0,
            wv: 0,
            rz: 0,
            fall: 0,
            jb: 0,
            ct: 0,
          }),
          (turns.length = 0),
          (dist = 0),
          (score = 0),
          (level = 0),
          (sMul = 1),
          (timeLeft = 1),
          (since = 0),
          (combo = 0),
          (shake = 0),
          (rowT = 2),
          (coinsRun = 0),
          (run = {
            orbs: 0,
            plat: 0,
            lvHit: 0,
            cat: {},
            dist: 0,
            zn: 0,
            lastZ: 0,
            novice: !(SAVE.st.gates > 0),
          }),
          BEND.value.set(0, 0),
          cur && (setLoc(0), (flash = 0.8)));
        for (const t of segs) setSeg(t, 0);
        (resetZones(), resetBest(), startLevel());
      })(),
      (state = "play"),
      (paused = !1),
      closeOverlay(),
      banner("Level 1", L8[cur].n, "Catch sparks to keep the sun up"),
      hud());
  }
  function finishRun() {
    const t = Math.floor(score);
    return (
      (function (t, e) {
        (SAVE.local.push({
          s: t,
          l: e,
          d: Date.now(),
        }),
          SAVE.local.sort((t, e) => e.s - t.s),
          (SAVE.local = SAVE.local.slice(0, 10)),
          save());
      })(t, level + 1),
      (async function (t, e) {
        if (DB)
          try {
            const n = DB.doc("scores/" + UID),
              o = await n.get();
            t > ((o.exists && o.data().best) || 0) &&
              (await n.set({
                best: t,
                level: e,
                t: Date.now(),
              }));
          } catch (t) {}
      })(t, level + 1),
      t > SAVE.best && (SAVE.best = t),
      (SAVE.bestD = Math.max(SAVE.bestD || 0, Math.floor(dist))),
      save(),
      t
    );
  }
  const TALLY = [
    ["dist", "🏃", "Distance"],
    ["gate", "⛩", "Gates"],
    ["wall", "🧱", "Wall runs"],
    ["sun", "☀", "Sun left"],
    ["boss", "👑", "Dusk Guardians"],
    ["bossHit", "⚔", "Guardian hits"],
    ["k_crow", "🐦", "Crows"],
    ["k_wisp", "👻", "Ghosts"],
    ["k_bat", "🦇", "Bats"],
    ["k_hopper", "🟢", "Slimes"],
    ["k_brute", "👺", "Goblins"],
    ["k_shot", "🔥", "Guardian shots"],
    ["orb", "✨", "Sparks"],
    ["fish", "🐟", "Fish"],
  ];
  let tally = null;
  function endRun(e) {
    (P.wall && ((P.wall = 0), (P.gr = !1)),
      (state = "over"),
      (paused = !1),
      seq([523, 440, 349, 262], 0.4, 0.05),
      clearObs(1),
      endBoss(0),
      (gateD = 1 / 0),
      gate && (scene.remove(gate), (gate = null)));
    const n = TALLY.filter((t) => run.cat[t[0]] && run.cat[t[0]].p >= 1).map((t) => ({
        k: t[0],
        ic: t[1],
        nm: t[2],
        n: run.cat[t[0]].n,
        p: Math.floor(run.cat[t[0]].p),
      })),
      o = n.reduce((t, e) => t + e.p, 0);
    score = o;
    const a = o > SAVE.best;
    (finishRun(), hud(), pad.rumble(0.9, 400));
    const s = L8[cur].n,
      i = e
        ? `The kitten ran out of strength at the gate of ${s}.`
        : `The sun has set, the gate slammed shut, and ${s} sank into dusk.`;
    setTimeout(() => {
      (showMain(e ? "Out of strength" : "The sun has set", i, "", [["Skip", () => tally && (tally.skip = 1)]]),
        ov.classList.add("tallyMode"));
      const s = document.createElement("table");
      ((s.id = "tally"),
        $("oText").appendChild(s),
        (tally = {
          rows: n,
          i: 0,
          c: 0,
          t: 0,
          skip: 0,
          tb: s,
          total: o,
          rec: a,
          shown: 0,
        }),
        requestAnimationFrame(tallyStep));
    }, 900);
  }
  function tallyRow(t) {
    const e = document.createElement("tr");
    return ((e.innerHTML = `<td>${t.ic}</td><td>${t.nm}</td><td class="n"></td><td class="p"></td>`), tally.tb.appendChild(e), e);
  }
  function tallyStep() {
    const e = tally;
    if (!e) return;
    const n = performance.now(),
      o = Math.min(0.1, (n - (e.lt || n)) / 1e3) || 1 / 60;
    if (((e.lt = n), e.skip)) {
      for (; e.i < e.rows.length; e.i++) {
        const t = e.rows[e.i],
          n = t.tr || (t.tr = tallyRow(t));
        ((n.querySelector(".n").textContent =
          "dist" == t.k ? Math.floor(run.dist) + " m" : "sun" == t.k ? t.n + "%" : "× " + t.n),
          (n.querySelector(".p").textContent = t.p));
      }
      e.wait = 0;
    }
    if (e.wait > 0) return ((e.wait -= o), void requestAnimationFrame(tallyStep));
    if (e.i < e.rows.length) {
      const t = e.rows[e.i];
      t.tr || ((t.tr = tallyRow(t)), (e.c = 0), (e.last = 0));
      const n = "dist" == t.k ? 1.1 : Math.min(1.2, 0.08 * t.n + 0.25);
      ((e.c = Math.min(1, e.c + o / n)),
        (t.tr.querySelector(".n").textContent =
          "dist" == t.k
            ? Math.floor(run.dist * e.c) + " m"
            : "sun" == t.k
              ? Math.round(t.n * e.c) + "%"
              : "× " + Math.round(t.n * e.c)));
      const a = Math.round(t.p * e.c);
      return (
        (t.tr.querySelector(".p").textContent = a),
        a !== e.last && e.t++ % 3 == 0 && tone(1320, 0.025, "square", 0.025),
        (e.last = a),
        e.c >= 1 && (e.i++, tone(660, 0.09, "square", 0.04), (e.wait = 0.2)),
        void requestAnimationFrame(tallyStep)
      );
    }
    const a = document.createElement("tr");
    if (
      ((a.className = "tot"),
      (a.innerHTML = `<td></td><td>Total</td><td class="n">🐟 +${coinsRun}</td><td>${e.total}</td>`),
      e.tb.appendChild(a),
      seq([523, 659, 784, 1047], 0.16),
      e.rec)
    ) {
      const t = document.createElement("tr");
      ((t.className = "rec"), (t.innerHTML = '<td colspan="4">New record!</td>'), e.tb.appendChild(t), setTimeout(sfx_ach, 500));
    }
    const s = $("menu");
    ((s.innerHTML = ""),
      [
        ["New dawn", start, 1],
        ["Upgrades", () => panel("shop")],
        ["Leaderboard", () => panel("board")],
        ["Main menu", toTitle],
      ].forEach(([t, e, n]) => {
        const o = document.createElement("button");
        ((o.className = "mb nav" + (n ? " main" : "")),
          (o.textContent = t),
          (o.onclick = () => {
            (sfx_ui(), e());
          }),
          s.appendChild(o));
      }),
      setTimeout(() => {
        const t = s.querySelector("button");
        t && t.focus();
      }, 30),
      (tally = null));
  }
  function addCoins(t) {
    ((SAVE.fish += t), (coinsRun += t));
  }
  function award(t, e, n = 1) {
    if (((score += e), !run.cat)) return;
    const o =
      run.cat[t] ||
      (run.cat[t] = {
        n: 0,
        p: 0,
      });
    ((o.n += n), (o.p += e));
  }
  const bossEye = new T.MeshBasicMaterial({
      color: 16730682,
      fog: !1,
    }),
    bossRing = new T.Mesh(
      markGeo,
      new T.MeshBasicMaterial({
        map: softTex,
        color: 16719920,
        transparent: !0,
        opacity: 0,
        blending: T.AdditiveBlending,
        depthWrite: !1,
        fog: !1,
      }),
    );
  (bossRing.scale.set(2, 1, 3), scene.add(bossRing));
  let bossG = null;
  function startBoss() {
    (bossG ||
      (bossG = (function () {
        const t = new T.Group(),
          n = new T.Group();
        (t.add(n),
          box(1.6, 1.5, 1.1, E.fA, 0, 1.9, 0, n),
          box(1.1, 0.5, 0.9, E.fB, 0, 1.05, 0, n),
          box(1.1, 0.85, 0.95, E.fA, 0, 3.05, 0.05, n),
          box(0.7, 0.3, 0.3, E.fB, 0, 2.85, 0.55, n));
        for (const t of [-1, 1]) {
          (box(0.26, 0.18, 0.06, bossEye, 0.28 * t, 3.15, 0.53, n),
            (box(0.2, 0.5, 0.2, E.fB, 0.45 * t, 3.65, 0, n).rotation.z = 0.35 * -t));
          const o = new T.Group();
          (o.position.set(1 * t, 2.4, 0),
            n.add(o),
            box(0.45, 1.2, 0.45, E.fA, 0, -0.6, 0, o),
            box(0.55, 0.4, 0.55, E.fB, 0, -1.3, 0.1, o),
            (o.rotation.z = 0.25 * t));
          const a = new T.Group();
          (a.position.set(0.7 * t, 2.5, -0.5),
            n.add(a),
            box(1.8, 0.12, 1.1, E.fB, 0.9 * t, 0.2, 0, a),
            box(1.2, 0.1, 0.8, E.fA, 1.9 * t, 0.4, -0.1, a),
            (a.rotation.z = 0.3 * t));
        }
        const o = new T.Sprite(glowSpr(16734778, 0.4, 1));
        return (o.scale.set(5, 5, 1), (o.position.y = 2), n.add(o), (t.userData.b = n), t.scale.setScalar(1.05), t);
      })()),
      scene.add(bossG),
      bossG.position.set(0, 0, -60),
      (boss = {
        name: BOSSN[cur],
        hp: Math.min(9, 4 + Math.floor(level / 3)),
        ph: "enter",
        t: 0,
        x: 0,
        z: -60,
        cyc: 0,
      }),
      (boss.max = boss.hp),
      (gateD = 1 / 0),
      (timeLeft = Math.min(1, timeLeft + 0.3)),
      banner("Dusk Guardian", boss.name, "Leave the glowing lane, then come back and strike when the guardian lands"),
      rumble(),
      seq([220, 208, 196, 185], 0.35, 0.06, "sawtooth"),
      (shake = 0.4),
      pad.rumble(0.6, 500));
  }
  function endBoss(t) {
    if (boss) {
      if ((bossG && scene.remove(bossG), (bossRing.material.opacity = 0), t)) {
        (award("boss", 500),
          addCoins(20),
          st("boss"),
          unlock("BOSS_1"),
          SAVE.st.boss >= 5 && unlock("BOSS_5"),
          burst(boss.x, 2.5, boss.z, L8[cur].fo[1], 40, 8),
          burst(boss.x, 2.5, boss.z, 16773576, 20, 6),
          (flash = 1),
          sfx_gate(),
          (bossDone = !0),
          (gateD = dist + 75));
        for (const t of segs) dist - t.position.z > gateD && setSeg(t, locOf(level + 1));
        banner("Victory!", boss.name + " is defeated", "The gate is open, run!");
      }
      boss = null;
    }
  }
  const ov = $("overlay"),
    ovM = $("ovMain"),
    pn = $("panel");
  function showMain(e, n, o, a) {
    (ov.classList.add("show"),
      ov.classList.remove("tallyMode"),
      pn.classList.remove("show"),
      ovM.classList.remove("hide"),
      ($("oTitle").textContent = e),
      ($("oSub").textContent = n),
      ($("oText").innerHTML = o));
    const s = $("menu");
    ((s.innerHTML = ""),
      a.forEach(([t, e, n]) => {
        const o = document.createElement("button");
        ((o.className = "mb nav" + (n ? " main" : "")),
          (o.textContent = t),
          (o.onclick = () => {
            (sfx_ui(), e());
          }),
          s.appendChild(o));
      }),
      (ov._items = a),
      setTimeout(() => {
        const t = s.querySelector("button");
        t && t.focus();
      }, 30));
  }
  function closeOverlay() {
    ov.classList.remove("show");
  }
  const INTRO =
    'The Dusk Lord stole the dawn. Catch sparks: while you catch them, the sun stays in the sky. <span class="tch">Swipe left or right to change lanes, up to jump, down to slide, tap to strike.</span><span class="kbd">← → lanes, ↑ jump, ↓ slide, X strike, Esc pause. Mouse swipes work too.</span> Gamepad: A jump, B slide, X strike. Where the road breaks into a chasm, leap onto the wall and run along it.';
  function toTitle() {
    ((state = "title"),
      (paused = !1),
      (reviveOffer = null),
      ov.classList.remove("revive"),
      resetZones(),
      resetBest(),
      Object.assign(P, { wall: 0, wz: null, wl: 1, wh: 0, rz: 0, fall: 0, y: Math.max(0, P.y), vy: 0, gr: !0 }),
      clearObs(),
      endBoss(0),
      (gateD = 1 / 0),
      gate && (scene.remove(gate), (gate = null)),
      hud(),
      showMain("Kitten Knight", "Reach the gate before sunset", INTRO, [
        ["Play", start, 1],
        ["Hero", () => panel("hero")],
        ["Story", () => panel("story")],
        ["Upgrades", () => panel("shop")],
        ["Achievements", () => panel("ach")],
        ["Leaderboard", () => panel("board")],
        ["Settings", () => panel("set")],
        [
          "Privacy Policy",
          () => {
            try {
              window.open("https://sergeychere.github.io/kitten-knight/privacy.html", "_blank");
            } catch (e) {
              location.href = "https://sergeychere.github.io/kitten-knight/privacy.html";
            }
          },
        ],
      ]));
  }
  function pause() {
    "play" != state ||
      paused ||
      ((paused = !0),
      hud(),
      showMain("Pause", "Level " + (level + 1) + ": " + L8[cur].n, INTRO, [
        ["Resume", resume, 1],
        ["Settings", () => panel("set")],
        [
          "Quit to menu",
          () => {
            (finishRun(), toTitle());
          },
        ],
      ]));
  }
  function resume() {
    reviveOffer || (paused && ((paused = !1), closeOverlay(), (last = performance.now())));
  }
  function back() {
    if (reviveOffer) return void declineRevive();
    if (pn.classList.contains("show")) {
      (pn.classList.remove("show", "see"), ovM.classList.remove("hide"));
      const e = $("menu").querySelector("button");
      return void (e && e.focus());
    }
    paused && resume();
  }
  $("pBack").onclick = () => {
    (sfx_ui(), back());
  };
  let panelKind = "",
    heroTab = "a";
  function panel(e) {
    const n = e == panelKind && pn.classList.contains("show") ? navEls().indexOf(document.activeElement) : -1;
    ((panelKind = e), ovM.classList.add("hide"), pn.classList.add("show"), pn.classList.toggle("see", "hero" == e));
    const o = $("pBody");
    if (
      ((o.innerHTML = ""),
      ($("pTitle").textContent = {
        shop: "Upgrades",
        ach: "Achievements",
        board: "Leaderboard",
        set: "Settings",
        story: "Why the kitten hurries",
        hero: "Hero",
      }[e]),
      "hero" == e)
    ) {
      const e = document.createElement("div");
      ((e.innerHTML = 'You have <b style="color:var(--lantern)">' + SAVE.fish + " 🐟</b>"), o.appendChild(e));
      const a = document.createElement("div");
      a.className = "tabs";
      for (const [t, e] of WARDROBE) {
        const n = document.createElement("button");
        ((n.className = "mb nav tab" + (t == heroTab ? " on" : "")),
          (n.textContent = e),
          (n.onclick = () => {
            ((heroTab = t), sfx_ui(), panel("hero"));
          }),
          a.appendChild(n));
      }
      o.appendChild(a);
      const [s, , i] = WARDROBE.find((t) => t[0] == heroTab);
      for (const t in i) {
        const e = i[t],
          n = !e.p || SAVE.own[s + ":" + t],
          a = SAVE.hero[s] == t,
          r = document.createElement("div");
        ((r.className = "row"),
          (r.innerHTML = `<div class="tx"><b>${e.n}</b><span>${a ? "Equipped" : n ? "Owned" : "Locked"}</span></div>`));
        const c = document.createElement("button");
        ((c.className = "mb nav"),
          a
            ? ((c.textContent = "✓ Equipped"), (c.disabled = !0))
            : n
              ? (c.textContent = "Equip")
              : ((c.textContent = "Buy: " + e.p + " 🐟"), (c.disabled = SAVE.fish < e.p)),
          (c.onclick = () => {
            if (n) sfx_ui();
            else {
              if (SAVE.fish < e.p) return;
              ((SAVE.fish -= e.p),
                (SAVE.own[s + ":" + t] = 1),
                sfx_pup(),
                Object.keys(SAVE.own).length >= 10 && unlock("WARDROBE"));
            }
            ((SAVE.hero[s] = t), save(), buildHero(SAVE.hero), panel("hero"), hud());
          }),
          r.appendChild(c),
          o.appendChild(r));
      }
      return void setTimeout(() => {
        const e = navEls();
        (e[n] || e.find((t) => t.classList.contains("on")) || $("pBack")).focus();
      }, 30);
    }
    if ("story" == e) {
      o.innerHTML =
        "<p>Long ago, the sun rose over eight lands every morning. But the Dusk Lord stole the dawn and hid it behind magic gates. The gates open <b>only while sunlight falls on them</b>.</p>\n<p>The Masked Kitten, the last knight of the Order of the Sun, sets out on a journey. He must reach every gate <b>before sunset</b>. If the sun sets first, the gate slams shut and the land stays in darkness.</p>\n<p>✨ Golden sparks are shards of the stolen dawn. <b>While the kitten keeps catching them, the sun stays in the sky.</b> Stop catching them and the sun starts to set, a little at first and faster every level. Enemy hits pull the sun down too. The longer you hold the sun, the farther you run and the higher you score. 👑 Dusk Guardians watch the gates: defeat them with your sword. ⛩ Every gate brings morning back to a new land.</p>\n<p>But the Dusk is stubborn: every night it steals the dawn again, so the kitten's journey never ends.</p>";
      const t = document.createElement("button");
      ((t.className = "mb nav main"),
        (t.textContent = "Set off!"),
        (t.onclick = () => {
          (sfx_ui(), start());
        }),
        o.appendChild(t));
    }
    if ("shop" == e) {
      const t = document.createElement("div");
      ((t.innerHTML = 'You have <b style="color:var(--lantern)">' + SAVE.fish + " 🐟</b>"), o.appendChild(t));
      for (const t of UPG) {
        const e = up(t.id),
          n = t.c.length,
          a = document.createElement("div");
        ((a.className = "row"),
          (a.innerHTML = `<div class="tx"><b>${t.n} <span class="pips">${"■".repeat(e)}${"□".repeat(n - e)}</span></b><span>${t.d}</span></div>`));
        const s = document.createElement("button");
        if (((s.className = "mb nav"), e >= n)) ((s.textContent = "Maxed"), (s.disabled = !0));
        else {
          const n = t.c[e];
          ((s.textContent = "Buy: " + n + " 🐟"),
            (s.disabled = SAVE.fish < n),
            (s.onclick = () => {
              SAVE.fish < n ||
                ((SAVE.fish -= n),
                (SAVE.up[t.id] = e + 1),
                save(),
                sfx_pup(),
                UPG.every((t) => up(t.id) >= t.c.length) && unlock("FULL_GEAR"),
                panel("shop"),
                hud());
            }));
        }
        (a.appendChild(s), o.appendChild(a));
      }
    }
    if ("ach" == e) {
      const t = ACH.filter((t) => SAVE.ach[t[0]]).length;
      o.innerHTML = `<div>Unlocked ${t} of ${ACH.length}.</div>`;
      for (const [t, e, n] of ACH) {
        const a = !!SAVE.ach[t],
          s = document.createElement("div");
        ((s.className = "row ach" + (a ? " on" : "")),
          (s.tabIndex = -1),
          (s.innerHTML = `<div class="ic">${a ? "🏆" : "🔒"}</div><div class="tx"><b>${e}</b><span>${n}</span></div>`),
          o.appendChild(s));
      }
    }
    if (
      ("board" == e &&
        ((o.innerHTML =
          '<h3>Global leaderboard</h3><div id="gl">Loading…</div><h3>My best runs</h3>' +
          (SAVE.local.length
            ? "<table>" +
              SAVE.local.map((t, e) => `<tr><td>${e + 1}</td><td>level ${t.l}</td><td>${t.s}</td></tr>`).join("") +
              "</table>"
            : "<div>Nothing yet. Go run your first race!</div>")),
        (async function (t) {
          if (DB)
            try {
              const e = await DB.collection("scores").orderBy("best", "desc").limit(10).get();
              if (e.empty) return void (t.textContent = "No one has played yet. Be the first!");
              const n = e.docs.map((t) => t.id);
              let o = {};
              try {
                o = USER ? await USER.profiles(n) : {};
              } catch (t) {}
              const a = document.createElement("table");
              (e.docs.forEach((t, e) => {
                const n = t.data(),
                  s = document.createElement("tr");
                (t.id == UID && (s.className = "me"),
                  [
                    e + 1,
                    ((o[t.id] && o[t.id].name) || (t.id == UID ? "You" : "Player")) + (t.id == UID ? " (you)" : ""),
                    "level " + (n.level || 1),
                    n.best || 0,
                  ].forEach((t) => {
                    const e = document.createElement("td");
                    ((e.textContent = t), s.appendChild(e));
                  }),
                  a.appendChild(s));
              }),
                (t.innerHTML = ""),
                t.appendChild(a));
            } catch (e) {
              t.textContent = "Could not load the global leaderboard.";
            }
          else t.textContent = "Online leaderboards are coming in a future update. Here are your best runs on this device.";
        })($("gl"))),
      "set" == e)
    ) {
      const t = (t) => (t ? "On" : "Off"),
        e = [
          ["Music", "range", "mus"],
          ["Sounds", "range", "sfx"],
          ["Graphics", "cyc", "q", ["Low", "Medium", "High"]],
          ["Screen shake", "tog", "shake"],
          ["Turns and hills", "tog", "curve"],
          ["Pixel dithering", "tog", "dith"],
          ["Vibration", "tog", "vib"],
        ];
      for (const [n, a, s, i] of e) {
        const e = document.createElement("div");
        let r;
        if (((e.className = "row"), (e.innerHTML = `<div class="tx"><b>${n}</b></div>`), "range" == a))
          ((r = document.createElement("input")),
            (r.type = "range"),
            (r.min = 0),
            (r.max = 10),
            (r.value = SET[s]),
            r.setAttribute("aria-label", n),
            (r.oninput = () => {
              ((SET[s] = +r.value), saveSet(), vol());
            }),
            (r.onchange = () => sfx_ui()));
        else {
          ((r = document.createElement("button")), (r.className = "mb"));
          const e = () => ("cyc" == a ? i[SET[s]] : "tog" == a ? t(SET[s]) : "Toggle");
          ((r.textContent = e()),
            (r.onclick = () => {
              "btn" != a
                ? ((SET[s] = "cyc" == a ? (SET[s] + 1) % i.length : +!SET[s]),
                  "q" == s && (SET.qm = 1),
                  "vib" == s && SET.vib && buzz(0.5),
                  saveSet(),
                  applySettings(),
                  (r.textContent = e()),
                  sfx_ui())
                : fs();
            }));
        }
        (r.classList.add("nav"), e.appendChild(r), o.appendChild(e));
      }
    }
    setTimeout(() => {
      (o.querySelector(".nav:not(:disabled)") || $("pBack")).focus();
    }, 30);
  }
  function fs() {
    const t = document,
      e = t.documentElement;
    try {
      if (t.fullscreenElement || t.webkitFullscreenElement) (t.exitFullscreen || t.webkitExitFullscreen).call(t);
      else {
        const t = (e.requestFullscreen || e.webkitRequestFullscreen).call(e);
        t && t.catch && t.catch(() => toast("Fullscreen is not available in this window"));
      }
    } catch (t) {
      toast("Fullscreen is not available in this window");
    }
  }
  function applySettings() {
    (resize(), (post.uniforms.bl.value = SET.q ? 1 : 0), (post.uniforms.dq.value = SET.dith ? 1 : 0), applyWx(), vol());
  }
  function applyWx() {
    wG.setDrawRange(0, 2 * Math.floor(wx.n * (SET.q ? 1 : 0.5)));
  }
  function navEls() {
    return [...(pn.classList.contains("show") ? pn : ovM).querySelectorAll(".nav")].filter((t) => !t.disabled && t.offsetParent);
  }
  function nav(t) {
    const e = navEls();
    if (!e.length) return;
    let n = e.indexOf(document.activeElement);
    ((n = (n + t + e.length) % e.length),
      e[n].focus(),
      e[n].scrollIntoView({
        block: "nearest",
      }),
      sfx_ui());
  }
  function adj(t) {
    const e = document.activeElement;
    e && "range" == e.type
      ? ((e.value = clamp(+e.value + t, 0, 10)), e.oninput(), sfx_ui())
      : e && e.closest("#pBody") && "BUTTON" == e.tagName && pn.classList.contains("show") && "set" == panelKind && e.click();
  }
  function press() {
    const t = document.activeElement;
    t && t.click && ov.contains(t) ? t.click() : nav(0);
  }
  // Input actions. Near a chasm, a swipe toward the wall (or a jump) leaps onto it.
  // On the wall: swipe up or away from it to hop off the stone (over spikes); after the gap, away = back to the road.
  const lane = (t) => {
      if ("play" != state || paused) return;
      if (P.wall) return void (t == -P.wall && (dist > P.wz.g1 ? dismount() : wallHop()));
      const z = latchZone();
      if (z && t == z.s) return void latch(z);
      const e = clamp(P.lane + t, -1, 1);
      e != P.lane && ((P.lane = e), tone(440, 0.05, "square", 0.03, 520), tipDone("lane"));
    },
    jump = () => {
      if ("play" != state || paused) return;
      if (P.wall) return void wallHop();
      const z = latchZone();
      if (z) return void latch(z);
      P.gr || P.ct > 0
        ? ((P.vy = 8.2),
          (P.gr = !1),
          (P.ct = 0),
          (P.jb = 0),
          tone(330, 0.14, "square", 0.05, 660),
          burst(P.x, P.y + 0.05, 0, 10465469, 6, 2),
          tipDone("jump"))
        : P.wing > 0 && !P.dj
          ? ((P.dj = 1), (P.vy = 7.6), tone(520, 0.14, "square", 0.05, 1040), burst(P.x, P.y + 0.3, 0.2, 16777215, 8, 2))
          : (P.jb = 0.16); // pressed a moment too early: jump as soon as the paws touch down
    },
    attack = () => {
      "play" != state ||
        paused ||
        P.cd > 0 ||
        ((P.atk = 0.26), (P.cd = 0.36), aid++, tone(1200, 0.09, "sawtooth", 0.035, 180), tipDone("strike"));
    },
    slide = () => {
      "play" != state ||
        paused ||
        P.wall ||
        (P.sl <= 0 && tone(220, 0.22, "sawtooth", 0.035, 90),
        (P.sl = 0.75),
        P.gr || (P.vy = Math.min(P.vy, -16)),
        tipDone("slide"));
    };
  addEventListener("keydown", (t) => {
    const e = t.code;
    if ("KeyF" == e) return void fs();
    if (ov.classList.contains("show")) {
      if ("ArrowDown" == e || "KeyS" == e) (t.preventDefault(), nav(1));
      else if ("ArrowUp" == e || "KeyW" == e) (t.preventDefault(), nav(-1));
      else if ("ArrowLeft" == e || "ArrowRight" == e) {
        if (document.activeElement && "range" == document.activeElement.type) return;
        (t.preventDefault(), adj("ArrowLeft" == e ? -1 : 1));
      } else
        "Escape" == e || "Backspace" == e
          ? (t.preventDefault(), back())
          : ("Enter" != e && "Space" != e) || ov.contains(document.activeElement) || (t.preventDefault(), press());
      return;
    }
    if (t.repeat) return;
    if ("play" != state) return;
    if ("Escape" == e || "KeyP" == e) return (t.preventDefault(), void pause());
    const n = {
      ArrowLeft: () => lane(-1),
      KeyA: () => lane(-1),
      ArrowRight: () => lane(1),
      KeyD: () => lane(1),
      ArrowUp: jump,
      KeyW: jump,
      Space: jump,
      KeyX: attack,
      KeyJ: attack,
      KeyK: attack,
      KeyZ: attack,
      Enter: attack,
      ArrowDown: slide,
      KeyS: slide,
    }[e];
    n && (t.preventDefault(), n());
  });
  let sw = null;
  const stage = $("stage");
  (stage.addEventListener("pointerdown", (t) => {
    ov.classList.contains("show") ||
      t.target.closest("button") ||
      (sw = {
        x: t.clientX,
        y: t.clientY,
        t: performance.now(),
      });
  }),
    stage.addEventListener("pointermove", (t) => {
      if (!sw || sw.d || "play" != state) return;
      const e = t.clientX - sw.x,
        n = t.clientY - sw.y;
      Math.max(Math.abs(e), Math.abs(n)) > 22 &&
        ((sw.d = 1), Math.abs(e) > Math.abs(n) ? lane(e > 0 ? 1 : -1) : n < 0 ? jump() : slide());
    }),
    addEventListener("pointerup", () => {
      (!sw || sw.d || "play" != state || paused || attack(), (sw = null));
    }),
    addEventListener("pointercancel", () => (sw = null)),
    ($("pauseBtn").onclick = () => {
      "play" != state || paused ? resume() : pause();
    }),
    ($("mute").onclick = () => {
      ((muted = !muted),
        ($("mute").textContent = muted ? "♪̸" : "♪"),
        $("mute").setAttribute("aria-label", muted ? "Unmute" : "Mute"),
        initAudio(),
        vol());
    }));
  const pad = {
    prev: {},
    gp: null,
    rumble(t, e) {
      buzz(t);
      try {
        const n = this.gp && this.gp.vibrationActuator;
        n &&
          n.playEffect("dual-rumble", {
            duration: e,
            strongMagnitude: t,
            weakMagnitude: 0.6 * t,
          });
      } catch (t) {}
    },
    poll() {
      const t = navigator.getGamepads ? navigator.getGamepads() : [];
      let e = null;
      for (const n of t)
        if (n) {
          e = n;
          break;
        }
      if (((this.gp = e), !e)) return;
      const n = (t) => !(!e.buttons[t] || !e.buttons[t].pressed),
        o = e.axes[0] || 0,
        a = e.axes[1] || 0,
        s = {
          A: n(0),
          B: n(1),
          X: n(2),
          Y: n(3),
          LB: n(4),
          RB: n(5),
          LT: n(6),
          RT: n(7),
          SE: n(8),
          ST: n(9),
          U: n(12) || a < -0.6,
          D: n(13) || a > 0.6,
          L: n(14) || o < -0.6,
          R: n(15) || o > 0.6,
        },
        i = this.prev,
        r = (t) => s[t] && !i[t];
      if (((this.prev = s), ov.classList.contains("show")))
        return (
          r("U") && nav(-1),
          r("D") && nav(1),
          r("L") && adj(-1),
          r("R") && adj(1),
          r("A") && press(),
          r("B") && back(),
          void (r("ST") && (paused ? resume() : press()))
        );
      "play" == state &&
        ((r("L") || r("LB")) && lane(-1),
        (r("R") || r("RB")) && lane(1),
        (r("A") || r("U")) && jump(),
        (r("B") || r("D") || r("LT")) && slide(),
        (r("X") || r("Y") || r("RT")) && attack(),
        (r("ST") || r("SE")) && pause());
    },
  };
  (addEventListener("gamepadconnected", () => toast("🎮 Gamepad connected")),
    document.addEventListener("visibilitychange", () => {
      document.hidden && "play" == state && pause();
    }));
  const SZ = -62;
  function add(t, e, n, o) {
    const a = TY[t],
      s = getFoe(t);
    (s.position.set(e, a.y || 0, n), s.scale.setScalar(0.01), scene.add(s));
    const i = Object.assign(
      {
        k: t,
        g: s,
        sc: 0,
        ph: rnd(0, 6),
        hp: a.hp || 1,
        base: a.y || 0,
      },
      o,
    );
    return (obs.push(i), i);
  }
  function addPlat(t, e, n, o) {
    const a = getFoe("plat"),
      s = a.userData;
    (s.b.scale.set(1.4, o, n),
      (s.b.position.y = o / 2),
      s.c.scale.set(1.5, 0.1, n),
      (s.c.position.y = o),
      (s.m.position.z = n / 2 - 0.2),
      s.m.scale.set(1.2, 1, 1),
      a.position.set(t * LANE, 0, e),
      a.scale.set(1, 1, 1),
      scene.add(a),
      obs.push({
        k: "plat",
        g: a,
        lane: t,
        hl: n / 2,
        top: o,
        sc: 1,
        ph: 0,
      }));
  }
  function luck() {
    return 1 + 0.4 * up("luck");
  }
  const turns = [];
  let curK = 0,
    portrait = 0;
  function Th(t) {
    if (t <= 0) return 0;
    const e = Math.floor(t / 70),
      n = t / 70 - e,
      o = (function (t) {
        for (; turns.length <= t;) {
          const t = turns.length,
            e = turns[t - 1],
            n = e ? e.th0 + e.A : 0;
          let o = 0;
          if (t > 1 && Math.random() > 0.3) {
            const t = rnd(0.45, 1.05);
            o = n > 0.5 ? -t : n < -0.5 ? t : pick([-1, 1]) * t;
          }
          turns.push({
            th0: n,
            A: o,
          });
        }
        return turns[t];
      })(e);
    return o.th0 + o.A * (n - Math.sin(2 * Math.PI * n) / (2 * Math.PI));
  }
  function resize() {
    const t = stage.clientWidth || 16,
      e = stage.clientHeight || 9,
      n = t / e;
    let s = [0.42, 0.7, 1][SET.q] * Math.min(window.devicePixelRatio || 1, 2 == SET.q ? 1.5 : 1);
    (t * e * s * s > 24e5 && (s = Math.sqrt(24e5 / (t * e))),
      (RW = Math.max(160, Math.round(t * s))),
      (RH = Math.max(90, Math.round(e * s))),
      R.setSize(RW, RH, !1),
      rt.setSize(RW, RH),
      post.uniforms.res.value.set(RW, RH),
      (post.uniforms.bs.value = RH / 225),
      (cam.aspect = n),
      (cam.fov = baseFov = n < 1 ? 76 : 64),
      cam.updateProjectionMatrix(),
      (portrait = clamp((1.3 - n) / 0.85, 0, 1)));
  }
  addEventListener("resize", resize);
  const cP = new T.Vector3(0.6, 1.3, -3.3),
    cL = new T.Vector3(1.1, 0.85, 0),
    V = new T.Vector3(),
    V2 = new T.Vector3(),
    C = new T.Color(),
    lampL = [],
    bTgt = new T.Vector2();
  function hurt(t) {
    if ((TESTING && console.info("hurt", t.k, dist.toFixed(1)), P.shield > 0))
      return (
        (P.shield = 0),
        (P.inv = 0.9),
        sfx_shield(),
        burst(P.x, P.y + 0.7, 0, 8050943, 16, 4),
        unlock("SHIELD_SAVE"),
        void (TY[t.k] && TY[t.k].cut && (t.dead = 1))
      );
    ((P.inv = 1.2),
      (shake = 0.35),
      tone(180, 0.25, "square", 0.07, 60),
      tone(90, 0.3, "triangle", 0.06, 40),
      pad.rumble(0.8, 220),
      burst(P.x, P.y + 0.7, 0, PK, 10, 4),
      P.hp--,
      (run.lvHit = 1),
      (timeLeft -= 0.06),
      (hurtT = 0.6),
      (sMul = 0.55),
      TY[t.k] && TY[t.k].cut && (t.dead = 1),
      P.hp <= 0 && gameOver(1));
  }
  /* ---------- chasms and wall runs ----------
   * On some bends the road breaks off into a chasm and a stone wall rises on the outer side of the bend.
   * The kitten leaps onto the wall (swipe toward it, or jump near the edge) and runs along it,
   * pressed to the stone as if by centrifugal force, then drops back onto the road after the gap.
   * Zones are kept in road distance D (an object at depth z sits at D = dist - z): the wall stands
   * from w0 to w1 and the road is missing from g0 to g1. Both are snapped to the road segments, so whole
   * segments swap their land scenery for the canyon (see applyZone).
   */
  const TESTING = /kktest/.test(location.search),
    zones = [],
    ABYSS = {
      bridge: 0x0d1118,
      desert: 0x2b1a12,
      forest: 0x1b2232,
      garden: 0x1d1426,
      volcano: 0xff5a1a,
      cave: 0x150f26,
      sky: 0xeef5fb,
      autumn: 0x1c1012,
    },
    zoneMat = (o) => {
      const m = new T.MeshPhongMaterial(Object.assign({ flatShading: !0, shininess: 8, specular: 0x111111 }, o));
      return ((m.defines = { BLK: "" }), m);
    },
    ZM = {
      rock: zoneMat(),
      rock2: zoneMat(),
      cap: zoneMat({ shininess: 24, specular: 0x222222 }),
      abyss: new T.MeshBasicMaterial({ color: 0, fog: !1 }),
      strip: new T.MeshBasicMaterial({ color: 0xffd58a, transparent: !0, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: !1 }),
      puff: new T.SpriteMaterial({ map: softTex, transparent: !0, opacity: 0.3, depthWrite: !1 }),
    },
    abyssGeo = new T.PlaneGeometry(64, SEG);
  abyssGeo.rotateX(-Math.PI / 2);
  let zoneCell = 0, // next turn cell to consider for a chasm
    wallBlend = 0, // eases the camera in and out of a wall run
    wallSide = 1,
    baseFov = 64;
  function zoneColors(L) {
    (ZM.rock.color.set(L.rk[0]),
      ZM.rock2.color.set(L.rk[0]).lerp(C.set(L.rk[1]), 0.45),
      ZM.cap.color.set(L.rk[1]),
      ZM.abyss.color.set(ABYSS[L.pr] ?? 0x101418),
      ZM.strip.color.set(L.gate[3]),
      ZM.puff.color.set(L.mist));
  }
  // The canyon pieces of one road segment, built the first time that segment hosts a chasm.
  function zoneGroup() {
    const g = new T.Group(),
      d = (g.userData = { wall: {}, rim: {}, arrows: {}, gap: new T.Group(), inE: new T.Group(), inX: new T.Group() });
    for (const s of [-1, 1]) {
      // the wall: a deep footing, three courses of stone blocks and a cap, with a glowing run line and chevrons
      const w = new T.Group();
      box(0.6, 7.5, SEG, ZM.rock, 3.62 * s, -5.85, 0, w);
      [
        [-2.1, 1.75],
        [-0.35, 1.75],
        [1.4, 1.6],
      ].forEach(([y, h], r) =>
        (r % 2
          ? [
              [-3.75, 2.5],
              [0, 5],
              [3.75, 2.5],
            ]
          : [
              [-2.5, 5],
              [2.5, 5],
            ]
        ).forEach(([z, l], i) => box(0.5 + 0.08 * Math.random(), h, l, (r + i) % 2 ? ZM.rock2 : ZM.rock, 3.56 * s, y + h / 2, z, w)),
      );
      box(0.72, 0.34, SEG, ZM.cap, 3.6 * s, 3.17, 0, w);
      box(0.04, 0.12, SEG, ZM.strip, 3.285 * s, WALLY - 0.02, 0, w);
      for (const z of [-2.5, 2.5])
        for (const k of [-1, 1]) box(0.04, 0.36, 0.08, ZM.strip, 3.285 * s, WALLY + 0.5 + 0.125 * k, z + 0.125, w).rotation.x = (k * Math.PI) / 4;
      (g.add(w), (d.wall[s] = w));
      // the far rim of the canyon, on the inner side of the bend
      const rim = new T.Group();
      (box(4, 9, SEG, ZM.rock, 11 * s, -5.5, 0, rim),
        box(2.2, 5, 4, ZM.rock2, 8.2 * s, -4.4, rnd(-2, 2), rim),
        box(1.6, 3, 2.5, ZM.rock2, 7.2 * s, -5.6, rnd(-3.5, 3.5), rim));
      // stone spires rising out of the depths
      for (let t = 0; t < 2; t++) {
        const h = rnd(7, 10);
        box(rnd(0.9, 1.4), h, rnd(0.9, 1.4), t ? ZM.rock2 : ZM.rock, s * rnd(4.6, 7.5), -13 + h / 2 - rnd(0.5, 2.5), rnd(-4, 4), rim);
      }
      (g.add(rim), (d.rim[s] = rim));
      // glowing floor arrows before the chasm, pointing at the wall
      const ar = new T.Group();
      for (const z of [2.5, -2])
        for (const x of [-LANE, 0, LANE]) {
          const a = new T.Group();
          (a.position.set(x + 0.3 * s, 0.03, z), (a.rotation.y = s > 0 ? Math.PI / 4 : (3 * Math.PI) / 4), box(0.8, 0.02, 0.2, ZM.strip, -0.2, 0, 0, a));
          for (const k of [-1, 1]) box(0.5, 0.02, 0.16, ZM.strip, 0.223, 0, 0.177 * k, a).rotation.y = (k * Math.PI) / 4;
          ar.add(a);
        }
      (g.add(ar), (d.arrows[s] = ar));
    }
    // the chasm itself: a far floor (lava, clouds or darkness) and a few falling stones
    const ab = new T.Mesh(abyssGeo, ZM.abyss);
    ((ab.position.y = -13), d.gap.add(ab));
    // soft puffs of mist hanging in the depths (the land's mist colour)
    for (let t = 0; t < 5; t++) {
      const m = new T.Sprite(ZM.puff),
        k = rnd(5, 9);
      (m.position.set(rnd(-4, 4), rnd(-7, -2.5), rnd(-5, 5)), m.scale.set(k, 0.6 * k, 1), d.gap.add(m));
    }
    for (let t = 0; t < 3; t++)
      box(rnd(0.9, 1.6), rnd(0.7, 1.3), rnd(0.9, 1.6), t % 2 ? ZM.rock2 : ZM.rock, rnd(-2.6, 2.6), rnd(-6.5, -2.5), rnd(-4, 4), d.gap).rotation.set(
        rnd(-0.5, 0.5),
        rnd(0, 3),
        rnd(-0.5, 0.5),
      );
    // broken road edges: the cliff under the road where it ends (near side) and where it starts again (far side)
    for (const [grp, z0, dir] of [
      [d.inE, 5, 1],
      [d.inX, -5, -1],
    ]) {
      box(64, 8.95, 0.8, ZM.rock, 0, -4.525, z0 + 0.4 * dir, grp);
      if (dir < 0)
        for (let t = 0; t < 5; t++) {
          const h = rnd(0.8, 1.6);
          box(rnd(0.7, 1.6), h, 0.7, ZM.rock2, rnd(-3.4, 3.4), -h / 2 - rnd(0.15, 0.5), z0 + rnd(0.15, 0.35), grp);
        }
    }
    return (g.add(d.gap, d.inE, d.inX), g);
  }
  // Show the right pieces on a segment that just moved to the far end of the road.
  function applyZone(seg) {
    const u = seg.userData,
      Dc = dist - seg.position.z,
      z = zones.find((q) => Dc > q.w0 && Dc < q.w1),
      gap = !!z && Dc > z.g0 && Dc < z.g1;
    if ((u.g && (u.g.visible = !gap), !z)) return void (u.zg && (u.zg.visible = !1));
    u.zg || seg.add((u.zg = zoneGroup()));
    const d = u.zg.userData,
      s = z.s;
    u.zg.visible = !0;
    for (const k of [-1, 1]) ((d.wall[k].visible = k == s), (d.rim[k].visible = gap && k == -s), (d.arrows[k].visible = !gap && k == s && Dc < z.g0));
    ((d.gap.visible = gap), (d.inE.visible = gap && Dc - 5 < z.g0 + 1), (d.inX.visible = gap && Dc + 5 > z.g1 - 1));
  }
  function resetZones() {
    ((zones.length = 0), (zoneCell = 0));
    for (const t of segs) applyZone(t);
  }
  // Decide which bends get a chasm. Runs ahead of the road segments, so every piece is in place before it is seen.
  function planZones() {
    if (boss) return;
    const ph = (((dist - segs[0].position.z + 5) % SEG) + SEG) % SEG; // road segments start at D = ph (mod SEG)
    for (; 70 * zoneCell < dist + 260; ) {
      const k = zoneCell++;
      Th(70 * k + 1);
      const c = turns[k];
      if (k < 3 || !c || !c.A) continue;
      // the first level always gets one chasm (on its first bend with room for it);
      // later about every third bend, more likely the longer it has been since the last
      if (Math.random() >= (level ? Math.min(0.8, 0.22 + 0.03 * level + Math.max(0, (70 * k - run.lastZ - 400) / 1000)) : run.zn ? 0 : 1))
        continue;
      const len = level >= 3 && Math.random() < 0.5 ? 30 : 20,
        g0 = Math.round((70 * k + 35 - len / 2 - ph) / SEG) * SEG + ph,
        z = { s: Math.sign(c.A), g0, g1: g0 + len, w0: g0 - SEG, w1: g0 + len + SEG },
        last = zones[zones.length - 1];
      z.w0 < dist + 152 ||
        (last && z.w0 < last.w1 + 140) ||
        (z.w1 > gateD - 70 && z.w0 < gateD + 60) ||
        (isBossLv(level) && z.w1 > gateD - 170) ||
        (zones.push(z), run.zn++, (run.lastZ = z.w1));
    }
    for (; zones.length && zones[0].w1 < dist - 40; ) zones.shift();
  }
  const zoneNear = (a, b) => zones.some((z) => b > z.w0 - 6 && a < z.w1 + 4),
    overGap = () => zones.find((z) => dist > z.g0 + 0.4 && dist < z.g1 - 0.4),
    latchZone = () => (P.wall || P.y < -2.3 ? null : zones.find((z) => dist > z.w0 - 8 && dist < z.g1 - 1.5) || null),
    wallWindow = () => (P.wall ? null : zones.find((z) => dist > z.w0 - 8 && dist < z.g0 + 1.5));
  // Sparks along the run line, and iron spikes with an arc of sparks over them.
  function zoneSpawn(z) {
    ((z.spawned = 1), (z.tot = z.got = 0));
    const s = z.s,
      at = (D) => dist - D,
      len = z.g1 - z.g0,
      sp = len >= 30 && level >= 4 ? [z.g0 + 8, z.g1 - 6] : [z.g0 + Math.round(0.55 * len)];
    for (const D of sp) add("wspike", 2.95 * s, at(D), { zone: z }).g.rotation.y = s < 0 ? Math.PI : 0;
    for (let D = z.g0 - 2.5; D < z.g1 + 1.5; D += 1.7)
      sp.some((q) => Math.abs(q - D) < 1.7) || (add("orb", s * (WALLX - 0.5), at(D), { base: WALLY, zone: z }), z.tot++);
    for (const q of sp) for (const k of [-1, 0, 1]) (add("orb", s * (WALLX - (k ? 1.25 : 1.5)), at(q + 1.25 * k), { base: WALLY, zone: z }), z.tot++);
  }
  function zoneTick() {
    for (const z of zones) z.spawned || z.w0 - dist > 60 || zoneSpawn(z);
    const z = wallWindow();
    z && P.y > -0.5 && tipStart("wall", z.s);
  }
  function latch(z, rescue) {
    // an early leap floats a little longer, so the paws meet the stone where the wall begins
    (Object.assign(P, {
      wall: z.s,
      wz: z,
      wl: 0,
      wd: clamp((z.w0 + 1 - dist) / Math.max(speed, 1), 0.24, 0.6),
      wfx: P.x,
      wfy: P.y,
      wh: 0,
      wv: 0,
      gr: !1,
      vy: 0,
      sl: 0,
      fall: 0,
      lane: z.s,
      jb: 0,
    }),
      (wallSide = z.s),
      tone(300, 0.2, "triangle", 0.05, 900),
      burst(P.x, P.y + 0.3, 0, 16777215, 8, 2.5),
      rescue || tipDone("wall"));
  }
  function wallHop() {
    P.wl >= 1 && P.wh <= 0.05 && ((P.wv = 8), (P.wh = 0.01), tone(520, 0.1, "square", 0.04, 780));
  }
  function wallStep(dt, play) {
    const s = P.wall;
    if (P.wl < 1) {
      // the leap: an arc from where the kitten was onto the stone, turning a quarter turn on the way
      P.wl = Math.min(1, P.wl + dt / P.wd);
      const e = P.wl,
        k = e * e * (3 - 2 * e);
      return void (
        (P.x = P.wfx + (s * WALLX - P.wfx) * k),
        (P.y = P.wfy + (WALLY - P.wfy) * k + (0.4 + P.wd) * Math.sin(e * Math.PI)),
        (P.rz = s * (Math.PI / 2) * Math.min(1, 1.3 * k)),
        (P.gr = !1),
        P.wl >= 1 && (tone(150, 0.08, "square", 0.05, 90), burst(3.2 * s, WALLY, 0, 13162724, 10, 2.4), buzz(0.35))
      );
    }
    ((P.wh > 0 || P.wv > 0) &&
      ((P.wv -= 26 * dt), (P.wh += P.wv * dt), P.wh <= 0 && ((P.wh = P.wv = 0), burst(3.2 * s, WALLY, 0.1, 13162724, 5, 2))),
      (P.gr = P.wh <= 0),
      (P.x = s * (WALLX - P.wh)),
      (P.y = WALLY),
      (P.rz = s * (Math.PI / 2)),
      play && dist > P.wz.g1 + 3 && dismount());
  }
  function dismount() {
    const s = P.wall,
      z = P.wz;
    if (
      (Object.assign(P, { wall: 0, wz: null, lane: s, gr: !1, vy: 4, wh: 0, wv: 0, fall: 0 }),
      tone(700, 0.12, "triangle", 0.04, 400),
      !z || z.done || z.rescued)
    )
      return;
    ((z.done = 1), st("walls"), award("wall", 150), unlock("WALL_RUN"), SAVE.st.walls >= 10 && unlock("WALL_10"));
    z.tot && z.got >= z.tot
      ? (award("wall", 100, 0), unlock("WALL_PERFECT"), toast("✨ <b>Perfect wall run!</b> +250"))
      : toast("🧱 <b>Wall run</b> +150");
  }
  // Missed the wall: lose a heart, then a rescue leap back onto the wall (or the road, if the chasm is behind).
  function fellInGap() {
    const z = zones.find((q) => dist > q.g0 - 1 && dist < q.w1 - 2);
    if ((tone(500, 0.45, "sawtooth", 0.04, 70), hurt({ k: "gap" }), "play" != state || paused)) return;
    z ? (latch(z, 1), (z.rescued = 1), (flash = Math.max(flash, 0.4))) : Object.assign(P, { fall: 0, y: 0, vy: 0, gr: !0 });
  }
  // Height of the ground under the kitten: the road, a platform, or nothing at all over a chasm.
  function groundAt() {
    if (overGap() || (P.fall && P.y < -0.2)) return -99;
    let t = 0;
    for (const e of obs)
      if ("plat" == e.k) {
        const n = e.g.position.z;
        Math.abs(e.g.position.x - P.x) < 0.75 && n - e.hl < 0.25 && n + e.hl > -0.25 && P.y >= e.top - 0.3 && (t = Math.max(t, e.top));
      }
    return t;
  }
  // Does an obstacle or pickup touch the kitten? On a wall the kitten lies sideways against the stone.
  function touching(t, a, g, z, dx, y0, y1, hw) {
    if (!P.wall) return "wspike" != t.k && dx < (a.pk ? 0.75 : hw) && Math.abs(z) < (a.pk ? 0.6 : 0.45) && y0 < P.y + (P.sl > 0 ? 0.55 : 1.15) && y1 > P.y + 0.02;
    if (P.wl < 1) return !1;
    if ("wspike" == t.k) return Math.abs(z) < 0.38 && P.wh < 0.45;
    const bx = P.x - 0.55 * P.wall;
    return Math.abs(g.position.x - bx) < (a.pk ? 0.6 : 0.3 + 0.6 * hw) && Math.abs(z) < (a.pk ? 0.6 : 0.45) && y0 < WALLY + 0.35 && y1 > WALLY - 0.35;
  }

  /* ---------- second wind: spend fish to continue a run, once ---------- */
  const REVIVE = 30;
  let reviveOffer = null;
  function gameOver(e) {
    if (reviveOffer || "play" != state) return;
    if (run.revived || SAVE.fish < REVIVE) return void endRun(e);
    ((reviveOffer = { e, t: 8 }), (paused = !0), (tip = null), hud(), tone(392, 0.25, "triangle", 0.05, 523));
    (showMain(
      e ? "Out of strength" : "The sun has set",
      "Keep running?",
      `Spend <b>${REVIVE} 🐟</b> for a second wind: ${e ? "full hearts" : "the sun climbs back up"} and a moment of safety. You have ${SAVE.fish} 🐟.`,
      [
        [`Continue · ${REVIVE} 🐟`, doRevive, 1],
        ["No thanks", declineRevive],
      ],
    ),
      ov.classList.add("revive"));
  }
  function reviveTick(dt) {
    const o = reviveOffer,
      b = $("menu").children[1];
    ((o.t -= dt), b && (b.textContent = "No thanks (" + Math.max(0, Math.ceil(o.t)) + ")"), o.t <= 0 && declineRevive());
  }
  function declineRevive() {
    if (!reviveOffer) return;
    const e = reviveOffer.e;
    ((reviveOffer = null), ov.classList.remove("revive"), (paused = !1), endRun(e));
  }
  function doRevive() {
    if (!reviveOffer) return;
    ((reviveOffer = null), ov.classList.remove("revive"), (SAVE.fish -= REVIVE), (run.revived = 1), save(), unlock("SECOND_WIND"));
    ((P.hp = Math.max(P.hp, maxHp())), (timeLeft = Math.max(timeLeft, 0.45)), (since = 0), (P.inv = 2.5), (sMul = 0.6));
    for (const o of obs)
      TY[o.k].pk || "plat" == o.k || o.zone || o.g.position.z < -20 || ((o.dead = 1), burst(o.g.position.x, 0.6, o.g.position.z, 14083566, 6, 3));
    const z = !P.wall && (P.fall || overGap()) && zones.find((q) => dist > q.g0 - 1 && dist < q.w1 - 2);
    (z && (latch(z, 1), (z.rescued = 1)),
      (paused = !1),
      closeOverlay(),
      (last = performance.now()),
      (flash = 0.7),
      sfx_pup(),
      burst(P.x, P.y + 0.6, 0, 16769658, 24, 5),
      toast("🐟 <b>Second wind!</b>"),
      hud());
  }

  /* ---------- a flag at the best distance ever run ---------- */
  let bestMk = null,
    bestAt = 0,
    bestPassed = 0;
  function dropBest() {
    bestMk &&
      (scene.remove(bestMk),
      bestMk.traverse((o) => o.isMesh && o.material.map && (o.material.map.dispose(), o.material.dispose(), o.geometry.dispose())),
      (bestMk = null));
  }
  function resetBest() {
    (dropBest(), (bestAt = SAVE.bestD || 0), (bestPassed = 0));
  }
  function makeBestFlag(D) {
    const g = new T.Group(),
      gold = 0xffd060,
      pole = M(0x3a2c20);
    for (const s of [-1, 1]) (box(0.2, 5.2, 0.2, pole, 3.9 * s, 2.6, 0, g), box(0.34, 0.3, 0.34, basic(gold), 3.9 * s, 5.3, 0, g));
    const tx = ctex(
        256,
        64,
        (c, w, h) => {
          ((c.fillStyle = "#1b222d"),
            c.fillRect(0, 0, w, h),
            (c.strokeStyle = "#ffd060"),
            (c.lineWidth = 6),
            c.strokeRect(3, 3, w - 6, h - 6),
            (c.fillStyle = "#ffd060"),
            (c.font = 'bold 34px "Pixelify Sans", monospace'),
            (c.textAlign = "center"),
            (c.textBaseline = "middle"),
            c.fillText("BEST " + Math.floor(D) + " m", w / 2, h / 2 + 2));
        },
        0,
      ),
      b = new T.Mesh(new T.PlaneGeometry(6.4, 1.6), new T.MeshBasicMaterial({ map: tx }));
    ((b.position.y = 4.6), g.add(b), box(7.4, 0.03, 0.22, basic(gold), 0, 0.02, 0, g));
    const sp = new T.Sprite(glowSpr(gold, 0.5));
    return (sp.scale.set(6, 6, 1), (sp.position.y = 4.6), g.add(sp), (g.userData.top = [b, sp]), g);
  }
  function bestTick() {
    if (bestAt < 150) return;
    const z = dist - bestAt;
    if (!bestMk) {
      if (bestPassed || z < -150) return;
      scene.add((bestMk = makeBestFlag(bestAt)));
    }
    ((bestMk.position.z = z),
      bestMk.userData.top.forEach((o) => (o.visible = z < -3)), // the banner overhead would fill the view as it passes
      z > 0 &&
        !bestPassed &&
        ((bestPassed = 1),
        unlock("PAST_BEST"),
        toast("🏁 <b>New distance record!</b>"),
        seq([784, 988, 1319], 0.1, 0.05, "triangle"),
        burst(P.x, 1.2, -0.5, 16765024, 18, 5)),
      z > 14 && dropBest());
  }

  /* ---------- coach: one-time tips with a moment of slow motion ---------- */
  const ICON = {
      arrow: (r) => `<svg viewBox="-12 -12 24 24" style="transform:rotate(${r}deg)"><path d="M-8 0H7M1-7l7 7-7 7"/></svg>`,
      both: '<svg viewBox="-12 -12 24 24"><path d="M-9 0H9M-4-5l-5 5 5 5M4-5l5 5-5 5"/></svg>',
      tap: '<svg viewBox="-12 -12 24 24"><circle r="4.5"/><path d="M0-11v3M0 8v3M-11 0h3M8 0h3"/></svg>',
    },
    TIPS = {
      lane: [ICON.both, "Swipe left or right to dodge", "Press ← or → to change lanes"],
      jump: [ICON.arrow(-90), "Swipe up to jump over it", "Press ↑ or Space to jump"],
      slide: [ICON.arrow(90), "Swipe down to slide under it", "Press ↓ to slide"],
      strike: [ICON.tap, "Tap to strike it with your sword", "Press X to strike"],
      wall: [null, "Swipe toward the wall to run along it!", "Press toward the wall (or jump) to run along it!"],
    },
    TIP_OF = { rock: "lane", roller: "lane", fence: "lane", spiky: "jump", bar: "slide", bat: "strike", crow: "strike", wisp: "strike", hopper: "strike", brute: "strike" },
    coachEl = $("coach");
  let tip = null,
    coachKey = "",
    timeScale = 1;
  function tipStart(id, dir, o) {
    tip || SAVE.tips[id] || (tip = { id, dir, o });
  }
  function tipDone(id) {
    tip && tip.id == id && ((SAVE.tips[id] = 1), save(), (tip = null));
  }
  function coachFrame(play) {
    // a tip lapses (without counting as learned) once its moment has passed
    tip && (!play || P.wall || (tip.o ? tip.o.dead || tip.o.g.position.z > 0.6 : !wallWindow() || P.fall)) && (tip = null);
    let id = tip ? tip.id : "",
      dir = tip ? tip.dir : 0;
    if (!id && play) {
      const z = wallWindow();
      z && P.y > -0.5 && (SAVE.st.walls || 0) < 3 && ((id = "wall"), (dir = z.s));
    }
    const k = id + dir;
    if (k == coachKey) return;
    if (((coachKey = k), id)) {
      const [ic, tch, kbd] = TIPS[id];
      coachEl.innerHTML = `<div class="ca">${ic || ICON.arrow(dir > 0 ? -25 : 205)}</div><div class="ct"><span class="tch">${tch}</span><span class="kbd">${kbd}</span></div>`;
    }
    coachEl.classList.toggle("show", !!id);
  }

  /* ---------- phone vibration (Capacitor Haptics in the apps, the Vibration API in browsers) ---------- */
  let buzzT = 0;
  function buzz(m) {
    if (!SET.vib) return;
    const n = performance.now();
    if (!(n - buzzT < 70)) {
      buzzT = n;
      try {
        const H = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Haptics;
        if (H && H.impact) {
          const p = H.impact({ style: m > 0.7 ? "HEAVY" : m > 0.4 ? "MEDIUM" : "LIGHT" });
          p && p.catch && p.catch(() => {});
        } else navigator.vibrate && navigator.vibrate(Math.round(12 + 45 * m));
      } catch (e) {}
    }
  }

  /* ---------- automatic graphics quality: step down if the frame rate stays low ---------- */
  let fpsT = 0,
    fpsN = 0,
    fpsDrops = 0;
  function autoQuality(raw) {
    if ("play" != state || paused || SET.qm || fpsDrops > 1 || TESTING || raw > 0.5 || document.hidden) return void (fpsT = fpsN = 0);
    if (((fpsT += raw), fpsN++, fpsT < 6)) return;
    const fps = fpsN / fpsT;
    ((fpsT = fpsN = 0),
      fps < 38 && SET.q > 0 && (SET.q--, fpsDrops++, saveSet(), applySettings(), toast("⚙ Graphics lowered for smoother play")));
  }

  function update(dt) {
    if (((time += dt), pad.poll(), toastT > 0)) toastT -= dt;
    else if (toastQ.length) {
      const e = $("toast");
      ((e.innerHTML = toastQ.shift()), e.classList.add("show"), (toastT = 3), setTimeout(() => e.classList.remove("show"), 2600));
    }
    if ((reviveOffer && reviveTick(dt), paused)) return;
    const play = "play" == state;
    if (play) {
      const t = clamp((dist - lvS) / lvLen, 0, 1);
      ((sMul += (1 - sMul) * Math.min(1, 0.9 * dt)),
        (lvTmp = level),
        (speed = Math.min(27, 12 + 1.4 * lvTmp) * (1 + 0.12 * t) * sMul * (boss ? 0.8 : 1)),
        (dist += speed * dt),
        (run.dist += speed * dt),
        award("dist", speed * dt * 0.5, 0),
        (since += dt),
        since > 1.6 && (combo = 0),
        (hold = since < 0.9),
        hold ||
          (timeLeft -=
            (1 / 85) *
            (1 + 0.17 * Math.min(level, 14)) *
            (1 - 0.08 * up("day")) *
            (boss ? 0.35 : 1) *
            (1 + Math.min(1.5, (since - 0.9) / 6)) *
            dt),
        (hurtT = Math.max(0, hurtT - dt)),
        timeLeft <= 0 && ((timeLeft = 0), gameOver()),
        (tempo = boss ? 0.1 : timeLeft < 0.2 ? 0.095 : 0.115));
      for (const t of ["mag", "shield", "wing"]) P[t] = Math.max(0, P[t] - dt);
      isBossLv(level) && !boss && !bossDone && dist >= gateD - 55 && startBoss();
    } else speed += (0 - speed) * Math.min(1, 2 * dt);
    var lvTmp;
    play && planZones();
    const yaw = (function () {
      const t = Th(dist);
      for (let e = 0; e < 49; e++) PATH[e].z = SET.curve ? Th(dist + -40 + 5 * e) - t : 0;
      PATH[8].x = PATH[8].y = 0;
      for (let t = 8; t < 48; t++) {
        const e = PATH[t],
          n = PATH[t + 1],
          o = (e.z + n.z) / 2;
        ((n.x = e.x - 5 * Math.sin(o)), (n.y = e.y - 5 * Math.cos(o)));
      }
      for (let t = 8; t > 0; t--) {
        const e = PATH[t],
          n = PATH[t - 1],
          o = (e.z + n.z) / 2;
        ((n.x = e.x + 5 * Math.sin(o)), (n.y = e.y + 5 * Math.cos(o)));
      }
      return ((curK = SET.curve ? Th(dist + 1) - Th(dist) : 0), SET.curve ? t : 0);
    })();
    sky.rotation.y = -yaw;
    const dz = speed * dt,
      L = L8[cur];
    ((bT -= dt),
      bT <= 0 && ((bT = rnd(3, 6)), bTgt.set(0, rnd(-9e-4, 0.0015))),
      BEND.value.lerp(SET.curve && !boss ? bTgt : V2.set(0, 0, 0), Math.min(1, 0.6 * dt)));
    const sunF = play ? timeLeft / timeMax : "over" == state ? 0 : 1;
    ((dusk += (clamp((0.4 - sunF) / 0.4, 0, 1) - dusk) * Math.min(1, 2 * dt)),
      C.copy(L.fC).lerp(L.dC, 0.85 * dusk),
      scene.fog.color.copy(C),
      sky.material.color.setRGB(C.r / L.fC.r, C.g / L.fC.g, C.b / L.fC.b),
      (hemi.intensity = L.hi * (1 - 0.55 * dusk) + 0.7 * flash),
      (sunL.intensity = 0.7 * L.hi * (1 - 0.8 * dusk)),
      sunL.color.set(L.hs));
    const sunH = play ? 17 * clamp(sunF, 0, 1.1) - 9 : "over" == state ? -12 : 8;
    (sun.position.set(cam.position.x + 105 * Math.sin(yaw), cam.position.y + sunH, cam.position.z - 105 * Math.cos(yaw)),
      sun.material.color.set(L.sun).lerp(C.set(16738874), 0.8 * dusk));
    {
      const t = 34 * (1 + (play && hold ? 0.12 + 0.06 * Math.sin(10 * time) : 0));
      sun.scale.set(t, t, 1);
    }
    lampL.length = 0;
    const fz = play ? -7 : 2;
    for (const t of segs) {
      ((t.position.z += dz),
        t.position.z - 5 > 34 &&
          ((t.position.z -= 180), setSeg(t, play && dist - t.position.z > gateD ? locOf(level + 1) : cur), applyZone(t)));
      const e = t.userData,
        n = 1 + 0.06 * Math.sin(9 * time + e.ph) + 0.04 * Math.sin(23 * time + 3 * e.ph),
        a = e.g.userData;
      for (const t of a.gl) {
        const e = t.userData.b * n * (1 + 0.4 * dusk);
        t.scale.set(e, e, 1);
      }
      for (const e of t.userData.g.visible ? a.lp : []) {
        const o = t.position.z + e.z;
        o > fz - 24 &&
          o < fz + 12 &&
          lampL.push({
            x: e.x,
            y: e.y,
            z: o,
            c: e.c,
            f: n,
          });
      }
    }
    (lampL.sort((t, e) => Math.abs(t.z - fz) - Math.abs(e.z - fz)),
      lights.forEach((t, e) => {
        const n = lampL[e];
        n
          ? (mapT(0.92 * n.x, n.y, n.z, t.position), t.color.set(n.c), (t.intensity = (1.05 + 0.9 * dusk) * n.f))
          : (t.intensity = 0);
      }));
    for (const t of mists)
      ((t.position.z += dz),
        t.position.z > 34 && ((t.position.z -= 78), (t.position.x = (Math.random() < 0.5 ? 1 : -1) * rnd(3.6, 6))));
    (play &&
      !gate &&
      gateD - dist < 150 &&
      ((gate = (function (t) {
        const [n, o, a, s] = L8[t].gate,
          i = new T.Group(),
          r = {
            sp: 2236962,
            sh: 20,
          };
        if ("torii" == n) {
          for (const t of [-1, 1]) (box(0.6, 6, 0.6, o, 4.2 * t, 3, 0, i, r), box(0.8, 0.4, 0.8, a, 4.2 * t, 0.2, 0, i));
          (box(10, 0.45, 0.6, o, 0, 5, 0, i, r), box(11.6, 0.5, 0.8, a, 0, 6.1, 0, i, r), box(11, 0.3, 0.7, o, 0, 5.75, 0, i, r));
        } else {
          for (const t of [-1, 1])
            (box(1.1, 6.4, 1.2, o, 4.4 * t, 3.2, 0, i, r),
              box(1.4, 0.5, 1.4, a, 4.4 * t, 0.25, 0, i, r),
              box(1.4, 0.4, 1.4, a, 4.4 * t, 6.3, 0, i, r));
          if ((box(10.2, 1, 1.3, o, 0, 6.9, 0, i, r), box(10.6, 0.3, 1.5, a, 0, 7.5, 0, i, r), "tower" == n))
            for (const t of [-1, 1]) cone(0.9, 1.6, a, 4.4 * t, 8.4, 0, i, cone4, r);
          if (
            ("arch" == n && (box(2.4, 1.4, 1.3, o, 0, 8.2, 0, i, r), box(0.8, 0.8, 0.2, basic(s), 0, 8.2, -0.66, i)),
            "ice" == n || "crystal" == n)
          )
            for (let t = 0; t < 7; t++) {
              const e = rnd(0.8, 2);
              box(
                0.3,
                e,
                0.3,
                M(s, {
                  em: "crystal" == n ? s : 3828362,
                }),
                1.4 * t - 4.2,
                7.6 + e / 2,
                0,
                i,
              ).rotation.z = rnd(-0.3, 0.3);
            }
        }
        const c = new T.MeshBasicMaterial({
            color: s,
            transparent: !0,
            opacity: 0.2,
            blending: T.AdditiveBlending,
            depthWrite: !1,
            fog: !1,
            side: T.DoubleSide,
          }),
          l = new T.Mesh(portalGeo, c);
        ((l.position.y = 2.95), i.add(l));
        const d = new T.Mesh(
          beamGeo,
          new T.MeshBasicMaterial({
            color: s,
            transparent: !0,
            opacity: 0.22,
            blending: T.AdditiveBlending,
            depthWrite: !1,
            fog: !1,
          }),
        );
        ((d.position.y = 45), i.add(d));
        const f = new T.Sprite(glowSpr(s, 0.45, 1));
        return (
          f.scale.set(12, 12, 1),
          (f.position.y = 4),
          i.add(f),
          (i.userData = {
            beam: d,
            portal: l,
          }),
          i
        );
      })(locOf(level + 1))),
      scene.add(gate)),
      gate &&
        ((gate.position.z = dist - gateD),
        (gate.userData.portal.material.opacity = 0.17 + 0.05 * Math.sin(4 * time)),
        play &&
          gate.position.z > 0 &&
          (function () {
            const t = timeLeft;
            {
              const e = Math.round(100 * Math.max(0, t));
              award("sun", 5 * e, e);
            }
            (award("gate", 100 * (level + 1)),
              toast("☀ Dawn returns to <b>" + L8[cur].n + "</b>"),
              addCoins(5),
              st("gates"),
              unlock("FIRST_GATE"),
              t < 0.1 && unlock("LAST_RAY"),
              run.lvHit || unlock("FLAWLESS"),
              level++,
              level >= 8 && unlock("WORLD_TOUR"),
              setLoc(locOf(level)),
              (flash = 1.1),
              sfx_gate(),
              burst(P.x, 1, -0.5, L8[cur].gate[3], 24, 6),
              clearObs(),
              startLevel(),
              (rowT = 6));
            const e = Object.values(TY).find((t) => t.lv == level);
            (banner(
              "Level " + (level + 1),
              L8[cur].n,
              (e ? "New foe: " + e.nm + ". " + e.tip : isBossLv(level) ? "A guardian awaits at the end" : "") +
                (2 == level ? " Crows now swoop at you!" : ""),
            ),
              save());
          })()));
    for (let t = 0; t < wx.n; t++) {
      const e = 6 * t,
        o = wVy[t] * dt,
        a = (wVx[t] + (wx.wob ? Math.sin(2 * time + t) * wx.wob : 0)) * dt;
      ((wP[e] += a),
        (wP[e + 3] += a),
        (wP[e + 1] -= o),
        (wP[e + 4] -= o),
        (wP[e + 2] += 0.6 * dz),
        (wP[e + 5] += 0.6 * dz),
        (wP[e + 1] < -0.5 || wP[e + 1] > 10.5 || wP[e + 2] > 9 || Math.abs(wP[e]) > 9) &&
          (seedW(t, 0), wx.low && ((wP[e] = -8.5 * Math.sign(wx.vx)), (wP[e + 3] = wP[e] + wx.len[0]))));
    }
    if (((wG.attributes.position.needsUpdate = !0), wx.sp && SET.q))
      for (splT += 70 * dt; splT > 1;) {
        splT--;
        const t = spl[splI++ % spl.length];
        ((t.l = 0.32), t.m.position.set(rnd(-3.5, 3.5), 0.025, rnd(-14, 4)));
      }
    for (const t of spl)
      t.l > 0
        ? ((t.l -= dt),
          (t.m.position.z += dz),
          t.m.scale.setScalar(0.6 + 9 * (0.32 - t.l)),
          (t.m.material.opacity = Math.max(0, (t.l / 0.32) * 0.55)))
        : (t.m.material.opacity = 0);
    ((boltT -= dt),
      boltT <= 0 &&
        ((boltT = rnd(9, 20)),
        L.bolt &&
          ((flash = Math.max(flash, 0.6)),
          (thAt = time + rnd(0.4, 1.2)),
          setTimeout(() => (flash = Math.max(flash, 0.45)), 140))),
      thAt > 0 && time > thAt && ((thAt = -1), rumble()),
      (flash = Math.max(0, flash - 2.6 * dt)),
      (post.uniforms.flash.value = 0.5 * flash));
    let tx = P.lane * LANE,
      gy = 0;
    if (P.wall) ((tx = P.x), wallStep(dt, play));
    else {
      ((P.x += (tx - P.x) * Math.min(1, 14 * dt)), (P.rz *= Math.max(0, 1 - 9 * dt)));
      if (play)
      for (const t of obs)
        if ("plat" == t.k) {
          const e = t.g.position.z;
          if (
            Math.abs(t.g.position.x - P.x) < 0.6 &&
            e - t.hl < 0.3 &&
            e + t.hl > -0.3 &&
            P.y < t.top - 0.3 &&
            (P.inv <= 0 && hurt(t), (P.y = t.top), (P.vy = 0), (P.gr = !0), "play" != state)
          )
            break;
        }
      gy = groundAt();
      (P.gr && (P.y > gy + 0.01 ? ((P.gr = !1), (P.vy = 0), (P.ct = 0.1)) : (P.y = gy)),
        P.gr ||
          ((P.vy -= 24 * dt),
          (P.y += P.vy * dt),
          P.vy <= 0 &&
            P.y <= gy &&
            ((P.y = gy),
            (P.vy = 0),
            (P.gr = !0),
            (P.dj = 0),
            (P.fall = 0),
            burst(P.x, gy + 0.05, 0.1, 12110036, 6, 2.4),
            P.jb > 0 && jump())),
        !P.gr && gy < -50 && (P.fall = 1),
        play ? P.fall && P.y < -2.6 && fellInGap() : P.y < -30 && ((P.y = -30), (P.vy = 0)));
    }
    (play && P.gr && !P.wall && P.y > 0.5 && ((run.plat += dz), run.plat > 150 && unlock("HIGHRUN")),
      (P.jb = Math.max(0, P.jb - dt)),
      (P.ct = Math.max(0, P.ct - dt)),
      (P.atk = Math.max(0, P.atk - dt)),
      (P.cd = Math.max(0, P.cd - dt)),
      (P.inv = Math.max(0, P.inv - dt)),
      (P.ph += dt * (4 + 0.9 * speed)),
      (P.sl = Math.max(0, P.sl - dt)),
      kitten.position.set(P.x, P.y, 0),
      (kitten.rotation.z = P.rz));
    const s = Math.sin(P.ph),
      sliding = P.sl > 0;
    (play
      ? sliding
        ? (legs.forEach((t, e) => (t.rotation.x = 1.35 + (e ? 0.12 : -0.12))),
          (torso.rotation.x = 1.15),
          (body.position.y = 0.1),
          P.gr && Math.random() < 30 * dt && burst(P.x + rnd(-0.2, 0.2), P.y + 0.05, 0.3, 13162724, 1, 1.5, 0.06))
        : P.gr
          ? ((legs[0].rotation.x = 0.95 * s),
            (legs[1].rotation.x = 0.95 * -s),
            (torso.rotation.x = -0.16),
            (body.position.y = 0.07 * Math.abs(s)),
            Math.sign(s) != Math.sign(P.ls) && burst(P.x + (s > 0 ? 0.12 : -0.12), P.y + 0.04, -0.05, 13162724, 2, 1.5, 0.05))
          : ((legs[0].rotation.x = -0.7), (legs[1].rotation.x = 0.45), (torso.rotation.x = -0.1), (body.position.y = 0))
      : (legs.forEach((t) => (t.rotation.x *= 0.85)),
        (torso.rotation.x = 0.02 * Math.sin(2 * time) - 0.03),
        (body.position.y = 0)),
      (kitten.rotation.y = !play && pn.classList.contains("show") && "hero" == panelKind ? kitten.rotation.y + 0.9 * dt : 0),
      (P.ls = s),
      (body.rotation.z = -0.18 * (tx - P.x) + 8 * curK),
      (head.rotation.z = 0.04 * Math.sin(0.5 * P.ph) * (play ? 1 : 0.4)),
      (head.rotation.x = play ? 0.03 * s : 0.04 * Math.sin(1.3 * time)));
    const wind = play ? (sliding ? 1.35 : 1 + 0.012 * speed + (P.gr ? 0 : 0.25)) : 0.55;
    if (
      (capeS.forEach((t, e) =>
        t.forEach(
          (t, n) =>
            (t.rotation.x =
              -(n ? 0.06 + (play ? 0.05 : 0.14) : wind) -
              Math.sin(time * (play ? 14 : 6) - 1.2 * n + e) * (play ? 0.12 + 0.06 * n : 0.2 + 0.08 * n)),
        ),
      ),
      trunkS.forEach((t, e) => (t.rotation.z = 0.12 * Math.sin(3 * time - 0.6 * e))),
      ribbons.forEach((t, e) =>
        t.forEach((t, n) => {
          ((t.rotation.x = (play ? -0.15 : 0.45) + 0.3 * Math.sin(time * (play ? 14 : 5) + 1.3 * n + e)),
            (t.rotation.y = 0.25 * (e ? 1 : -1)));
        }),
      ),
      tailS.forEach((t, e) => (t.rotation.y = Math.sin(5 * time - 0.7 * e) * (0.15 + 0.05 * e))),
      P.atk > 0)
    ) {
      const t = 1 - P.atk / 0.26;
      ((arms.rotation.x = t < 0.4 ? (t / 0.4) * -1.7 : -1.7 * (1 - (t - 0.4) / 0.6)),
        (slashM.opacity = t < 0.6 ? 0.9 * (1 - t / 0.6) + 0.1 : 0),
        slash.scale.setScalar((0.8 + 0.45 * t) * (1 + 0.15 * up("sword"))));
    } else ((arms.rotation.x = play ? 0.06 * s : 0.05 * Math.sin(1.5 * time)), (slashM.opacity = 0));
    kitten.visible = !(P.inv > 0 && Math.floor(14 * time) % 2);
    let shK;
    P.wall
      ? ((shadow.visible = P.wl > 0.6),
        shadow.position.set(3.29 * P.wall, WALLY, 0),
        shadow.rotation.set(0, (-P.wall * Math.PI) / 2, 0),
        (shK = 1 / (1 + 0.8 * P.wh)))
      : ((shadow.visible = gy > -50),
        shadow.position.set(P.x, gy + 0.02, 0),
        shadow.rotation.set(-Math.PI / 2, 0, 0),
        (shK = 1 / (1 + 0.8 * (P.y - gy))));
    (shadow.scale.setScalar(shK),
      (shadow.material.opacity = 0.55 * shK),
      (bubble.visible = P.shield > 0),
      (bubble.material.opacity = 0.18 + 0.06 * Math.sin(6 * time)),
      (wingK.visible = P.wing > 0),
      wingKs.forEach((t, e) => (t.rotation.z = (e ? -1 : 1) * (P.gr ? 0.3 : 0.6 * Math.sin(22 * time)))),
      play &&
        !boss &&
        ((rowT -= dz),
        rowT <= 0 &&
          ((function () {
            if (dist - SZ > gateD - 14 || boss || zoneNear(dist - SZ - 8, dist - SZ + 30)) return;
            const t = [-1, 0, 1].sort(() => Math.random() - 0.5),
              e = Object.keys(TY).filter((t) => TY[t].w && (TY[t].lv || 0) <= level),
              n = 0.06 * luck();
            if (level >= 1 && Math.random() < 0.16) {
              const o = t[0],
                a = rnd(8, 13),
                s = SZ - a / 2;
              if ((addPlat(o, s, a, 0.95), Math.random() < 0.4)) {
                const t = rnd(6, 9);
                addPlat(o, s - a / 2 - t / 2 + 2, t, 1.9);
                for (let t = 0; t < 3; t++)
                  add("orb", o * LANE, s - a / 2 - 1.6 * t, {
                    base: 2.45,
                  });
              }
              const i = Math.floor(a / 1.6);
              for (let t = 0; t < i; t++)
                add(t % 3 == 1 && Math.random() < 0.4 ? "fish" : "orb", o * LANE, -62.8 - 1.6 * t, {
                  base: 1.5,
                });
              return (
                Math.random() < 0.6 &&
                  add(pick(e.filter((t) => "fence" != t && "roller" != t && "hopper" != t)), t[1] * LANE, -64, {
                    lane: t[1],
                  }),
                void (Math.random() < 2 * n && add(pick(["magnet", "shield", "wing"]), t[2] * LANE, -66))
              );
            }
            if (e.includes("fence") && Math.random() < 0.13) {
              const t = pick([-1, 1]);
              add("fence", 0.8 * -t, SZ, {
                hw: 1.25,
              });
              for (let e = 0; e < 4; e++) add("orb", t * LANE, SZ - 1.4 * e);
              return;
            }
            const o = Math.random() < Math.min(0.55, 0.12 + 0.04 * level + ((dist - lvS) / lvLen) * 0.1),
              a = t.slice(0, o ? 2 : 1),
              s = e.filter((t) => "fence" != t && !(o && "roller" == t)),
              i = s.reduce((t, e) => t + TY[e].w, 0);
            for (const t of a) {
              let e = Math.random() * i,
                n = s[0];
              for (const t of s)
                if (((e -= TY[t].w), e <= 0)) {
                  n = t;
                  break;
                }
              if (
                (add(n, t * LANE, SZ, {
                  lane: t,
                }),
                "rock" == n && Math.random() < 0.3)
              )
                for (let e = 0; e < 3; e++)
                  add("orb", t * LANE, -60.8 - 1.2 * e, {
                    base: 1.4 - 0.3 * Math.abs(e - 1),
                  });
            }
            const r = pick(t.slice(o ? 2 : 1));
            if (Math.random() < n) add(pick(["magnet", "shield", "wing"]), r * LANE, -64);
            else if (P.hp < maxHp() && Math.random() < 0.07 * luck()) add("heart", r * LANE, -64);
            else if (Math.random() < 0.8) {
              const t = 4 + ((4 * Math.random()) | 0);
              for (let e = 0; e < t; e++) add("orb", r * LANE, SZ - 1.4 * e);
            } else if (Math.random() < 0.5) {
              const t = 3 + ((2 * Math.random()) | 0);
              for (let e = 0; e < t; e++) add("fish", r * LANE, SZ - 1.3 * e);
            }
          })(),
          (rowT = Math.max(6.5, 13 - 0.55 * level - ((dist - lvS) / lvLen) * 2)))),
      boss &&
        play &&
        (function (t) {
          const e = boss,
            n = bossG,
            o = n.userData.b;
          if (((e.t += t), "enter" == e.ph))
            ((e.z += (-21 - e.z) * Math.min(1, 1.5 * t)), e.t > 2 && ((e.ph = "throw"), (e.t = 0), (e.n = 0)));
          else if ("throw" == e.ph) {
            if (e.t > 0.75) {
              ((e.t = 0), e.n++);
              const t = [-1, 0, 1].sort(() => Math.random() - 0.5),
                n = Math.random() < 0.5 ? 1 : 2;
              e.x = t[0] * LANE;
              for (let o = 0; o < n; o++)
                add("shot", t[o] * LANE, e.z + 1, {
                  lane: t[o],
                  v: 9,
                }).base = 0.55;
              if (e.n % 2 == 0) for (let n = 0; n < 4; n++) add("orb", t[2] * LANE, e.z - 1.4 * n);
              e.n >= 4 && ((e.ph = "tele"), (e.t = 0), (e.lane = P.lane));
            }
          } else
            "tele" == e.ph
              ? ((e.x += (e.lane * LANE - e.x) * Math.min(1, 6 * t)),
                bossEye.color.setHex(Math.floor(12 * time) % 2 ? 16777215 : 16730682),
                (bossRing.material.opacity = 0.4 + 0.3 * Math.sin(20 * time)),
                e.t > 0.8 && ((e.ph = "dive"), (e.t = 0)))
              : "dive" == e.ph
                ? ((e.z += (-2.4 - e.z) * Math.min(1, 9 * t)),
                  e.t > 0.35 &&
                    ((e.ph = "low"), (e.t = 0), (shake = 0.25), pad.rumble(0.5, 200), burst(e.x, 0.2, -1.6, 14076080, 14, 4)))
                : "low" == e.ph
                  ? e.t > 1.4 && ((e.ph = "back"), (e.t = 0))
                  : "back" == e.ph &&
                    (bossEye.color.setHex(16730682),
                    (e.z += (-21 - e.z) * Math.min(1, 3 * t)),
                    (bossRing.material.opacity *= 0.9),
                    e.t > 1.1 && ((e.ph = "throw"), (e.t = 0), (e.n = 0)));
          const a = "low" == e.ph || "dive" == e.ph;
          if (
            ((o.position.y += ((a ? -1.2 : 0.6 + 0.3 * Math.sin(2 * time)) - o.position.y) * Math.min(1, 6 * t)),
            n.position.set(e.x, 0, e.z),
            (n.rotation.y = 0.15 * Math.sin(1.3 * time)),
            o.children.forEach((t) => {
              t.isGroup && t.position.y > 2.4 && (t.rotation.x = 0.3 * Math.sin(6 * time));
            }),
            bossRing.position.set(e.x, 0.04, -2.4),
            "low" == e.ph && P.atk > 0 && P.atk < 0.221 && e.hit != aid && Math.abs(e.x - P.x) < 1.1)
          ) {
            if (
              ((e.hit = aid),
              e.hp--,
              tone(150, 0.2, "square", 0.07, 70),
              tone(2e3, 0.08, "square", 0.03),
              (shake = 0.25),
              (flash = 0.4),
              pad.rumble(0.7, 180),
              burst(e.x, 1.4, -2, L8[cur].fo[1], 16, 6),
              award("bossHit", 50),
              e.hp <= 0)
            )
              return void endBoss(1);
            ((e.ph = "back"), (e.t = 0));
          }
          "dive" == e.ph &&
            e.t > 0.25 &&
            Math.abs(e.x - P.x) < 0.9 &&
            P.y < 1 &&
            P.inv <= 0 &&
            e.z > -2.8 &&
            hurt({
              k: "shot",
            });
        })(dt));
    const reach = 2.7 * (1 + 0.15 * up("sword")),
      sw2 = 0.3 + 0.15 * up("sword");
    for (const t of obs) {
      const e = t.g,
        a = TY[t.k],
        s = e.userData;
      if (((e.position.z += dz), (t.ph += dt), "plat" == t.k)) continue;
      if ((t.sc < 1 && ((t.sc = Math.min(1, t.sc + 3.5 * dt)), e.scale.setScalar(0.01 + 0.99 * t.sc)), s.w)) {
        const n = 0.7 * Math.sin(t.ph * ("bat" == t.k ? 20 : 14));
        ((s.w[0].rotation.z = n), (s.w[1].rotation.z = -n), (e.position.y = t.base + 0.06 * Math.sin(4 * t.ph)));
      }
      if (
        ("crow" == t.k &&
          play &&
          level >= 2 &&
          (!t.hd && e.position.z > -20 && ((t.hd = 1), (t.tx = P.lane * LANE), sfx_crow()),
          t.hd &&
            ((e.position.x += (t.tx - e.position.x) * Math.min(1, dt * (2.4 + 0.15 * level))),
            (e.position.z += dt * (2 + 0.25 * level)),
            (e.rotation.z = -0.4 * (t.tx - e.position.x)))),
        "wisp" == t.k)
      )
        ((e.position.y = 0.08 + 0.08 * Math.sin(3 * t.ph)), (e.rotation.y = 0.3 * Math.sin(1.5 * t.ph)));
      else if (a.pk) {
        if (
          ((e.rotation.y = 3 * t.ph),
          (e.position.y = t.base + 0.06 * Math.sin(4 * t.ph)),
          P.mag > 0 && ("orb" == t.k || "fish" == t.k) && e.position.z > -16 && e.position.z < 1)
        ) {
          const o = Math.min(1, 8 * dt);
          ((e.position.x += (P.x - e.position.x) * o), (t.base += (P.y + 0.5 - t.base) * o), (e.position.z += 6 * dt));
        }
      } else if ("shot" == t.k) ((e.position.z += t.v * dt), (e.rotation.x += 8 * dt));
      else if ("roller" == t.k) (e.position.z > -26 && (e.position.z += 4 * dt), (s.r.rotation.x -= (dt * (speed + 4)) / 0.42));
      else if ("spiky" == t.k) e.rotation.y = 0.15 * Math.sin(6 * t.ph);
      else if ("brute" == t.k) e.rotation.z = 0.05 * Math.sin(5 * t.ph);
      else if ("hopper" == t.k) {
        if (((t.ht = (t.ht ?? rnd(0.3, 0.9)) - dt), t.ht <= 0 && e.position.z > -40)) {
          ((t.ht = 1.1), (t.x0 = e.position.x));
          const n = t.lane + pick([-1, 1]);
          ((t.lane = Math.abs(n) > 1 ? 0 : n), (t.hp2 = 0));
        }
        if (null != t.hp2 && t.hp2 < 1) {
          t.hp2 = Math.min(1, t.hp2 + dt / 0.45);
          const o = t.hp2;
          ((e.position.x = t.x0 + (t.lane * LANE - t.x0) * o), (e.position.y = 0.7 * Math.sin(o * Math.PI)));
        }
        s.b.scale.set(1 + (e.position.y < 0.02 ? 0.15 : 0), e.position.y < 0.02 ? 0.8 : 1.1, 1);
      }
      if (!play || t.dead) continue;
      const i = e.position.z,
        r = Math.abs(e.position.x - P.x),
        c = e.position.y,
        d = c + (a.a || 0),
        f = c + a.b,
        h = t.hw || 0.62;
      run.novice &&
        !tip &&
        TIP_OF[t.k] &&
        !SAVE.tips[TIP_OF[t.k]] &&
        i > -10 &&
        i < -6 &&
        Math.abs(e.position.x - P.x) < 0.9 &&
        P.gr &&
        tipStart(TIP_OF[t.k], 0, t);
      if (
        (P.atk > 0 &&
          P.atk < 0.221 &&
          t.hit != aid &&
          r < h + sw2 &&
          i > -reach &&
          i < 0.5 &&
          d < P.y + 1.6 &&
          f > P.y &&
          !a.pk &&
          ((t.hit = aid),
          a.cut
            ? --t.hp > 0
              ? ((s.sh.visible = !1),
                sfx_shield(),
                (shake = 0.1),
                burst(e.position.x, 0.9, i + 0.3, L.fo[1], 10, 4),
                (e.position.z -= 0.6))
              : ((t.dead = 1),
                award("k_" + t.k, "brute" == t.k ? 25 : 10),
                st("kills"),
                SAVE.st.kills >= 100 && unlock("KILL_100"),
                "brute" == t.k && st("brute") >= 10 && unlock("SHIELD_BREAKER"),
                sfx_kill(),
                (shake = 0.12),
                burst(e.position.x, c + 0.5, i, L.fo[0], 16, 5),
                burst(e.position.x, c + 0.5, i, 16773576, 5, 3))
            : (sfx_clink(), burst(e.position.x, 0.6, i + 0.3, 16762976, 7, 3))),
        !t.dead && touching(t, a, e, i, r, d, f, h))
      )
        if ("fish" == t.k)
          ((t.dead = 1),
            award("fish", 5),
            addCoins(1),
            st("fish") >= 100 && unlock("FISH_100"),
            sfx_fish(),
            burst(e.position.x, c, i, 15905354, 7, 2.5));
        else if ("orb" == t.k)
          ((t.dead = 1),
            t.zone && t.zone.got++,
            (timeLeft = Math.min(1, timeLeft + 0.016 + 0.005 * up("spark"))),
            (since = 0),
            combo++,
            award("orb", 3 + Math.min(combo, 20)),
            ++run.orbs >= 50 && unlock("ORB_50"),
            sfx_orb(),
            burst(e.position.x, c, i, 16769658, 8, 3));
        else if ("heart" == t.k)
          ((t.dead = 1), (P.hp = Math.min(maxHp(), P.hp + 1)), sfx_heart(), burst(e.position.x, c, i, 16738954, 12, 3));
        else if ("magnet" == t.k || "shield" == t.k || "wing" == t.k)
          ((t.dead = 1),
            (P["magnet" == t.k ? "mag" : t.k] = pupDur()),
            sfx_pup(),
            burst(e.position.x, c, i, 16777215, 14, 3),
            toast(
              {
                magnet: "🧲 <b>Magnet</b>: sparks and fish fly to you",
                shield: "🛡 <b>Shield</b>: blocks one hit",
                wing: "🪽 <b>Wings</b>: jump again in mid-air",
              }[t.k],
            ));
        else if (P.inv <= 0 && (hurt(t), "play" != state)) break;
    }
    ((obs = obs.filter((t) => !(t.dead || t.g.position.z - (t.hl || 0) > 7) || (drop(t), !1))),
      score >= 5e3 && unlock("SCORE_5K"),
      score >= 2e4 && unlock("SCORE_20K"));
    for (const t of parts)
      t.l > 0 &&
        ((t.vy -= 12 * dt),
        (t.m.position.x += t.vx * dt),
        (t.m.position.y += t.vy * dt),
        (t.m.position.z += t.vz * dt + 0.5 * dz),
        (t.l -= dt),
        t.m.scale.setScalar(Math.max(0.001, 2 * t.l * t.s)),
        t.l <= 0 && (t.m.visible = !1));
    const camY = P.wall ? 0.6 * WALLY : Math.max(P.y, -1.4);
    if (((hudT -= dt), hudT <= 0 && ((hudT = 0.08), hud()), play))
      (V2.set((0.55 + 0.22 * wallBlend * portrait) * P.x, 2.5 + 0.9 * portrait + 0.7 * camY, 4.6 + 2.6 * portrait),
        cP.lerp(V2, Math.min(1, 3.5 * dt)),
        cL.lerp(V2.set((0.35 + 0.2 * wallBlend * portrait) * P.x, 1 + 0.6 * camY, -10), Math.min(1, 3.5 * dt)));
    else {
      const t = portrait && pn.classList.contains("show") && "hero" == panelKind;
      (V2.set(
        portrait ? 0 : 0.6 + 0.15 * Math.sin(0.3 * time),
        portrait ? (t ? 1.3 : 1.15) : 1.25,
        portrait ? (t ? -4.6 : -3.9) : -3.2,
      ),
        cP.lerp(V2, Math.min(1, 2.2 * dt)),
        cL.lerp(portrait ? V2.set(0, t ? -0.55 : 0.45, 0) : V2.set(1.1, 0.9, 0), Math.min(1, 2.2 * dt)));
    }
    ((shake = Math.max(0, shake - dt)),
      mapT(cP.x, cP.y, cP.z, cam.position),
      shake > 0 &&
        SET.shake &&
        cam.position.add(V2.set((Math.random() - 0.5) * shake * 0.6, (Math.random() - 0.5) * shake * 0.4, 0)),
      cam.lookAt(mapT(cL.x, cL.y, cL.z, V)),
      play && cam.rotateZ(5 * curK - 0.1 * wallBlend * wallSide),
      sky.position.copy(cam.position));
    wallBlend += ((play && P.wall && P.wl >= 1 ? 1 : 0) - wallBlend) * Math.min(1, 4 * dt);
    const fov = baseFov + 6 * wallBlend;
    (Math.abs(cam.fov - fov) > 0.01 && ((cam.fov = fov), cam.updateProjectionMatrix()), play && (zoneTick(), bestTick()), coachFrame(play));
  }
  (setLoc(0), applySettings(), toTitle());
  let last = performance.now(),
    manual = !1;
  function render() {
    (R.setRenderTarget(rt), R.render(scene, cam), R.setRenderTarget(null), R.render(pS, pC));
  }
  (function loop(e) {
    e = e || last;
    const raw = (e - last) / 1e3,
      n = Math.min(0.05, raw);
    ((last = e),
      manual || ((timeScale += ((tip ? 0.35 : 1) - timeScale) * Math.min(1, 6 * n)), autoQuality(raw), update(n * timeScale), render()),
      requestAnimationFrame(loop));
  })();
  hud();
  // Test hooks for automated checks: open the page with ?kktest
  TESTING &&
    (window.__kk = {
      g: () => ({
        state,
        paused,
        level,
        dist: +dist.toFixed(1),
        hp: P.hp,
        x: +P.x.toFixed(2),
        y: +P.y.toFixed(2),
        lane: P.lane,
        wall: P.wall,
        wl: P.wl,
        wh: +P.wh.toFixed(2),
        gr: P.gr,
        fall: P.fall,
        rz: +P.rz.toFixed(2),
        zones: zones.map((z) => Object.assign({}, z)),
        timeLeft: +timeLeft.toFixed(3),
        score: Math.floor(score),
        fish: SAVE.fish,
        tip: tip && tip.id,
        coach: coachKey,
        revive: !!reviveOffer,
        ts: +timeScale.toFixed(2),
        obs: obs.length,
        walls: SAVE.st.walls || 0,
        fov: +cam.fov.toFixed(1),
        q: SET.q,
        cam: cam.position.toArray().map((v) => +v.toFixed(2)),
        path: [PATH[0].x, PATH[48].x, PATH[48].z].map((v) => +v.toFixed(2)),
        bend: BEND.value.toArray(),
        boss: !!boss,
        mem: [R.info.memory.geometries, R.info.memory.textures, R.info.programs ? R.info.programs.length : 0, R.info.render.calls],
        lost: R.getContext().isContextLost(),
        zn: run.zn,
        inZone: obs
          .filter((o) => !o.zone && zones.some((z) => dist - o.g.position.z > z.w0 - 2 && dist - o.g.position.z < z.w1 + 2))
          .map((o) => o.k),
      }),
      god: () => (P.hp = 999),
      sun: () => (timeLeft = 1),
      lv: (n) => {
        for (let t = 0; t < n; t++) (level++, setLoc(locOf(level)));
        for (const t of segs) (setSeg(t, cur), applyZone(t));
        startLevel();
      },
      zone: (ahead = 45, len = 20, s = 1) => {
        const ph = (((dist - segs[0].position.z + 5) % SEG) + SEG) % SEG,
          g0 = Math.round((dist + ahead - ph) / SEG) * SEG + ph;
        ((zones.length = 0), zones.push({ s, g0, g1: g0 + len, w0: g0 - SEG, w1: g0 + len + SEG }));
        for (const t of segs) applyZone(t);
        return g0;
      },
      key: (k) => ({ left: () => lane(-1), right: () => lane(1), up: jump, down: slide, tap: attack })[k](),
      manual: (on) => (manual = on),
      step: (n = 1, d = 1 / 60, draw = !0) => {
        for (let t = 0; t < n; t++) ((timeScale += ((tip ? 0.35 : 1) - timeScale) * Math.min(1, 6 * d)), update(d * timeScale));
        return (draw && render(), window.__kk.g());
      },
      run: (n) => window.__kk.step(n, 1 / 60, !1),
      clearObs: () => clearObs(),
      tips: (on) => (SAVE.tips = on ? {} : { lane: 1, jump: 1, slide: 1, strike: 1, wall: 1 }),
      set: (o) => Object.assign(SAVE, o),
      setP: (o) => Object.assign(P, o),
      start: () => start(),
      over: (e) => gameOver(e),
    });
})();
