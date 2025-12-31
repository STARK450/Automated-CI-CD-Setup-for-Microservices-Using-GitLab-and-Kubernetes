
import React, { useState } from 'react';
import { AutomationOutput } from '../types';

interface ConfigViewerProps {
  configs: AutomationOutput;
}

const ConfigViewer: React.FC<ConfigViewerProps> = ({ configs }) => {
  const [activeTab, setActiveTab] = useState<keyof AutomationOutput>('gitlabCi');

  const tabs: { key: keyof AutomationOutput; label: string }[] = [
    { key: 'gitlabCi', label: '.gitlab-ci.yml' },
    { key: 'dockerfile', label: 'Dockerfile' },
    { key: 'k8sManifest', label: 'deployment.yaml' },
    { key: 'jenkinsPipeline', label: 'Jenkinsfile' },
  ];

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-2xl">
      <div className="flex border-b border-slate-800 bg-slate-800/50 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === tab.key
                ? 'bg-slate-900 text-indigo-400 border-b-2 border-indigo-500'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="p-4 bg-slate-950 font-mono text-xs sm:text-sm overflow-auto max-h-[500px]">
        <pre className="text-slate-300">
          <code>{configs[activeTab]}</code>
        </pre>
      </div>
    </div>
  );
};

export default ConfigViewer;
