"use client";

import { useRef, useState } from "react";
import { completarConsejeria, guardarContacto, type ContactoInput } from "@/app/actions";
import { RedireccionWhatsapp } from "@/components/form/RedireccionWhatsapp";
import {
  CONTACTO_VACIO,
  CamposFrase,
  CasillaConsentimiento,
  ERROR_CONSENTIMIENTO,
  Opciones,
  Progreso,
  contactoValido,
  formStyles as s,
  whatsappCompleto,
  type Contacto,
} from "@/components/form/Campos";
import { whatsappLink } from "@/lib/config";
import {
  DISPOSICION_OPTIONS,
  DISPOSICION_ACLARACION,
  DISPOSICION_PREGUNTA,
  PROBLEMA_OPTIONS,
  QUIEN_BUSCA_OPTIONS,
  SITUACION_OPTIONS,
  URGENCIA_OPTIONS,
  type Disposicion,
  type Problema,
  type QuienBusca,
  type Situacion,
  type Urgencia,
} from "@/lib/leads/opciones";
import { EVENTO_CALIFICADO, nombreFormularioMeta, rutaMeta } from "@/lib/meta/neutral";
import { eventIds, getAttribution, trackMetaPixelCustomEvent, trackMetaPixelEvent } from "@/lib/meta/pixel";

const TOTAL = 6;

interface Respuestas {
  situacion?: Situacion;
  problema?: Problema;
  quienBusca?: QuienBusca;
  urgencia?: Urgencia;
  disposicion?: Disposicion;
}

