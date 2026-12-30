import {createContext, useContext, useEffect, useState} from 'react';
import {loadPortfolio} from './api.js';
import {orderProjects} from './project-order.js';

const PortfolioContext = createContext(null);
const portfolioRequestTimeoutMs = 10_000;

export function PortfolioProvider({initialData, children}) {
  const [data,setData] = useState(()=>initialData ? orderProjects(initialData) : null);
  const [status,setStatus] = useState(initialData ? 'ready' : 'loading');
  const [attempt,setAttempt] = useState(0);
  useEffect(()=>{
    const controller = new AbortController();
    setStatus(data ? 'refreshing' : 'loading');
    const timeout = window.setTimeout(() => {
      controller.abort();
      setStatus('error');
    }, portfolioRequestTimeoutMs);
    loadPortfolio({base:import.meta.env.VITE_WP_API_BASE || '/api/',signal:controller.signal})
      .then(fresh=>{
        if (controller.signal.aborted) return;
        setData(orderProjects(fresh));
        setStatus('ready');
      })
      .catch(()=>{if (!controller.signal.aborted) setStatus('error');})
      .finally(()=>window.clearTimeout(timeout));
    return ()=>{
      window.clearTimeout(timeout);
      controller.abort();
    };
  },[attempt]);
  return <PortfolioContext.Provider value={{data,status,retry:()=>setAttempt(n=>n+1)}}>{children}</PortfolioContext.Provider>;
}
export function usePortfolio(){return useContext(PortfolioContext);}
