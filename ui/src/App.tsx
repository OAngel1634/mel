import { useCallback, useEffect, useRef, useState } from 'react';

interface WatchedRoot {
  id: string;
  path: string;
  label: string;
  kind: 'LIBRARY' | 'DEVICE';
}

declare global {
  interface Window {
    melApi?: {
      selectFolder: () => Promise<string | null>;
    };
  }
}

function inferRootFromPath(folderPath: string): WatchedRoot {
  const parts = folderPath.split(/[/\\]/).filter(Boolean);
  const label = parts[parts.length - 1] ?? folderPath;
  return {
    id: crypto.randomUUID(),
    path: folderPath,
    label,
    kind: 'LIBRARY',
  };
}

export default function App() {
  // Fuente de verdad provisional en RAM; luego vendrá de GET /api/watched-roots (SQLite)
  const [roots, setRoots] = useState<WatchedRoot[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const isPickingRef = useRef(false);

  const handleAddFolder = useCallback(async () => {
    if (isPickingRef.current) return;
    setErrorMsg(null);

    if (!window.melApi?.selectFolder) {
      setErrorMsg('Abre Mel desde Electron para usar el selector nativo de carpetas.');
      return;
    }

    isPickingRef.current = true;
    try {
      const selectedPath = await window.melApi.selectFolder();
      if (!selectedPath) return;

      setRoots((prev) => {
        const exists = prev.some(
          (item) => item.path.toLowerCase() === selectedPath.toLowerCase()
        );
        if (exists) {
          setErrorMsg(`La carpeta "${selectedPath}" ya está registrada.`);
          return prev;
        }
        return [...prev, inferRootFromPath(selectedPath)];
      });
    } finally {
      isPickingRef.current = false;
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (isTyping || event.repeat) return;

      const hasModifier = event.ctrlKey || event.metaKey;
      if (hasModifier && !event.altKey && event.key.toLowerCase() === 'o') {
        event.preventDefault();
        void handleAddFolder();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAddFolder]);

  // Estado 1: 0 carpetas -> pantalla obligatoria de bienvenida
  if (roots.length === 0) {
    return (
      <main style={{ padding: 32, maxWidth: 640 }}>
        <p style={{ opacity: 0.7, fontSize: 12 }}>CONFIGURACIÓN INICIAL</p>
        <h1 style={{ marginTop: 8 }}>Selecciona tu primera carpeta de música</h1>
        <p style={{ marginTop: 12, lineHeight: 1.5, opacity: 0.85 }}>
          Mel necesita al menos una carpeta raíz para empezar. No se modificarán tus
          archivos originales.
        </p>

        <button
          type="button"
          onClick={() => void handleAddFolder()}
          style={{ marginTop: 24, padding: '10px 18px', cursor: 'pointer' }}
        >
          Elegir carpeta
        </button>

        {errorMsg && (
          <p role="alert" style={{ marginTop: 14, color: '#ff455b' }}>
            {errorMsg}
          </p>
        )}
      </main>
    );
  }

  // Estado 2: 1 o más carpetas -> vista principal con botón y atajo Ctrl+O
  return (
    <main style={{ padding: 32, maxWidth: 820 }}>
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div>
          <h1>Carpetas vigiladas ({roots.length})</h1>
          <p style={{ opacity: 0.75, fontSize: 13 }}>
            Atajo rápido: presiona <strong>Ctrl + O</strong> para agregar otra carpeta.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleAddFolder()}
          style={{ padding: '10px 16px', cursor: 'pointer' }}
        >
          + Agregar carpeta (Ctrl+O)
        </button>
      </header>

      {errorMsg && (
        <p role="alert" style={{ marginTop: 14, color: '#ff455b' }}>
          {errorMsg}
        </p>
      )}

      <ul style={{ marginTop: 24, display: 'grid', gap: 10, listStyle: 'none' }}>
        {roots.map((root) => (
          <li
            key={root.id}
            style={{
              padding: '12px 16px',
              border: '1px solid rgba(226, 241, 248, 0.2)',
              borderRadius: 8,
            }}
          >
            <strong>{root.label}</strong> · <span>{root.kind}</span>
            <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>
              {root.path}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}