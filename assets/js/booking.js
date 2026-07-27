/**
 * Motor de agendamiento directo (sin WhatsApp de por medio): recoge nombre y
 * teléfono, el paciente elige fecha, consulta horarios disponibles contra el
 * CRM (glaucolaser-panel) y confirma. Al confirmar, el panel crea el Lead y
 * la Cita en un solo paso y notifica al equipo por SMS (Twilio).
 *
 * Reusa las clases CSS .tf-* ya definidas en la landing (progress, question,
 * input, choice, next/submit) para no duplicar estilos.
 *
 * Uso:
 *   new GlaucoBooking('#booking-iridotomia', { servicioInteres: 'YAG_LASER' });
 */
(function (global) {
  "use strict";

  var API = "https://glaucolaser-panel.vercel.app/api/web/cita";

  function GlaucoBooking(selector, options) {
    this.root = document.querySelector(selector);
    if (!this.root) return;
    this.servicioInteres = options.servicioInteres;
    this.data = { nombrePaciente: "", telefono: "", fecha: "", hora: "" };
    this.step = 0;
    this._render();
  }

  GlaucoBooking.prototype._render = function () {
    this.root.innerHTML =
      '<div class="tf-progress"><div class="tf-progress__bar" id="bkBar"></div></div>' +
      '<div class="tf-body" id="bkBody"></div>';
    this.bar = this.root.querySelector("#bkBar");
    this.body = this.root.querySelector("#bkBody");
    this._renderStep();
  };

  GlaucoBooking.prototype._updateBar = function () {
    this.bar.style.width = Math.round(((this.step + 1) / 4) * 100) + "%";
  };

  GlaucoBooking.prototype._renderStep = function () {
    this._updateBar();
    if (this.step === 0) this._stepDatos();
    else if (this.step === 1) this._stepFecha();
    else if (this.step === 2) this._stepHora();
    else this._stepConfirmar();
  };

  GlaucoBooking.prototype._stepDatos = function () {
    var self = this;
    this.body.innerHTML =
      '<p class="tf-count">1 / 4</p>' +
      '<p class="tf-question">¿Cuál es su nombre?</p>' +
      '<input class="tf-input" id="bkNombre" type="text" placeholder="Su nombre" autocomplete="off" />' +
      '<p class="tf-question" style="margin-top:24px;">¿A qué número le confirmamos?</p>' +
      '<input class="tf-input" id="bkTelefono" type="tel" placeholder="09XXXXXXXX" autocomplete="off" />' +
      '<button type="button" class="tf-next" id="bkNext0" disabled>Siguiente →</button>';
    var nombre = this.body.querySelector("#bkNombre");
    var telefono = this.body.querySelector("#bkTelefono");
    var next = this.body.querySelector("#bkNext0");
    function validar() {
      next.disabled = nombre.value.trim().length < 2 || telefono.value.trim().length < 7;
    }
    nombre.addEventListener("input", validar);
    telefono.addEventListener("input", validar);
    next.addEventListener("click", function () {
      self.data.nombrePaciente = nombre.value.trim();
      self.data.telefono = telefono.value.trim();
      self.step = 1;
      self._renderStep();
    });
  };

  GlaucoBooking.prototype._stepFecha = function () {
    var self = this;
    var min = new Date().toISOString().slice(0, 10);
    this.body.innerHTML =
      '<p class="tf-count">2 / 4</p>' +
      '<p class="tf-question">¿Qué día le queda mejor?</p>' +
      '<input class="tf-input" id="bkFecha" type="date" min="' + min + '" />' +
      '<button type="button" class="tf-next" id="bkNext1" disabled>Ver horarios →</button>';
    var fecha = this.body.querySelector("#bkFecha");
    var next = this.body.querySelector("#bkNext1");
    fecha.addEventListener("input", function () {
      next.disabled = !fecha.value;
    });
    next.addEventListener("click", function () {
      self.data.fecha = fecha.value;
      self.step = 2;
      self._renderStep();
    });
  };

  GlaucoBooking.prototype._stepHora = function () {
    var self = this;
    this.body.innerHTML = '<p class="tf-count">3 / 4</p><p class="tf-question">Buscando horarios disponibles…</p>';
    fetch(API + "?fecha=" + encodeURIComponent(this.data.fecha))
      .then(function (r) {
        return r.json();
      })
      .then(function (json) {
        var horarios = json.disponibles || [];
        if (!horarios.length) {
          self.body.innerHTML =
            '<p class="tf-question">No hay horarios disponibles ese día.</p>' +
            '<button type="button" class="tf-next" id="bkVolver">Elegir otro día</button>';
          self.body.querySelector("#bkVolver").addEventListener("click", function () {
            self.step = 1;
            self._renderStep();
          });
          return;
        }
        var html = '<p class="tf-count">3 / 4</p><p class="tf-question">Elija un horario</p><div class="tf-choices">';
        horarios.forEach(function (h) {
          html += '<button type="button" class="tf-choice" data-hora="' + h + '">' + h + "</button>";
        });
        html += "</div>";
        self.body.innerHTML = html;
        self.body.querySelectorAll(".tf-choice").forEach(function (btn) {
          btn.addEventListener("click", function () {
            self.data.hora = btn.getAttribute("data-hora");
            self.step = 3;
            self._renderStep();
          });
        });
      })
      .catch(function () {
        self.body.innerHTML = '<p class="tf-question">No pudimos cargar los horarios. Intente de nuevo en un momento.</p>';
      });
  };

  GlaucoBooking.prototype._stepConfirmar = function () {
    var self = this;
    this.body.innerHTML =
      '<p class="tf-count">4 / 4</p>' +
      '<p class="tf-question">Confirme su cita</p>' +
      '<p class="tf-final-sub">' + this.data.nombrePaciente + " — " + this.data.fecha + " a las " + this.data.hora + "</p>" +
      '<button type="button" class="tf-submit" id="bkConfirmar">Confirmar cita</button>';
    this.body.querySelector("#bkConfirmar").addEventListener("click", function () {
      self._confirmar();
    });
  };

  GlaucoBooking.prototype._confirmar = function () {
    var self = this;
    this.body.innerHTML = '<p class="tf-question">Agendando…</p>';

    if (typeof global.fbq === "function") {
      global.fbq("track", "Schedule", { content_name: this.servicioInteres });
    }

    var utmCampaign;
    try {
      utmCampaign = new URLSearchParams(window.location.search).get("utm_campaign") || undefined;
    } catch (e) {
      utmCampaign = undefined;
    }

    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombrePaciente: self.data.nombrePaciente,
        telefono: self.data.telefono,
        servicio: self.servicioInteres,
        fecha: self.data.fecha,
        hora: self.data.hora,
        utmCampaign: utmCampaign,
      }),
    })
      .then(function (r) {
        if (r.status === 409) {
          self.body.innerHTML =
            '<p class="tf-question">Ese horario ya no está disponible.</p>' +
            '<button type="button" class="tf-next" id="bkReintentar">Elegir otro horario</button>';
          self.body.querySelector("#bkReintentar").addEventListener("click", function () {
            self.step = 2;
            self._renderStep();
          });
          return;
        }
        self.body.innerHTML =
          '<div class="tf-step--final">' +
          '<span class="material-symbols-outlined tf-final-icon">check_circle</span>' +
          '<p class="tf-question">¡Cita agendada!</p>' +
          '<p class="tf-final-sub">La esperamos el ' + self.data.fecha + " a las " + self.data.hora + '. Le confirmaremos por WhatsApp.</p>' +
          "</div>";
      })
      .catch(function () {
        self.body.innerHTML =
          '<p class="tf-question">No pudimos agendar en este momento.</p>' +
          '<p class="tf-final-sub">Escríbanos por WhatsApp y coordinamos su cita directamente.</p>';
      });
  };

  global.GlaucoBooking = GlaucoBooking;
})(window);
