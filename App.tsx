
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Rocket, 
  Terminal, 
  GitBranch, 
  Box, 
  Server, 
  RefreshCcw, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  History,
  LayoutDashboard,
  Settings,
  Activity
} from 'lucide-react';
import { 
  Microservice, 
  DeploymentStatus, 
  LogEntry, 
  AutomationOutput 
} from './types';
import { generateAutomationConfigs, generateSimulatedLogs } from './services/geminiService';
import LogPanel from './components/LogPanel';
import ConfigViewer from './components/ConfigViewer';

const App: React.FC = () => {
  const [services, setServices] = useState<Microservice[]>([
    {
      id: '1',
      name: 'auth-service',
      language: 'Python',
      repositoryUrl: 'https://gitlab.internal/core/auth',
      status: DeploymentStatus.SUCCESS,
      lastDeployment: new Date().toISOString(),
      replicas: 3,
      environment: 'dev'
    }
  ]);

  const [activeServiceId, setActiveServiceId] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [configs, setConfigs] = useState<AutomationOutput | null>(null);
  const [isProvisioning, setIsProvisioning] = useState(false);

  const activeService = services.find(s => s.id === activeServiceId) || services[0];

  const addLog = useCallback((message: string, level: LogEntry['level'] = 'info') => {
    setLogs(prev => [...prev, {
      timestamp: new Date().toLocaleTimeString(),
      message,
      level
    }]);
  }, []);

  const runAutomation = async (service: Microservice) => {
    setIsProvisioning(true);
    setLogs([]);
    setConfigs(null);
    
    // Update service status
    setServices(prev => prev.map(s => s.id === service.id ? { ...s, status: DeploymentStatus.PROVISIONING } : s));
    addLog(`Initiating automation for ${service.name}...`, 'info');
    
    try {
      // 1. Generate Configs
      addLog(`Analyzing repository and generating manifests...`, 'info');
      const generated = await generateAutomationConfigs(service.name, service.language, service.environment);
      setConfigs(generated);
      
      // 2. Simulate Pipeline Steps
      const steps = [
        { status: DeploymentStatus.BUILDING, message: "Building container with Podman...", delay: 2000 },
        { status: DeploymentStatus.DEPLOYING, message: "Pushing to registry and deploying to Kubernetes...", delay: 3000 },
      ];

      for (const step of steps) {
        setServices(prev => prev.map(s => s.id === service.id ? { ...s, status: step.status } : s));
        const stepLogs = await generateSimulatedLogs(step.status, service.name);
        stepLogs.forEach(l => addLog(l, 'info'));
        await new Promise(r => setTimeout(r, step.delay));
      }

      setServices(prev => prev.map(s => s.id === service.id ? { 
        ...s, 
        status: DeploymentStatus.SUCCESS,
        lastDeployment: new Date().toISOString() 
      } : s));
      addLog("Deployment standardized and finalized successfully!", "success");

    } catch (error) {
      setServices(prev => prev.map(s => s.id === service.id ? { ...s, status: DeploymentStatus.FAILED } : s));
      addLog("Automation pipeline failed. Check service logs.", "error");
    } finally {
      setIsProvisioning(false);
    }
  };

  const createNewService = () => {
    const newId = (services.length + 1).toString();
    const newService: Microservice = {
      id: newId,
      name: `service-${newId}`,
      language: 'Python',
      repositoryUrl: `https://gitlab.internal/core/service-${newId}`,
      status: DeploymentStatus.IDLE,
      replicas: 2,
      environment: 'dev'
    };
    setServices([...services, newService]);
    setActiveServiceId(newId);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 hidden md:flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-indigo-600 rounded-lg">
              <Rocket className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold text-lg tracking-tight">AutoShip</h1>
          </div>
          
          <nav className="space-y-1">
            <button className="flex items-center gap-3 w-full p-3 text-sm font-medium rounded-lg bg-indigo-500/10 text-indigo-400">
              <LayoutDashboard size={18} /> Dashboard
            </button>
            <button className="flex items-center gap-3 w-full p-3 text-sm font-medium rounded-lg text-slate-400 hover:bg-slate-800 transition-colors">
              <Activity size={18} /> Metrics
            </button>
            <button className="flex items-center gap-3 w-full p-3 text-sm font-medium rounded-lg text-slate-400 hover:bg-slate-800 transition-colors">
              <Settings size={18} /> Settings
            </button>
          </nav>
        </div>

        <div className="mt-auto p-4 border-t border-slate-800">
          <div className="bg-slate-800/50 rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase mb-2">System Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs text-slate-300">GitLab Runner: Online</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-xs text-slate-300">K8s Cluster: Healthy</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-slate-950 p-4 md:p-8">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold">Automation Dashboard</h2>
            <p className="text-slate-400 text-sm">Managing {services.length} microservices across 3 clusters</p>
          </div>
          <button 
            onClick={createNewService}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium transition-all shadow-lg shadow-indigo-500/20"
          >
            <Plus size={18} /> Provision New Service
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Service List */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest px-1">Active Services</h3>
            {services.map((service) => (
              <div 
                key={service.id}
                onClick={() => setActiveServiceId(service.id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  activeServiceId === service.id 
                    ? 'bg-slate-900 border-indigo-500 shadow-indigo-500/10' 
                    : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-bold text-slate-100">{service.name}</h4>
                    <span className="text-xs text-slate-500 font-mono">{service.repositoryUrl}</span>
                  </div>
                  <div className={`p-1.5 rounded-full ${
                    service.status === DeploymentStatus.SUCCESS ? 'bg-green-500/10 text-green-500' :
                    service.status === DeploymentStatus.FAILED ? 'bg-red-500/10 text-red-500' :
                    'bg-indigo-500/10 text-indigo-500 animate-pulse'
                  }`}>
                    {service.status === DeploymentStatus.SUCCESS ? <CheckCircle2 size={14} /> : 
                     service.status === DeploymentStatus.FAILED ? <XCircle size={14} /> : 
                     <RefreshCcw size={14} className="animate-spin" />}
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 uppercase">{service.language}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-400 uppercase">{service.environment}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300">Replicas: {service.replicas}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Service Detail & Pipeline */}
          <div className="lg:col-span-8 space-y-6">
            {activeService && (
              <>
                <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-6">
                     <button 
                        disabled={isProvisioning}
                        onClick={() => runAutomation(activeService)}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                          isProvisioning 
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                        }`}
                      >
                        {isProvisioning ? <RefreshCcw className="animate-spin" size={20} /> : <Rocket size={20} />}
                        {isProvisioning ? 'Running Pipeline...' : 'Run CI/CD Setup'}
                      </button>
                  </div>

                  <div className="mb-8">
                    <h3 className="text-xl font-bold mb-1">{activeService.name} Configuration</h3>
                    <p className="text-slate-400 text-sm">Automated setup of GitLab CI, Podman builds, and K8s deployments.</p>
                  </div>

                  {/* Visual Pipeline Stepper */}
                  <div className="flex items-center justify-between mb-10 relative px-4">
                    <div className="absolute h-1 top-1/2 left-0 right-0 bg-slate-800 -translate-y-1/2 z-0" />
                    {[
                      { icon: GitBranch, label: 'GitLab Push', status: [DeploymentStatus.PROVISIONING, DeploymentStatus.BUILDING, DeploymentStatus.DEPLOYING, DeploymentStatus.SUCCESS] },
                      { icon: Box, label: 'Podman Build', status: [DeploymentStatus.BUILDING, DeploymentStatus.DEPLOYING, DeploymentStatus.SUCCESS] },
                      { icon: Server, label: 'K8s Deploy', status: [DeploymentStatus.DEPLOYING, DeploymentStatus.SUCCESS] },
                      { icon: CheckCircle2, label: 'Stable', status: [DeploymentStatus.SUCCESS] },
                    ].map((step, idx) => {
                      const isActive = step.status.includes(activeService.status);
                      return (
                        <div key={idx} className="relative z-10 flex flex-col items-center gap-2">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 border-2 ${
                            isActive 
                              ? 'bg-indigo-600 border-indigo-400 shadow-lg shadow-indigo-600/40 text-white' 
                              : 'bg-slate-900 border-slate-800 text-slate-600'
                          }`}>
                            <step.icon size={20} />
                          </div>
                          <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-indigo-400' : 'text-slate-600'}`}>
                            {step.label}
                          </span>
                        </div>
                      )
                    })}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <Terminal size={14} /> Execution Logs
                      </h4>
                      <LogPanel logs={logs} />
                    </div>
                    
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <History size={14} /> Deployment Stats
                      </h4>
                      <div className="bg-slate-950 rounded-xl border border-slate-800 p-5 h-64 flex flex-col justify-between">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-3 bg-slate-900/50 rounded-lg border border-slate-800">
                            <p className="text-xs text-slate-500 mb-1">Status</p>
                            <p className={`font-bold ${activeService.status === DeploymentStatus.SUCCESS ? 'text-green-500' : 'text-indigo-500'}`}>{activeService.status}</p>
                          </div>
                          <div className="p-3 bg-slate-900/50 rounded-lg border border-slate-800">
                            <p className="text-xs text-slate-500 mb-1">Replicas</p>
                            <p className="font-bold">{activeService.replicas}</p>
                          </div>
                        </div>
                        <div className="p-3 bg-slate-900/50 rounded-lg border border-slate-800">
                          <p className="text-xs text-slate-500 mb-1">Last Deployment</p>
                          <p className="font-mono text-xs">{activeService.lastDeployment ? new Date(activeService.lastDeployment).toLocaleString() : 'Never'}</p>
                        </div>
                        <div className="text-center">
                           <p className="text-[10px] text-slate-600 italic">"I noticed that setting up CI/CD for every new microservice was repetitive. So I built an automated CI/CD setup..."</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {configs && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Generated Automation Manifests</h4>
                      <ConfigViewer configs={configs} />
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
