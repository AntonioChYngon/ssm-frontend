"use client";

// Mejora 5 · Calendario y línea del tiempo del ciclo (D20).
import { VistaCalendario } from "@/components/calendario/VistaCalendario";
import { PageTitle } from "@/components/ui/Display";

const CalendarioPage = () => (
  <>
    <PageTitle crumbs={[{ label: "Inicio", href: "/admin/dashboard" }, { label: "Calendario" }]} title="Calendario del ciclo" subtitle="Metas, fechas de cumplimiento, entregas semestrales, recordatorios y vigencias de todas las licenciaturas." />
    <VistaCalendario esAdmin />
  </>
);

export default CalendarioPage;
