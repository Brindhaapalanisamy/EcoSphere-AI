
package com.ecosphere.ai.service;

import com.ecosphere.ai.dto.PredictionRequest;
import com.ecosphere.ai.dto.PredictionResponse;
import com.ecosphere.ai.dto.PredictionResponse.Anomaly;
import com.ecosphere.ai.dto.PredictionResponse.ForecastEmission;
import com.ecosphere.ai.dto.PredictionResponse.HistoricalEmission;
import com.ecosphere.ai.model.OrganizationSettings;
import com.ecosphere.ai.repository.SettingsRepository;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Locale;

@Service
public class PredictionService {

    private final SettingsRepository settingsRepository;

    public PredictionService(SettingsRepository settingsRepository) {
        this.settingsRepository = settingsRepository;
    }

    public PredictionResponse predict(PredictionRequest request) {

        if (request == null || request.records() == null) {
            throw new IllegalArgumentException("Resource records are required.");
        }

        List<PredictionRequest.MonthlyResource> records =
                new ArrayList<>(request.records());

        if (records.isEmpty()) {
            throw new IllegalArgumentException("Add resource records first.");
        }

        OrganizationSettings settings =
                settingsRepository.findAll()
                        .stream()
                        .findFirst()
                        .orElseGet(() -> settingsRepository.save(
                                new OrganizationSettings(
                                        "My Organization",
                                        "Other",
                                        0.7,
                                        2.3,
                                        0.0003
                                )
                        ));

        BigDecimal electricityFactor =
                BigDecimal.valueOf(settings.getElectricityFactor());

        BigDecimal fuelFactor =
                BigDecimal.valueOf(settings.getFuelFactor());

        BigDecimal waterFactor =
                BigDecimal.valueOf(settings.getWaterFactor());

        records.sort(Comparator.comparing(
                record -> parseMonth(record.month())
        ));

        List<HistoricalEmission> historical = new ArrayList<>();
        List<BigDecimal> emissionValues = new ArrayList<>();

        for (PredictionRequest.MonthlyResource record : records) {

            if (record.electricity() == null
                    || record.water() == null
                    || record.fuel() == null
                    || record.electricity().signum() < 0
                    || record.water().signum() < 0
                    || record.fuel().signum() < 0) {

                throw new IllegalArgumentException(
                        "Resource values must be non-negative numbers."
                );
            }

            BigDecimal emissions =
                    record.electricity().multiply(electricityFactor)
                            .add(record.fuel().multiply(fuelFactor))
                            .add(record.water().multiply(waterFactor));

            emissions = emissions.setScale(3, RoundingMode.HALF_UP);

            emissionValues.add(emissions);

            historical.add(new HistoricalEmission(
                    record.month(),
                    emissions
            ));
        }

        List<ForecastEmission> forecast =
                generateForecast(records, emissionValues);

        List<Anomaly> anomalies =
                detectAnomalies(records);

        String message = records.size() < 2
                ? "Add at least two monthly records to generate a forecast."
                : records.size() < 3
                ? "Forecast generated. Add more monthly records for better analysis."
                : "Forecast and consumption analysis generated from your records.";

        return new PredictionResponse(
                historical,
                forecast,
                anomalies,
                "Linear Regression",
                message
        );
    }

    private List<ForecastEmission> generateForecast(
            List<PredictionRequest.MonthlyResource> records,
            List<BigDecimal> emissions) {

        List<ForecastEmission> forecast = new ArrayList<>();

        int n = emissions.size();

        if (n < 2) {
            return forecast;
        }

        double sumX = 0;
        double sumY = 0;
        double sumXY = 0;
        double sumXX = 0;

        for (int i = 0; i < n; i++) {

            double x = i;
            double y = emissions.get(i).doubleValue();

            sumX += x;
            sumY += y;
            sumXY += x * y;
            sumXX += x * x;
        }

        double denominator = n * sumXX - sumX * sumX;

        double slope = denominator == 0
                ? 0
                : (n * sumXY - sumX * sumY) / denominator;

        double intercept = (sumY - slope * sumX) / n;

        YearMonth lastMonth =
                parseMonth(records.get(n - 1).month());

        for (int i = 1; i <= 3; i++) {

            double predicted = intercept + slope * (n - 1 + i);
            predicted = Math.max(0, predicted);

            BigDecimal value = BigDecimal.valueOf(predicted)
                    .setScale(3, RoundingMode.HALF_UP);

            forecast.add(new ForecastEmission(
                    lastMonth.plusMonths(i).toString(),
                    value
            ));
        }

        return forecast;
    }

    private List<Anomaly> detectAnomalies(
            List<PredictionRequest.MonthlyResource> records) {

        List<Anomaly> anomalies = new ArrayList<>();

        if (records.size() < 3) {
            return anomalies;
        }

        checkResource(records, "Electricity",
                PredictionRequest.MonthlyResource::electricity, anomalies);

        checkResource(records, "Water",
                PredictionRequest.MonthlyResource::water, anomalies);

        checkResource(records, "Fuel",
                PredictionRequest.MonthlyResource::fuel, anomalies);

        return anomalies;
    }

    private void checkResource(
            List<PredictionRequest.MonthlyResource> records,
            String resource,
            java.util.function.Function<
                    PredictionRequest.MonthlyResource, BigDecimal> extractor,
            List<Anomaly> anomalies) {

        BigDecimal total = BigDecimal.ZERO;

        for (var record : records) {
            total = total.add(extractor.apply(record));
        }

        BigDecimal average = total.divide(
                BigDecimal.valueOf(records.size()),
                3,
                RoundingMode.HALF_UP
        );

        if (average.compareTo(BigDecimal.ZERO) == 0) {
            return;
        }

        BigDecimal threshold = average.multiply(
                new BigDecimal("1.5")
        );

        for (var record : records) {

            BigDecimal actual = extractor.apply(record);

            if (actual.compareTo(threshold) > 0) {

                anomalies.add(new Anomaly(
                        record.month(),
                        resource,
                        actual.setScale(3, RoundingMode.HALF_UP),
                        average,
                        "High",
                        resource + " consumption is more than 50% above the historical average."
                ));
            }
        }
    }

    private YearMonth parseMonth(String month) {

        try {
            return YearMonth.parse(month.trim());
        } catch (DateTimeParseException e) {
            return YearMonth.parse(
                    month.trim(),
                    DateTimeFormatter.ofPattern(
                            "MMMM yyyy",
                            Locale.ENGLISH
                    )
            );
        }
    }
}