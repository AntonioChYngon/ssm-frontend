"use client";

// Mejora 5 · Calendario y línea del tiempo del ciclo (D20).
import { VistaCalendario } from "@/components/calendario/VistaCalendario";
import { PageTitle } from "@/components/ui/Display";

const CalendarioPage = () => (
  <>
    <PageTitle crumbs={[{ label: "Inicio", href: "/licenciatura/dashboard" }, { label: "Calendario" }]} title="Calendario del ciclo" subtitle="Tus metas, fechas de cumplimiento, entregas del informe y recordatorios. Cada evento lleva a la pantalla donde se atiende." />
    <VistaCalendario esAdmin={false} />
  </>
);

export default CalendarioPage;
