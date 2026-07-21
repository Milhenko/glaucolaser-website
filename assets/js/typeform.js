/**
 * Motor genérico de formulario conversacional (estilo Typeform), sin dependencias.
 * Una pregunta a la vez, barra de progreso, y al terminar arma un link de
 * WhatsApp con las respuestas y lo abre. Antes de abrir WhatsApp: dispara el
 * evento "Lead" del Meta Pixel (si está cargado) y registra el lead en el
 * CRM (glaucolaser-panel) vía /api/web/lead — de forma no bloqueante, para
 * que WhatsApp se abra igual aunque esa llamada falle.
 *
 * Uso:
 *   new GlaucoTypeform('#tf-yag', {
 *     phone: '593982419057',
 *     servicioInteres: 'YAG_LASER',
 *     steps: [
 *       { key:'nombre', question:'¿Cuál es tu nombre?', type:'text', placeholder:'Tu nombre' },
 *       { key:'edad', question:'¿Qué edad tienes?', type:'choice', options:['Menos de 40','40–59','60 o más'] },
 *       { key:'telefono', question:'¿A qué WhatsApp te contactamos?', type:'tel', placeholder:'09XXXXXXXX' },
 *     ],
 *     buildMessage: function(a){ return 'Hola, soy ' + a.nombre + '...'; }
 *   });
 */
(function (global) {
  "use strict";

  // URL del panel/CRM. Cambiar aquí cuando el panel migre a dominio propio.
  var CRM_LEAD_ENDPOINT = "https://glaucolaser-panel.vercel.app/api/web/lead";

  function getUtmCampaign() {
    try {
      return new URLSearchParams(window.location.search).get("utm_campaign") || undefined;
    } catch (e) {
      return undefined;
    }
  }

  function enviarLeadACRM(answers, servicioInteres) {
    var payload = {
      telefono: answers.telefono,
      nombre: answers.nombre,
      servicioInteres: servicioInteres,
      utmCampaign: getUtmCampaign(),
    };
    try {
      fetch(CRM_LEAD_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(function () {
        /* silencioso: no bloquear el envío por WhatsApp si el CRM falla */
      });
    } catch (e) {
      /* fetch no disponible o payload inválido: no bloquea el flujo */
    }
  }

  function dispararPixelLead(servicioInteres) {
    if (typeof global.fbq === "function") {
      global.fbq("track", "Lead", { content_name: servicioInteres || "consulta_general" });
    }
  }

  function GlaucoTypeform(selector, options) {
    this.root = document.querySelector(selector);
    if (!this.root) return;
    this.steps = options.steps || [];
    this.phone = options.phone;
    this.servicioInteres = options.servicioInteres;
    this.buildMessage = options.buildMessage || function () { return "Hola, quisiera más información."; };
    this.answers = {};
    this.current = 0;
    this._render();
  }

  GlaucoTypeform.prototype._render = function () {
    var self = this;
    this.root.innerHTML =
      '<div class="tf-progress"><div class="tf-progress__bar" id="tfBar"></div></div>' +
      '<div class="tf-body" id="tfBody"></div>';
    this.bar = this.root.querySelector("#tfBar");
    this.body = this.root.querySelector("#tfBody");
    this._renderStep();
  };

  GlaucoTypeform.prototype._updateBar = function () {
    var total = this.steps.length + 1; // +1 = pantalla final
    var pct = Math.round(((this.current + 1) / total) * 100);
    this.bar.style.width = pct + "%";
  };

  GlaucoTypeform.prototype._renderStep = function () {
    this._updateBar();
    if (this.current >= this.steps.length) {
      this._renderFinal();
      return;
    }
    var step = this.steps[this.current];
    var self = this;
    var html = '<div class="tf-step">';
    html += '<p class="tf-count">' + (this.current + 1) + " / " + this.steps.length + "</p>";
    html += '<p class="tf-question">' + step.question + "</p>";

    if (step.type === "choice") {
      html += '<div class="tf-choices">';
      step.options.forEach(function (opt, i) {
        html += '<button type="button" class="tf-choice" data-value="' + escapeAttr(opt) + '">' + opt + "</button>";
      });
      html += "</div>";
    } else {
      html +=
        '<input class="tf-input" type="' +
        (step.type === "tel" ? "tel" : "text") +
        '" placeholder="' +
        escapeAttr(step.placeholder || "") +
        '" autocomplete="off" />';
      html += '<button type="button" class="tf-next" disabled>Siguiente →</button>';
    }
    html += '<p class="tf-hint">Presiona Enter para continuar</p>';
    html += "</div>";

    this.body.innerHTML = html;

    if (step.type === "choice") {
      var buttons = this.body.querySelectorAll(".tf-choice");
      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          self.answers[step.key] = btn.getAttribute("data-value");
          self.current++;
          self._renderStep();
        });
      });
    } else {
      var input = this.body.querySelector(".tf-input");
      var nextBtn = this.body.querySelector(".tf-next");
      input.focus();
      var validate = function () {
        var v = input.value.trim();
        nextBtn.disabled = v.length < (step.minLength || 2);
      };
      input.addEventListener("input", validate);
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && !nextBtn.disabled) {
          advance();
        }
      });
      nextBtn.addEventListener("click", advance);
      function advance() {
        self.answers[step.key] = input.value.trim();
        self.current++;
        self._renderStep();
      }
    }
  };

  GlaucoTypeform.prototype._renderFinal = function () {
    var self = this;
    this.body.innerHTML =
      '<div class="tf-step tf-step--final">' +
      '<span class="material-symbols-outlined tf-final-icon">check_circle</span>' +
      '<p class="tf-question">¡Listo! Ya casi terminamos.</p>' +
      '<p class="tf-final-sub">Al confirmar, se abre WhatsApp con tus respuestas ya escritas — solo tienes que enviar el mensaje.</p>' +
      '<button type="button" class="tf-submit">Enviar por WhatsApp</button>' +
      "</div>";

    this.body.querySelector(".tf-submit").addEventListener("click", function () {
      dispararPixelLead(self.servicioInteres);
      enviarLeadACRM(self.answers, self.servicioInteres);
      var mensaje = self.buildMessage(self.answers);
      var url = "https://wa.me/" + self.phone + "?text=" + encodeURIComponent(mensaje);
      window.open(url, "_blank", "noopener");
      self._renderSent();
    });
  };

  GlaucoTypeform.prototype._renderSent = function () {
    this.body.innerHTML =
      '<div class="tf-step tf-step--final">' +
      '<span class="material-symbols-outlined tf-final-icon">mark_email_read</span>' +
      '<p class="tf-question">Revisa WhatsApp</p>' +
      '<p class="tf-final-sub">Ya abrimos la conversación con tus datos. Solo confirma el envío y te respondemos en minutos.</p>' +
      "</div>";
  };

  function escapeAttr(s) {
    return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  global.GlaucoTypeform = GlaucoTypeform;
})(window);
