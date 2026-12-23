"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ficheiro } from "@/caminho";
import motor from "@/gerado/motor.json";
import { Icone } from "../Icone";
import { Engrenagem } from "../marca/Engrenagem";
import { ABERTURA, ANEL_FECHADO, anelDe, CAIXA_ABERTA, camada, MARGEM_CHAMADAS, PECAS_DO_MOTOR } from "./pecasDoMotor";
import "./palco.css";

const limitar = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const suave = (n: number) => { const x = limitar(n); return x * x * (3 - 2 * x); };
const pct = (n: number) => `${Math.round(n * 1e4) / 1e4}%`;
const semMovimento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const fontes = (nome: string, formato: string, largura: number) => motor.larguras.map((l) => `${ficheiro(`/img/motor/${nome}-${l}.${formato}`)} ${Math.max(8, Math.round((largura * l) / 640))}w`).join(", ");

function Imagem({ nome, x, y, w, h, tamanhos, prioridade, className, estilo }: { nome: string; x: number; y: number; w: number; h: number; tamanhos: string; prioridade?: boolean; className?: string; estilo?: CSSProperties }) {
  return (
    <picture className={className} style={{ left: pct((x / 640) * 100), top: pct((y / 800) * 100), width: pct((w / 640) * 100), height: pct((h / 800) * 100), ...estilo }}>
      <source type="image/avif" srcSet={fontes(nome, "avif", w)} sizes={tamanhos} />
      <img src={ficheiro(`/img/motor/${nome}-${motor.larguras[0]}.webp`)} srcSet={fontes(nome, "webp", w)} sizes={tamanhos} alt="" width={Math.round(w)} height={Math.round(h)} decoding="async" fetchPriority={prioridade ? "high" : "low"} />
    </picture>
  );
}

/**
 * O motor que se abre com o deslizar da página. Fechado, é uma só imagem leve; as camadas chegam depois.
 * Quem prefere menos movimento, ou usa só o teclado, abre-o com o botão ou ao chegar à lista de peças.
 */
