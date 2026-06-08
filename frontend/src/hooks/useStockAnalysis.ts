import { useCallback, useEffect, useRef, useState } from "react";
import type { CapitalFlowDaily, CapitalFlowRealtime, FinancialReport } from "../types/stock";

export function useStockAnalysis(code: string | null) {
  const [financial, setFinancial] = useState<FinancialReport[] | null>(null);
  const [capitalFlowRealtime, setCapitalFlowRealtime] = useState<CapitalFlowRealtime | null>(null);
  const [capitalFlowDaily, setCapitalFlowDaily] = useState<CapitalFlowDaily[]>([]);
  const [loadingFinancial, setLoadingFinancial] = useState(false);
  const [loadingCapitalFlow, setLoadingCapitalFlow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reqIdRef = useRef(0);

  const fetchData = useCallback(async (stockCode: string) => {
    const reqId = ++reqIdRef.current;
    setError(null);
    setLoadingFinancial(true);
    setLoadingCapitalFlow(true);

    const [finResp, flowResp] = await Promise.allSettled([
      fetch(`/api/stock/${stockCode}/financial`),
      fetch(`/api/stock/${stockCode}/capital-flow`),
    ]);

    // Check if this request is still the latest
    if (reqId !== reqIdRef.current) return;

    if (finResp.status === "fulfilled" && finResp.value.ok) {
      const data = await finResp.value.json();
      setFinancial(data.reports || []);
    } else {
      setFinancial([]);
    }
    setLoadingFinancial(false);

    if (flowResp.status === "fulfilled" && flowResp.value.ok) {
      const data = await flowResp.value.json();
      setCapitalFlowRealtime(data.realtime);
      setCapitalFlowDaily(data.daily_flow || []);
    } else {
      setCapitalFlowRealtime(null);
      setCapitalFlowDaily([]);
    }
    setLoadingCapitalFlow(false);
  }, []);

  useEffect(() => {
    if (code) {
      setFinancial(null);
      setCapitalFlowRealtime(null);
      setCapitalFlowDaily([]);
      fetchData(code);
    } else {
      setFinancial(null);
      setCapitalFlowRealtime(null);
      setCapitalFlowDaily([]);
    }
  }, [code, fetchData]);

  return {
    financial,
    capitalFlowRealtime,
    capitalFlowDaily,
    loadingFinancial,
    loadingCapitalFlow,
    error,
  };
}
