import Image from "next/image";
import Link from "next/link";
import { Aparecer } from "@/components/Aparecer";
import { BarraMovil } from "@/components/BarraMovil";
import { ConsejeriaForm } from "@/components/consejeria/ConsejeriaForm";
import { Frases } from "@/components/Frases";
import { PanelFotos, type FotoPanel } from "@/components/PanelFotos";
import { Vsl } from "@/components/Vsl";
import v from "@/components/vsl.module.css";
import { VistaContenido } from "@/components/VistaContenido";
import s from "./landing.module.css";

/* Dirección: pantalla dividida. Una mitad es una foto fija que acompaña la lectura y cambia por sección;
   la otra es una columna de lectura tranquila. La idea: la conversación pendiente de una pareja, contada
   con los objetos de la casa donde ocurre (dos sillas, dos tazas, una cama a medias, la llamada, la fe). */

const FOTOS_INICIO: FotoPanel[] = [
  { id: "sillas", src: "/fotos/sillones.jpg", alt: "Dos sillones juntos frente a una ventana soleada, con una manta compartida, dos tazas humeantes y una cruz de madera en el alféizar" },
  { id: "tazas", src: "/fotos/tazas-mesa.jpg", alt: "Dos tazas humeantes sobre la mesa de la cocina por la mañana, junto a pan, fruta y un rosario, mientras las manos de un matrimonio se tocan" },
  { id: "llamada", src: "/fotos/laptop-cuaderno.jpg", alt: "Una laptop y un cuaderno abierto sobre una mesa redonda junto a la ventana al atardecer, con flores amarillas, dos tazas y una cruz de madera en el alféizar" },
];

const FOTOS_NICANOR: FotoPanel[] = [
  { id: "nicanor", src: "/nicanor.jpg", alt: "Nicanor Álvarez, psicólogo", modo: "retrato" },
  { id: "rosario", src: "/fotos/rosario-cuaderno.jpg", alt: "Las manos de un matrimonio juntas sobre un cuaderno abierto, sosteniendo un rosario de madera con cordón azul" },
  { id: "faq", src: "/fotos/faq-camino.jpg", alt: "Una pareja camina de la mano por un sendero hacia una pequeña capilla blanca cubierta de buganvilias, al atardecer" },
];

const SESION = [
  {
    cuando: "Primero",
    titulo: "Me cuentas qué está pasando",
    texto: "Sin juicios y sin apuro: lo que viven, desde cuándo y qué ya intentaron.",
  },
  {
    cuando: "Después",
    titulo: "Ponemos nombre al patrón",
    texto: "Vemos por qué la misma discusión se repite y qué hay debajo de ella.",
  },
  {
    cuando: "Al final",
    titulo: "Te llevas un primer paso",
    texto: "Algo concreto para esa misma semana y, si lo necesitan, cómo sería un proceso.",
  },
];

const FAQ = [
  {
    p: "¿La sesión es realmente gratuita?",
    r: "Sí. Son 15 minutos por videollamada, sin costo y sin compromiso. Si después decides empezar un proceso, conversamos las opciones en ese momento.",
  },
  {
    p: "Estoy pensando en separarme. ¿Me vas a convencer de que no lo haga?",
    r: "No. La idea es que mires tu relación completa, con lo que duele y con lo que todavía funciona, para que la decisión que tomes sea clara y no nazca del agotamiento.",
  },
  {
    p: "¿Es online o presencial?",
    r: "La sesión de orientación es por videollamada. Los procesos pueden ser online o presenciales en Lima.",
  },
  {
    p: "¿Lo que hablemos es confidencial?",
    r: "Sí. Todo lo que conversemos queda entre nosotros, según el secreto profesional del psicólogo.",
  },
];

function FotoMovil({ src, alt, retrato }: { src: string; alt: string; retrato?: boolean }) {
  return (
    <div className={`${s.fotoMovil} ${retrato ? s.fotoMovilRetrato : ""}`}>
      <Image src={src} alt={alt} fill sizes="100vw" />
    </div>
  );
}

