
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
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.function.Function;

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

        for (var record : records) {
            if (record.month() == null || record.month().isBlank()) {
                throw new IllegalArgumentException(
                        "Every record must have a valid month."
                );
            }
            parseMonth(record.month());
        }

        OrganizationSettings settings = settingsRepository.findAll()
                .stream()
                .findFirst()
                .orElseGet(() -> settingsRepository.save(
                        new OrganizationSettings(
                                "My Organization", "Other", 0.7, 2.3, 0.0003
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
        List<BigDecimal> emissions = new ArrayList<>();

        for (var record : records) {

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

            BigDecimal total = record.electricity()
                    .multiply(electricityFactor)
                    .add(record.fuel().multiply(fuelFactor))
                    .add(record.water().multiply(waterFactor))
                    .setScale(3, RoundingMode.HALF_UP);

            emissions.add(total);

            historical.add(new HistoricalEmission(
                    record.month(),
                    total
            ));
        }

        Evaluation evaluation = evaluateModel(records, emissions);

        List<ForecastEmission> forecast =
                generateForecast(records, emissions);

        List<Anomaly> anomalies =
                detectAnomalies(records);

        String message = records.size() < 2
                ? "Add at least two monthly records to generate a forecast."
                : "Three-month forecast generated using linear regression.";

        return new PredictionResponse(
                historical,
                forecast,
                anomalies,
                "Linear Regression",
                message,
                evaluation.mae(),
                evaluation.rmse(),
                evaluation.trainingRecords(),
                evaluation.testingRecords(),
                evaluation.message()
        );
    }

    private List<ForecastEmission> generateForecast(
            List<PredictionRequest.MonthlyResource> records,
            List<BigDecimal> emissions) {

        List<ForecastEmission> forecast = new ArrayList<>();

        if (records.size() < 2) {
            return forecast;
        }

        YearMonth firstMonth = parseMonth(records.get(0).month());

        YearMonth lastMonth = parseMonth(
                records.get(records.size() - 1).month()
        );

        RegressionModel model = trainModel(
                records, emissions, records.size(), firstMonth
        );

        for (int i = 1; i <= 3; i++) {

            YearMonth futureMonth = lastMonth.plusMonths(i);

            double x = ChronoUnit.MONTHS.between(
                    firstMonth, futureMonth
            );

            double predicted = Math.max(0, model.predict(x));

            forecast.add(new ForecastEmission(
                    futureMonth.toString(),
                    BigDecimal.valueOf(predicted)
                            .setScale(3, RoundingMode.HALF_UP)
            ));
        }

        return forecast;
    }

    private Evaluation evaluateModel(
            List<PredictionRequest.MonthlyResource> records,
            List<BigDecimal> emissions) {

        int n = records.size();

        if (n < 4) {
            return new Evaluation(
                    null,
                    null,
                    0,
                    0,
                    "At least 4 monthly records are required for holdout evaluation."
            );
        }

        int testingCount = Math.max(1, n / 5);
        int trainingCount = n - testingCount;

        YearMonth firstMonth = parseMonth(records.get(0).month());

        RegressionModel model = trainModel(
                records, emissions, trainingCount, firstMonth
        );

        double absoluteErrorTotal = 0;
        double squaredErrorTotal = 0;

        for (int i = trainingCount; i < n; i++) {

            YearMonth month = parseMonth(records.get(i).month());

            double x = ChronoUnit.MONTHS.between(
                    firstMonth, month
            );

            double predicted = model.predict(x);
            double actual = emissions.get(i).doubleValue();

            double error = actual - predicted;

            absoluteErrorTotal += Math.abs(error);
            squaredErrorTotal += error * error;
        }

        double mae = absoluteErrorTotal / testingCount;
        double rmse = Math.sqrt(squaredErrorTotal / testingCount);

        return new Evaluation(
                BigDecimal.valueOf(mae).setScale(3, RoundingMode.HALF_UP),
                BigDecimal.valueOf(rmse).setScale(3, RoundingMode.HALF_UP),
                trainingCount,
                testingCount,
                "Chronological holdout evaluation: earlier records used for training and later records used for testing."
        );
    }

    private RegressionModel trainModel(
            List<PredictionRequest.MonthlyResource> records,
            List<BigDecimal> emissions,
            int trainingCount,
            YearMonth firstMonth) {

        double sumX = 0;
        double sumY = 0;
        double sumXY = 0;
        double sumXX = 0;

        for (int i = 0; i < trainingCount; i++) {

            YearMonth month = parseMonth(records.get(i).month());

            double x = ChronoUnit.MONTHS.between(
                    firstMonth, month
            );

            double y = emissions.get(i).doubleValue();

            sumX += x;
            sumY += y;
            sumXY += x * y;
            sumXX += x * x;
        }

        double denominator =
                trainingCount * sumXX - sumX * sumX;

        double slope = denominator == 0
                ? 0
                : (trainingCount * sumXY - sumX * sumY) / denominator;

        double intercept = (sumY - slope * sumX) / trainingCount;

        return new RegressionModel(slope, intercept);
    }

    private List<Anomaly> detectAnomalies(
            List<PredictionRequest.MonthlyResource> records) {

        List<Anomaly> anomalies = new ArrayList<>();

        if (records.size() < 3) {
            return anomalies;
        }

        checkResource(
                records,
                "Electricity",
                PredictionRequest.MonthlyResource::electricity,
                anomalies
        );

        checkResource(
                records,
                "Water",
                PredictionRequest.MonthlyResource::water,
                anomalies
        );

        checkResource(
                records,
                "Fuel",
                PredictionRequest.MonthlyResource::fuel,
                anomalies
        );

        return anomalies;
    }

    private void checkResource(
            List<PredictionRequest.MonthlyResource> records,
            String resource,
            Function<PredictionRequest.MonthlyResource, BigDecimal> extractor,
            List<Anomaly> anomalies) {

        for (int i = 0; i < records.size(); i++) {

            BigDecimal total = BigDecimal.ZERO;
            int comparisonCount = 0;

            for (int j = 0; j < records.size(); j++) {

                if (i != j) {
                    total = total.add(extractor.apply(records.get(j)));
                    comparisonCount++;
                }
            }

            BigDecimal average = total.divide(
                    BigDecimal.valueOf(comparisonCount),
                    3,
                    RoundingMode.HALF_UP
            );

            if (average.compareTo(BigDecimal.ZERO) == 0) {
                continue;
            }

            BigDecimal actual = extractor.apply(records.get(i));

            BigDecimal threshold = average.multiply(
                    new BigDecimal("1.5")
            );

            if (actual.compareTo(threshold) > 0) {

                anomalies.add(new Anomaly(
                        records.get(i).month(),
                        resource,
                        actual.setScale(3, RoundingMode.HALF_UP),
                        average,
                        "High",
                        resource + " consumption is more than 50% above the average of the other records."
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

    private record RegressionModel(double slope, double intercept) {

        double predict(double x) {
            return intercept + slope * x;
        }
    }

    private record Evaluation(
            BigDecimal mae,
            BigDecimal rmse,
            int trainingRecords,
            int testingRecords,
            String message
    ) {}
}
