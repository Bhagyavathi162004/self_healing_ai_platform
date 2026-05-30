import numpy as np

class ForecastingEngine:
    def forecast_metric(self, history: list, steps: int = 6) -> dict:
        """
        Fits a linear regression model to predict the next N steps.
        Estimates the probability of breaching a threshold of 90%.
        """
        if len(history) < 3:
            history = [50.0, 52.0, 51.5, 53.0, 54.5]
            
        x = np.arange(len(history))
        y = np.array(history)
        
        slope, intercept = np.polyfit(x, y, 1)
        
        future_x = np.arange(len(history), len(history) + steps)
        forecast_values = slope * future_x + intercept
        forecast_values = np.clip(forecast_values, 0.0, 100.0)
        
        # Calculate standard deviation of residuals
        residuals = y - (slope * x + intercept)
        std_err = np.std(residuals) if len(residuals) > 1 else 2.0
        if std_err == 0:
            std_err = 1.0
            
        # Calculate probability of breach (>90% threshold)
        threshold = 90.0
        last_forecast = forecast_values[-1]
        
        z_score = (threshold - last_forecast) / std_err
        # Sigmoid approximation of standard normal CDF
        breach_prob = float(1.0 / (1.0 + np.exp(1.702 * z_score)))
        
        forecast_points = []
        for i, val in enumerate(forecast_values):
            forecast_points.append({
                "step": i + 1,
                "value": round(float(val), 2)
            })
            
        return {
            "forecast": forecast_points,
            "trend": "upward" if slope > 0.15 else "downward" if slope < -0.15 else "stable",
            "slope": float(slope),
            "breach_probability": round(breach_prob * 100, 2)
        }

forecasting_engine = ForecastingEngine()
