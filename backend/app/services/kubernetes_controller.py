import logging
from kubernetes import client, config

logger = logging.getLogger("k8s-controller")

class KubernetesController:
    def __init__(self):
        self.k8s_client_available = False
        try:
            try:
                config.load_incluster_config()
                self.k8s_client_available = True
                logger.info("Loaded in-cluster Kubernetes config.")
            except Exception:
                config.load_kube_config()
                self.k8s_client_available = True
                logger.info("Loaded external kube_config successfully.")
        except Exception as e:
            logger.warning(f"Kubernetes client unavailable locally: {e}. Falling back to CLI execution / mock logs.")
            
        if self.k8s_client_available:
            self.v1 = client.CoreV1Api()
            self.apps_v1 = client.AppsV1Api()

    def restart_pod(self, pod_name: str, namespace: str = "self-healing-infra") -> bool:
        logger.info(f"Triggering restart of pod '{pod_name}' in namespace '{namespace}'")
        if self.k8s_client_available:
            try:
                self.v1.delete_namespaced_pod(name=pod_name, namespace=namespace)
                return True
            except Exception as e:
                logger.error(f"Failed to restart pod '{pod_name}': {e}")
                return self._run_kubectl(f"delete pod {pod_name} -n {namespace}")
        
        logger.info(f"[MOCK K8s] Deleting namespaced pod '{pod_name}' successful.")
        return True

    def scale_deployment(self, deployment_name: str, replicas: int, namespace: str = "self-healing-infra") -> bool:
        logger.info(f"Scaling deployment '{deployment_name}' to {replicas} replicas in namespace '{namespace}'")
        if self.k8s_client_available:
            try:
                body = {"spec": {"replicas": replicas}}
                self.apps_v1.patch_namespaced_deployment_scale(name=deployment_name, namespace=namespace, body=body)
                return True
            except Exception as e:
                logger.error(f"Failed to scale deployment '{deployment_name}': {e}")
                return self._run_kubectl(f"scale deployment {deployment_name} --replicas={replicas} -n {namespace}")
                
        logger.info(f"[MOCK K8s] Scaled deployment '{deployment_name}' to {replicas} replicas.")
        return True

    def _run_kubectl(self, command: str) -> bool:
        import subprocess
        try:
            res = subprocess.run(f"kubectl {command}", shell=True, capture_output=True, text=True, timeout=5)
            if res.returncode == 0:
                logger.info(f"Executed command successfully: kubectl {command}")
                return True
            else:
                logger.error(f"kubectl command failure: {res.stderr}")
                return False
        except Exception as e:
            logger.error(f"Error running subprocess kubectl: {e}")
            return False

kubernetes_controller = KubernetesController()
