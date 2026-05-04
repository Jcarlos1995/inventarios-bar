import { useState } from 'react';
import { searchDesignSkills } from '../../services/designSkillsService';

const SUGGESTIONS = [
  'Cómo elegir la paleta de colores para una sala',
  'Iluminación para espacios pequeños',
  'Estilo escandinavo: principios básicos',
  'Cómo distribuir muebles en una habitación',
  'Tendencias de diseño de interiores 2024',
];

export function DesignSkillsPage() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (searchQuery) => {
    const q = (searchQuery ?? query).trim();
    if (!q) return;

    setLoading(true);
    setError('');
    setResult('');

    try {
      const data = await searchDesignSkills(q);
      setResult(data.result);
    } catch (err) {
      setError(err.response?.data?.error ?? 'Error al consultar. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestion = (s) => {
    setQuery(s);
    handleSearch(s);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Diseño de Interiores</h1>
        <p className="mt-1 text-sm text-gray-500">
          Consulta habilidades y consejos de diseño de interiores con IA
        </p>
      </div>

      {/* Search box */}
      <div className="rounded-lg bg-white p-6 shadow">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          ¿Qué quieres aprender sobre diseño de interiores?
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Ej: cómo elegir colores para una sala pequeña..."
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
          <button
            onClick={() => handleSearch()}
            disabled={loading || !query.trim()}
            className="rounded-lg bg-amber-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Buscando...' : 'Buscar'}
          </button>
        </div>

        {/* Suggestions */}
        <div className="mt-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => handleSuggestion(s)}
              disabled={loading}
              className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs text-gray-600 transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="rounded-lg bg-white p-6 shadow">
          <div className="animate-pulse space-y-3">
            <div className="h-4 w-3/4 rounded bg-gray-200" />
            <div className="h-4 rounded bg-gray-200" />
            <div className="h-4 w-5/6 rounded bg-gray-200" />
            <div className="h-4 rounded bg-gray-200" />
            <div className="h-4 w-2/3 rounded bg-gray-200" />
          </div>
        </div>
      )}

      {/* Result */}
      {result && !loading && (
        <div className="rounded-lg bg-white p-6 shadow">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-amber-600">
            Resultado
          </h2>
          <div className="prose prose-sm max-w-none text-gray-700">
            {result.split('\n').map((line, i) => {
              if (!line.trim()) return <br key={i} />;
              if (line.startsWith('# '))
                return <h3 key={i} className="text-base font-bold text-gray-900">{line.slice(2)}</h3>;
              if (line.startsWith('## '))
                return <h4 key={i} className="text-sm font-semibold text-gray-800">{line.slice(3)}</h4>;
              if (line.match(/^[0-9]+\./))
                return <p key={i} className="ml-4 text-sm">{line}</p>;
              if (line.startsWith('- ') || line.startsWith('* '))
                return <p key={i} className="ml-4 text-sm">• {line.slice(2)}</p>;
              if (line.startsWith('**') && line.endsWith('**'))
                return <p key={i} className="font-semibold text-gray-900">{line.slice(2, -2)}</p>;
              return <p key={i} className="text-sm">{line}</p>;
            })}
          </div>
        </div>
      )}
    </div>
  );
}
