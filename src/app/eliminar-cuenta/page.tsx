import Link from "next/link";

const SUPPORT_EMAIL = "info@daury.cloud";
const MAILTO = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Eliminar mi cuenta de Daury")}`;

export default function DeleteAccountPage() {
  return (
    <div className="flex min-h-svh flex-col bg-canvas font-sans text-ink">
      <header className="px-6 py-7 md:px-10">
        <Link href="/" className="font-display text-2xl font-bold tracking-[-0.03em] text-ink">Daury</Link>
      </header>
      <main className="flex flex-1 justify-center px-6 pb-16 md:px-10">
        <article className="w-full max-w-2xl md:rounded-[32px] md:bg-surface md:p-12 md:shadow-[0_24px_60px_-24px_rgba(15,16,29,0.25)]">
          <h1 className="font-display text-3xl font-bold tracking-[-0.03em] md:text-4xl">Eliminar tu cuenta de Daury</h1>
          <p className="mt-4 text-lg">Puedes eliminar tu cuenta y tus datos en cualquier momento.</p>

          <h2 className="mt-10 font-display text-xl font-bold">Desde la app</h2>
          <ol className="mt-3 list-decimal space-y-1 pl-6">
            <li>Abre Daury e inicia sesión.</li>
            <li>Entra a tu cuenta.</li>
            <li>Toca <strong>Eliminar mi cuenta</strong> y confirma.</li>
          </ol>

          <h2 className="mt-10 font-display text-xl font-bold">Sin la app</h2>
          <p className="mt-3">
            Escríbenos a <a className="font-semibold underline" href={MAILTO}>{SUPPORT_EMAIL}</a> desde el correo de tu cuenta
            con el asunto «Eliminar mi cuenta de Daury». La eliminamos en un máximo de 30 días y te confirmamos por correo.
          </p>

          <h2 className="mt-10 font-display text-xl font-bold">Qué se elimina</h2>
          <ul className="mt-3 list-disc space-y-1 pl-6">
            <li>Tu cuenta: nombre, correo y teléfono.</li>
            <li>Los espacios de cuidado que solo tú administras, con sus medicamentos, actividades, registros y fotos de recetas.</li>
            <li>Tus dispositivos registrados para notificaciones.</li>
            <li>Tu participación en espacios compartidos. Los datos que pertenecen a otros miembros de la familia se conservan.</li>
          </ul>

          <h2 className="mt-10 font-display text-xl font-bold">Qué se conserva</h2>
          <p className="mt-3">
            No conservamos tus datos después de eliminar la cuenta, salvo lo que la ley nos obligue a guardar.
          </p>
        </article>
      </main>
    </div>
  );
}