export function PalcoMotor({ children }: { children: ReactNode }) {
  const router = useRouter();
  const raiz = useRef<HTMLElement>(null);
  const pista = useRef<HTMLDivElement>(null);
  const fixo = useRef<HTMLDivElement>(null);
  const corpo = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLOListElement>(null);
  const camadas = useRef<HTMLDivElement>(null);
  const [carregar, setCarregar] = useState(false);
  const [pronto, setPronto] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [escolhida, setEscolhida] = useState(0);
  /** Só depois de alguém apontar uma peça é que as outras se esbatem. */
  const [foco, setFoco] = useState(false);
  const comando = useRef({ pronto: false, forcado: null as number | null, acordar: () => {} });
  const aDeslizarPara = useRef<number | null>(null);

  // As camadas só entram depois de a página estar pronta a usar.
  useEffect(() => {
    const comecar = () => setCarregar(true);
    if (document.readyState !== "complete") {
      addEventListener("load", comecar, { once: true });
      return () => removeEventListener("load", comecar);
    }
    const id = setTimeout(comecar, 60);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!carregar) return;
    let vivo = true;
    const imagens = [...(camadas.current?.querySelectorAll("img") ?? [])];
    Promise.all(imagens.map((i) => i.decode())).then(
      () => { if (!vivo) return; comando.current.pronto = true; setPronto(true); comando.current.acordar(); },
      () => {}, // Sem rede para as camadas, fica a imagem do motor fechado e a lista continua a funcionar.
    );
    return () => { vivo = false; };
  }, [carregar]);

  useEffect(() => {
    const [p, f, c] = [pista.current!, fixo.current!, corpo.current!];
    const estado = comando.current;
    let k = 0, quadro = 0, antes = 0, estaAberto = false;
    let pose = { x: 0, y: 0, escala: 1 };

    const medir = () => {
      const [largura, altura] = [f.clientWidth, f.clientHeight];
      const u0 = c.offsetWidth / 640;
      const css = getComputedStyle(f);
      const topo = parseFloat(css.getPropertyValue("--livre-topo")) || 0;
      const base = parseFloat(css.getPropertyValue("--livre-base")) || 0;
      const u1 = Math.min((largura - 8) / CAIXA_ABERTA.w, (altura - topo - base) / CAIXA_ABERTA.h);
      pose = {
        x: largura / 2 - c.offsetLeft - (CAIXA_ABERTA.x + CAIXA_ABERTA.w / 2) * u1,
        y: topo + (altura - topo - base) / 2 - c.offsetTop - (CAIXA_ABERTA.y + CAIXA_ABERTA.h / 2) * u1,
        escala: u1 / u0,
      };
      c.style.setProperty("--px", String(1 / u1));
      pintar();
    };
    const pintar = () => {
      c.style.setProperty("--k", k.toFixed(4));
      c.style.transform = `translate3d(${(pose.x * k).toFixed(2)}px, ${(pose.y * k).toFixed(2)}px, 0) scale(${(1 + (pose.escala - 1) * k).toFixed(4)})`;
      const agora = k > (estaAberto ? 0.8 : 0.93);
      if (agora !== estaAberto) { estaAberto = agora; setAberto(agora); if (!agora) setFoco(false); }
    };
    const alvo = () => {
      if (!estado.pronto) return 0;
      if (estado.forcado !== null) return estado.forcado;
      if (semMovimento()) return 0;
      const caixa = p.getBoundingClientRect();
      const percurso = caixa.height - f.clientHeight;
      const topo = parseFloat(getComputedStyle(f).top) || 0;
      return percurso > 40 ? suave((limitar((topo - caixa.top) / percurso) - 0.03) / 0.6) : 0;
    };
    const passo = (t: number) => {
      const a = alvo();
      k = semMovimento() ? a : k + (a - k) * (1 - Math.exp(-Math.min(64, t - antes) / 85));
      antes = t;
      if (Math.abs(a - k) < 0.0006) k = a;
      pintar();
      quadro = k === a ? 0 : requestAnimationFrame(passo);
    };
    estado.acordar = () => { if (!quadro) { antes = performance.now(); quadro = requestAnimationFrame(passo); } };

    const observador = new ResizeObserver(() => { medir(); estado.acordar(); });
    observador.observe(f);
    addEventListener("scroll", estado.acordar, { passive: true });
    medir();
    return () => { observador.disconnect(); removeEventListener("scroll", estado.acordar); cancelAnimationFrame(quadro); quadro = 0; };
  }, []);

  const abrir = useCallback(() => {
    if (semMovimento()) {
      comando.current.forcado = 1;
      comando.current.acordar();
      return;
    }
    const [p, f] = [pista.current!, fixo.current!];
    const percurso = p.offsetHeight - f.clientHeight;
    const inicio = scrollY + p.getBoundingClientRect().top - (parseFloat(getComputedStyle(f).top) || 0);
    if (scrollY < inicio + percurso * 0.63 || scrollY > inicio + percurso) scrollTo({ top: inicio + percurso * 0.7, behavior: "smooth" });
  }, []);
  const fechar = () => { comando.current.forcado = 0; comando.current.acordar(); };

  const escolher = useCallback((i: number) => {
    setEscolhida(i);
    setFoco(true);
    const fila = lista.current;
    const item = fila?.children[i] as HTMLElement | undefined;
    if (!fila || !item || fila.scrollWidth <= fila.clientWidth + 4) return;
    aDeslizarPara.current = i;
    fila.scrollTo({ left: item.offsetLeft - (fila.clientWidth - item.offsetWidth) / 2, behavior: semMovimento() ? "instant" : "smooth" });
  }, []);

  /** Ao passar as fichas com o dedo, a engrenagem acompanha a que está ao centro. */
  const aoDeslizarFichas = () => {
    const fila = lista.current!;
    const centro = fila.scrollLeft + fila.clientWidth / 2;
    const itens = [...fila.children] as HTMLElement[];
    const perto = itens.reduce((m, e, i) => (Math.abs(e.offsetLeft + e.offsetWidth / 2 - centro) < Math.abs(itens[m]!.offsetLeft + itens[m]!.offsetWidth / 2 - centro) ? i : m), 0);
    if (aDeslizarPara.current !== null) {
      if (perto === aDeslizarPara.current) aDeslizarPara.current = null;
      return;
    }
    if (perto !== escolhida) { setEscolhida(perto); setFoco(true); }
  };
  const largar = (e: PointerEvent) => { if (e.pointerType === "mouse") setFoco(false); };

  /** Com o rato, a peça já está escolhida ao passar por cima e o clique abre-a. Com o dedo, o primeiro toque escolhe. */
  const tocar = (i: number, e: PointerEvent) => {
    if (e.pointerType === "mouse" || i === escolhida) router.push(PECAS_DO_MOTOR[i]!.href);
    else escolher(i);
  };

  const anel = aberto ? anelDe(PECAS_DO_MOTOR[escolhida]!) : ANEL_FECHADO;
  const activas = aberto ? PECAS_DO_MOTOR[escolhida]!.camadas : [];
  const { montado, sombra } = { montado: motor.montado, sombra: motor.montado };

  return (
    <section ref={raiz} className="palco margens" data-aberto={aberto} data-pronto={pronto} data-foco={aberto && foco} aria-label="Início">
      <div className="palco__intro">
        {children}
        <button type="button" onClick={abrir} className="palco__abrir ligacao inline-flex min-h-11 items-center gap-1.5 self-start">
          Não sei o nome da peça
          <Icone nome="baixo" className="size-5" />
        </button>
      </div>

      <div ref={pista} className="palco__pista">
        <div ref={fixo} className="palco__fixo" onPointerLeave={largar}>
          <div ref={corpo} className="palco__motor" style={{ "--k": 0, "--px": 2 } as CSSProperties}>
            <div className="palco__anel" style={{ "--x": anel.x, "--y": anel.y, "--r": anel.raio / ANEL_FECHADO.raio, zIndex: anel.plano } as CSSProperties} aria-hidden="true">
              <Engrenagem className="palco__roda" volta={aberto ? escolhida * 30 : 0} />
            </div>
            <Imagem nome="montado" {...montado} tamanhos="(min-width: 64rem) 42rem, 92vw" prioridade className="palco__cartaz" />
            {carregar && (
              <div ref={camadas} className="palco__camadas" aria-hidden="true">
                <Imagem nome="sombra" {...sombra} tamanhos="(min-width: 64rem) 42rem, 92vw" className="palco__sombra" />
                {motor.camadas.map((c, i) => (
                  <Imagem
                    key={c.id} nome={c.id} x={c.x} y={c.y} w={c.w} h={c.h}
                    tamanhos={`(min-width: 64rem) ${Math.round((c.w / 640) * 672)}px, ${Math.round((c.w / 640) * 92)}vw`}
                    className={`palco__camada ${activas.includes(c.id) ? "palco__camada--escolhida" : ""}`}
                    estilo={{ "--dx": c.dx * ABERTURA, "--dy": c.dy * ABERTURA, zIndex: i * 2 + 2 } as CSSProperties}
                  />
                ))}
              </div>
            )}
            <svg viewBox="0 0 640 800" className="palco__chamadas" aria-hidden="true">
              {PECAS_DO_MOTOR.map((p, i) => {
                const primeira = camada(p.camadas[0]!);
                if (!primeira) return null;
                const [dx, dy] = [primeira.dx * ABERTURA, primeira.dy * ABERTURA];
                const x = MARGEM_CHAMADAS[p.lado];
                return (
                  <g key={p.nome} className="chamada" data-escolhida={i === escolhida} onPointerEnter={(e) => { if (e.pointerType === "mouse") escolher(i); }} onPointerUp={(e) => tocar(i, e)}>
                    {p.camadas.map((id) => { const c = camada(id); return c?.contorno ? <path key={id} d={c.contorno} transform={`translate(${c.dx * ABERTURA} ${c.dy * ABERTURA})`} className="chamada__area" /> : null; })}
                    <line x1={x} y1={p.altura} x2={p.ponto[0] + dx} y2={p.ponto[1] + dy} className="chamada__linha" />
                    <circle cx={p.ponto[0] + dx} cy={p.ponto[1] + dy} className="chamada__ponto" />
                    <circle cx={x} cy={p.altura} className="chamada__bola" />
                    <text x={x} y={p.altura} className="chamada__numero algarismos">{i + 1}</text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      <div className="palco__legenda" onFocus={(e) => { if (e.target.matches(":focus-visible")) abrir(); }}>
        <div className="palco__texto">
          <h2 className="titulo">Toque na peça que procura</h2>
          <p className="palco__ajuda">Cada número é uma peça deste motor de exemplo. Daí segue directamente para o catálogo.</p>
        </div>
        <ol ref={lista} className="fichas" onScroll={aoDeslizarFichas} onPointerDown={() => { aDeslizarPara.current = null; }} onPointerLeave={largar}>
          {PECAS_DO_MOTOR.map((p, i) => (
            <li key={p.nome}>
              <Link
                href={p.href} className="ficha" data-escolhida={i === escolhida}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") { setEscolhida(i); setFoco(true); } }}
                onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) escolher(i); }}
                onClick={(e) => { if (i !== escolhida) { e.preventDefault(); escolher(i); } }}
              >
                <span className="ficha__numero algarismos">{i + 1}</span>
                <span className="ficha__nome">{p.nome}</span>
                <span className="ficha__ver" aria-hidden="true">Ver</span>
              </Link>
            </li>
          ))}
        </ol>
        <button type="button" onClick={fechar} className="palco__fechar botao botao-contorno">Fechar o motor</button>
      </div>
    </section>
  );
}
