import React, { Fragment, useEffect, useState } from "react"
import { formatarMoeda, formatMoeda } from "../../../utils/formatMoeda"
import { toFloat } from "../../../utils/toFloat"
import { ButtonType } from "../../Buttons/ButtonType";
import { getDataAtual, getDataAtualMesAnoAnterior, getDataDiaMesAnoAnterior, getDataPrimeiroDiaMes, getHoraAtual, mesAno, mesAnoAnterior } from "../../../utils/dataAtual"
import { useQuery } from "react-query"
import { get } from "../../../api/funcRequest"
import { CardIndicador } from "../../ResumoCards/CardIndicador"
import { dataFormatada } from "../../../utils/dataFormatada"
import Swal from 'sweetalert2';
import { IoIosSettings, IoMdRefresh } from "react-icons/io"
import { ActionListaIntegracaoes } from "./actionListaIntegracoes";

export const ActionResumoIntegracoesEnviadas = () => {
  const [dataPesquisa, setDataPesquisa] = useState('')
  const [dataAno, setDataAno] = useState('')
  const [dataAnoAnterior, setDataAnoAnterior] = useState('')
  const [dataPesquisaAnoAnterior, setDataPesquisaAnoAnterior] = useState('')
  const [dataPesquisaInicio, setDataPesquisaInicio] = useState('')
  const [dataPesquisaFim, setDataPesquisaFim] = useState('')
  const [dataPrimeiroDia, setDataPrimeiroDia] = useState('')
  const [dataAtualDoAnoPassado, setDataAtualDoAnoPassado] = useState('')
  const [tempoAtualizacao, setTempoAtualizacao] = useState(60000);
  const [diaSemana, setDiaSemana] = useState('')
  const [hora, setHora] = useState('');

  useEffect(() => {
    const dataAtual = getDataAtual();
    const horaAtual = getHoraAtual();
    const mesAtual = mesAno()
    const primeiroDiaMes = getDataPrimeiroDiaMes();
    setDataPesquisa(dataAtual);
    setDataPesquisaInicio(dataAtual);
    setDataPesquisaFim(dataAtual);
    setDataAno(mesAtual);
    setDataPrimeiroDia(primeiroDiaMes);

    setHora(getHoraAtual());
    const intervalId = setInterval(() => {
      setHora(getHoraAtual());
    }, 5000);

    return () => clearInterval(intervalId);

  }, []);

  const { data: totaisGeraisIntegracoes = [], error: errorTotaisGeraisIntegracoes, isLoading: isTotaisGeraisIntegracoes, refetch: refetchTotaisGeraisIntegracoes } = useQuery(
    ['totais-gerais-integracoes', tempoAtualizacao],
    async () => {
      const response = await get(`/totais-gerais-integracoes?dataPesquisaInicio=${dataPrimeiroDia}&dataPesquisaFim=${dataPesquisaFim}&page=1`);
      return response.data;
    },
    {
      enabled: Boolean(dataPrimeiroDia && dataPesquisaFim), staleTime: 0, refetchInterval: tempoAtualizacao
    }
  );

  const { data: totaisIntegracoesTipo = [], error: errorTotaisIntegracoesTipo, isLoading: isTotaisIntegracoesTipo, refetch: refetchTotaisIntegracoesTipo } = useQuery(
    ['totais-integracoes-por-tipo', tempoAtualizacao],
    async () => {
      const response = await get(`/totais-integracoes-por-tipo?dataPesquisaInicio=${dataPrimeiroDia}&dataPesquisaFim=${dataPesquisaFim}&page=1`);
      return response.data;
    },
    {
      enabled: Boolean(dataPrimeiroDia && dataPesquisaFim), staleTime: 0, refetchInterval: tempoAtualizacao
    }
  );

  const { data: listaIntegracoes = [], error: errorListaIntegracoes, isLoading: isListaIntegracoes, refetch: refetchListaIntegracoes } = useQuery(
    ['lista-integracoes', tempoAtualizacao],
    async () => {
      const response = await get(`/lista-integracoes?dataPesquisaInicio=${dataPesquisaInicio}&dataPesquisaFim=${dataPesquisaFim}&page=1`);
      return response.data;
    },
    {
      enabled: Boolean(dataPesquisaInicio && dataPesquisaFim), staleTime: 0, refetchInterval: tempoAtualizacao
    }
  );

  const formatarNumero = (numero) => {
    return Number(numero).toLocaleString('pt-BR');
  };

  const AlterarTempoAtualizacao = () => {
    Swal.fire({
      title: 'Deseja alterar o tempo de atualização automática dos dados do dashboard?',
      text: 'Informe o tempo em minutos para atualizar os dados automaticamente. O tempo atual é de 1 minutos.',
      input: 'number',
      inputValue: tempoAtualizacao / 60000,
      inputAttributes: {
        autocapitalize: 'off'
      },
      showCancelButton: true,
      confirmButtonText: 'Alterar',
      showLoaderOnConfirm: true,
      preConfirm: (tempo) => {
        tempo = tempo * 60000
        setTempoAtualizacao(tempo);
        return tempo;
      },
      allowOutsideClick: () => !Swal.isLoading()
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          icon: 'success',
          title: 'Tempo de atualização alterado!',
          timer: 1000,
          showConfirmButton: false,
        });
      }
    })
  };

  const handleClick = async () => {
    Swal.fire({
      title: 'Atualizando dados...',
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      await Promise.all([
        refetchTotaisGeraisIntegracoes(),
        refetchTotaisIntegracoesTipo(),
        refetchListaIntegracoes(),
      ]);

      Swal.fire({
        icon: 'success',
        title: 'Dados atualizados!',
        timer: 1000,
        showConfirmButton: false,
      });

    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Erro ao atualizar',
        text: 'Tente novamente.',
      });
    }
  };

  function devolverDiaSemana(diaSemana) {
    var dias = ['Domingo', 'Segunda-Feira', 'Terca-Feira', 'Quarta-Feira', 'Quinta-Feira', 'Sexta-Feira', 'Sabado'];
    return dias[new Date().getDay()];
  }

  const textoHoje = `${devolverDiaSemana()} (${dataFormatada(dataPesquisa)})`
  const qtdPorTipo = (nomeApi, campo) => Number(totaisIntegracoesTipo?.find(item => item.NOMEAPI === nomeApi)?.[campo] ?? 0)
  const cardsPorTipo = [
    { api: 'Location', rotulo: 'Location', cor: 'bg-primary-300' },
    { api: 'Metric', rotulo: 'Metric', cor: 'bg-info-300' },
    { api: 'OpenOrder', rotulo: 'OpenOrder', cor: 'bg-success-300' },
    { api: 'Product', rotulo: 'Product', cor: 'bg-warning-300' },
    { api: 'ProductPrice', rotulo: 'ProductPrice', cor: 'bg-danger-300' },
    { api: 'Supplier', rotulo: 'Supplier', cor: 'bg-primary-300' },
  ]

  return (
    <Fragment>
      <div className="resumo-dashboard-header">
        <h1>
          {`GTO Dashboard Integrações Enviadas Para o Mindset ${devolverDiaSemana()} ${dataFormatada(dataPesquisa)}`}
        </h1>

        <div className="d-flex gap-2">
          <ButtonType
            cor="primary"
            tipo="button"
            outline
            Icon={IoMdRefresh}
            iconColor="primary"
            iconSize={20}
            onClickButtonType={() => handleClick()}
          />
          <ButtonType
            cor="primary"
            tipo="button"
            outline
            Icon={IoIosSettings}
            iconColor="primary"
            iconSize={20}
            onClickButtonType={() => AlterarTempoAtualizacao()}
          />
        </div>

      </div>
      <div className="mx-3">
        <h2 className="resumo-secao-titulo">Geral</h2>
        <div className="row resumo-cards-grid">
          <div className="col-12 col-md-6">
            <CardIndicador
              titulo={`Total Integrações - Mês: ${dataAno}`}
              valor={formatarNumero(totaisGeraisIntegracoes[0]?.QTDTOTALMES ?? 0)}
              rotulo="Geral"
              cor="bg-primary-300"
            />
          </div>
          <div className="col-12 col-md-6">
            <CardIndicador
              titulo={`Total Integrações - Hoje: ${textoHoje}`}
              valor={formatarNumero(totaisGeraisIntegracoes[0]?.QTDTOTALDIA ?? 0)}
              rotulo="Geral"
              cor="bg-primary-300"
            />
          </div>
        </div>

        <h2 className="resumo-secao-titulo">Por tipo de integração</h2>
        <div className="row resumo-cards-grid">
          {cardsPorTipo.map(({ api, rotulo, cor }) => (
            <div key={api} className="col-12 col-md-6 col-lg-4">
              <CardIndicador
                titulo={`Total Integrações - Hoje: ${textoHoje}`}
                valor={formatarNumero(qtdPorTipo(api, 'QTDTOTALDIA'))}
                subValor={formatarNumero(qtdPorTipo(api, 'QTDTOTALMES'))}
                subTexto={`Total Integrações - Mês: ${dataAno}`}
                rotulo={rotulo}
                cor={cor}
              />
            </div>
          ))}
        </div>
      </div>

      <div >
        <ActionListaIntegracaoes
          listaIntegracoes={listaIntegracoes}
          dataPesquisa={dataPesquisa}

        />
      </div>

    </Fragment>
  )
}