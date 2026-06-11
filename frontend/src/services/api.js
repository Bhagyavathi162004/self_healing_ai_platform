import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
});

export const getStatus = async () => {
  const response = await client.get('/api/v1/status');
  return response.data;
};

export const getMetricsHistory = async () => {
  const response = await client.get('/api/v1/metrics/history');
  return response.data;
};

export const getMetricsSummary = async () => {
  const response = await client.get('/api/v1/metrics/summary');
  return response.data;
};

export const getLogs = async () => {
  const response = await client.get('/api/v1/logs');
  return response.data;
};

export const getAnomalyDetection = async () => {
  const response = await client.get('/api/v1/ml/detect-anomaly');
  return response.data;
};

export const getHealthScore = async () => {
  const response = await client.get('/api/v1/ml/health-score');
  return response.data;
};

export const getFailurePrediction = async () => {
  const response = await client.get('/api/v1/ml/predict-failure');
  return response.data;
};

export const getDeploymentImpact = async () => {
  const response = await client.get('/api/v1/ml/deployment-impact');
  return response.data;
};

export const getDriftStatus = async () => {
  const response = await client.get('/api/v1/ml/drift-status');
  return response.data;
};

export const getModelMetrics = async () => {
  const response = await client.get('/api/v1/ml/model-metrics');
  return response.data;
};

export const getRecoveryHistory = async () => {
  const response = await client.get('/api/v1/recovery-history');
  return response.data;
};

export const triggerHealAction = async (service, triggerEvent, action) => {
  const response = await client.post('/api/v1/heal', {
    service,
    trigger_event: triggerEvent,
    action
  });
  return response.data;
};

export const triggerRestartPod = async (podName, namespace = 'self-healing-infra') => {
  const response = await client.post('/api/v1/restart-pod', {
    pod_name: podName,
    namespace
  });
  return response.data;
};

export const triggerScaleDeployment = async (deploymentName, replicas, namespace = 'self-healing-infra') => {
  const response = await client.post('/api/v1/scale', {
    deployment_name: deploymentName,
    replicas,
    namespace
  });
  return response.data;
};

export const getIncidentSummary = async () => {
  const response = await client.get('/api/v1/summarize-incident');
  return response.data;
};

export const getAIInsights = async () => {
  const response = await client.get('/api/v1/ai-insights');
  return response.data;
};

export const askAIOpsAssistant = async (message) => {
  const response = await client.post('/api/v1/ask-ai', { message });
  return response.data;
};

export const analyzeDeploymentCommit = async (repo, commit, cpuDrift, memoryDrift) => {
  const response = await client.post('/api/v1/deployment-analysis', {
    repo,
    commit,
    cpu_drift: cpuDrift,
    memory_drift: memoryDrift
  });
  return response.data;
};

export const getRecentCommits = async () => {
  const response = await client.get('/api/v1/recent-commits');
  return response.data;
};

export const getCommitDetails = async (hash) => {
  const response = await client.get(`/api/v1/commit-details/${hash}`);
  return response.data;
};

export const getContributors = async () => {
  const response = await client.get('/api/v1/contributors');
  return response.data;
};

export const getDeploymentHistory = async () => {
  const response = await client.get('/api/v1/deployment-history');
  return response.data;
};

export const getChangeHistory = async () => {
  const response = await client.get('/api/v1/change-history');
  return response.data;
};

export const getDeploymentEvents = async () => {
  const response = await client.get('/api/v1/deployment-events');
  return response.data;
};

export const getChangeImpact = async () => {
  const response = await client.get('/api/v1/change-impact');
  return response.data;
};

export const simulateRelease = async (payload) => {
  const response = await client.post('/api/v1/simulate-release', payload);
  return response.data;
};

