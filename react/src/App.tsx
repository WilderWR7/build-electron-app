import { useEffect, useState } from "react";
import { apiUrl, API_BASE_URL } from "./config/api";
import { Link } from "react-router";

type ApiResponse = unknown;

const USERS_URL = apiUrl("/users");

export default function App() {
  const [data, setData] = useState<ApiResponse>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(USERS_URL);

        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }

        const contentType = response.headers.get("content-type");

        if (contentType?.includes("application/json")) {
          const result: unknown = await response.json();
          setData(result);
        } else {
          const result = await response.text();
          setData(result);
        }
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Ocurrió un error desconocido";

        setError(message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [reloadKey]);

  return (
    <main className="min-h-screen bg-gray-100 p-4 sm:p-8">
      <div className="mx-auto max-w-5xl">
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <header className="border-b border-gray-200 p-5 sm:flex sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Resultado de la API
              </h1>

              <p className="mt-1 break-all text-sm text-gray-500">
                API local: {API_BASE_URL}
              </p>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => setReloadKey((value) => value + 1)}
              className="mt-4 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50 sm:mt-0"
            >
              {loading ? "Cargando..." : "Recargar"}
            </button>
            <Link to={"/hello"}>
              <button className="w-full mt-4">Ir</button>
            </Link>
          </header>

          <section className="p-5">
            {loading && (
              <div className="flex min-h-64 items-center justify-center">
                <p className="text-sm text-gray-500">Consultando la API...</p>
              </div>
            )}

            {!loading && error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                <p className="font-medium text-red-800">
                  No se pudo obtener la información
                </p>

                <p className="mt-1 text-sm text-red-700">{error}</p>
              </div>
            )}

            {!loading && !error && (
              <pre className="max-h-[70vh] overflow-auto rounded-xl bg-gray-950 p-4 text-sm leading-6 text-gray-100">
                {formatResponse(data)}
              </pre>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function formatResponse(data: unknown): string {
  if (data === undefined) {
    return "undefined";
  }

  if (typeof data === "string") {
    return data;
  }

  try {
    return JSON.stringify(data, null, 2);
  } catch {
    return String(data);
  }
}
