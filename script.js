// ===== Elementos (pueden no existir en todas las páginas) =====
const boton = document.getElementById("boton");
const boton2 = document.getElementById("boton2");
const mensaje = document.getElementById("mensaje");

// Lo que se desvanece al cambiar de página (carta o álbum)
const contenedor = document.querySelector(".carta, .album");

// ¿Página pastel?
const esPagina2 = document.body.classList.contains("pagina2");

// Emojis flotantes definidos en <body data-emojis="🐱,🍓">
const emojis = document.body.dataset.emojis
  ? document.body.dataset.emojis.split(",").map(e => e.trim())
  : [];

// ===== Cambiar de página con animación =====
function irA(pagina) {
  if (contenedor) contenedor.classList.add("desvanecer");
  setTimeout(() => {
    window.location.href = pagina;
  }, 600);
}

// Todos los botones / cuadritos con data-ir
document.querySelectorAll("[data-ir]").forEach(el => {
  el.addEventListener("click", e => {
    e.preventDefault();
    irA(el.dataset.ir);
  });
});

// ===== index.html: primer botón =====
if (boton) {
  boton.addEventListener("click", () => {
    mensaje.innerHTML =
      "Eres una chica muy especial para mi &lt;3. Cada día a tu lado es un regalo, " +
      "y quería hacer algo único solo para ti. Te quiero con todo mi corazón. ❤️";
    mensaje.style.textAlign = "justify";
    mensaje.style.textJustify = "inter-word";
    mensaje.style.hyphens = "auto";
    boton.classList.add("oculto");
    boton2.classList.remove("oculto");
  });
}

// ===== index.html: segundo botón → seccion2.html =====
if (boton2) {
  boton2.addEventListener("click", () => irA("seccion2.html"));
}

// ===== Recuerdos que aparecen al hacer scroll =====
const revelables = document.querySelectorAll(".revelar");
if ("IntersectionObserver" in window) {
  const observador = new IntersectionObserver(entradas => {
    entradas.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add("visible");
        observador.unobserve(en.target);
      }
    });
  }, { threshold: 0.15 });
  revelables.forEach(el => observador.observe(el));
} else {
  revelables.forEach(el => el.classList.add("visible"));
}

// ===== Canvas de fondo =====
const canvas = document.createElement("canvas");
canvas.id = "fondo";
document.body.appendChild(canvas);
const ctx = canvas.getContext("2d");

function ajustarTamano() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
ajustarTamano();
window.addEventListener("resize", ajustarTamano);

// ===== Forma del corazón (serie de Fourier) =====
function puntoCorazon(t) {
  // sin³(t) = (3/4)sin(t) - (1/4)sin(3t)
  const x = 16 * (0.75 * Math.sin(t) - 0.25 * Math.sin(3 * t));
  const y = 13 * Math.cos(t)
          - 5 * Math.cos(2 * t)
          - 2 * Math.cos(3 * t)
          - 1 * Math.cos(4 * t);
  return { x, y: -y };
}

