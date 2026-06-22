# Glauco Láser · Proyecto de Desarrollo

> Este archivo le da contexto a Claude Code sobre el proyecto. Léelo siempre antes de trabajar.

---

## 🎯 Resumen del proyecto

Estoy desarrollando un **sistema digital integral** para Glauco Láser, una clínica oftalmológica en Guayaquil, Ecuador. El cliente es un amigo cercano (Erick Jaramillo), y este es mi primer proyecto comercial real como desarrollador independiente.

---

**Importante:** Cuando me expliques cosas técnicas, hazlo en español y de forma sencilla. Si tienes que decidir entre una solución más simple o una más sofisticada, prefiero la **más sofisticada**.

---

## 🏥 Sobre el cliente: Glauco Láser

**Datos confirmados hasta ahora:**

- **Nombre:** Glauco Láser
- **Ubicación:** Guayaquil, Ecuador
- **Instagram:** @centrodevisionkrinsky (473 seguidores · 183 publicaciones)
- **Linktree actual:** linktr.ee/CentroDeVisionKrinski

**Servicios médicos que ofrecen:**
yag láser 
Eco B o Ecobiometría 
Campimetría o Campo Visual 
Optometría 
Lacry Diag
Calculo de lentes IOL Master
OCT de macula 
OCT de nervio optico
Pentacam


**Datos pendientes:**

- [Av. Francisco Boloña Torre Medica Xima, Planta baja local 4 y 5, Guayaquil 090512, Ecuador ] Dirección exacta del centro
- [ +593 98 241 9057] Teléfono / WhatsApp Business
- [ centrovisionkrinsky@gmail.com] Email de contacto oficial

**Sistema actual del cliente:**

- No tienen página web (solo Linktree)
- Todas las consultas las responden manualmente por DM de Instagram y WhatsApp
- Pagan ~$300/año por un portal médico donde llevan historias clínicas, pero no está automatizado y todo se ingresa manualmente

---

## 📋 Alcance completo del proyecto (6 módulos)

### Módulo 1: Página Web Profesional · 
- Página de inicio
- Sección de servicios
- Sección de equipo médico
- Sección de contacto con formulario
- Optimización SEO local para Guayaquil
- Integración de WhatsApp en cada página
- Diseño responsive (móvil, tablet, desktop)
- **Estado actual: prototipo HTML creado, falta personalizar con datos reales**

### Módulo 2: Sistema de Autenticación con 3 roles · 
- Login con email + contraseña encriptada (bcrypt)
- 3 roles: médico, recepcionista/admin, super-admin
- Recuperación de contraseña por correo
- Logs de auditoría (quién accede a qué)
- Cierre automático de sesión por inactividad

### Módulo 3: Pacientes e Historia Clínica · 
- Registro de pacientes con datos completos
- Búsqueda rápida por cédula, nombre o teléfono
- Plantillas de historia clínica diferenciadas por especialidad
- Adjuntar exámenes, recetas, imágenes
- Historial completo de consultas previas
- Exportación a PDF
- **Datos encriptados en tránsito y en reposo (LOPDP Ecuador)**

### Módulo 4: Sistema de Horarios Multi-médico · 
- Cada médico configura su disponibilidad semanal
- Vista de calendario individual (médico) y consolidada (admin)
- Manejo automático de conflictos
- Excepciones (vacaciones, días libres)
- Marcado de citas: completadas / canceladas / no-show

### Módulo 5: Chatbot WhatsApp + integración total ·
- WhatsApp Business API (vía BSP como 360dialog o Callbell)
- Respuestas automáticas a preguntas frecuentes
- Clasificación de urgencia visual
- Consulta en tiempo real de horarios disponibles
- Agendamiento directo desde la conversación
- Confirmación + recordatorio 24h antes
- Derivación a humano cuando se necesite

### Módulo 6: Despliegue + Capacitación + 30 días soporte
- Servidor (VPS) + dominio + HTTPS
- Backups automáticos diarios
- Capacitación al personal (5h total)
- Manual de uso en PDF
- 30 días de soporte gratuito post-entrega

---

## 🛠️ Stack técnico planeado