/** Formulario por pasos: guarda el contacto en el paso 1 y califica al final. */
export function ConsejeriaForm() {
  const [paso, setPaso] = useState(0);
  const [contacto, setContacto] = useState<Contacto>(CONTACTO_VACIO);
  const [acepta, setAcepta] = useState(false);
  const [r, setR] = useState<Respuestas>({});
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<{ optimizar: boolean } | null>(null);
  const leadId = useRef<string | null>(null);
  // Lo que se mandó en el paso de contacto, por si el servidor no lo tiene en memoria (sin Supabase).
  const respaldo = useRef<ContactoInput | undefined>(undefined);

  async function enviarContacto(e: React.FormEvent) {
    e.preventDefault();
    const problema = contactoValido(contacto);
    if (problema) return setError(problema);
    if (!acepta) return setError(ERROR_CONSENTIMIENTO);
    setError(null);
    // Si vuelve atrás y avanza otra vez, no se crea un segundo registro.
    if (leadId.current) return setPaso(1);
    setEnviando(true);
    const envio: ContactoInput = {
      ruta: "consejeria",
      nombre: contacto.nombre,
      email: contacto.email,
      whatsapp: whatsappCompleto(contacto),
      url: window.location.href,
      atribucion: getAttribution(),
    };
    respaldo.current = envio;
    const res = await guardarContacto(envio);
    setEnviando(false);
    if (!res.ok) return setError(res.error);
    leadId.current = res.id;
    trackMetaPixelCustomEvent("ContactoGuardado", { ruta: rutaMeta("consejeria") });
    setPaso(1);
  }

  async function terminar(disposicion: Disposicion) {
    const datos = { ...r, disposicion };
    setR(datos);
    if (!leadId.current || !datos.situacion || !datos.problema || !datos.quienBusca || !datos.urgencia) return;
    setEnviando(true);
    setError(null);
    const res = await completarConsejeria(leadId.current, {
      situacion: datos.situacion,
      problema: datos.problema,
      quienBusca: datos.quienBusca,
      urgencia: datos.urgencia,
      disposicion,
    }, respaldo.current);
    setEnviando(false);
    if (!res.ok) return setError(res.error);
    if (res.optimizar) {
      trackMetaPixelEvent(
        "Lead",
        { content_name: nombreFormularioMeta("consejeria"), ruta: rutaMeta("consejeria"), nivel: res.nivel },
        eventIds.lead(leadId.current),
      );
    } else {
      trackMetaPixelCustomEvent("LeadNoCalificado", { ruta: rutaMeta("consejeria"), nivel: res.nivel });
    }
    if (res.nivel === "calificado") {
      trackMetaPixelCustomEvent(EVENTO_CALIFICADO, {}, eventIds.prospecto(leadId.current));
    }
    setResultado({ optimizar: res.optimizar });
    setPaso(TOTAL);
  }

  const elegir = <K extends keyof Respuestas>(campo: K, siguiente: number) => (v: Respuestas[K]) => {
    setR((prev) => ({ ...prev, [campo]: v }));
    setPaso(siguiente);
  };

  const primerNombre = contacto.nombre.trim().split(/\s+/)[0];

  return (
    <div className={s.tarjeta} id="agenda">
      {paso < TOTAL && <Progreso paso={paso + 1} total={TOTAL} />}

      {paso === 0 && (
        <form className={s.pantalla} onSubmit={enviarContacto} noValidate>
          <p className={s.subtitulo}>Gratuita · 15 minutos por videollamada</p>
          <CamposFrase valor={contacto} onCambio={setContacto} />
          <CasillaConsentimiento marcada={acepta} onCambio={setAcepta} />
          {error && <p className={s.error} role="alert">{error}</p>}
          <button className="btn btn-bloque" type="submit" disabled={enviando}>
            {enviando ? "Guardando…" : "Quiero agendar mi sesión"}
          </button>
          <p className={s.privacidad}>Tus datos son confidenciales.</p>
        </form>
      )}

      {paso === 1 && (
        <div className={s.pantalla} key="p1">
          <h2 className={s.pregunta}>{primerNombre ? `${primerNombre}, ¿cuál` : "¿Cuál"} es su situación?</h2>
          <Opciones opciones={SITUACION_OPTIONS} valor={r.situacion} onElegir={elegir("situacion", 2)} />
        </div>
      )}

      {paso === 2 && (
        <div className={s.pantalla} key="p2">
          <h2 className={s.pregunta}>¿Qué es lo que más les está pasando?</h2>
          <Opciones opciones={PROBLEMA_OPTIONS} valor={r.problema} onElegir={elegir("problema", 3)} />
        </div>
      )}

      {paso === 3 && (
        <div className={s.pantalla} key="p3">
          <h2 className={s.pregunta}>¿Quién quiere buscar ayuda?</h2>
          <p className={s.ayuda}>Puedes empezar aunque tu pareja todavía no quiera venir.</p>
          <Opciones opciones={QUIEN_BUSCA_OPTIONS} valor={r.quienBusca} onElegir={elegir("quienBusca", 4)} />
        </div>
      )}

      {paso === 4 && (
        <div className={s.pantalla} key="p4">
          <h2 className={s.pregunta}>¿Qué tan urgente es para ti?</h2>
          <Opciones opciones={URGENCIA_OPTIONS} valor={r.urgencia} onElegir={elegir("urgencia", 5)} />
        </div>
      )}

      {paso === 5 && (
        <div className={s.pantalla} key="p5">
          <h2 className={s.pregunta}>{DISPOSICION_PREGUNTA}</h2>
          <p className={s.aclaracion}>{DISPOSICION_ACLARACION}</p>
          <Opciones opciones={DISPOSICION_OPTIONS} valor={r.disposicion} onElegir={(v) => void terminar(v)} />
          {enviando && <p className={s.ayuda} style={{ marginTop: 14 }}>Guardando…</p>}
          {error && <p className={s.error} role="alert">{error}</p>}
        </div>
      )}

      {paso > 0 && paso < TOTAL && !enviando && (
        <button type="button" className={s.volver} onClick={() => setPaso(paso - 1)}>
          Volver
        </button>
      )}

      {paso === TOTAL && resultado && r.situacion && r.problema && r.quienBusca && r.urgencia && r.disposicion && (
        <div className={s.pantalla}>
          <h2 className={s.pregunta}>Gracias, {primerNombre}. Ya tengo tus respuestas.</h2>
          <ul className={s.resumen}>
            <li>{r.situacion}</li>
            <li>{r.problema}</li>
            <li>Busca ayuda: {r.quienBusca.toLowerCase()}</li>
            <li>{r.urgencia}</li>
          </ul>
          <p className={s.ayuda}>
            Nicanor revisa tu caso y coordina contigo la sesión de orientación (15 minutos, gratuita) por WhatsApp.
          </p>
          <RedireccionWhatsapp
            segundos={10}
            mensaje={[
              `Hola Nicanor, soy ${contacto.nombre.trim()}. Completé el formulario de la sesión de orientación gratuita.`,
              "",
              `• Situación: ${r.situacion}`,
              `• Lo que pasa: ${r.problema}`,
              `• Quién busca ayuda: ${r.quienBusca}`,
              `• Urgencia: ${r.urgencia}`,
              `• Inversión: ${r.disposicion}`,
            ].join("\n")}
          />
        </div>
      )}
    </div>
  );
}
