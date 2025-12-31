
export enum DeploymentStatus {
  IDLE = 'IDLE',
  PROVISIONING = 'PROVISIONING',
  BUILDING = 'BUILDING',
  DEPLOYING = 'DEPLOYING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  ROLLING_BACK = 'ROLLING_BACK'
}

export interface Microservice {
  id: string;
  name: string;
  language: 'Python' | 'Java' | 'Go';
  repositoryUrl: string;
  status: DeploymentStatus;
  lastDeployment?: string;
  replicas: number;
  environment: 'dev' | 'test' | 'prod';
}

export interface LogEntry {
  timestamp: string;
  message: string;
  level: 'info' | 'warn' | 'error' | 'success';
}

export interface AutomationOutput {
  gitlabCi: string;
  dockerfile: string;
  k8sManifest: string;
  jenkinsPipeline: string;
}
