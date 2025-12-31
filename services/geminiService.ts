
import { GoogleGenAI, Type } from "@google/genai";
import { AutomationOutput } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateAutomationConfigs = async (name: string, language: string, env: string): Promise<AutomationOutput> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate realistic CI/CD configuration files for a ${language} microservice named "${name}" targeting the "${env}" environment. Include a .gitlab-ci.yml, a Dockerfile (using podman-friendly syntax), a Kubernetes deployment.yaml with replicas and health checks, and a Jenkinsfile.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          gitlabCi: { type: Type.STRING },
          dockerfile: { type: Type.STRING },
          k8sManifest: { type: Type.STRING },
          jenkinsPipeline: { type: Type.STRING },
        },
        required: ["gitlabCi", "dockerfile", "k8sManifest", "jenkinsPipeline"],
      },
    },
  });

  return JSON.parse(response.text || '{}');
};

export const generateSimulatedLogs = async (status: string, serviceName: string): Promise<string[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate 5-7 lines of realistic DevOps terminal log output for a microservice automation process at state: ${status}. Service name: ${serviceName}. Focus on tools like gitlab-runner, podman build, and kubectl apply.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
    },
  });

  return JSON.parse(response.text || '[]');
};