function dibujarCorazon(cx, cy, escala, rotacion, color, alpha) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotacion);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let t = 0; t <= Math.PI * 2; t += 0.05) {
    const p = puntoCorazon(t);
    ctx.lineTo(p.x * escala, p.y * escala);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ===== Estrella (5 puntas) / brillito (4 puntas) =====
function dibujarEstrella(cx, cy, radio, puntas, interior, rotacion, color, alpha) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotacion);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 15;
  ctx.beginPath();
  for (let i = 0; i < puntas * 2; i++) {
    const r = i % 2 === 0 ? radio : radio * interior;
    const ang = (Math.PI / puntas) * i - Math.PI / 2;
    ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ===== Emoji (gatitos, fresas, mandarinas...) =====
function dibujarEmoji(cx, cy, tamano, rotacion, emoji, alpha) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotacion);
  ctx.globalAlpha = alpha;
  ctx.font = `${tamano}px serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(emoji, 0, 0);
  ctx.restore();
}

// ===== Colores =====
const coloresCorazon = ["#ff4d6d", "#ff758f", "#ff8fab", "#d6336c", "#ffb3c1"];
const coloresPastel  = ["#ffffff", "#a0c4ff", "#ffc6ff", "#fdffb6", "#bdb2ff", "#caffbf", "#ffd6a5"];

// ===== Partículas =====
const particulas = [];

function crearParticula() {
  const colores = esPagina2 ? coloresPastel : coloresCorazon;

  // En páginas pastel: 50% estrella, 30% brillito, 20% emoji (si hay)
  let tipo = "corazon";
  if (esPagina2) {
    const r = Math.random();
    if (emojis.length && r < 0.2) tipo = "emoji";
    else if (r < 0.6) tipo = "estrella";
    else tipo = "brillito";
  }

  return {
    x0: Math.random() * canvas.width,
    y: canvas.height + 30,
    velocidad: 0.6 + Math.random() * 1.2,
    escala: 0.5 + Math.random() * 0.9,
    A: 15 + Math.random() * 25,
    omega: 0.01 + Math.random() * 0.015,
    fases: [0, 0, 0].map(() => Math.random() * Math.PI * 2),
    color: colores[Math.floor(Math.random() * colores.length)],
    emoji: emojis[Math.floor(Math.random() * emojis.length)],
    tipo,
    parpadeo: 0.05 + Math.random() * 0.1,
    giro: (Math.random() - 0.5) * 0.03,
    tiempo: 0
  };
}

// Balanceo con serie de Fourier: Σ (A/n)·sin(n·ω·t + φn)
function balanceo(p) {
  let suma = 0;
  for (let n = 1; n <= 3; n++) {
    suma += (p.A / n) * Math.sin(n * p.omega * p.tiempo + p.fases[n - 1]);
  }
  return suma;
}

// ===== Brillitos fijos que titilan (páginas pastel) =====
const destellos = [];
if (esPagina2) {
  for (let i = 0; i < 40; i++) {
    destellos.push({
      xr: Math.random(),  // posición relativa (se adapta al tamaño)
      yr: Math.random(),
      radio: 3 + Math.random() * 6,
      fase: Math.random() * Math.PI * 2,
      vel: 0.02 + Math.random() * 0.04,
      color: coloresPastel[Math.floor(Math.random() * coloresPastel.length)]
    });
  }
}

// ===== Animación =====
let tiempoGlobal = 0;

function animar() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  tiempoGlobal++;

  for (const d of destellos) {
    const brillo = (Math.sin(tiempoGlobal * d.vel + d.fase) + 1) / 2;
    dibujarEstrella(d.xr * canvas.width, d.yr * canvas.height,
      d.radio * (0.5 + brillo), 4, 0.25, 0, d.color, brillo);
  }

  if (Math.random() < 0.08) particulas.push(crearParticula());

  for (let i = particulas.length - 1; i >= 0; i--) {
    const p = particulas[i];
    p.tiempo++;
    p.y -= p.velocidad;

    const x = p.x0 + balanceo(p);
    const alphaBase = Math.min(1, p.y / canvas.height + 0.2);
    const brillo = 0.5 + 0.5 * Math.sin(p.tiempo * p.parpadeo);
    const rotacion = p.tiempo * p.giro;

    if (p.tipo === "estrella") {
      dibujarEstrella(x, p.y, 12 * p.escala, 5, 0.45, rotacion, p.color,
        alphaBase * (0.4 + 0.6 * brillo));
    } else if (p.tipo === "brillito") {
      dibujarEstrella(x, p.y, 14 * p.escala * (0.6 + 0.4 * brillo), 4, 0.25,
        rotacion, p.color, alphaBase * brillo);
    } else if (p.tipo === "emoji") {
      dibujarEmoji(x, p.y, 22 * p.escala + 8,
        0.3 * Math.sin(p.omega * p.tiempo + p.fases[0]), p.emoji, alphaBase * 0.85);
    } else {
      const rot = 0.3 * Math.sin(p.omega * p.tiempo + p.fases[0]);
      dibujarCorazon(x, p.y, p.escala, rot, p.color, alphaBase);
    }

    if (p.y < -40) particulas.splice(i, 1);
  }

  requestAnimationFrame(animar);
}

animar();