import type { Metadata } from "next";
import { Encabezado, Pie } from "@/components/Encabezado";

export const metadata: Metadata = { title: "Política de privacidad · Nicanor Álvarez" };

export default function Privacidad() {
  return (
    <>
      <Encabezado cta="Agenda gratis" href="/#agenda" />
      <main className="contenedor" style={{ maxWidth: 760, padding: "48px 20px 80px", display: "grid", gap: 16 }}>
        <h1 style={{ fontSize: 36, color: "var(--tinta)" }}>Política de privacidad</h1>
        <p>
          Esta página es de Nicanor Álvarez Sánchez, psicólogo en Lima, Perú, responsable de los datos que dejas aquí. Explico qué datos recojo, para qué los uso y quién los recibe.
        </p>
        <h2 style={{ fontSize: 22 }}>Qué datos recojo</h2>
        <p>
          Tu nombre, tu número de WhatsApp y tu correo; tus respuestas en el formulario o el autodiagnóstico (sobre tu relación, tu situación y cómo te sientes); el resultado que se calcula con ellas; y datos técnicos de la visita, como la página o el anuncio desde el que llegaste, tu navegador y tu dirección IP. Tus respuestas pueden revelar información sobre tu salud emocional, que es un dato sensible.
        </p>
        <h2 style={{ fontSize: 22 }}>Para qué los uso</h2>
        <p>
          Para contactarte, agendar y preparar tu sesión de orientación, ordenar las consultas según su urgencia y tu disposición a empezar, y medir y mejorar mis anuncios. No vendo tus datos.
        </p>
        <h2 style={{ fontSize: 22 }}>Quién los recibe</h2>
        <p>
          Los veo yo y las personas que me apoyan con la web y el marketing. Para que la web funcione uso proveedores que tratan datos: Supabase (base de datos), Vercel (alojamiento), Calendly (agenda) y Meta (anuncios). Algunos están fuera del Perú.
        </p>
        <h2 style={{ fontSize: 22 }}>Meta (Facebook e Instagram)</h2>
        <p>
          La web usa el píxel de Meta y su API de Conversiones. Meta recibe tu correo y tu teléfono cifrados (en formato hash), tu dirección IP, tu navegador, identificadores propios de Meta y avisos sobre lo que haces en la web (por ejemplo: que la visitaste, tocaste WhatsApp, dejaste tu contacto o completaste el formulario). También recibe una categoría que indica si tu consulta está lista para empezar. No le envío tu nombre ni el texto de tus respuestas, ni le aviso si después agendas o inicias un proceso.
        </p>
        <h2 style={{ fontSize: 22 }}>Cookies</h2>
        <p>
          La web usa cookies de Meta y guarda en tu navegador, hasta por 30 días, de qué anuncio llegaste. Puedes borrarlas o bloquearlas desde tu navegador.
        </p>
        <h2 style={{ fontSize: 22 }}>Tu autorización y tus derechos</h2>
        <p>
          Al marcar la casilla autorizas estos usos y puedes retirar tu autorización cuando quieras. Puedes pedirme acceder a tus datos, corregirlos, eliminarlos u oponerte a su uso, de acuerdo con la Ley N.° 29733 de Protección de Datos Personales del Perú. Escríbeme por WhatsApp o por Instagram. Si no quedas conforme, puedes reclamar ante la Autoridad Nacional de Protección de Datos Personales.
        </p>
        <h2 style={{ fontSize: 22 }}>Mayores de edad</h2>
        <p>
          Este servicio es para personas de 18 años o más.
        </p>
        <p>
          Última actualización: diciembre de 2026.
        </p>
      </main>
      <Pie />
    </>
  );
}
