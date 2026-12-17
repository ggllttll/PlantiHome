import { useEffect, useRef, useState } from "react";
import { api } from "../services/api";
type Props = {
  open: boolean;
  onClose: () => void;
  onLogin: (
    user: {
      id: number;
      nombre: string;
      apellidos?: string;
      username?: string;
      email: string;
      rol: string;
      clienteId?: number;
      telefono?: string;
    },
    token: string,
  ) => void;
};

type GoogleRecaptchaApi = {
  ready: (callback: () => void) => void;
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      callback: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
    },
  ) => number;
  reset: (widgetId?: number) => void;
};

declare global {
  interface Window {
    grecaptcha?: GoogleRecaptchaApi;
  }
}

let recaptchaScriptPromise: Promise<void> | null = null;

function cargarScriptRecaptcha(): Promise<void> {
  if (window.grecaptcha?.ready) {
    return Promise.resolve();
  }

  if (!recaptchaScriptPromise) {
    recaptchaScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");

      script.src = "https://www.google.com/recaptcha/api.js?render=explicit";
      script.async = true;
      script.defer = true;

      script.onload = () => resolve();

      script.onerror = () => {
        recaptchaScriptPromise = null;
        reject(new Error("No se pudo cargar Google reCAPTCHA."));
      };

      document.head.appendChild(script);
    });
  }

  return recaptchaScriptPromise;
}

function GoogleRecaptcha({
  onToken,
  reiniciar,
}: {
  onToken: (token: string) => void;
  reiniciar: number;
}) {
  const contenedor = useRef<HTMLDivElement>(null);

  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined;

  useEffect(() => {
    let cancelado = false;

    if (!siteKey || !contenedor.current) return;

    void cargarScriptRecaptcha()
      .then(() => {
        const api = window.grecaptcha;

        if (!api) {
          throw new Error("Google reCAPTCHA no está disponible.");
        }

        // Esperar a que Google termine de inicializar su API.
        api.ready(() => {
          if (cancelado || !contenedor.current) return;

          contenedor.current.innerHTML = "";

          api.render(contenedor.current, {
            sitekey: siteKey,
            callback: (token) => onToken(token),
            "expired-callback": () => onToken(""),
            "error-callback": () => onToken(""),
          });
        });
      })
      .catch(() => {
        if (!cancelado) {
          onToken("");
        }
      });

    return () => {
      cancelado = true;
      if (contenedor.current) {
        contenedor.current.innerHTML = "";
      }
    };
  }, [siteKey, reiniciar, onToken]);

  if (!siteKey) {
    return (
      <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
        Falta configurar VITE_RECAPTCHA_SITE_KEY en las variables de entorno del
        frontend.
      </p>
    );
  }

  return <div ref={contenedor} className="min-h-[78px]" />;
}