> Sujeto a refinamiento conforme avancemos. Prioridad: simple, moderno y mantenible.

**Frontend:**
- Página web pública: HTML/CSS/JS estático (puede migrar a Next.js si es necesario)
- Portal médico: Next.js + React (Tailwind para estilos)

**Backend:**
- Next.js API routes o Node.js + Express
- Base de datos: PostgreSQL (Supabase como alternativa con menos configuración)
- Autenticación: Auth.js (NextAuth) o Supabase Auth

**Automatización:**
- n8n self-hosted en VPS
- Make.com como alternativa para flujos simples

**Infraestructura:**
- VPS: Hostinger o Railway (~$5/mes)
- Dominio: Namecheap o Porkbun (~$12/año)
- Email transaccional: Resend o SendGrid (free tier)

**WhatsApp:**
- BSP (Business Solution Provider): 360dialog o Callbell
- Costo: ~$15/mes + mensajes (la mayoría gratis si los inicia el paciente)

**IA del bot:**
- Claude API (Sonnet 4.6): ~$5–10/mes para el volumen estimado

---

## ⚖️ Consideraciones legales importantes

**Ley aplicable:** Ley Orgánica de Protección de Datos Personales del Ecuador (LOPDP, vigente desde 2023) + normativas del MSP sobre historia clínica.


**Lo que NUNCA hago:**
- Usar datos de pacientes para otra cosa que no sea operar el sistema
- Compartir datos con terceros sin autorización escrita


**En progreso:**
- 🔄 Recopilación de datos reales del cliente (médicos, contacto, etc.)
- 🔄 Personalización de la página web con datos reales

**Próximos pasos:**
1. Personalizar `index.html` con la información real del centro
2. Mostrar al cliente para feedback
3. Iterar según comentarios
4. Comprar dominio y subir a hosting (Hito 1 parcial)
5. Pasar al Módulo 2: Sistema de Autenticación

---

## 🎨 Lineamientos de diseño

**Paleta de colores principal:**
- Verde-teal profundo: `#0B6E5C` (color principal de la marca)
- Verde-teal medio: `#1D9E7E`
- Verde-teal suave: `#E8F5F2` (fondos)
- Oscuro: `#0F1A17`
- Gris: `#6B7A76`
- Blanco/Light: `#FFFFFF` / `#F7FAF9`

**Tipografía:**
- Títulos: `Fraunces` (serif elegante, italic para énfasis)
- Cuerpo: `DM Sans` (sans-serif moderno)

**Tono visual:**
- Profesional pero cálido (es una clínica médica, no un banco)
- Tecnológico pero humano
- Confianza ante todo: la salud visual es seria

**Tono de los textos:**
- Cercano sin ser informal
- Tutea al paciente ("tu visión", "te cuidamos") salvo en contextos muy formales
- Frases cortas, claras
- Énfasis en cuidado, experiencia y tecnología

---

## 🚦 Cómo trabajar conmigo

1. **Antes de cualquier cambio importante:** explícame qué vas a hacer y por qué.
2. **Cuando termines algo:** muéstrame el cambio claramente y dime cómo probarlo.
3. **Si tienes dudas:** pregúntame, no asumas. Prefiero responder 5 preguntas que arreglar 1 error.
4. **Lenguaje:** español siempre, salvo en código (variables en inglés está bien).
5. **No instales librerías ni dependencias nuevas sin avisarme primero.**
6. **Si encuentras un bug o algo mal hecho:** señálalo aunque no te lo haya pedido.

---

## 📂 Estructura del proyecto

```
krinsky-web/
├── CLAUDE.md           ← este archivo
├── index.html          ← página pública del centro
├── (próximamente)
│   ├── /portal/        ← portal médico (Módulo 2-4)
│   ├── /api/           ← backend
│   └── /bot/           ← lógica del chatbot
```

---

## 📞 Contacto del proyecto

- **Cliente principal:** Erick Jaramillo
- **Desarrollador:** [Mateo Jaramillo] — Guayaquil, Ecuador
- **Repositorio:** pendiente de crear en GitHub
- **Plataforma de comunicación con el cliente:** WhatsApp directo

---

