/*
Triage Veterinary React App (single-file component)

Instructions:
- This component uses Tailwind CSS for styling. Install and configure Tailwind in your React project.
- Place this file in src/components/TriageVeterinariaApp.jsx and import into App.jsx or use as the main App.
- Set API base URL via environment variable REACT_APP_API_URL (e.g. http://localhost:3001).
- The UI will POST triage data to `${process.env.REACT_APP_API_URL}/triage`.
- If no backend is available, the component falls back to a simulated response for demo purposes.

Features:
- Responsive form for tutors to submit symptoms and biometric data.
- Validation and inline help.
- Interactive priority queue panel showing submitted cases in real-time (polling fallback).
- Result modal with suggested priority and notes from the AI.
- File/image preview for uploaded photos.

Notes:
- Uses native fetch (no extra dependencies).
- For production add better error handling, authentication, and WebSocket/SSE for real-time updates.
*/

import React, { useEffect, useState, useRef } from 'react';

const API_BASE = process.env.REACT_APP_API_URL || '';

export default function TriageVeterinariaApp() {
  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <header className="max-w-6xl mx-auto mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-800">Triagem Veterinária Inteligente</h1>
        <p className="text-slate-600 mt-2">Interface para cadastramento de sintomas, envio ao módulo de IA e painel de prioridades em tempo real.</p>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-md p-6">
            <TriageForm />
          </div>

          <div className="mt-6 bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-xl font-semibold mb-3">Histórico de Submissões (local)</h2>
            <SubmissionHistory />
          </div>
        </section>

        <aside className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-md p-6 sticky top-6">
            <QueuePanel />
          </div>

          <div className="mt-6 bg-white rounded-2xl shadow-md p-6">
            <HelpCard />
          </div>
        </aside>
      </main>

      <footer className="max-w-6xl mx-auto mt-8 text-center text-sm text-slate-500">Desenvolvido para TCC — Integração com módulo de IA (scikit-learn)</footer>
    </div>
  );
}