/*type GoogleRecaptchaApi = {
  render: (container: HTMLElement, options: {
    sitekey: string;
    callback: (token: string) => void;
    "expired-callback"?: () => void;
    "error-callback"?: () => void;
  }) => number;
  reset: (widgetId?: number) => void;
};
declare global { interface Window { grecaptcha?: GoogleRecaptchaApi } }
let recaptchaScriptPromise: Promise<void> | null = null;
function cargarScriptRecaptcha(): Promise<void> {
  if (window.grecaptcha) return Promise.resolve();
  if (!recaptchaScriptPromise) {
    recaptchaScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://www.google.com/recaptcha/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("No se pudo cargar Google reCAPTCHA."));
      document.head.appendChild(script);
    });
  }
  return recaptchaScriptPromise;
}
function GoogleRecaptcha({ onToken, reiniciar }: { onToken: (token: string) => void; reiniciar: number }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined;
  useEffect(() => {
    let cancelado = false;
    if (!siteKey || !contenedor.current) return;
    void cargarScriptRecaptcha().then(() => {
      if (cancelado || !contenedor.current || !window.grecaptcha) return;
      contenedor.current.innerHTML = "";
      window.grecaptcha.render(contenedor.current, {
        sitekey: siteKey,
        callback: onToken,
        "expired-callback": () => onToken(""),
        "error-callback": () => onToken(""),
      });
    }).catch(() => onToken(""));
    return () => { cancelado = true; };
  }, [siteKey, reiniciar, onToken]);
  if (!siteKey) return <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Falta configurar VITE_RECAPTCHA_SITE_KEY en las variables de entorno del frontend.</p>;
  return <div ref={contenedor} className="min-h-[78px]" />;
}*/
export default function AuthModal({ open, onClose, onLogin }: Props) {
  const [modo, setModo] = useState<
    "login" | "registro" | "recuperar" | "restablecer"
  >("login");
  const [nombre, setNombre] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [username, setUsername] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [resetToken, setResetToken] = useState("");
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [reiniciarRecaptcha, setReiniciarRecaptcha] = useState(0);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  function limpiarFormulario() {
    setModo("login");
    setNombre("");
    setApellidos("");
    setUsername("");
    setTelefono("");
    setDireccion("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setMostrarPassword(false);
    setMostrarConfirmacion(false);
    setResetToken("");
    setRecaptchaToken("");
    setReiniciarRecaptcha((v) => v + 1);
    setMensaje("");
    setError("");
  }

  function cerrarFormulario() {
    limpiarFormulario();
    onClose();
  }

  useEffect(() => {
    limpiarFormulario();
  }, [open]);
  if (!open) return null;
  const puntosFortaleza = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  const fortaleza =
    puntosFortaleza >= 4
      ? "Fuerte"
      : puntosFortaleza >= 3
        ? "Intermedia"
        : "Débil";
  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMensaje("");
    setCargando(true);
    try {
      if (modo === "registro") {
        if (password !== confirmPassword)
          throw new Error("Las contraseñas no coinciden");
        await api("/auth/registro", {
          method: "POST",
          body: JSON.stringify({
            nombre,
            apellidos,
            username,
            email,
            password,
            telefono,
            direccion,
          }),
        });
        limpiarFormulario();
        setMensaje("Cuenta creada. Ahora inicia sesión.");
      } else if (modo === "recuperar") {
        const r = await api<{ mensaje: string }>("/auth/recuperar", {
          method: "POST",
          body: JSON.stringify({ email }),
        });
        setMensaje(r.mensaje);
        setModo("restablecer");
      } else if (modo === "restablecer") {
        const r = await api<{ mensaje: string }>("/auth/restablecer", {
          method: "POST",
          body: JSON.stringify({ token: resetToken, password }),
        });
        setMensaje(r.mensaje);
        setPassword("");
        setResetToken("");
        setModo("login");
      } else {
        if (!recaptchaToken)
          throw new Error("Completa la verificación «No soy un robot».");
        const r = await api<{
          access_token: string;
          usuario: {
            id: number;
            nombre: string;
            email: string;
            rol: string;
            clienteId?: number;
          };
        }>("/auth/login", {
          method: "POST",
          body: JSON.stringify({
            email,
            password,
            recaptchaToken,
          }),
        });
        localStorage.setItem("plantihome_token", r.access_token);
        onLogin(r.usuario, r.access_token);
        limpiarFormulario();
        onClose();
      }
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "No se pudo completar la operación",
      );
      if (modo === "login") {
        setRecaptchaToken("");
        setReiniciarRecaptcha((v) => v + 1);
      }
    } finally {
      setCargando(false);
    }
  }
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 p-4">
      <div className="flex min-h-full items-center justify-center">
        <form
          onSubmit={enviar}
          className="my-4 max-h-[calc(100dvh-2rem)] w-full max-w-md space-y-3 overflow-y-auto overscroll-contain rounded-2xl bg-white p-5 shadow-xl sm:p-6"
        >
          <div className="flex justify-between">
            <h2 className="text-xl font-bold text-emerald-900">
              {modo === "login"
                ? "Iniciar sesión"
                : modo === "registro"
                  ? "Crear cuenta"
                  : "Recuperar contraseña"}
            </h2>
            <button type="button" onClick={cerrarFormulario}>
              ✕
            </button>
          </div>
          {modo === "registro" && (
            <>
              <label className="block text-sm">
                Nombre
                <input
                  className="mt-1 w-full rounded-lg border p-2"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                  minLength={2}
                />
              </label>
              <label className="block text-sm">
                Apellidos
                <input
                  className="mt-1 w-full rounded-lg border p-2"
                  value={apellidos}
                  onChange={(e) => setApellidos(e.target.value)}
                  required
                  minLength={2}
                />
              </label>
              <label className="block text-sm">
                Nombre de usuario
                <input
                  className="mt-1 w-full rounded-lg border p-2"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  minLength={3}
                />
              </label>
              <label className="block text-sm">
                Teléfono
                <input
                  className="mt-1 w-full rounded-lg border p-2"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                />
              </label>
              <label className="block text-sm">
                Dirección
                <input
                  className="mt-1 w-full rounded-lg border p-2"
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                />
              </label>
            </>
          )}
          <label className="block text-sm">
            Correo
            <input
              type="email"
              className="mt-1 w-full rounded-lg border p-2"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          {modo !== "recuperar" && (
            <>
              <label className="block text-sm">
                {modo === "restablecer" ? "Nueva contraseña" : "Contraseña"}
                <div className="relative mt-1">
                  <input
                    type={mostrarPassword ? "text" : "password"}
                    className="w-full rounded-lg border p-2 pr-16"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarPassword((v) => !v)}
                    className="absolute inset-y-0 right-2 text-xs font-semibold text-emerald-700"
                    aria-label={
                      mostrarPassword
                        ? "Ocultar contraseña"
                        : "Mostrar contraseña"
                    }
                  >
                    {mostrarPassword ? "Ocultar" : "👁 Ver"}
                  </button>
                </div>
              </label>
              {modo === "registro" && (
                <label className="block text-sm">
                  Confirmar contraseña
                  <div className="relative mt-1">
                    <input
                      type={mostrarConfirmacion ? "text" : "password"}
                      className="w-full rounded-lg border p-2 pr-16"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarConfirmacion((v) => !v)}
                      className="absolute inset-y-0 right-2 text-xs font-semibold text-emerald-700"
                    >
                      {mostrarConfirmacion ? "Ocultar" : "👁 Ver"}
                    </button>
                  </div>
                </label>
              )}
            </>
          )}
          {modo === "restablecer" && (
            <label className="block text-sm">
              Token de recuperación
              <input
                className="mt-1 w-full rounded-lg border p-2"
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                required
              />
            </label>
          )}
          {modo === "registro" && (
            <p className="text-xs">
              Fortaleza:{" "}
              <b
                className={
                  fortaleza === "Fuerte"
                    ? "text-emerald-700"
                    : fortaleza === "Intermedia"
                      ? "text-amber-700"
                      : "text-red-700"
                }
              >
                {fortaleza}
              </b>
              <span className="block text-slate-500">
                Usa al menos 8 caracteres y combina mayúsculas, minúsculas,
                números y símbolos.
              </span>
            </p>
          )}
          {modo === "login" && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
              <p className="mb-2 text-sm font-medium">
                Verificación de seguridad
              </p>
              <GoogleRecaptcha
                key={`${open}-${reiniciarRecaptcha}`}
                onToken={setRecaptchaToken}
                reiniciar={reiniciarRecaptcha}
              />
              <p className="mt-1 text-xs text-slate-500">
                Este sitio está protegido por Google reCAPTCHA.
              </p>
            </div>
          )}
          {error && (
            <p className="rounded bg-red-50 p-2 text-sm text-red-700">
              {error}
            </p>
          )}
          {mensaje && (
            <p className="rounded bg-emerald-50 p-2 text-sm text-emerald-700">
              {mensaje}
            </p>
          )}
          <button
            disabled={cargando}
            className="w-full rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white disabled:opacity-50"
          >
            {cargando
              ? "Procesando..."
              : modo === "login"
                ? "Ingresar"
                : modo === "registro"
                  ? "Registrarme"
                  : modo === "restablecer"
                    ? "Cambiar contraseña"
                    : "Enviar solicitud"}
          </button>
          <div className="flex flex-wrap justify-between gap-2 text-xs text-emerald-800">
            <button
              type="button"
              onClick={() => {
                setModo("login");
                setPassword("");
                setConfirmPassword("");
                setRecaptchaToken("");
                setReiniciarRecaptcha((v) => v + 1);
                setResetToken("");
                setError("");
                setMensaje("");
              }}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setModo("registro");
                setPassword("");
                setConfirmPassword("");
                setRecaptchaToken("");
                setReiniciarRecaptcha((v) => v + 1);
                setResetToken("");
                setError("");
                setMensaje("");
              }}
            >
              Crear cuenta
            </button>
            <button
              type="button"
              onClick={() => {
                setModo("recuperar");
                setPassword("");
                setConfirmPassword("");
                setRecaptchaToken("");
                setReiniciarRecaptcha((v) => v + 1);
                setResetToken("");
                setError("");
                setMensaje("");
              }}
            >
              Olvidé mi contraseña
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
