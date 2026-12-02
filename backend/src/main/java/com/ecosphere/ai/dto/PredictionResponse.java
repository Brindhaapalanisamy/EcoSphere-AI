package com.ecosphere.ai.dto;

import java.math.BigDecimal;
import java.util.List;

public record PredictionResponse(
        List<HistoricalEmission> historical,
        List<ForecastEmission> forecast,
        List<Anomaly> anomalies,
        String model,
        String message,
        BigDecimal mae,
        BigDecimal rmse,
        int trainingRecords,
        int testingRecords,
        String evaluationMessage
) {
    public record HistoricalEmission(String month, BigDecimal emissions) {}

    public record ForecastEmission(String month, BigDecimal predictedEmissions) {}

    public record Anomaly(
            String month,
            String resource,
            BigDecimal actualValue,
            BigDecimal expectedValue,
            String severity,
            String message
    ) {}
}