export default function ConsejeriaPage() {
  return (
    <>
      <VistaContenido nombre="Pagina agenda" />
      <Aparecer />

      <main>
        <div className={s.split}>
          <PanelFotos fotos={FOTOS_INICIO} className={s.panel} s={s} />

          <div className={s.columna}>
            <header className={s.barra}>
              <Link href="/" className={s.marca} aria-label="Nicanor Álvarez, psicólogo">
                <Image src="/logo/logotipo-azul.png" alt="Nicanor Álvarez, psicólogo" width={773} height={353} className={s.marcaLogo} priority />
              </Link>
              <nav className={s.nav} aria-label="Secciones">
                <a href="#sesion">La sesión</a>
                <a href="#nicanor">Sobre Nicanor</a>
                <Link href="/diagnostico">Autodiagnóstico</Link>
              </nav>
            </header>

            <section className={s.hero} data-foto="sillas">
              <h1 className={s.h1}>Agenda una sesión de consejería</h1>
              <p className={s.bajada}>
                Si estás pensando en separarte, esta sesión te ayuda a mirar la relación completa antes de decidir, ver qué está
                pasando entre ustedes y darte una ruta a seguir en un proceso terapéutico.
              </p>
              <div className={v.area}>
                <p className={v.etiqueta}>Mira primero este video · 2 minutos</p>
                <Vsl src="/vsl/vsl-nicanor.mp4" poster="/vsl/vsl-nicanor.jpg" />
              </div>
              <ConsejeriaForm />
            </section>

            <section className={s.seccion} data-foto="tazas" aria-labelledby="t-frases">
              <FotoMovil src="/fotos/tazas-mesa.jpg" alt="Dos tazas humeantes sobre la mesa de la cocina por la mañana, junto a pan, fruta y un rosario, mientras las manos de un matrimonio se tocan" />
              <div data-aparece>
                <h2 id="t-frases" className={s.h2}>
                  ¿Alguna de estas frases es tuya?
                </h2>
                <p className={s.texto}>Son las que más escucho antes de una primera sesión. Elige la que se parece a lo que vives.</p>
                <Frases s={s} />
              </div>
            </section>

            <section className={s.seccion} id="sesion" data-foto="llamada" aria-labelledby="t-sesion">
              <FotoMovil src="/fotos/laptop-cuaderno.jpg" alt="Una laptop y un cuaderno abierto sobre una mesa redonda junto a la ventana al atardecer, con flores amarillas, dos tazas y una cruz de madera en el alféizar" />
              <div data-aparece>
                <h2 id="t-sesion" className={s.h2}>
                  Qué pasa en los quince minutos
                </h2>
                <p className={s.texto}>
                  Una conversación con estructura, por videollamada y desde tu casa, para que salgas con algo claro y no solo con
                  desahogo.
                </p>
                <ol className={s.sesion}>
                  {SESION.map((m) => (
                    <li key={m.cuando}>
                      <span className={s.cuando}>{m.cuando}</span>
                      <div>
                        <h3>{m.titulo}</h3>
                        <p>{m.texto}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          </div>
        </div>

        <section className={s.solo} aria-labelledby="t-solo">
          <div className={s.soloFoto}>
            <Image src="/fotos/cama-manana.jpg" alt="Una cama doble bien tendida, con un crucifijo sobre el cabecero y un rosario junto a un vaso de agua, en la luz cálida de la mañana" fill sizes="(min-width: 1000px) 40vw, 100vw" />
          </div>
          <div className={s.soloTexto} data-aparece>
            <h2 id="t-solo" className={s.h2Grande}>
              ¿Y si tu pareja no quiere venir?
            </h2>
            <p>
              Es lo más común, y no es un impedimento. Muchas personas empiezan solas. Cuando uno de los dos cambia su manera de
              responder, la relación se mueve, y a veces la pareja se suma después.
            </p>
            <p>La sesión de orientación es para ti.</p>
            <a className="btn" href="#agenda">
              Agendar mi sesión gratuita
            </a>
          </div>
        </section>

        <div className={s.split}>
          <PanelFotos fotos={FOTOS_NICANOR} className={s.panel} s={s} />

          <div className={s.columna}>
            <section className={s.seccion} id="nicanor" data-foto="nicanor" aria-labelledby="t-nicanor">
              <FotoMovil src="/nicanor.jpg" alt="Nicanor Álvarez, psicólogo" retrato />
              <div data-aparece>
                <Image src="/logo/isotipo-azul.png" alt="" width={775} height={489} className={s.isoSello} />
                <h2 id="t-nicanor" className={s.h2}>
                  Hola, soy Nicanor.
                </h2>
                <p className={s.texto}>
                  Soy psicólogo y hace más de 13 años acompaño a personas y parejas que sienten que su relación se está
                  desgastando. Mi trabajo es ayudarles a entender qué les pasa, ir a la raíz y practicar otras formas de hablarse.
                </p>
                <p className={s.texto}>
                  Atiendo por videollamada y de forma presencial en Lima. La primera conversación es gratuita porque quiero que
                  decidas con información, no a ciegas.
                </p>
              </div>
            </section>

            <section className={s.seccion} data-foto="rosario" aria-labelledby="t-fe">
              <FotoMovil src="/fotos/rosario-cuaderno.jpg" alt="Las manos de un matrimonio juntas sobre un cuaderno abierto, sosteniendo un rosario de madera con cordón azul" />
              <div data-aparece>
                <h2 id="t-fe" className={s.h2}>
                  Si tu fe importa, tiene lugar aquí
                </h2>
                <p className={s.texto}>
                  No tienes que explicarla ni dejarla de lado. Trabajo con psicología basada en evidencia, integrada con la mirada
                  católica de la persona, con respeto y sin sermones.
                </p>
                <blockquote className={s.cita}>
                  Una mirada de la persona que deja fuera lo espiritual queda incompleta. Y una fe que deja fuera las emociones,
                  también.
                </blockquote>
              </div>
            </section>

            <section className={s.seccion} data-foto="faq" aria-labelledby="t-faq">
              <FotoMovil src="/fotos/faq-camino.jpg" alt="Una pareja camina de la mano por un sendero hacia una pequeña capilla blanca cubierta de buganvilias, al atardecer" />
              <div data-aparece>
                <h2 id="t-faq" className={s.h2}>
                  Preguntas frecuentes
                </h2>
                <div className={s.faq}>
                  {FAQ.map((f) => (
                    <details key={f.p}>
                      <summary>{f.p}</summary>
                      <p>{f.r}</p>
                    </details>
                  ))}
                </div>
                <p className={s.seguridad}>
                  Si en tu relación hay violencia o sientes que estás en riesgo, tu seguridad es lo primero. Llama a la Línea 100
                  o, si es una emergencia, al 105.
                </p>
              </div>
            </section>
          </div>
        </div>

        <section className={s.cierre} aria-labelledby="t-cierre">
          <h2 id="t-cierre" className={s.h2Grande}>
            Empieza la conversación pendiente.
          </h2>
          <div className={s.rutas} data-aparece>
            <div className={s.ruta}>
              <h3>Si ya sabes que necesitan ayuda</h3>
              <p>Agenda la sesión de orientación: 15 minutos por videollamada, gratuita y sin compromiso.</p>
              <a className="btn" href="#agenda">
                Agendar mi sesión gratuita
              </a>
            </div>
            <div className={s.ruta}>
              <h3>Si todavía no lo tienes claro</h3>
              <p>Cinco preguntas, dos minutos. Descubre en qué etapa está tu relación y cuál sería el siguiente paso.</p>
              <Link className="btn btn-claro" href="/diagnostico">
                Hacer el autodiagnóstico
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className={s.pie}>
        <Image src="/logo/logotipo-blanco.png" alt="Nicanor Álvarez, psicólogo" width={773} height={353} className={s.pieLogo} />
        <div className={s.pieFila}>
          <span>Psicoterapeuta católico: para personas y de pareja, online y presencial en Lima, Perú.</span>
          <span className={s.pieLinks}>
            <Link href="/privacidad">Privacidad</Link>
            <a href="https://www.instagram.com/nicanoralvarezpsicologo/" target="_blank" rel="noopener">
              Instagram
            </a>
          </span>
        </div>
      </footer>

      <BarraMovil className={s.barraMovil} />
    </>
  );
}
