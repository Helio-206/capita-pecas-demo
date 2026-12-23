import { Abertura } from "@/componentes/inicio/Abertura";
import { AALoja } from "@/componentes/inicio/AALoja";
import { Cartaz } from "@/componentes/inicio/Cartaz";
import { Categorias } from "@/componentes/inicio/Categorias";
import { ComoChega } from "@/componentes/inicio/ComoChega";
import { PalcoMotor } from "@/componentes/inicio/PalcoMotor";
import { SuaViatura } from "@/componentes/inicio/SuaViatura";

export default function Inicio() {
  return (
    <>
      <PalcoMotor><Abertura /></PalcoMotor>
      <Cartaz />
      <SuaViatura />
      <Categorias />
      <ComoChega />
      <AALoja />
    </>
  );
}