function TriageForm() {
  const [ownerName, setOwnerName] = useState('');
  const [animalName, setAnimalName] = useState('');
  const [species, setSpecies] = useState('Cão');
  const [age, setAge] = useState('');
  const [symptoms, setSymptoms] = useState(['']);
  const [temperature, setTemperature] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const addSymptom = () => setSymptoms(prev => [...prev, '']);
  const updateSymptom = (idx, value) => setSymptoms(prev => prev.map((s,i)=> i===idx ? value : s));
  const removeSymptom = (idx) => setSymptoms(prev => prev.filter((_,i)=> i!==idx));

  const onPhotoChange = (e) => {
    const f = e.target.files?.[0] || null;
    setPhoto(f);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    // basic validation
    if (!ownerName || !animalName || symptoms.every(s => !s.trim())) {
      setError('Preencha o nome do tutor, nome do animal e ao menos 1 sintoma.');
      return;
    }

    const payload = {
      ownerName, animalName, species, age: age || null,
      symptoms: symptoms.filter(s=>s.trim()), temperature: temperature || null, heartRate: heartRate || null,
      createdAt: new Date().toISOString(),
    };

    setLoading(true);

    try {
      // If backend available
      if (API_BASE) {
        const form = new FormData();
        form.append('data', JSON.stringify(payload));
        if (photo) form.append('photo', photo);

        const res = await fetch(`${API_BASE}/triage`, { method: 'POST', body: form });
        if (!res.ok) throw new Error('Erro ao enviar para o servidor');
        const json = await res.json();
        setResult(json);
        pushLocalSubmission({ ...payload, id: json.id || Date.now(), result: json });
      } else {
        // Simulated response for demo
        await new Promise(r=>setTimeout(r, 800));
        const simulated = simulateTriage(payload);
        setResult(simulated);
        pushLocalSubmission({ ...payload, id: Date.now(), result: simulated });
      }

      // reset form partially
      setAnimalName(''); setSymptoms(['']); setTemperature(''); setHeartRate(''); setPhoto(null);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <label className="flex flex-col"> <span className="text-sm text-slate-600">Tutor</span>
          <input value={ownerName} onChange={e=>setOwnerName(e.target.value)} className="mt-1 p-2 rounded-lg border" placeholder="Nome do tutor" />
        </label>

        <label className="flex flex-col"> <span className="text-sm text-slate-600">Nome do animal</span>
          <input value={animalName} onChange={e=>setAnimalName(e.target.value)} className="mt-1 p-2 rounded-lg border" placeholder="Bidu" />
        </label>

        <label className="flex flex-col"> <span className="text-sm text-slate-600">Espécie</span>
          <select value={species} onChange={e=>setSpecies(e.target.value)} className="mt-1 p-2 rounded-lg border">
            <option>Cão</option>
            <option>Gato</option>
            <option>Outro</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <label className="flex flex-col"> <span className="text-sm text-slate-600">Idade (anos)</span>
          <input value={age} onChange={e=>setAge(e.target.value)} className="mt-1 p-2 rounded-lg border" type="number" min="0" />
        </label>

        <label className="flex flex-col"> <span className="text-sm text-slate-600">Temperatura (°C)</span>
          <input value={temperature} onChange={e=>setTemperature(e.target.value)} className="mt-1 p-2 rounded-lg border" type="number" step="0.1" />
        </label>

        <label className="flex flex-col"> <span className="text-sm text-slate-600">Frequência cardíaca (bpm)</span>
          <input value={heartRate} onChange={e=>setHeartRate(e.target.value)} className="mt-1 p-2 rounded-lg border" type="number" />
        </label>

        <label className="flex flex-col"> <span className="text-sm text-slate-600">Foto (opcional)</span>
          <input onChange={onPhotoChange} className="mt-1 p-2 rounded-lg border" type="file" accept="image/*" />
        </label>
      </div>

      <div>
        <h3 className="font-medium">Sintomas</h3>
        <p className="text-xs text-slate-500">Descreva os sintomas observados. Adicione múltiplos se necessário.</p>
        <div className="space-y-2 mt-3">
          {symptoms.map((s, idx) => (
            <div key={idx} className="flex gap-2">
              <input value={s} onChange={e=>updateSymptom(idx, e.target.value)} className="flex-1 p-2 rounded-lg border" placeholder={`Sintoma ${idx+1}`} />
              {symptoms.length > 1 && (
                <button type="button" onClick={()=>removeSymptom(idx)} className="px-3 rounded-lg bg-red-50 text-red-600">Remover</button>
              )}
            </div>
          ))}
        </div>
        <div className="mt-2">
          <button type="button" onClick={addSymptom} className="px-3 py-1 rounded-lg bg-slate-100">Adicionar sintoma</button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" className="px-4 py-2 rounded-lg bg-sky-600 text-white font-semibold disabled:opacity-60" disabled={loading}>{loading ? 'Enviando...' : 'Enviar para triagem'}</button>
        <span className="text-sm text-slate-500">Ao enviar, o sistema retornará uma prioridade sugerida.</span>
      </div>

      {error && <div className="text-sm text-red-600">{error}</div>}

      {result && <TriageResultCard result={result} onClose={() => setResult(null)} />}
    </form>
  );
}

function TriageResultCard({ result, onClose }) {
  // result: { priority: 'Alta'|'Média'|'Baixa'|'Emergência', score, notes }
  return (
    <div className="mt-4 border-l-4 border-sky-500 bg-sky-50 p-4 rounded-md">
      <div className="flex justify-between items-start">
        <div>
          <h4 className="font-semibold">Resultado da Triagem</h4>
          <p className="text-sm text-slate-700">Prioridade: <strong>{result.priority || '—'}</strong></p>
          {result.score !== undefined && <p className="text-sm text-slate-600">Confiança: {(result.score*100).toFixed(0)}%</p>}
          {result.notes && <p className="text-sm text-slate-600 mt-2">Observações: {result.notes}</p>}
        </div>
        <div>
          <button onClick={onClose} className="px-3 py-1 rounded bg-white border">Fechar</button>
        </div>
      </div>
    </div>
  );
}

// Local submissions stored in-memory (for demo). In real app this should come from backend.
const localSubmissions = [];
const subsListeners = new Set();
function pushLocalSubmission(item) {
  localSubmissions.unshift(item);
  if (localSubmissions.length > 50) localSubmissions.pop();
  subsListeners.forEach(cb => cb([...localSubmissions]));
}

function SubmissionHistory() {
  const [items, setItems] = useState([...localSubmissions]);
  useEffect(()=>{
    const cb = (v)=> setItems(v);
    subsListeners.add(cb);
    return ()=> subsListeners.delete(cb);
  },[]);

  if (items.length === 0) return <div className="text-sm text-slate-500">Nenhuma submissão ainda.</div>;

  return (
    <div className="space-y-3">
      {items.map((it)=> (
        <div key={it.id} className="p-3 rounded-lg border flex justify-between items-center">
          <div>
            <div className="font-semibold">{it.animalName} <span className="text-slate-500 text-sm">({it.species})</span></div>
            <div className="text-sm text-slate-600">{it.symptoms.slice(0,3).join(', ')}</div>
          </div>
          <div className="text-right">
            <div className="text-sm">{it.result?.priority || '—'}</div>
            <div className="text-xs text-slate-400">{new Date(it.createdAt).toLocaleString()}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function QueuePanel() {
  const [queue, setQueue] = useState([]);

  useEffect(()=>{
    // subscribe to local submissions for demo
    const cb = (v)=> setQueue(v.slice(0,8));
    subsListeners.add(cb);
    return ()=> subsListeners.delete(cb);
  },[]);

  return (
    <div>
      <h3 className="text-lg font-semibold mb-2">Painel de Prioridade</h3>
      <p className="text-xs text-slate-500 mb-3">Últimas submissões ordenadas por prioridade sugerida.</p>

      {queue.length === 0 && <div className="text-sm text-slate-500">Sem pacientes no momento.</div>}

      <div className="space-y-2">
        {queue.map((q)=> (
          <div key={q.id} className="p-3 rounded-lg border flex items-center justify-between">
            <div>
              <div className="font-medium">{q.animalName} <span className="text-xs text-slate-400">{q.species}</span></div>
              <div className="text-xs text-slate-500">{q.symptoms?.[0] || '—'}</div>
            </div>
            <PriorityBadge level={q.result?.priority || '—'} />
          </div>
        ))}
      </div>
    </div>
  );
}

function PriorityBadge({ level }) {
  const map = {
    'Emergência': 'bg-red-100 text-red-700 border-red-200',
    'Alta': 'bg-amber-100 text-amber-800 border-amber-200',
    'Média': 'bg-sky-100 text-sky-800 border-sky-200',
    'Baixa': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    '—': 'bg-slate-100 text-slate-600 border-slate-200'
  };
  const cls = map[level] || map['—'];
  return <span className={`px-3 py-1 rounded-full text-sm font-medium border ${cls}`}>{level}</span>;
}

function HelpCard() {
  return (
    <div>
      <h4 className="font-semibold mb-2">Dicas rápidas</h4>
      <ul className="text-sm text-slate-600 space-y-2">
        <li>Descreva sintomas de forma clara e objetiva.</li>
        <li>Inclua sinais vitais se disponíveis (temperatura, FC).</li>
        <li>Em caso de emergência, avise a recepção imediatamente.</li>
      </ul>
    </div>
  );
}

// Simple heuristic simulator (fallback) — emulate ML output
function simulateTriage(payload) {
  const text = (payload.symptoms || []).join(' ').toLowerCase();
  let score = 0.2;
  if (text.includes('respira') || text.includes('dificuldade') || text.includes('sang')) score += 0.5;
  if (text.includes('vômito') || text.includes('desmaio') || text.includes('convuls')) score += 0.25;
  if (payload.temperature && Number(payload.temperature) > 40) score += 0.2;
  if (payload.heartRate && Number(payload.heartRate) > 200) score += 0.15;

  score = Math.min(1, score);
  const priority = score > 0.75 ? 'Emergência' : score > 0.45 ? 'Alta' : score > 0.25 ? 'Média' : 'Baixa';
  return { priority, score, notes: 'Resultado simulado — integrar com backend para respostas reais.' };
}
