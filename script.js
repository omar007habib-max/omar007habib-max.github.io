// --- Smooth scroll for anchor links ---
document.querySelectorAll('a[href^="#"]').forEach(function (link) {
  link.addEventListener("click", function (e) {
    e.preventDefault();
    var target = document.querySelector(this.getAttribute("href"));
    if (target) target.scrollIntoView({ behavior: "smooth" });
  });
});

// --- Scroll reveal ---
var sections = document.querySelectorAll("section:not(#home)");
var observer = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add("revealed");
    }
  });
}, { threshold: 0.15 });

sections.forEach(function (section) {
  observer.observe(section);
});

// --- Typing effect ---
(function () {
  var typedEl = document.getElementById("typed");
  if (!typedEl) return;
  var text = "Professional Vibe Coder";
  var i = 0;
  function type() {
    if (i < text.length) {
      typedEl.textContent += text.charAt(i);
      i++;
      setTimeout(type, 70 + Math.random() * 50);
    }
  }
  setTimeout(type, 500);
})();

// --- Ripple effect on buttons ---
document.querySelectorAll(".btn").forEach(function (btn) {
  btn.addEventListener("click", function (e) {
    var ripple = document.createElement("span");
    ripple.className = "ripple";
    var rect = btn.getBoundingClientRect();
    var size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + "px";
    ripple.style.left = (e.clientX - rect.left - size / 2) + "px";
    ripple.style.top = (e.clientY - rect.top - size / 2) + "px";
    btn.appendChild(ripple);
    ripple.addEventListener("animationend", function () {
      ripple.remove();
    });
  });
});

