"use client";

import { useId, useState } from "react";
import dados from "#dados/viaturas.json";
import { acertarNomes, validarAno, viaturaVazia, type Viatura } from "@/dominio/viatura";
import { armazens, useNoNavegador, useViatura } from "@/estado/loja";
import { Campo } from "../Campo";

const OUTRA = "__outra";
const { marcas } = dados;

/** Marca, modelo e ano. Fica guardado no telemóvel à medida que se escolhe e acompanha o pedido. */
export function FormularioViatura({ completo = false, className = "" }: { completo?: boolean; className?: string }) {
  const id = useId();
  const viatura = useViatura();
  const noNavegador = useNoNavegador();
  const marca = marcas.find((m) => m.nome === viatura.marca);
  const modeloConhecido = Boolean(marca?.modelos.includes(viatura.modelo));
  const [escreverMarca, setEscreverMarca] = useState(false);
  const [escreverModelo, setEscreverModelo] = useState(false);
  const [erroAno, setErroAno] = useState<string | null>(null);

  const outraMarca = escreverMarca || Boolean(viatura.marca && !marca);
  const outroModelo = outraMarca || escreverModelo || Boolean(viatura.modelo && !modeloConhecido);
  const mudar = (novo: Partial<Viatura>) => armazens.viatura.definir((v) => ({ ...v, ...novo }));
  const acertar = () => armazens.viatura.definir((v) => acertarNomes(v, marcas));

  return (
    <div className={`grid gap-4 ${className}`} aria-busy={!noNavegador}>
      <Campo id={`${id}-marca`} etiqueta="Marca">
        <select id={`${id}-marca`} className="campo" value={outraMarca ? OUTRA : viatura.marca} onChange={(e) => {
          const nova = e.target.value;
          setEscreverMarca(nova === OUTRA);
          setEscreverModelo(false);
          mudar({ marca: nova === OUTRA ? "" : nova, modelo: "" });
        }}>
          <option value="">Escolha a marca</option>
          {marcas.map((m) => <option key={m.nome}>{m.nome}</option>)}
          <option value={OUTRA}>Outra marca</option>
        </select>
        {outraMarca && (
          <input className="campo mt-2" aria-label="Escreva a marca" placeholder="Escreva a marca" maxLength={40} autoComplete="off" value={viatura.marca} onChange={(e) => mudar({ marca: e.target.value })} onBlur={acertar} />
        )}
      </Campo>

      <Campo id={`${id}-modelo`} etiqueta="Modelo">
        {!outraMarca && (
          <select id={`${id}-modelo`} className="campo" disabled={!viatura.marca} value={outroModelo ? OUTRA : viatura.modelo} onChange={(e) => {
            const novo = e.target.value;
            setEscreverModelo(novo === OUTRA);
            mudar({ modelo: novo === OUTRA ? "" : novo });
          }}>
            <option value="">{viatura.marca ? "Escolha o modelo" : "Escolha primeiro a marca"}</option>
            {marca?.modelos.map((m) => <option key={m}>{m}</option>)}
            {marca && <option value={OUTRA}>Outro modelo</option>}
          </select>
        )}
        {outroModelo && (
          <input id={outraMarca ? `${id}-modelo` : undefined} className={`campo ${outraMarca ? "" : "mt-2"}`} aria-label="Escreva o modelo" placeholder="Escreva o modelo" maxLength={40} autoComplete="off" value={viatura.modelo} onChange={(e) => mudar({ modelo: e.target.value })} onBlur={acertar} />
        )}
      </Campo>

      <Campo id={`${id}-ano`} etiqueta="Ano" erro={erroAno}>
        <input
          id={`${id}-ano`} className="campo algarismos" inputMode="numeric" maxLength={4} placeholder="Por exemplo, 2016" autoComplete="off"
          value={viatura.ano}
          aria-invalid={Boolean(erroAno)} aria-describedby={erroAno ? `${id}-ano-erro` : undefined}
          onChange={(e) => {
            const ano = e.target.value.replace(/\D/g, "");
            mudar({ ano });
            setErroAno(ano.length === 4 ? validarAno(ano, new Date()) : null);
          }}
          onBlur={() => setErroAno(viatura.ano ? validarAno(viatura.ano, new Date()) : null)}
        />
      </Campo>

      {completo && (
        <>
          <Campo id={`${id}-motor`} etiqueta="Combustível" opcional>
            <select id={`${id}-motor`} className="campo" value={viatura.motor} onChange={(e) => mudar({ motor: e.target.value as Viatura["motor"] })}>
              <option value="">Não sei</option>
              <option value="gasolina">Gasolina</option>
              <option value="gasóleo">Gasóleo</option>
            </select>
          </Campo>
          <Campo id={`${id}-chassi`} etiqueta="Número do chassi" opcional ajuda="Está no livrete. É o dado que mais ajuda o vendedor a acertar na peça.">
            <input id={`${id}-chassi`} className="campo algarismos uppercase" maxLength={17} autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-describedby={`${id}-chassi-ajuda`} value={viatura.chassi} onChange={(e) => mudar({ chassi: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") })} />
          </Campo>
        </>
      )}
    </div>
  );
}

export function LimparViatura({ className = "" }: { className?: string }) {
  const viatura = useViatura();
  if (!viatura.marca && !viatura.modelo && !viatura.ano) return null;
  return <button type="button" className={`ligacao min-h-11 ${className}`} onClick={() => armazens.viatura.definir(viaturaVazia)}>Limpar viatura</button>;
}
