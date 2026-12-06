import { addressLine, site } from "@/lib/site";
import type { LegalDocs } from "./types";

const contact = `${site.email}, ${site.phone.display}`;

/** Versión en español. Es la que prevalece si hay diferencias con otra traducción. */
const es: LegalDocs = {
  privacy: {
    updated: "2026-12-06",
    intro: [
      `Esta política explica qué datos recoge Daury, para qué los usa, con quién los comparte y cómo puedes ejercer tus derechos. Aplica a la app Daury para Android e iOS y a este sitio web (${site.url.replace(/^https?:\/\//, "")}).`,
      "Daury trabaja con información de salud y de cuidado. Por eso tratamos esos datos como sensibles: solo los usamos para darte el servicio, no los vendemos y no los usamos para publicidad.",
    ],
    sections: [
      {
        id: "responsable",
        title: "1. Quién es responsable de tus datos",
        body: [
          `Daury («Daury», «nosotros») es responsable del tratamiento de los datos descritos en esta política. Nuestra sede está en ${addressLine}.`,
          [`Correo: ${site.email}`, `Teléfono: ${site.phone.display}`, `Dirección: ${addressLine}`],
        ],
      },
      {
        id: "datos",
        title: "2. Qué datos recogemos",
        body: [
          "En la app, según cómo la uses:",
          [
            "Modo invitado: los datos se guardan solo en tu teléfono, cifrados. No los recibimos hasta que creas una cuenta.",
            "Datos de cuenta: número de teléfono (verificado por SMS), nombre y, si los usas, correo o el inicio de sesión con Google o Apple.",
            "Datos de cuidado: nombre y datos básicos de la persona cuidada, rutinas, actividades, medicamentos y horarios, registros de lo que se hizo, ánimo, síntomas, incidentes, notas de texto y de voz, y contactos de emergencia.",
            "Fotos de recetas que decidas escanear y el resultado que confirmas.",
            "Círculo de cuidado: las personas que invitas, su rol y sus permisos.",
            "Datos técnicos: identificador de instalación, modelo y sistema del teléfono, token de notificaciones y registros de errores.",
          ],
          "En este sitio web:",
          [
            "Formulario de acceso anticipado: tu correo o número de WhatsApp, el perfil que eliges (familia, centro o profesional) y el idioma.",
            "Asistente del sitio, cuando está activo: los mensajes que escribes.",
            "Métricas de visitas y de rendimiento agregadas y sin cookies de seguimiento.",
            "Una cookie de preferencia (NEXT_LOCALE) que recuerda el idioma que elegiste.",
          ],
        ],
      },
      {
        id: "uso",
        title: "3. Para qué usamos los datos",
        body: [
          [
            "Prestar el servicio: mostrar la rutina, enviar recordatorios y avisos, y sincronizar la información entre los teléfonos del círculo de cuidado.",
            "Leer recetas con inteligencia artificial cuando tú lo pides. La persona siempre revisa y confirma cada dato antes de guardarlo.",
            "Preparar reportes para el médico, que solo se envían o exportan cuando tú lo decides.",
            "Proteger las cuentas: verificar el teléfono, limitar intentos y prevenir abusos.",
            "Responder tus mensajes y avisarte cuando tengas acceso anticipado.",
            "Mejorar la app con métricas agregadas y registros de errores.",
          ],
          "No vendemos datos personales, no mostramos publicidad y no usamos los datos de salud para perfiles comerciales.",
        ],
      },
      {
        id: "consentimiento",
        title: "4. Consentimiento y datos de otras personas",
        body: [
          "Tratamos los datos con tu consentimiento, que das al crear la cuenta y al registrar información de salud, y para cumplir lo que nos pides al usar el servicio.",
          "Cuando registras datos de otra persona, como un familiar a tu cuidado, declaras que cuentas con su autorización o que eres su representante legal o responsable de su cuidado. Si una persona invitada al círculo ya no debe ver la información, puedes quitarla en cualquier momento.",
        ],
      },
      {
        id: "compartir",
        title: "5. Con quién compartimos datos",
        body: [
          "Solo compartimos datos con:",
          [
            "Las personas de tu círculo de cuidado, según el rol y los permisos que tú asignas.",
            "El médico u otras personas a quienes tú envías un reporte.",
            "Proveedores que nos ayudan a operar el servicio y que solo pueden usar los datos para eso: alojamiento en la nube y base de datos (Amazon Web Services), envío de SMS y notificaciones, lectura de recetas con IA (Anthropic), hospedaje y métricas del sitio (Vercel) y envío de correos (Resend).",
            "Autoridades, cuando una ley u orden judicial válida lo exija.",
          ],
        ],
      },
      {
        id: "transferencias",
        title: "6. Dónde se guardan los datos",
        body: [
          "Algunos de nuestros proveedores guardan los datos en servidores fuera de Guatemala, principalmente en Estados Unidos. Elegimos proveedores que aplican medidas de seguridad y confidencialidad equivalentes a las de esta política.",
        ],
      },
      {
        id: "seguridad",
        title: "7. Cómo protegemos los datos",
        body: [
          [
            "Cifrado en tránsito (HTTPS) y en reposo, también en la base de datos del teléfono.",
            "Permisos por rol: cada persona del círculo ve solo lo que su rol permite.",
            "Llaves y sesiones guardadas en el almacenamiento seguro del teléfono.",
            "Bitácora de cambios y límites de intentos para proteger las cuentas.",
          ],
          `Ningún sistema es infalible. Si detectamos un incidente que afecte tus datos, te avisaremos sin demora indebida y te diremos qué hacer.`,
        ],
      },
      {
        id: "conservacion",
        title: "8. Cuánto tiempo guardamos los datos",
        body: [
          "Guardamos los datos mientras tu cuenta esté activa. Si eliminas tu cuenta, borramos tus datos personales y de cuidado en un plazo de 30 días, salvo lo que una ley nos obligue a conservar. Las copias de seguridad se eliminan en sus ciclos normales, de hasta 90 días.",
          "Las solicitudes de acceso anticipado se guardan hasta que te demos acceso o nos pidas borrarlas.",
        ],
      },
      {
        id: "derechos",
        title: "9. Tus derechos",
        body: [
          "Puedes, en cualquier momento:",
          [
            "Acceder a tus datos y pedir una copia.",
            "Corregir datos inexactos.",
            "Eliminar tu cuenta y tus datos desde los ajustes de la app o escribiéndonos.",
            "Oponerte a un uso concreto o retirar tu consentimiento. Retirarlo no afecta lo hecho antes.",
          ],
          `Escríbenos a ${site.email} o llámanos al ${site.phone.display}. Respondemos en un máximo de 30 días.`,
        ],
      },
      {
        id: "menores",
        title: "10. Menores de edad",
        body: [
          "Para crear una cuenta hay que ser mayor de 18 años. Si cuidas a una persona menor de edad, solo su madre, padre o tutor puede registrar sus datos.",
        ],
      },
      {
        id: "cambios",
        title: "11. Cambios a esta política",
        body: [
          "Si hacemos cambios importantes, te avisaremos en la app o por correo antes de que apliquen. La fecha de la última actualización está al inicio de esta página.",
        ],
      },
      {
        id: "contacto",
        title: "12. Contacto",
        body: [`Para cualquier pregunta sobre privacidad: ${contact}. ${addressLine}.`],
      },
    ],
  },
  terms: {
    updated: "2026-12-06",
    intro: [
      "Estos términos regulan el uso de la app Daury y de este sitio web. Al crear una cuenta o usar el servicio, aceptas estos términos y la política de privacidad. Si no estás de acuerdo, no uses el servicio.",
    ],
    sections: [
      {
        id: "servicio",
        title: "1. Qué es Daury",
        body: [
          `Daury es una app para organizar el cuidado de una persona en familia o en un centro de cuidado: rutinas, recordatorios de medicamentos, registro diario, entrega de turnos entre cuidadores y reportes para el médico. La ofrece Daury, con sede en ${addressLine}.`,
        ],
      },
      {
        id: "medico",
        title: "2. Daury no sustituye la atención médica",
        body: [
          "Daury ayuda a organizar información y a seguir una rutina. No es un dispositivo médico, no diagnostica, no indica tratamientos y no sustituye el criterio de un profesional de salud.",
          [
            "Sigue siempre las indicaciones del médico y verifica las dosis con la receta o con quien la emitió.",
            "Revisa y confirma todo dato leído por inteligencia artificial antes de guardarlo. Puede contener errores.",
            "Los recordatorios dependen del teléfono, de la batería, de los permisos y de la conexión. No uses Daury como único medio para tareas críticas.",
            "En una emergencia, llama a los servicios de emergencia de tu país.",
          ],
        ],
      },
      {
        id: "cuenta",
        title: "3. Tu cuenta",
        body: [
          [
            "Debes ser mayor de 18 años y dar datos veraces.",
            "Eres responsable de proteger el acceso a tu teléfono y a tu cuenta, y de lo que se haga con ella.",
            "Solo registra datos de otra persona si tienes su autorización o eres su representante legal o responsable de su cuidado.",
            "Tú decides quién entra a tu círculo de cuidado y con qué permisos. Quita a quien ya no deba ver la información.",
          ],
        ],
      },
      {
        id: "planes",
        title: "4. Planes y pagos",
        body: [
          "Daury tiene un plan gratuito y planes de pago. Los precios y lo que incluye cada plan se publican en la página de planes.",
          [
            "Las suscripciones dentro de la app se cobran y renuevan por medio de App Store o Google Play, con sus reglas de pago, renovación automática, cancelación y reembolso.",
            "Puedes cancelar cuando quieras desde la tienda. La cancelación aplica al final del periodo pagado.",
            "Los planes para centros de cuidado se acuerdan por escrito con cada centro.",
            "Si cambiamos un precio, te avisaremos antes de que aplique a tu siguiente periodo.",
          ],
        ],
      },
      {
        id: "uso",
        title: "5. Uso aceptable",
        body: [
          "No puedes usar Daury para:",
          [
            "Registrar datos de personas sin autorización o con fines distintos al cuidado.",
            "Acceder sin permiso a cuentas, datos o sistemas, o intentar saltarte las medidas de seguridad.",
            "Copiar, revender, descompilar o hacer ingeniería inversa de la app, salvo lo que la ley permita.",
            "Enviar contenido ilegal, ofensivo o dañino, o usar el servicio de forma que afecte a otras personas.",
          ],
        ],
      },
      {
        id: "contenido",
        title: "6. Tu información",
        body: [
          "La información que registras es tuya o de la persona que cuidas. Nos das permiso para guardarla, procesarla y mostrarla a tu círculo de cuidado solo para prestarte el servicio, como describe la política de privacidad.",
        ],
      },
      {
        id: "propiedad",
        title: "7. Propiedad intelectual",
        body: [
          "La app, su diseño, la marca Daury, los logotipos y los textos de este sitio son de Daury o de sus licenciantes. Te damos una licencia personal, no exclusiva e intransferible para usar la app mientras tengas una cuenta.",
        ],
      },
      {
        id: "disponibilidad",
        title: "8. Disponibilidad y acceso anticipado",
        body: [
          "Daury está en acceso anticipado. Algunas funciones pueden cambiar, fallar o retirarse. Trabajamos para que el servicio esté disponible, pero no garantizamos que funcione sin interrupciones o sin errores.",
        ],
      },
      {
        id: "responsabilidad",
        title: "9. Limitación de responsabilidad",
        body: [
          "En la medida en que la ley lo permita, Daury no responde por daños indirectos ni por decisiones de salud tomadas con base en la app, por recordatorios no recibidos por causas del teléfono o de la red, ni por el uso que hagan de la información las personas que tú invitas o a quienes envías un reporte. Nada en estos términos limita la responsabilidad que la ley no permita limitar.",
        ],
      },
      {
        id: "baja",
        title: "10. Suspensión y baja",
        body: [
          "Puedes dejar de usar Daury y eliminar tu cuenta cuando quieras. Podemos suspender o cerrar una cuenta que incumpla estos términos o ponga en riesgo a otras personas, y te avisaremos cuando sea posible.",
        ],
      },
      {
        id: "ley",
        title: "11. Ley aplicable",
        body: [
          "Estos términos se rigen por las leyes de la República de Guatemala. Cualquier controversia se someterá a los tribunales competentes de la ciudad de Guatemala, salvo que la ley te dé derecho a otro fuero.",
        ],
      },
      {
        id: "cambios",
        title: "12. Cambios a estos términos",
        body: [
          "Podemos actualizar estos términos. Si el cambio es importante, te avisaremos en la app o por correo antes de que aplique. Si sigues usando Daury después, aceptas la nueva versión.",
        ],
      },
      {
        id: "contacto",
        title: "13. Contacto",
        body: [`${contact}. ${addressLine}.`],
      },
    ],
  },
};

export default es;
