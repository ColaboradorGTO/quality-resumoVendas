import React, { Fragment, Suspense, lazy, useEffect, useState } from "react"
import { SidebarProvider } from "../components/Sidebar/SidebarContext";
import { HeaderMain } from "../components/Header";
import { MenuButton } from "../components/Buttons/menuButton";
import { FooterMain } from "../components/Footer";
import { MenuSidebarAdmin } from "../components/Sidebar/sidebar";

const ActionVendasContigencia = lazy(() => import("../components/ComparativoVendaContigencia/ResumoGeral/actionResumoVendasContigencia").then(module => ({ default: module.ActionVendasContigencia })));
const ActionResumoVendas = lazy(() => import("../components/ResumoVendasGerencial/Components/ResumoGeral/actionResumoVendas").then(module => ({ default: module.ActionResumoVendas })));
const ActionResumoIntegracoesEnviadas = lazy(() => import("../components/ActionIntegracaoesEnviadasMindset/ResumoGeral/actionResumoIntegracaosEnviadas").then(module => ({ default: module.ActionResumoIntegracoesEnviadas })));

// Telas que se alternam automaticamente enquanto o usuário não escolhe nada na sidebar
const TELAS_ALTERNANCIA = ["vendas", "contingencia"];
const INTERVALO_ALTERNANCIA = 15000; // 15 segundos

export const DashBoardResumoVendas = ({ }) => {
  const [componentToShow, setComponentToShow] = useState("");
  const [telaAutomatica, setTelaAutomatica] = useState(0);

  // Alternância automática: só roda enquanto nenhuma tela foi escolhida na sidebar
  useEffect(() => {
    if (componentToShow) return;

    const intervalId = setInterval(() => {
      setTelaAutomatica((atual) => (atual + 1) % TELAS_ALTERNANCIA.length);
    }, INTERVALO_ALTERNANCIA);

    return () => clearInterval(intervalId);
  }, [componentToShow]);


  let component = null;

  switch (componentToShow) {
    case "/#":
      component = <ActionResumoVendas />;
      break;
    case "/comparativoVendasContigencia":
      component = <ActionVendasContigencia />;
      break;
    case "/integracoesEnviadasMindset":
      component = <ActionResumoIntegracoesEnviadas />;
      break;
    default:
      component = null;
      break;
  }

  const handleShowComponent = (componentName) => {
    setComponentToShow(componentName);
  };

  return (
    <Fragment>
      <SidebarProvider>

        <div className="page-wrapper">
          <div className="page-inner">
            <MenuSidebarAdmin
              componentToShow={componentToShow}
              handleShowComponent={handleShowComponent}
            />
            <div className="page-content-wrapper">
              <HeaderMain  />

              <main id="js-page-content" role="main" className="page-content">
                <div className="row">
                  <div className="col-xl-12">
                    <div id="panel-1" className="panel">
                      <div className="panel-container show">
                        <div className="panel-content">
                          <Suspense fallback={<div>Loading...</div>}>
                      

                            {!componentToShow && (
                              TELAS_ALTERNANCIA[telaAutomatica] === "vendas"
                                ? <ActionResumoVendas />
                                : <ActionVendasContigencia />
                            )}

                            {componentToShow && component}

                          </Suspense>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </main>

              <Fragment>
                <MenuButton />
                <FooterMain />
              </Fragment>
            </div>
          </div>
        </div>
      </SidebarProvider>

    </Fragment>
  )
}
