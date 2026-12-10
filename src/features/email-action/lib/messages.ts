import type { ActionLang, ActionMode } from "./action-params";

type DoneCopy = { title: string; body: string; titleDesktop?: string; bodyDesktop?: string };

export type ActionMessages = {
  loading: string;
  open: string;
  noApp: string;
  download: string;
  noAppDesktop: string;
  downloadDesktop: string;
  phoneDone: string;
  phoneContinue: string;
  done: Record<ActionMode, DoneCopy>;
  expired: { title: string; body: string; bodyDesktop: string };
  invalid: { title: string; body: string };
  error: { title: string; body: string };
  reset: {
    title: string; body: string; password: string; confirm: string; hint: string; show: string; hide: string;
    submit: string; short: string; mismatch: string; weak: string;
  };
};

export const messages: Record<ActionLang, ActionMessages> = {
  es: {
    loading: "Un momento, estamos revisando tu enlace…",
    open: "Abrir Daury",
    noApp: "¿No tienes la app?",
    download: "Descárgala",
    noAppDesktop: "¿Todavía no tienes la app?",
    downloadDesktop: "Descárgala aquí.",
    phoneDone: "¡Listo!",
    phoneContinue: "Continuar",
    done: {
      verifyEmail: {
        title: "¡Correo verificado!",
        body: "Estamos abriendo Daury…",
        titleDesktop: "¡Listo! Tu correo está verificado",
        bodyDesktop: "Mira tu teléfono: Daury te deja entrar solo, en unos segundos.",
      },
      resetPassword: { title: "Contraseña cambiada", body: "Vuelve a Daury y entra con tu nueva contraseña." },
      recoverEmail: { title: "Recuperaste tu correo", body: "Tu cuenta vuelve a usar tu correo anterior. Si no pediste el cambio, cambia tu contraseña en Daury." },
      verifyAndChangeEmail: { title: "¡Correo actualizado!", body: "Desde ahora entras a Daury con tu nuevo correo." },
    },
    expired: {
      title: "Este enlace venció",
      body: "No pasa nada. Abre Daury y toca “Reenviar correo”.",
      bodyDesktop: "Abre Daury en tu teléfono y toca “Reenviar correo”. Te llegará uno nuevo.",
    },
    invalid: { title: "Este enlace no está completo", body: "Abre el enlace directo desde el correo de Daury o pide uno nuevo desde la app." },
    error: { title: "No pudimos completar esto", body: "Revisa tu conexión y vuelve a abrir el enlace del correo." },
    reset: {
      title: "Crea una nueva contraseña",
      body: "Para la cuenta",
      password: "Nueva contraseña",
      confirm: "Repite la contraseña",
      hint: "Al menos 8 caracteres.",
      show: "Mostrar contraseña",
      hide: "Ocultar contraseña",
      submit: "Guardar contraseña",
      short: "La contraseña debe tener al menos 8 caracteres.",
      mismatch: "Las contraseñas no coinciden.",
      weak: "Esa contraseña es muy fácil de adivinar. Prueba con otra.",
    },
  },
  en: {
    loading: "One moment, we’re checking your link…",
    open: "Open Daury",
    noApp: "Don’t have the app?",
    download: "Download it",
    noAppDesktop: "Don’t have the app yet?",
    downloadDesktop: "Download it here.",
    phoneDone: "All set!",
    phoneContinue: "Continue",
    done: {
      verifyEmail: {
        title: "Email verified!",
        body: "Opening Daury…",
        titleDesktop: "All set! Your email is verified",
        bodyDesktop: "Check your phone: Daury will sign you in on its own in a few seconds.",
      },
      resetPassword: { title: "Password changed", body: "Go back to Daury and sign in with your new password." },
      recoverEmail: { title: "Email restored", body: "Your account uses your previous email again. If you didn’t ask for the change, update your password in Daury." },
      verifyAndChangeEmail: { title: "Email updated!", body: "From now on, sign in to Daury with your new email." },
    },
    expired: {
      title: "This link has expired",
      body: "No worries. Open Daury and tap “Resend email”.",
      bodyDesktop: "Open Daury on your phone and tap “Resend email”. You’ll get a new one.",
    },
    invalid: { title: "This link is incomplete", body: "Open the link straight from the Daury email or request a new one in the app." },
    error: { title: "We couldn’t finish this", body: "Check your connection and open the email link again." },
    reset: {
      title: "Create a new password",
      body: "For the account",
      password: "New password",
      confirm: "Repeat the password",
      hint: "At least 8 characters.",
      show: "Show password",
      hide: "Hide password",
      submit: "Save password",
      short: "The password must be at least 8 characters.",
      mismatch: "The passwords don’t match.",
      weak: "That password is too easy to guess. Try another one.",
    },
  },
};
