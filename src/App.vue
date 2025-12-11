<template>
  <RouterView />
</template>

<style lang="scss">
#app {
  font-family: 'Inter', Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  margin: 0;
  min-width: 20rem;
}

:root{
  --ag-brand-50:  #E6F2F6;   /* fondo suave del chip */
  --ag-brand-200: #BFD6DE;   /* borde del chip */
  --ag-brand-700: #004D6B;   /* texto/azul corporativo */}

/* Títulos de sección */
.ag-title{
  font-family: "Syne", ui-sans-serif, system-ui;
  text-transform: uppercase;
  letter-spacing: .02em;
  font-weight: 700;
  color: var(--ag-brand-700, #004D6B);
  line-height: 1.25;
  display: flex;               /* línea a la derecha en desktop */
  align-items: center;
  gap: .5rem;
  display: block !important;   /* ← anula el flex */
  line-height: 1.25;
}
/* Línea decorativa SIEMPRE debajo */
.ag-title::after{
  content: "";
  flex: 1 1 auto;              /* ocupa el resto de la fila */
  height: 2px;
  border-radius: 2px;
  opacity: .28;
  display: block !important;   /* ← propia línea */
  margin-top: .5rem;
  width: clamp(160px, 28%, 360px); /* largo controlado; ajusta si quieres */
  background: linear-gradient(90deg, var(--ag-brand-700, #004D6B), transparent);
}


/* En móviles: que la línea baje debajo del título */
@media (max-width: 640px){
  .ag-title{ flex-wrap: wrap; }
  .ag-title::after{
    flex-basis: 100%;
    margin-top: .375rem;
  }
}
/* Párrafo introductorio más limpio (opcional si usas .ag-lead) */
.ag-lead{
  font-family: "DM Sans", ui-sans-serif, system-ui;
  font-size: 0.95rem;
  line-height: 1.6;
  color: #334155; /* slate-700 */
}

/* Ajuste fino de espaciado: primer párrafo tras el título un poco más cerca */
.va-card__title + .va-card__content p:first-of-type{
  margin-top: .25rem;
}

.zone-cell .chip,
.zone-cell .ag-badge{
  background-color: transparent !important;
  color: var(--ag-brand-700, #004D6B) !important;   /* texto en color de marca */
  border-color: var(--ag-brand-200, #BFD6DE) !important; /* mantiene borde suave */
}

/* (Opcional) si también quieres SIN borde en los Z1–Z9 */
.zone-cell .chip.no-border,
.zone-cell .ag-badge.no-border{
  border-color: transparent !important;
}

</style>