// --- Full-page background canvas ---
(function () {
  var canvas = document.getElementById("bg-canvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var width, height;
  var mouse = { x: -1000, y: -1000 };
  var time = 0;

  var orbs = [];
  var orbCount = 10;

  function Orb() {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.radius = 120 + Math.random() * 200;
    this.vx = (Math.random() - 0.5) * 0.12;
    this.vy = (Math.random() - 0.5) * 0.12;
    this.hue = Math.random() * 60 + 200;
    this.alpha = 0.02 + Math.random() * 0.03;
  }

  Orb.prototype.update = function () {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < -this.radius) this.x = width + this.radius;
    if (this.x > width + this.radius) this.x = -this.radius;
    if (this.y < -this.radius) this.y = height + this.radius;
    if (this.y > height + this.radius) this.y = -this.radius;
  };

  Orb.prototype.draw = function () {
    var gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
    gradient.addColorStop(0, "hsla(" + this.hue + ", 80%, 65%, " + this.alpha * 2.5 + ")");
    gradient.addColorStop(0.5, "hsla(" + this.hue + ", 70%, 50%, " + this.alpha + ")");
    gradient.addColorStop(1, "hsla(" + this.hue + ", 60%, 40%, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  };

  var particles = [];
  var particleCount = 60;

  function Particle() {
    this.reset(true);
  }

  Particle.prototype.reset = function (init) {
    this.x = init ? Math.random() * width : Math.random() * width;
    this.y = init ? Math.random() * height : height + 10;
    this.vx = (Math.random() - 0.5) * 0.4;
    this.vy = -(Math.random() * 0.3 + 0.1);
    this.size = Math.random() * 2.5 + 1;
    this.alpha = Math.random() * 0.5 + 0.3;
    this.hue = Math.random() * 60 + 190;
    this.life = 0;
    this.maxLife = 200 + Math.random() * 300;
  };

  Particle.prototype.update = function () {
    this.x += this.vx;
    this.y += this.vy;
    this.life++;
    if (this.y < -20 || this.life > this.maxLife) {
      this.reset(false);
    }
  };

  Particle.prototype.draw = function () {
    var alpha = this.alpha * (1 - this.life / this.maxLife);
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = "hsla(" + this.hue + ", 80%, 70%, " + alpha + ")";
    ctx.fill();

    var glow = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 4);
    glow.addColorStop(0, "hsla(" + this.hue + ", 80%, 70%, " + alpha * 0.4 + ")");
    glow.addColorStop(1, "hsla(" + this.hue + ", 80%, 70%, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size * 4, 0, Math.PI * 2);
    ctx.fill();
  };

  var rings = [];

  function spawnRing(x, y) {
    rings.push({
      x: x,
      y: y,
      radius: 0,
      maxRadius: 80 + Math.random() * 100,
      alpha: 0.4 + Math.random() * 0.3,
      hue: 200 + Math.random() * 50
    });
  }

  // Grid
  var gridNodes = [];
  var gridSpacing = 80;

  function buildGrid() {
    gridNodes = [];
    var cols = Math.ceil(width / gridSpacing) + 2;
    var rows = Math.ceil(height / gridSpacing) + 2;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        gridNodes.push({
          x: c * gridSpacing,
          y: r * gridSpacing,
          baseX: c * gridSpacing,
          baseY: r * gridSpacing,
          offsetX: 0,
          offsetY: 0
        });
      }
    }
  }

  var lastRingSpawn = 0;
  var ringCooldown = 4000;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;

    orbs = [];
    for (var i = 0; i < orbCount; i++) {
      orbs.push(new Orb());
    }

    particles = [];
    for (var j = 0; j < particleCount; j++) {
      particles.push(new Particle());
    }

    buildGrid();
  }

  function draw() {
    time++;

    ctx.fillStyle = "rgba(8, 12, 18, 0.3)";
    ctx.fillRect(0, 0, width, height);

    // Orbs
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < orbs.length; i++) {
      orbs[i].update();
      orbs[i].draw();
    }
    ctx.globalCompositeOperation = "source-over";

    // Particles
    for (var j = 0; j < particles.length; j++) {
      particles[j].update();
      particles[j].draw();
    }

    // Grid
    ctx.strokeStyle = "rgba(88, 166, 255, 0.035)";
    ctx.lineWidth = 0.5;
    for (var gi = 0; gi < gridNodes.length; gi++) {
      var n = gridNodes[gi];
      n.offsetX += (Math.sin(time * 0.015 + n.baseY * 0.008) * 2 - n.offsetX) * 0.02;
      n.offsetY += (Math.cos(time * 0.015 + n.baseX * 0.008) * 2 - n.offsetY) * 0.02;
      n.x = n.baseX + n.offsetX;
      n.y = n.baseY + n.offsetY;

      for (var gj = gi + 1; gj < gridNodes.length; gj++) {
        var n2 = gridNodes[gj];
        var dx2 = n.x - n2.x;
        var dy2 = n.y - n2.y;
        var dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
        if (dist2 < gridSpacing * 1.6) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(n2.x, n2.y);
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, 1, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(88, 166, 255, 0.1)";
      ctx.fill();
    }

    // Pulse rings
    for (var r = rings.length - 1; r >= 0; r--) {
      var ring = rings[r];
      ring.radius += 0.7;
      var progress = ring.radius / ring.maxRadius;
      if (progress >= 1) {
        rings.splice(r, 1);
        continue;
      }
      var alpha = ring.alpha * (1 - progress);
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
      ctx.strokeStyle = "hsla(" + ring.hue + ", 80%, 65%, " + alpha + ")";
      ctx.lineWidth = 1.5 * (1 - progress);
      ctx.stroke();
    }

    // Auto spawn
    if (time - lastRingSpawn > ringCooldown && rings.length < 4) {
      spawnRing(Math.random() * width, Math.random() * height);
      lastRingSpawn = time;
      ringCooldown = 3000 + Math.random() * 6000;
    }

    // Mouse glow (even though pointer-events: none on canvas, we track body)
    if (mouse.x > 0 && mouse.y > 0) {
      var mouseGlow = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 250);
      mouseGlow.addColorStop(0, "rgba(88, 166, 255, 0.05)");
      mouseGlow.addColorStop(0.5, "rgba(63, 185, 80, 0.02)");
      mouseGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = mouseGlow;
      ctx.fillRect(0, 0, width, height);
    }

    requestAnimationFrame(draw);
  }

  // Track mouse on document since canvas has pointer-events: none
  document.addEventListener("mousemove", function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  document.addEventListener("mouseleave", function () {
    mouse.x = -1000;
    mouse.y = -1000;
  });

  // Click bursts on document
  document.addEventListener("click", function (e) {
    spawnRing(e.clientX, e.clientY);
    for (var i = 0; i < 8; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = Math.random() * 2 + 0.5;
      particles.push({
        x: e.clientX,
        y: e.clientY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 2 + 1,
        alpha: 0.8,
        hue: 200 + Math.random() * 40,
        life: 0,
        maxLife: 50 + Math.random() * 50,
        update: Particle.prototype.update,
        draw: Particle.prototype.draw
      });
    }
  });

  window.addEventListener("resize", function () {
    resize();
  });

  resize();
  draw();
})();
