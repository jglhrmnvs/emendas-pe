"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, BarChart, Bar, Cell,
} from "recharts";

const MUNICIPIOS_ORDEM = [
  "Petrolina", "Ouricuri", "Araripina", "Serra Talhada", "Garanhuns",
  "Águas Belas", "Salgueiro", "Arcoverde", "Custódia", "Exu",
  "Afogados da Ingazeira", "Cabrobó", "Trindade", "Bodocó", "Buíque",
  "Bom Conselho", "Floresta", "Sertânia", "São José do Belmonte", "Cedro",
  "Santa Maria da Boa Vista", "Tabira", "Verdejante", "Serrita", "Pedra",
  "Lagoa Grande", "Flores", "Itaíba", "Afrânio", "Triunfo", "Calumbi",
  "São José do Egito", "Dormentes", "Santa Cruz da Baixa Verde", "Brejinho",
  "Tupanatinga", "Santa Cruz", "Correntes", "Moreilândia", "Orocó",
  "Santa Filomena", "Mirandiba", "Palmeirina",
];

const PALETA_SERIE = [
  "#FF6A13", "#1A1A1A", "#FF9A5C", "#4D4D4D", "#D9560A",
  "#808080", "#FFB985", "#000000", "#FF8A42",
];

function formatarMoeda(valor) {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return "—";
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

function normalizarFederal(l) {
  return {
    codigo: l.cod,
    ano: l.ano,
    tipo: l.tipo || "Não informado",
    autor: l.autor || "Não informado",
    municipio: l.mun_original,
    valorEmpenhado: l.vemp ?? 0,
    valorPago: l.vpago ?? 0,
    confianca: null,
  };
}

function normalizarEstadual(l) {
  return {
    codigo: l.s,
    ano: l.ex,
    tipo: l.tipo || "Não informado",
    autor: l.autor || "Não identificado",
    municipio: l.mun_original,
    valorEmpenhado: l.vemp ?? 0,
    valorPago: l.vpago ?? 0,
    confianca: l.conf,
    fontes: l.f || [],
    ploa: l.ploa || null,
  };
}

// Mesma lógica de construção de links do projeto original hermesalvesbr/emendas.
// Federal tem página de detalhe por código; estadual não tem página individual --
// aponta para o painel/dataset de origem e, quando disponível, a proposição na ALEPE.
const URLS_FONTE_ESTADUAL = {
  ckan: "https://dados.pe.gov.br/dataset/emendasparlamentaresestaduais",
  painelAtual: "https://transparencia.pe.gov.br/gestao-estadual/emendas-parlamentares/emendas-parlamentares-estaduais/painel-emendas-parlamentares-estaduais/",
  painelHistorico: "https://transparencia.pe.gov.br/painel-historico-de-emendas-parlamentares-estaduais/",
};

function linksFonte(l, fonte) {
  if (fonte === "federal") {
    if (!l.codigo) return [];
    return [["Portal da Transparência", `https://portaldatransparencia.gov.br/emendas/detalhe?codigoEmenda=${encodeURIComponent(l.codigo)}`]];
  }
  const links = [];
  if ((l.fontes || []).includes("ckan")) links.push(["Dataset CKAN", URLS_FONTE_ESTADUAL.ckan]);
  if ((l.fontes || []).includes("pentaho")) {
    links.push(["Painel ALEPE", l.ano >= 2026 ? URLS_FONTE_ESTADUAL.painelAtual : URLS_FONTE_ESTADUAL.painelHistorico]);
  }
  if (l.ploa) {
    const [numero, ano] = l.ploa.split("/");
    links.push([`PLOA ${l.ploa}`, `https://proposicoes.alepe.pe.gov.br/proposicoes/detalhes?tipo=projeto&numero=${encodeURIComponent(numero)}&ano=${encodeURIComponent(ano)}`]);
  }
  return links;
}

export default function Dashboard() {
  const [fonte, setFonte] = useState("federal");
  const [dadosFederal, setDadosFederal] = useState(null);
  const [dadosEstadual, setDadosEstadual] = useState(null);
  const [carregando, setCarregando] = useState(true);

  const [filtroMunicipios, setFiltroMunicipios] = useState([]);
  const [filtroAnos, setFiltroAnos] = useState([2023, 2024, 2025, 2026]);
  const [filtroTipo, setFiltroTipo] = useState("Todos");
  const [buscaAutor, setBuscaAutor] = useState("");
  const [pagina, setPagina] = useState(1);
  const LINHAS_POR_PAGINA = 15;

  useEffect(() => {
    // Em export estático com basePath (GitHub Pages de projeto), fetch de caminhos
    // absolutos como "/data/..." NÃO recebe o prefixo automaticamente -- só next/link
    // e next/image fazem isso. Por isso prefixamos manualmente aqui.
    const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
    Promise.all([
      fetch(`${base}/data/federal.json`).then((r) => r.json()),
      fetch(`${base}/data/estadual.json`).then((r) => r.json()),
    ]).then(([fed, est]) => {
      setDadosFederal(fed);
      setDadosEstadual(est);
      setCarregando(false);
    });
  }, []);

  const linhas = useMemo(() => {
    if (!dadosFederal || !dadosEstadual) return [];
    return fonte === "federal"
      ? dadosFederal.linhas.map(normalizarFederal)
      : dadosEstadual.linhas.map(normalizarEstadual);
  }, [fonte, dadosFederal, dadosEstadual]);

  const tipos = useMemo(() => {
    const s = new Set(linhas.map((l) => l.tipo));
    return ["Todos", ...Array.from(s).sort()];
  }, [linhas]);

  const filtradas = useMemo(() => {
    return linhas.filter((l) => {
      if (filtroMunicipios.length && !filtroMunicipios.includes(l.municipio)) return false;
      if (l.ano && !filtroAnos.includes(l.ano)) return false;
      if (filtroTipo !== "Todos" && l.tipo !== filtroTipo) return false;
      if (buscaAutor && !l.autor.toLowerCase().includes(buscaAutor.toLowerCase())) return false;
      return true;
    });
  }, [linhas, filtroMunicipios, filtroAnos, filtroTipo, buscaAutor]);

  const resumo = useMemo(() => {
    const totalEmpenhado = filtradas.reduce((s, l) => s + l.valorEmpenhado, 0);
    const totalPago = filtradas.reduce((s, l) => s + l.valorPago, 0);
    const porMunicipio = {};
    filtradas.forEach((l) => { porMunicipio[l.municipio] = (porMunicipio[l.municipio] || 0) + l.valorEmpenhado; });
    const lider = Object.entries(porMunicipio).sort((a, b) => b[1] - a[1])[0];
    return {
      totalRegistros: filtradas.length,
      totalEmpenhado,
      totalPago,
      lider: lider ? lider[0] : "—",
    };
  }, [filtradas]);

  const dadosRanking = useMemo(() => {
    const porMunicipio = {};
    filtradas.forEach((l) => { porMunicipio[l.municipio] = (porMunicipio[l.municipio] || 0) + l.valorEmpenhado; });
    return Object.entries(porMunicipio)
      .map(([municipio, valor]) => ({ municipio, valor }))
      .sort((a, b) => b.valor - a.valor);
  }, [filtradas]);

  const dadosFluxo = useMemo(() => {
    const top = dadosRanking.slice(0, 7).map((d) => d.municipio);
    const outros = dadosRanking.slice(7).map((d) => d.municipio);
    const porAno = {};
    filtradas.forEach((l) => {
      if (!l.ano) return;
      const chave = top.includes(l.municipio) ? l.municipio : (outros.length ? "Outros municípios" : null);
      if (!chave) return;
      porAno[l.ano] = porAno[l.ano] || { ano: l.ano };
      porAno[l.ano][chave] = (porAno[l.ano][chave] || 0) + l.valorEmpenhado;
    });
    const series = [...top, ...(outros.length ? ["Outros municípios"] : [])];
    return { dados: Object.values(porAno).sort((a, b) => a.ano - b.ano), series };
  }, [filtradas, dadosRanking]);

  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / LINHAS_POR_PAGINA));
  const linhasPagina = filtradas.slice((pagina - 1) * LINHAS_POR_PAGINA, pagina * LINHAS_POR_PAGINA);

  function alternarMunicipio(m) {
    setPagina(1);
    setFiltroMunicipios((atual) => (atual.includes(m) ? atual.filter((x) => x !== m) : [...atual, m]));
  }
  function alternarAno(a) {
    setPagina(1);
    setFiltroAnos((atual) => (atual.includes(a) ? atual.filter((x) => x !== a) : [...atual, a]));
  }
  function mudarFonte(novaFonte) {
    setFonte(novaFonte);
    setPagina(1);
    setFiltroTipo("Todos");
  }

  return (
    <main className="min-h-screen bg-paper text-ink">
      <header className="border-b border-line px-6 py-8 md:px-12">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-rio">
          Registro público · Emendas parlamentares
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-ink md:text-4xl">
          43 municípios do interior de Pernambuco
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink/70 md:text-base">
          Recursos empenhados via emenda parlamentar, 2023–2026. Origem (parlamentar/comissão),
          destino e valores.
        </p>

        <div className="mt-4 inline-flex overflow-hidden rounded border border-line">
          <button
            onClick={() => mudarFonte("federal")}
            className={`px-4 py-2 text-sm font-medium transition-colors ${fonte === "federal" ? "bg-rio-deep text-paper" : "bg-transparent text-ink/70"}`}
          >
            Federais
          </button>
          <button
            onClick={() => mudarFonte("estadual")}
            className={`px-4 py-2 text-sm font-medium transition-colors ${fonte === "estadual" ? "bg-argila-dark text-paper" : "bg-transparent text-ink/70"}`}
          >
            Estaduais
          </button>
        </div>
      </header>

      <div className="border-b border-line bg-rio-light/10 px-6 py-3 text-xs text-ink/60 md:px-12">
        Base de dados: reaproveitada e filtrada a partir do projeto{" "}
        <a href="https://github.com/hermesalvesbr/emendas" target="_blank" rel="noreferrer" className="underline decoration-dotted">
          hermesalvesbr/emendas
        </a>
        {" "}(CGU/Portal da Transparência e painéis estaduais da ALEPE/SCGE-PE).
        {fonte === "estadual" && " Autoria estadual tem nível de confiança variável (alta/média/nula) — ver coluna \"Confiança\" na tabela."}
      </div>

      {carregando ? (
        <div className="px-6 py-16 text-center text-ink/60 md:px-12">Carregando registros…</div>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-px border-b border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            <CardResumo rotulo="Emendas no filtro" valor={resumo.totalRegistros.toLocaleString("pt-BR")} />
            <CardResumo rotulo="Valor empenhado" valor={formatarMoeda(resumo.totalEmpenhado)} />
            <CardResumo rotulo="Valor pago" valor={formatarMoeda(resumo.totalPago)} />
            <CardResumo rotulo="Município líder" valor={resumo.lider} />
          </section>

          <section className="border-b border-line px-6 py-6 md:px-12">
            <div className="flex flex-wrap items-start gap-8">
              <div>
                <p className="mb-2 font-mono text-xs uppercase tracking-wider text-ink/50">Município</p>
                <div className="flex max-w-2xl flex-wrap gap-2">
                  {MUNICIPIOS_ORDEM.map((m) => (
                    <button
                      key={m}
                      onClick={() => alternarMunicipio(m)}
                      className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                        filtroMunicipios.includes(m)
                          ? "border-rio bg-rio text-paper"
                          : "border-line bg-transparent text-ink/70 hover:border-rio/50"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 font-mono text-xs uppercase tracking-wider text-ink/50">Ano</p>
                <div className="flex gap-2">
                  {[2023, 2024, 2025, 2026].map((a) => (
                    <button
                      key={a}
                      onClick={() => alternarAno(a)}
                      className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                        filtroAnos.includes(a) ? "border-argila-dark bg-argila text-paper" : "border-line bg-transparent text-ink/70 hover:border-argila/50"
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 font-mono text-xs uppercase tracking-wider text-ink/50">Tipo de emenda</p>
                <select
                  value={filtroTipo}
                  onChange={(e) => { setFiltroTipo(e.target.value); setPagina(1); }}
                  className="max-w-[220px] rounded border border-line bg-paper px-3 py-1.5 text-sm"
                >
                  {tipos.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <p className="mb-2 font-mono text-xs uppercase tracking-wider text-ink/50">Origem (autor)</p>
                <input
                  type="text"
                  value={buscaAutor}
                  onChange={(e) => { setBuscaAutor(e.target.value); setPagina(1); }}
                  placeholder="Buscar parlamentar…"
                  className="w-56 rounded border border-line bg-paper px-3 py-1.5 text-sm placeholder:text-ink/40"
                />
              </div>
            </div>
          </section>

          <section className="border-b border-line px-6 py-8 md:px-12">
            <h2 className="font-display text-lg font-bold uppercase tracking-tight text-ink">Fluxo de recursos por ano</h2>
            <p className="mb-4 text-xs text-ink/50">Valor empenhado por município ao longo dos exercícios.</p>
            <div className="river-track h-72 w-full md:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dadosFluxo.dados} margin={{ left: 8, right: 16, top: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" vertical={false} />
                  <XAxis dataKey="ano" stroke="#1A1A1A" fontSize={12} tickLine={false} />
                  <YAxis stroke="#1A1A1A" fontSize={11} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} width={48} />
                  <Tooltip formatter={(v) => formatarMoeda(v)} contentStyle={{ borderRadius: 4, border: "1px solid #E5E5E5", fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  {dadosFluxo.series.map((s, i) => (
                    <Area key={s} type="monotone" dataKey={s} stackId="1" stroke={PALETA_SERIE[i % PALETA_SERIE.length]} fill={PALETA_SERIE[i % PALETA_SERIE.length]} fillOpacity={0.55} />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="border-b border-line px-6 py-8 md:px-12">
            <h2 className="font-display text-lg font-bold uppercase tracking-tight text-ink">Ranking por município</h2>
            <p className="mb-4 text-xs text-ink/50">Valor total empenhado no período filtrado.</p>
            <div className="w-full" style={{ height: Math.max(280, dadosRanking.length * 28) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dadosRanking} layout="vertical" margin={{ left: 24, right: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" horizontal={false} />
                  <XAxis type="number" tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} stroke="#1A1A1A" fontSize={11} />
                  <YAxis type="category" dataKey="municipio" width={170} stroke="#1A1A1A" fontSize={12} tickLine={false} />
                  <Tooltip formatter={(v) => formatarMoeda(v)} contentStyle={{ borderRadius: 4, border: "1px solid #E5E5E5", fontSize: 12 }} />
                  <Bar dataKey="valor" radius={[0, 3, 3, 0]}>
                    {dadosRanking.map((_, i) => <Cell key={i} fill={i === 0 ? "#FF6A13" : "#1A1A1A"} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="px-6 py-8 md:px-12">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="font-display text-lg font-bold uppercase tracking-tight text-ink">Registro de emendas</h2>
              <p className="font-mono text-xs text-ink/50">{filtradas.length.toLocaleString("pt-BR")} registro(s)</p>
            </div>
            <div className="overflow-x-auto rounded border border-line">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-rio-deep text-paper">
                    <th className="px-3 py-2 font-medium">Código</th>
                    <th className="px-3 py-2 font-medium">Ano</th>
                    <th className="px-3 py-2 font-medium">Tipo</th>
                    <th className="px-3 py-2 font-medium">Origem (autor)</th>
                    <th className="px-3 py-2 font-medium">Destino (município)</th>
                    <th className="px-3 py-2 text-right font-medium">Empenhado</th>
                    <th className="px-3 py-2 text-right font-medium">Pago</th>
                    {fonte === "estadual" && <th className="px-3 py-2 font-medium">Confiança</th>}
                    <th className="px-3 py-2 font-medium">Fonte</th>
                  </tr>
                </thead>
                <tbody>
                  {linhasPagina.map((l, i) => {
                    const links = linksFonte(l, fonte);
                    return (
                      <tr key={`${l.codigo}-${i}`} className="border-b border-line/60 odd:bg-black/[0.02]">
                        <td className="px-3 py-2 font-mono text-xs">{l.codigo}</td>
                        <td className="px-3 py-2 font-mono text-xs">{l.ano ?? "—"}</td>
                        <td className="px-3 py-2">{l.tipo}</td>
                        <td className="px-3 py-2">{l.autor}</td>
                        <td className="px-3 py-2">{l.municipio}</td>
                        <td className="px-3 py-2 text-right font-mono text-xs">{formatarMoeda(l.valorEmpenhado)}</td>
                        <td className="px-3 py-2 text-right font-mono text-xs">{formatarMoeda(l.valorPago)}</td>
                        {fonte === "estadual" && (
                          <td className="px-3 py-2 text-xs capitalize">{l.confianca || "—"}</td>
                        )}
                        <td className="px-3 py-2 text-xs">
                          {links.length === 0 && "—"}
                          {links.map(([rotulo, url], idx) => (
                            <span key={url}>
                              {idx > 0 && " · "}
                              <a href={url} target="_blank" rel="noreferrer" className="text-rio underline decoration-dotted hover:text-rio-deep">
                                {rotulo}
                              </a>
                            </span>
                          ))}
                        </td>
                      </tr>
                    );
                  })}
                  {linhasPagina.length === 0 && (
                    <tr>
                      <td colSpan={fonte === "estadual" ? 9 : 8} className="px-3 py-8 text-center text-ink/50">
                        Nenhum registro encontrado para os filtros selecionados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs">
              <button onClick={() => setPagina((p) => Math.max(1, p - 1))} disabled={pagina === 1} className="rounded border border-line px-3 py-1.5 disabled:opacity-30">Anterior</button>
              <span className="font-mono text-ink/60">Página {pagina} de {totalPaginas}</span>
              <button onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))} disabled={pagina === totalPaginas} className="rounded border border-line px-3 py-1.5 disabled:opacity-30">Próxima</button>
            </div>
          </section>
        </>
      )}

      <footer className="space-y-1 border-t border-line px-6 py-6 text-xs text-ink/50 md:px-12">
        <p>
          Dados reaproveitados do projeto{" "}
          <a href="https://github.com/hermesalvesbr/emendas" target="_blank" rel="noreferrer" className="underline decoration-dotted">
            hermesalvesbr/emendas
          </a>
          , filtrados para os 43 municípios do interior de PE.
        </p>
        <p>
          O campo "município" reflete a sede do beneficiário do recurso, não necessariamente o
          destino final do gasto. Cerca de 14% das emendas federais executadas não têm autor
          identificável em fonte pública.
        </p>
      </footer>
    </main>
  );
}

function CardResumo({ rotulo, valor }) {
  return (
    <div className="bg-paper px-6 py-6">
      <p className="font-mono text-xs uppercase tracking-wider text-ink/50">{rotulo}</p>
      <p className="mt-1 font-display text-2xl font-extrabold text-rio">{valor}</p>
    </div>
  );
}
